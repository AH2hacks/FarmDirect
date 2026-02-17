"""
Logistics Routes (LocationIQ Integration)

POST   /api/logistics/calculate          – Calculate real driving distance, cost & ETA
POST   /api/logistics/geocode            – Geocode an address to lat/lng
GET    /api/logistics/<order_id>/track    – Track delivery status
PATCH  /api/logistics/<order_id>/status   – Update delivery status
GET    /api/logistics/providers           – List logistics providers
POST   /api/logistics/assign             – Assign provider to order
GET    /api/logistics/config              – Get LocationIQ key for frontend map
"""
import os
import requests as http_requests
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

LOCATIONIQ_BASE = 'https://us1.locationiq.com/v1'


def _get_locationiq_key():
    """Get LocationIQ API key from config or env."""
    return os.getenv('LOCATIONIQ_API_KEY', '')


def _geocode_address(address):
    """
    Geocode an address using LocationIQ API.
    Returns (lat, lng, display_name) or (None, None, None).
    """
    api_key = _get_locationiq_key()
    if not api_key:
        return None, None, None

    try:
        resp = http_requests.get(f'{LOCATIONIQ_BASE}/search', params={
            'key': api_key,
            'q': address,
            'format': 'json',
            'countrycodes': 'in',
            'limit': 1,
        }, timeout=8)

        if resp.status_code == 200:
            results = resp.json()
            if results and len(results) > 0:
                lat = float(results[0]['lat'])
                lng = float(results[0]['lon'])
                display = results[0].get('display_name', address)
                return lat, lng, display
    except Exception as e:
        current_app.logger.warning(f'LocationIQ geocoding failed: {e}')

    return None, None, None


def _get_driving_route(origin_lat, origin_lng, dest_lat, dest_lng):
    """
    Get real driving distance and duration using LocationIQ Directions API.
    Returns (distance_km, duration_minutes, route_geometry) or (None, None, None).
    """
    api_key = _get_locationiq_key()
    if not api_key:
        return None, None, None

    try:
        # LocationIQ uses lng,lat order (like OSRM)
        coords = f'{origin_lng},{origin_lat};{dest_lng},{dest_lat}'
        resp = http_requests.get(
            f'{LOCATIONIQ_BASE}/directions/driving/{coords}',
            params={
                'key': api_key,
                'overview': 'full',
                'geometries': 'geojson',
                'steps': 'false',
            },
            timeout=10
        )

        if resp.status_code == 200:
            data = resp.json()
            if data.get('routes') and len(data['routes']) > 0:
                route = data['routes'][0]
                distance_m = route.get('distance', 0)
                duration_s = route.get('duration', 0)
                geometry = route.get('geometry', None)

                distance_km = round(distance_m / 1000, 1)
                duration_min = round(duration_s / 60)

                return distance_km, duration_min, geometry
    except Exception as e:
        current_app.logger.warning(f'LocationIQ routing failed: {e}')

    return None, None, None


# ─── Geocode Endpoint ────────────────────────────────────────────────
@logistics_bp.route('/geocode', methods=['POST'])
@firebase_token_required
def geocode_address():
    """
    Geocode an address to coordinates using LocationIQ.
    Body: { address }
    """
    data = request.get_json()
    if not data or not data.get('address'):
        return jsonify({'success': False, 'message': 'address is required'}), 400

    lat, lng, display_name = _geocode_address(data['address'])

    if lat is None:
        return jsonify({
            'success': False,
            'message': 'Could not find this address. Try being more specific.'
        }), 404

    return jsonify({
        'success': True,
        'data': {
            'lat': lat,
            'lng': lng,
            'display_name': display_name,
        }
    }), 200


