"""
Admin Analytics Routes

GET /api/admin/dashboard      – Dashboard overview stats
GET /api/admin/users          – User stats & list
GET /api/admin/transactions   – Transaction analytics
GET /api/admin/ai-metrics     – AI model performance metrics
GET /api/admin/system-health  – System health status
"""
from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify, g, current_app
from sqlalchemy import func
from app.extensions import db
from app.models.user import User
from app.models.product import Product
from app.models.order import Order
from app.models.transaction import Transaction
from app.auth.decorators import firebase_token_required, role_required

admin_bp = Blueprint('admin', __name__)


@admin_bp.route('/dashboard', methods=['GET'])
@firebase_token_required
@role_required('admin')
def admin_dashboard():
    """
    Admin dashboard overview stats.
    """
    total_users = User.query.count()
    total_farmers = User.query.filter_by(role='farmer').count()
    total_consumers = User.query.filter_by(role='consumer').count()
    total_products = Product.query.count()
    active_products = Product.query.filter_by(is_active=True).count()
    total_orders = Order.query.count()

    # Revenue
    revenue = db.session.query(
        func.sum(Transaction.amount)
    ).filter(Transaction.status == 'success').scalar() or 0

    # Recent orders (last 7 days)
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    recent_orders = Order.query.filter(Order.created_at >= week_ago).count()

    # New users (last 7 days)
    new_users = User.query.filter(User.created_at >= week_ago).count()

    return jsonify({
        'success': True,
        'data': {
            'overview': {
                'total_users': total_users,
                'total_farmers': total_farmers,
                'total_consumers': total_consumers,
                'total_products': total_products,
                'active_products': active_products,
                'total_orders': total_orders,
                'total_revenue': round(float(revenue), 2),
                'recent_orders_7d': recent_orders,
                'new_users_7d': new_users,
            }
        }
    }), 200


@admin_bp.route('/users', methods=['GET'])
@firebase_token_required
@role_required('admin')
def admin_users():
    """
    User management and stats.
    Query: ?role=farmer&page=1&per_page=20
    """
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    role_filter = request.args.get('role')

    query = User.query

    if role_filter:
        query = query.filter_by(role=role_filter)

    query = query.order_by(User.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    # User registration stats (last 30 days by day)
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    daily_registrations = db.session.query(
        func.date(User.created_at).label('date'),
        func.count(User.id).label('count')
    ).filter(
        User.created_at >= thirty_days_ago
    ).group_by(func.date(User.created_at)).all()

    return jsonify({
        'success': True,
        'data': {
            'users': [u.to_dict(include_email=True) for u in pagination.items],
            'total': pagination.total,
            'page': pagination.page,
            'pages': pagination.pages,
            'registrations_chart': [
                {'date': str(r.date), 'count': r.count}
                for r in daily_registrations
            ],
        }
    }), 200


@admin_bp.route('/transactions', methods=['GET'])
@firebase_token_required
@role_required('admin')
def admin_transactions():
    """
    Transaction analytics.
    Query: ?status=success&page=1&per_page=20
    """
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status_filter = request.args.get('status')

    query = Transaction.query

    if status_filter:
        query = query.filter_by(status=status_filter)

    query = query.order_by(Transaction.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    # Revenue stats
    total_revenue = db.session.query(
        func.sum(Transaction.amount)
    ).filter(Transaction.status == 'success').scalar() or 0

    total_transactions = Transaction.query.count()
    successful_transactions = Transaction.query.filter_by(status='success').count()
    failed_transactions = Transaction.query.filter_by(status='failed').count()

    success_rate = (
        round(successful_transactions / total_transactions * 100, 1)
        if total_transactions > 0 else 0
    )

    # Daily revenue (last 30 days)
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    daily_revenue = db.session.query(
        func.date(Transaction.created_at).label('date'),
        func.sum(Transaction.amount).label('revenue'),
        func.count(Transaction.id).label('count')
    ).filter(
        Transaction.created_at >= thirty_days_ago,
        Transaction.status == 'success'
    ).group_by(func.date(Transaction.created_at)).all()

    return jsonify({
        'success': True,
        'data': {
            'transactions': [t.to_dict() for t in pagination.items],
            'total': pagination.total,
            'page': pagination.page,
            'pages': pagination.pages,
            'stats': {
                'total_revenue': round(float(total_revenue), 2),
                'total_transactions': total_transactions,
                'successful': successful_transactions,
                'failed': failed_transactions,
                'success_rate': success_rate,
            },
            'revenue_chart': [
                {
                    'date': str(r.date),
                    'revenue': round(float(r.revenue or 0), 2),
                    'count': r.count
                }
                for r in daily_revenue
            ],
        }
    }), 200


@admin_bp.route('/ai-metrics', methods=['GET'])
@firebase_token_required
@role_required('admin')
def admin_ai_metrics():
    """
    AI model performance metrics.
    """
    import os
    import json

    models_dir = current_app.config.get('AI_MODELS_DIR', 'ai_models')
    metrics = {
        'price_model': {'status': 'not_trained', 'accuracy': None},
        'forecast_model': {'status': 'not_trained', 'accuracy': None},
        'matching_engine': {'status': 'active', 'type': 'rule_based'},
    }

    # Check if trained models exist
    price_model_path = os.path.join(models_dir, 'price_model.pkl')
    if os.path.exists(price_model_path):
        metrics['price_model']['status'] = 'trained'
        stat = os.stat(price_model_path)
        metrics['price_model']['last_trained'] = datetime.fromtimestamp(
            stat.st_mtime, tz=timezone.utc
        ).isoformat()
        metrics['price_model']['model_size_kb'] = round(stat.st_size / 1024, 2)

    # Check for metrics log
    metrics_log_path = os.path.join(models_dir, 'metrics_log.json')
    if os.path.exists(metrics_log_path):
        try:
            with open(metrics_log_path, 'r') as f:
                metrics_history = json.load(f)
                metrics['training_history'] = metrics_history
        except Exception:
            pass

    # API response time stats (mock until middleware is added)
    metrics['api_performance'] = {
        'price_suggestion_avg_ms': 50,
        'forecast_avg_ms': 80,
        'matching_avg_ms': 120,
    }

    return jsonify({
        'success': True,
        'data': {'metrics': metrics}
    }), 200


@admin_bp.route('/system-health', methods=['GET'])
@firebase_token_required
@role_required('admin')
def system_health():
    """
    System health check — DB connections, uptime, etc.
    """
    health = {
        'status': 'healthy',
        'timestamp': datetime.now(timezone.utc).isoformat(),
    }

    # Check database
    try:
        db.session.execute(db.text('SELECT 1'))
        health['database'] = {'status': 'connected', 'type': 'PostgreSQL/SQLite'}
    except Exception as e:
        health['database'] = {'status': 'error', 'message': str(e)}
        health['status'] = 'degraded'

    # Check Firebase
    try:
        import firebase_admin
        if firebase_admin._apps:
            health['firebase'] = {'status': 'initialized'}
        else:
            health['firebase'] = {'status': 'not_initialized'}
    except Exception:
        health['firebase'] = {'status': 'error'}

    # Table counts
    health['data'] = {
        'users': User.query.count(),
        'products': Product.query.count(),
        'orders': Order.query.count(),
        'transactions': Transaction.query.count(),
    }

    return jsonify({
        'success': True,
        'data': health
    }), 200
