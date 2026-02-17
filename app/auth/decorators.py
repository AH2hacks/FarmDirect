"""
Firebase Auth decorators.

Flow:
  1. Frontend authenticates with Firebase (Google, email/password, phone, etc.)
  2. Frontend gets Firebase ID token
  3. Frontend sends token in Authorization: Bearer <token> header
  4. Backend verifies token with Firebase Admin SDK
  5. Backend looks up / creates user in local DB
"""
from functools import wraps
from flask import request, jsonify, g, current_app
from firebase_admin import auth as firebase_auth
from app.extensions import db
from app.models.user import User


def firebase_token_required(fn):
    """
    Decorator that verifies Firebase ID token from the Authorization header.
    Sets g.current_user with the local User object.
    Auto-creates a user record on first login.
    """
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')

        if not auth_header.startswith('Bearer '):
            return jsonify({
                'success': False,
                'error': 'Unauthorized',
                'message': 'Authorization header must be "Bearer <token>"'
            }), 401

        token = auth_header.split('Bearer ')[1].strip()

        try:
            # Verify the Firebase ID token
            decoded_token = firebase_auth.verify_id_token(token)
        except firebase_auth.ExpiredIdTokenError:
            return jsonify({
                'success': False,
                'error': 'Token Expired',
                'message': 'Your session has expired. Please login again.'
            }), 401
        except firebase_auth.RevokedIdTokenError:
            return jsonify({
                'success': False,
                'error': 'Token Revoked',
                'message': 'Your session has been revoked. Please login again.'
            }), 401
        except firebase_auth.InvalidIdTokenError:
            return jsonify({
                'success': False,
                'error': 'Invalid Token',
                'message': 'The provided token is invalid.'
            }), 401
        except Exception as e:
            current_app.logger.error(f'Firebase token verification failed: {str(e)}')
            return jsonify({
                'success': False,
                'error': 'Authentication Error',
                'message': 'Could not verify authentication token.'
            }), 401

        # Extract Firebase user info
        firebase_uid = decoded_token.get('uid')
        firebase_email = decoded_token.get('email', '')
        firebase_name = decoded_token.get('name', '')
        firebase_picture = decoded_token.get('picture', '')

        # Look up user in our local database
        user = User.query.filter_by(firebase_uid=firebase_uid).first()

        if not user:
            # Also check by email (in case user was pre-created)
            if firebase_email:
                user = User.query.filter_by(email=firebase_email).first()
                if user:
                    # Link existing user to Firebase
                    user.firebase_uid = firebase_uid
                    if firebase_picture and not user.avatar_url:
                        user.avatar_url = firebase_picture
                    db.session.commit()

        if user and not user.is_active:
            return jsonify({
                'success': False,
                'error': 'Account Disabled',
                'message': 'Your account has been deactivated.'
            }), 403

        # Store in flask.g for the route to use
        g.current_user = user
        g.firebase_token = decoded_token
        g.firebase_uid = firebase_uid

        return fn(*args, **kwargs)
    return wrapper


def role_required(*roles):
    """
    Decorator that checks Firebase auth AND user role.
    Must be used AFTER @firebase_token_required.
    Usage:
        @firebase_token_required
        @role_required('farmer')
        def my_route():
            ...
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = g.get('current_user')

            if not user:
                return jsonify({
                    'success': False,
                    'error': 'Profile Required',
                    'message': 'Please complete your registration first.'
                }), 403

            # Normalize buyer/consumer as equivalent roles
            role_aliases = {'buyer': 'consumer', 'consumer': 'consumer'}
            normalized_user_role = role_aliases.get(user.role, user.role)
            normalized_allowed = {role_aliases.get(r, r) for r in roles}

            if normalized_user_role not in normalized_allowed:
                return jsonify({
                    'success': False,
                    'error': 'Forbidden',
                    'message': f'This action requires one of these roles: {", ".join(roles)}'
                }), 403

            return fn(*args, **kwargs)
        return wrapper
    return decorator


def get_current_user():
    """Get the current authenticated user from flask.g."""
    return g.get('current_user')