# ─── Calculate Route Endpoint ────────────────────────────────────────
@logistics_bp.route('/calculate', methods=['POST'])
@firebase_token_required
def calculate_route():
    """
    Calculate real driving distance, cost, and ETA using LocationIQ.
    Falls back to haversine if LocationIQ fails.

    Body: {
        origin,                          (address string)
        destination,                     (address string)
        origin_lat?, origin_lng?,        (optional pre-geocoded)
        destination_lat?, destination_lng?,
        provider?: "delhivery"|"bluedart"|"indiapost"
    }
    """
    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    # Get coordinates — geocode if needed
    origin_lat = data.get('origin_lat')
    origin_lng = data.get('origin_lng')
    dest_lat = data.get('destination_lat')
    dest_lng = data.get('destination_lng')
    origin_display = data.get('origin', '')
    dest_display = data.get('destination', '')

    # Geocode origin if only address provided
    if (origin_lat is None or origin_lng is None) and data.get('origin'):
        lat, lng, display = _geocode_address(data['origin'])
        if lat is not None:
            origin_lat, origin_lng = lat, lng
            origin_display = display
        else:
            return jsonify({
                'success': False,
                'message': f'Could not locate origin: "{data["origin"]}". Try a more specific address.'
            }), 400

    # Geocode destination if only address provided
    if (dest_lat is None or dest_lng is None) and data.get('destination'):
        lat, lng, display = _geocode_address(data['destination'])
        if lat is not None:
            dest_lat, dest_lng = lat, lng
            dest_display = display
        else:
            return jsonify({
                'success': False,
                'message': f'Could not locate destination: "{data["destination"]}". Try a more specific address.'
            }), 400

    if None in (origin_lat, origin_lng, dest_lat, dest_lng):
        return jsonify({
            'success': False,
            'message': 'Could not determine locations. Please provide valid addresses.'
        }), 400

    # Try real driving route via LocationIQ
    distance_km, duration_min, route_geometry = _get_driving_route(
        origin_lat, origin_lng, dest_lat, dest_lng
    )

    # Fallback to haversine if routing fails
    used_fallback = False
    if distance_km is None:
        distance_km = haversine_distance(origin_lat, origin_lng, dest_lat, dest_lng)
        duration_min = round(distance_km / 50 * 60)  # ~50 km/h average
        route_geometry = None
        used_fallback = True

    base_cost = estimate_delivery_cost(distance_km)
    base_days = estimate_delivery_days(distance_km)

    provider_key = data.get('provider', '').lower()
    provider = LOGISTICS_PROVIDERS.get(provider_key)

    if provider:
        cost = round(base_cost * provider['cost_multiplier'], 2)
        days = max(1, round(base_days * provider['speed_multiplier']))
        provider_name = provider['name']
    else:
        cost = base_cost
        days = base_days
        provider_name = None

    estimated_delivery = (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()

    # Build provider comparison
    provider_options = []
    for key, prov in LOGISTICS_PROVIDERS.items():
        prov_cost = round(base_cost * prov['cost_multiplier'], 2)
        prov_days = max(1, round(base_days * prov['speed_multiplier']))
        provider_options.append({
            'id': key,
            'name': prov['name'],
            'icon': prov['icon'],
            'estimated_cost': prov_cost,
            'estimated_days': prov_days,
            'eta': f'{prov_days} day{"s" if prov_days != 1 else ""}',
            'contact': prov['contact'],
            'services': prov['services'],
            'rating': prov.get('rating', 4.0),
            'price_per_km': prov.get('price_per_km', 10),
        })

    # Format duration
    if duration_min and duration_min >= 60:
        hours = duration_min // 60
        mins = duration_min % 60
        duration_display = f'{hours}h {mins}m'
    else:
        duration_display = f'{duration_min} min' if duration_min else 'N/A'

    return jsonify({
        'success': True,
        'data': {
            'distance': round(distance_km, 1),
            'distance_km': round(distance_km, 1),
            'driving_time': duration_display,
            'driving_minutes': duration_min,
            'estimated_cost': cost,
            'estimated_days': days,
            'eta': f'{days} day{"s" if days != 1 else ""}',
            'estimated_delivery': estimated_delivery,
            'selected_provider': provider_name,
            'provider_options': provider_options,
            'origin': origin_display,
            'destination': dest_display,
            'origin_lat': origin_lat,
            'origin_lng': origin_lng,
            'dest_lat': dest_lat,
            'dest_lng': dest_lng,
            'route_geometry': route_geometry,
            'route_type': 'estimated' if used_fallback else 'driving',
        }
    }), 200


# ─── Assign Logistics ────────────────────────────────────────────────
@logistics_bp.route('/assign', methods=['POST'])
@firebase_token_required
@role_required('farmer', 'admin')
def assign_logistics():
    """
    Assign a logistics provider to an order and create tracking.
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

    existing = Logistics.query.filter_by(order_id=order_id).first()
    if existing:
        return jsonify({'success': False, 'message': 'Logistics already assigned to this order'}), 409

    provider = LOGISTICS_PROVIDERS.get(provider_key)
    if not provider:
        return jsonify({
            'success': False,
            'message': f'Invalid provider. Choose: {", ".join(LOGISTICS_PROVIDERS.keys())}'
        }), 400

    # Geocode addresses if provided
    origin_lat = data.get('origin_lat')
    origin_lng = data.get('origin_lng')
    dest_lat = data.get('destination_lat')
    dest_lng = data.get('destination_lng')

    if not origin_lat and data.get('origin_address'):
        origin_lat, origin_lng, _ = _geocode_address(data['origin_address'])
    if not dest_lat and data.get('destination_address'):
        dest_lat, dest_lng, _ = _geocode_address(data['destination_address'])

    distance = None
    delivery_cost = 50.0
    est_days = 3

    if origin_lat and origin_lng and dest_lat and dest_lng:
        # Try real driving distance
        driving_km, _, _ = _get_driving_route(origin_lat, origin_lng, dest_lat, dest_lng)
        distance = driving_km or haversine_distance(origin_lat, origin_lng, dest_lat, dest_lng)
        base_cost = estimate_delivery_cost(distance)
        base_days = estimate_delivery_days(distance)
        delivery_cost = round(base_cost * provider['cost_multiplier'], 2)
        est_days = max(1, round(base_days * provider['speed_multiplier']))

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


# ─── Track Delivery ──────────────────────────────────────────────────
@logistics_bp.route('/<int:order_id>/track', methods=['GET'])
@firebase_token_required
def track_delivery(order_id):
    """Track delivery status for an order."""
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


# ─── Update Logistics Status ─────────────────────────────────────────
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
        if order and order.can_transition_to('delivered'):
            order.status = 'delivered'

    db.session.commit()

    return jsonify({
        'success': True,
        'message': f'Logistics status updated to "{new_status}"',
        'data': {'logistics': logistics.to_dict()}
    }), 200


# ─── List Providers ──────────────────────────────────────────────────
@logistics_bp.route('/providers', methods=['GET'])
@firebase_token_required
def list_providers():
    """List all available logistics providers."""
    providers = []
    for key, prov in LOGISTICS_PROVIDERS.items():
        providers.append({
            'id': key,
            'name': prov['name'],
            'contact': prov['contact'],
            'services': prov['services'],
            'website': prov['website'],
            'icon': prov['icon'],
            'rating': prov.get('rating', 4.0),
            'price_per_km': prov.get('price_per_km', 10),
            'vehicle_type': prov.get('vehicle_type', 'Standard'),
            'available': prov.get('available', True),
        })

    return jsonify({
        'success': True,
        'data': {'providers': providers}
    }), 200


# ─── Frontend Map Config ─────────────────────────────────────────────
@logistics_bp.route('/config', methods=['GET'])
def get_map_config():
    """Return LocationIQ key for frontend map tiles (public endpoint)."""
    return jsonify({
        'success': True,
        'data': {
            'locationiq_key': _get_locationiq_key(),
            'tile_url': f'https://{{s}}.tile.openstreetmap.org/{{z}}/{{x}}/{{y}}.png',
        }
    }), 200
