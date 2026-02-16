"""
FarmDirect Flask Application Factory
"""
import os
import json
import logging
from logging.handlers import RotatingFileHandler
from flask import Flask, jsonify
from app.config import get_config
from app.extensions import db, migrate, cors, compress


def create_app(config_class=None):
    """Create and configure the Flask application."""
    app = Flask(__name__)

    # Load configuration
    if config_class is None:
        config_class = get_config()
    app.config.from_object(config_class)

    # Initialize extensions
    _init_extensions(app)

    # Initialize Firebase
    _init_firebase(app)

    # Register blueprints
    _register_blueprints(app)

    # Register error handlers
    _register_error_handlers(app)

    # Setup logging
    _setup_logging(app)

    # Create database tables
    with app.app_context():
        from app.models import User, Product, Order, Transaction, Logistics, CartItem, Scheme
        db.create_all()

    # Health check
    @app.route('/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'service': 'FarmDirect API',
            'version': '1.0.0'
        }), 200

    return app


def _init_extensions(app):
    """Initialize Flask extensions."""
    db.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(app, resources={
        r"/api/*": {"origins": app.config.get('CORS_ORIGINS', ['*'])}
    })
    compress.init_app(app)


def _init_firebase(app):
    """
    Initialize Firebase Admin SDK for token verification.
    Supports two modes:
      1. Service account JSON file (local dev)
      2. FIREBASE_CREDENTIALS_JSON env var (deployment — Render, Docker, etc.)
    """
    import firebase_admin
    from firebase_admin import credentials

    if firebase_admin._apps:
        return  # Already initialized

    creds_json = app.config.get('FIREBASE_CREDENTIALS_JSON')
    creds_file = app.config.get('FIREBASE_SERVICE_ACCOUNT_KEY')

    try:
        if creds_json:
            # Parse JSON string from env var (used in production/Docker)
            cred_dict = json.loads(creds_json)
            cred = credentials.Certificate(cred_dict)
            firebase_admin.initialize_app(cred)
            app.logger.info('Firebase initialized from FIREBASE_CREDENTIALS_JSON env var')
        elif creds_file and os.path.exists(creds_file):
            # Use file path (local development)
            cred = credentials.Certificate(creds_file)
            firebase_admin.initialize_app(cred)
            app.logger.info(f'Firebase initialized from file: {creds_file}')
        else:
            # Initialize without credentials (uses GOOGLE_APPLICATION_CREDENTIALS or default)
            firebase_admin.initialize_app()
            app.logger.warning(
                'Firebase initialized without explicit credentials. '
                'Set FIREBASE_SERVICE_ACCOUNT_KEY or FIREBASE_CREDENTIALS_JSON.'
            )
    except Exception as e:
        app.logger.error(f'Firebase initialization failed: {str(e)}')
        app.logger.warning('Auth endpoints will not work until Firebase is configured.')


def _register_blueprints(app):
    """Register all blueprints."""
    from app.auth.routes import auth_bp
    from app.marketplace.routes import marketplace_bp
    from app.orders.routes import orders_bp
    from app.ai.routes import ai_bp
    from app.logistics.routes import logistics_bp
    from app.payments.routes import payments_bp
    from app.admin.routes import admin_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(marketplace_bp, url_prefix='/api')
    app.register_blueprint(orders_bp, url_prefix='/api')
    app.register_blueprint(ai_bp, url_prefix='/api/ai')
    app.register_blueprint(logistics_bp, url_prefix='/api/logistics')
    app.register_blueprint(payments_bp, url_prefix='/api/payments')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')


def _register_error_handlers(app):
    """Register global error handlers."""

    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({
            'success': False,
            'error': 'Bad Request',
            'message': str(error.description) if hasattr(error, 'description') else 'Invalid request'
        }), 400

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({
            'success': False,
            'error': 'Unauthorized',
            'message': 'Authentication required'
        }), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({
            'success': False,
            'error': 'Forbidden',
            'message': 'You do not have permission to access this resource'
        }), 403

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            'success': False,
            'error': 'Not Found',
            'message': 'Resource not found'
        }), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({
            'success': False,
            'error': 'Internal Server Error',
            'message': 'An unexpected error occurred'
        }), 500


def _setup_logging(app):
    """Configure structured logging."""
    if not os.path.exists('logs'):
        os.makedirs('logs')

    file_handler = RotatingFileHandler(
        'logs/farmdirect.log',
        maxBytes=10 * 1024 * 1024,  # 10 MB
        backupCount=10
    )
    file_handler.setFormatter(logging.Formatter(
        '[%(asctime)s] %(levelname)s in %(module)s (%(filename)s:%(lineno)d): %(message)s'
    ))
    file_handler.setLevel(logging.INFO)

    app.logger.addHandler(file_handler)
    app.logger.setLevel(logging.INFO)
    app.logger.info('FarmDirect API starting up...')
