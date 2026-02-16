"""
Logistics Routes

POST   /api/logistics/calculate          – Calculate distance, cost & ETA
GET    /api/logistics/<order_id>/track    – Track delivery status
PATCH  /api/logistics/<order_id>/status   – Update delivery status
GET    /api/logistics/providers           – List logistics providers
POST   /api/logistics/assign              – Assign provider to order
"""
from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify, g, current_app
from app.extensions import db
from app.models.logistics import Logistics
from app.models.order import Order
from app.models.user import User
from app.auth.decorators import firebase_token_required, role_required
from app.logistics.utils import (
    haversine_distance, estimate_delivery_cost,
    estimate_delivery_days, LOGISTICS_PROVIDERS
)

logistics_bp = Blueprint('logistics', __name__)


@logistics_bp.route('/calculate', methods=['POST'])
@firebase_token_required
def calculate_route():
    """
    Calculate distance, estimated cost, and delivery time between two points.

    Body: {
        origin_lat, origin_lng,
        destination_lat, destination_lng,
        provider?: "delhivery"|"bluedart"|"indiapost"
    }
    """
    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    origin_lat = data.get('origin_lat')
    origin_lng = data.get('origin_lng')
    dest_lat = data.get('destination_lat')
    dest_lng = data.get('destination_lng')

    if None in (origin_lat, origin_lng, dest_lat, dest_lng):
        return jsonify({
            'success': False,
            'message': 'origin_lat, origin_lng, destination_lat, destination_lng are required'
        }), 400

    distance = haversine_distance(origin_lat, origin_lng, dest_lat, dest_lng)
    base_cost = estimate_delivery_cost(distance)
    base_days = estimate_delivery_days(distance)

    provider_key = data.get('provider', '').lower()
    provider = LOGISTICS_PROVIDERS.get(provider_key)

    # Calculate provider-specific cost and time
    if provider:
        cost = round(base_cost * provider['cost_multiplier'], 2)
        days = max(1, round(base_days * provider['speed_multiplier']))
        provider_name = provider['name']
    else:
        cost = base_cost
        days = base_days
        provider_name = None

    estimated_delivery = (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()

    # Compare all providers if none specified
    provider_options = []
    for key, prov in LOGISTICS_PROVIDERS.items():
        provider_options.append({
            'id': key,
            'name': prov['name'],
            'icon': prov['icon'],
            'estimated_cost': round(base_cost * prov['cost_multiplier'], 2),
            'estimated_days': max(1, round(base_days * prov['speed_multiplier'])),
            'contact': prov['contact'],
            'services': prov['services'],
        })

    return jsonify({
        'success': True,
        'data': {
            'distance_km': distance,
            'estimated_cost': cost,
            'estimated_days': days,
            'estimated_delivery': estimated_delivery,
            'selected_provider': provider_name,
            'provider_options': provider_options,
        }
    }), 200


@logistics_bp.route('/assign', methods=['POST'])
@firebase_token_required
@role_required('farmer', 'admin')
def assign_logistics():
    """
    Assign a logistics provider to an order and create tracking.

    Body: {
        order_id,
        provider: "delhivery"|"bluedart"|"indiapost",
        origin_address?, destination_address?,
        origin_lat?, origin_lng?,
        destination_lat?, destination_lng?
    }
    """
    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    user = g.current_user
    order_id = data.get('order_id')
    provider_key = data.get('provider', '').lower()

    if not order_id:
        return jsonify({'success': False, 'message': 'Order ID is required'}), 400

    order = Order.query.get(order_id)
    if not order:
        return jsonify({'success': False, 'message': 'Order not found'}), 404

    if order.farmer_id != user.id and user.role != 'admin':
        return jsonify({'success': False, 'message': 'Only the farmer or admin can assign logistics'}), 403

    # Check if logistics already assigned
    existing = Logistics.query.filter_by(order_id=order_id).first()
    if existing:
        return jsonify({'success': False, 'message': 'Logistics already assigned to this order'}), 409

    provider = LOGISTICS_PROVIDERS.get(provider_key)
    if not provider:
        return jsonify({
            'success': False,
            'message': f'Invalid provider. Choose: {", ".join(LOGISTICS_PROVIDERS.keys())}'
        }), 400

    # Calculate distance and estimates
    origin_lat = data.get('origin_lat') or (user.latitude if user else None)
    origin_lng = data.get('origin_lng') or (user.longitude if user else None)
    dest_lat = data.get('destination_lat')
    dest_lng = data.get('destination_lng')

    distance = None
    delivery_cost = 50.0  # default
    est_days = 3           # default

    if origin_lat and origin_lng and dest_lat and dest_lng:
        distance = haversine_distance(origin_lat, origin_lng, dest_lat, dest_lng)
        base_cost = estimate_delivery_cost(distance)
        base_days = estimate_delivery_days(distance)
        delivery_cost = round(base_cost * provider['cost_multiplier'], 2)
        est_days = max(1, round(base_days * provider['speed_multiplier']))

    # Generate tracking ID
    import uuid
    tracking_id = f"{provider_key.upper()[:3]}-{uuid.uuid4().hex[:8].upper()}"

    logistics = Logistics(
        order_id=order_id,
        provider=provider['name'],
        tracking_id=tracking_id,
        origin_address=data.get('origin_address') or user.address,
        origin_lat=origin_lat,
        origin_lng=origin_lng,
        destination_address=data.get('destination_address') or order.delivery_address,
        destination_lat=dest_lat,
        destination_lng=dest_lng,
        distance_km=distance,
        estimated_delivery=datetime.now(timezone.utc) + timedelta(days=est_days),
        delivery_cost=delivery_cost,
        status='pending',
    )

    try:
        db.session.add(logistics)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Logistics assignment failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to assign logistics'}), 500

    return jsonify({
        'success': True,
        'message': f'Logistics assigned to {provider["name"]}',
        'data': {'logistics': logistics.to_dict()}
    }), 201


@logistics_bp.route('/<int:order_id>/track', methods=['GET'])
@firebase_token_required
def track_delivery(order_id):
    """
    Track delivery status for an order.
    """
    user = g.current_user
    order = Order.query.get(order_id)

    if not order:
        return jsonify({'success': False, 'message': 'Order not found'}), 404

    if order.buyer_id != user.id and order.farmer_id != user.id and user.role != 'admin':
        return jsonify({'success': False, 'message': 'Access denied'}), 403

    logistics = Logistics.query.filter_by(order_id=order_id).first()
    if not logistics:
        return jsonify({
            'success': False,
            'message': 'No logistics tracking found for this order'
        }), 404

    return jsonify({
        'success': True,
        'data': {
            'logistics': logistics.to_dict(),
            'order_status': order.status,
        }
    }), 200


@logistics_bp.route('/<int:order_id>/status', methods=['PATCH'])
@firebase_token_required
@role_required('farmer', 'admin')
def update_logistics_status(order_id):
    """
    Update delivery tracking status.
    Body: { status: "picked_up"|"in_transit"|"out_for_delivery"|"delivered" }
    """
    user = g.current_user
    logistics = Logistics.query.filter_by(order_id=order_id).first()

    if not logistics:
        return jsonify({'success': False, 'message': 'Logistics tracking not found'}), 404

    order = Order.query.get(order_id)
    if order and order.farmer_id != user.id and user.role != 'admin':
        return jsonify({'success': False, 'message': 'Access denied'}), 403

    data = request.get_json()
    new_status = data.get('status', '').strip().lower()

    valid_statuses = ['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered']
    if new_status not in valid_statuses:
        return jsonify({
            'success': False,
            'message': f'Invalid status. Use: {", ".join(valid_statuses)}'
        }), 400

    logistics.status = new_status

    if new_status == 'delivered':
        logistics.actual_delivery = datetime.now(timezone.utc)
        # Also update order status
        if order and order.can_transition_to('delivered'):
            order.status = 'delivered'

    db.session.commit()

    return jsonify({
        'success': True,
        'message': f'Logistics status updated to "{new_status}"',
        'data': {'logistics': logistics.to_dict()}
    }), 200


@logistics_bp.route('/providers', methods=['GET'])
@firebase_token_required
def list_providers():
    """
    List all available logistics providers.
    Maps to Farmer Dashboard → Transportation Facilities.
    """
    providers = []
    for key, prov in LOGISTICS_PROVIDERS.items():
        providers.append({
            'id': key,
            'name': prov['name'],
            'contact': prov['contact'],
            'services': prov['services'],
            'website': prov['website'],
            'icon': prov['icon'],
        })

    return jsonify({
        'success': True,
        'data': {'providers': providers}
    }), 200
