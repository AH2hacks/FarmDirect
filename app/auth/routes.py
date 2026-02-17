"""
Authentication Routes (Firebase-based)

POST /api/auth/register  – Complete registration (after Firebase auth on frontend)
POST /api/auth/login     – Verify Firebase token and return user profile  
GET  /api/auth/profile   – Get current user profile
PUT  /api/auth/profile   – Update profile (name, language, region, etc.)
PUT  /api/auth/language   – Update preferred language

Flow:
  1. Frontend authenticates with Firebase (Farmer Login / Consumer Login)
  2. Frontend calls POST /api/auth/register with Firebase token + role
  3. Backend verifies token, creates user record in local DB
  4. Subsequent requests use the Firebase token in Authorization header
"""
from flask import Blueprint, request, jsonify, g, current_app
from app.extensions import db
from app.models.user import User
from app.auth.decorators import firebase_token_required, role_required
from app.auth.utils import validate_email, validate_role, validate_language

auth_bp = Blueprint('auth', __name__)


# ─────────────────────────────────────────────
# POST /api/auth/register
# ─────────────────────────────────────────────
@auth_bp.route('/register', methods=['POST'])
@firebase_token_required
def register():
    """
    Complete user registration after Firebase authentication.
    The frontend has already authenticated with Firebase; this endpoint
    creates the local user record with role and profile info.

    Body: { role, name?, phone?, region?, language?, address?, latitude?, longitude? }
    """
    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    firebase_uid = g.firebase_uid
    decoded_token = g.firebase_token

    # Check if user already registered
    existing = User.query.filter_by(firebase_uid=firebase_uid).first()
    if existing:
        return jsonify({
            'success': True,
            'message': 'User already registered',
            'data': {'user': existing.to_dict(include_email=True)}
        }), 200

    # Get role (required)
    role = data.get('role', '').strip().lower()
    if not validate_role(role):
        return jsonify({'success': False, 'message': 'Role must be "farmer" or "consumer"'}), 400

    # Get name from request or Firebase token
    name = data.get('name', '').strip()
    if not name:
        name = decoded_token.get('name', '')
    if not name:
        name = decoded_token.get('email', 'User').split('@')[0]

    # Get email from Firebase token
    email = decoded_token.get('email', '')

    # Optional language
    language = data.get('language', 'en').strip()
    if not validate_language(language):
        language = 'en'

    # Create user
    user = User(
        firebase_uid=firebase_uid,
        name=name,
        email=email,
        role=role,
        phone=data.get('phone', '').strip() or decoded_token.get('phone_number', '') or None,
        region=data.get('region', '').strip() or None,
        address=data.get('address', '').strip() or None,
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
        language=language,
        avatar_url=decoded_token.get('picture', '') or None,
    )

    try:
        db.session.add(user)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Registration failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Registration failed. Please try again.'}), 500

    current_app.logger.info(f'New {role} registered: {email} (Firebase UID: {firebase_uid})')

    return jsonify({
        'success': True,
        'message': f'{role.capitalize()} registered successfully',
        'data': {'user': user.to_dict(include_email=True)}
    }), 201


# ─────────────────────────────────────────────
# POST /api/auth/login
# ─────────────────────────────────────────────
@auth_bp.route('/login', methods=['POST'])
@firebase_token_required
def login():
    """
    Verify Firebase token and return user profile.
    Called by frontend after Firebase sign-in to get the local user data.

    Body (optional): { role?: "farmer"|"consumer" }
    If role is provided, validates it matches the user's registered role
    (for the Farmer Login / Consumer Login buttons).
    """
    user = g.current_user
    data = request.get_json() or {}
    expected_role = data.get('role', '').strip().lower()

    if not user:
        # User authenticated with Firebase but hasn't registered locally yet
        return jsonify({
            'success': False,
            'error': 'Registration Required',
            'message': 'Please complete your registration first.',
            'data': {
                'firebase_uid': g.firebase_uid,
                'email': g.firebase_token.get('email', ''),
                'name': g.firebase_token.get('name', ''),
                'needs_registration': True,
            }
        }), 404

    # If frontend specifies a role (Farmer Login vs Consumer Login), validate it
    # Normalize: 'buyer' and 'consumer' are the same role
    if expected_role:
        role_aliases = {'buyer': 'consumer', 'consumer': 'consumer'}
        normalized_expected = role_aliases.get(expected_role, expected_role)
        normalized_actual = role_aliases.get(user.role, user.role)
        if normalized_actual != normalized_expected:
            return jsonify({
                'success': False,
                'message': f'This account is registered as a {user.role}, not a {expected_role}'
            }), 403

    current_app.logger.info(f'Login successful: {user.email} ({user.role})')

    return jsonify({
        'success': True,
        'message': 'Login successful',
        'data': {'user': user.to_dict(include_email=True)}
    }), 200


# ─────────────────────────────────────────────
# GET /api/auth/profile
# ─────────────────────────────────────────────
@auth_bp.route('/profile', methods=['GET'])
@firebase_token_required
def get_profile():
    """Get the current user's profile."""
    user = g.current_user

    if not user:
        return jsonify({'success': False, 'message': 'User not found. Please register.'}), 404

    return jsonify({
        'success': True,
        'data': {'user': user.to_dict(include_email=True)}
    }), 200


# ─────────────────────────────────────────────
# PUT /api/auth/profile
# ─────────────────────────────────────────────
@auth_bp.route('/profile', methods=['PUT'])
@firebase_token_required
def update_profile():
    """
    Update user profile.
    Body: { name?, phone?, region?, address?, latitude?, longitude?, language?, avatar_url? }
    """
    user = g.current_user

    if not user:
        return jsonify({'success': False, 'message': 'User not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    # Update allowed fields
    updatable_fields = ['name', 'phone', 'region', 'address', 'latitude', 'longitude', 'avatar_url']
    for field in updatable_fields:
        if field in data:
            setattr(user, field, data[field])

    # Validate and update language
    if 'language' in data:
        lang = data['language']
        if validate_language(lang):
            user.language = lang

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Profile update failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Update failed'}), 500

    return jsonify({
        'success': True,
        'message': 'Profile updated successfully',
        'data': {'user': user.to_dict(include_email=True)}
    }), 200


# ─────────────────────────────────────────────
# PUT /api/auth/language
# ─────────────────────────────────────────────
@auth_bp.route('/language', methods=['PUT'])
@firebase_token_required
def update_language():
    """
    Update user's preferred language.
    Maps to the language dropdown in the frontend navbar.
    Body: { language: "en"|"hi"|"ta"|"ml"|"kn"|"te" }
    """
    user = g.current_user

    if not user:
        return jsonify({'success': False, 'message': 'User not found'}), 404

    data = request.get_json()
    language = data.get('language', '').strip()

    if not validate_language(language):
        return jsonify({
            'success': False,
            'message': 'Unsupported language. Supported: en, hi, ta, ml, kn, te'
        }), 400

    user.language = language
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Language updated',
        'data': {'language': user.language}
    }), 200
