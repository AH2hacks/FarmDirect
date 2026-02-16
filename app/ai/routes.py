"""
AI Routes

GET /api/ai/price-suggestion  – AI-powered price recommendation
GET /api/ai/forecast           – 7-day demand forecast
GET /api/ai/match              – Smart buyer-seller matching
GET /api/ai/weather            – Weather info (maps to Farmer Dashboard → Weather)
"""
import time
from flask import Blueprint, request, jsonify, g, current_app
from app.auth.decorators import firebase_token_required, role_required
from app.ai.price_engine import get_price_suggestion
from app.ai.forecast_engine import get_demand_forecast
from app.ai.matching_engine import get_smart_matches

ai_bp = Blueprint('ai', __name__)


@ai_bp.route('/price-suggestion', methods=['GET'])
@firebase_token_required
def price_suggestion():
    """
    Get AI-powered price suggestion for a crop.
    Query: ?crop=wheat&region=Maharashtra&quantity=100
    """
    crop = request.args.get('crop', '').strip()
    if not crop:
        return jsonify({'success': False, 'message': 'Crop name is required (?crop=wheat)'}), 400

    region = request.args.get('region', '').strip() or None
    quantity = request.args.get('quantity', 1, type=float)

    start_time = time.time()
    result = get_price_suggestion(crop, region, quantity)
    response_time = round(time.time() - start_time, 3)

    result['response_time_seconds'] = response_time

    return jsonify({
        'success': True,
        'data': result
    }), 200


@ai_bp.route('/forecast', methods=['GET'])
@firebase_token_required
def forecast():
    """
    Get 7-day demand forecast for a crop.
    Query: ?crop=wheat&days=7
    """
    crop = request.args.get('crop', '').strip()
    if not crop:
        return jsonify({'success': False, 'message': 'Crop name is required (?crop=wheat)'}), 400

    days = request.args.get('days', 7, type=int)
    days = min(max(days, 1), 30)  # Clamp 1-30

    start_time = time.time()
    result = get_demand_forecast(crop, days)
    response_time = round(time.time() - start_time, 3)

    result['response_time_seconds'] = response_time

    return jsonify({
        'success': True,
        'data': result
    }), 200


@ai_bp.route('/match', methods=['GET'])
@firebase_token_required
@role_required('consumer')
def smart_match():
    """
    Get smart product matches for the current buyer.
    Query: ?limit=10
    """
    user = g.current_user
    limit = request.args.get('limit', 10, type=int)

    start_time = time.time()
    result = get_smart_matches(user.id, limit=limit)
    response_time = round(time.time() - start_time, 3)

    result['response_time_seconds'] = response_time

    return jsonify({
        'success': True,
        'data': result
    }), 200


@ai_bp.route('/weather', methods=['GET'])
@firebase_token_required
def weather_info():
    """
    Get weather information using OpenWeatherMap API.
    Falls back to mock data if API key is not configured.

    Query: ?region=Maharashtra&lat=19.076&lng=72.877
    """
    import requests as http_requests
    import os

    region = request.args.get('region', '').strip()
    lat = request.args.get('lat', type=float)
    lng = request.args.get('lng', type=float)

    api_key = os.environ.get('OPENWEATHERMAP_API_KEY', '')

    # Try real OpenWeatherMap API
    if api_key:
        try:
            # Build query - use coordinates if available, else city name
            params = {
                'appid': api_key,
                'units': 'metric',
            }
            if lat and lng:
                params['lat'] = lat
                params['lon'] = lng
            else:
                # Use region name or default city
                params['q'] = region if region else 'Mumbai,IN'

            resp = http_requests.get(
                'https://api.openweathermap.org/data/2.5/weather',
                params=params,
                timeout=5
            )

            if resp.status_code == 200:
                data = resp.json()
                main = data.get('main', {})
                wind = data.get('wind', {})
                weather_list = data.get('weather', [{}])
                condition_raw = weather_list[0].get('main', 'Unknown') if weather_list else 'Unknown'
                description = weather_list[0].get('description', '') if weather_list else ''

                # Map condition to icon
                condition_map = {
                    'Clear': ('sunny', '☀️'),
                    'Clouds': ('cloudy', '☁️'),
                    'Rain': ('rainy', '🌧️'),
                    'Drizzle': ('rainy', '🌦️'),
                    'Thunderstorm': ('rainy', '⛈️'),
                    'Snow': ('cold', '❄️'),
                    'Mist': ('cloudy', '🌫️'),
                    'Haze': ('cloudy', '🌫️'),
                    'Fog': ('cloudy', '🌫️'),
                }
                cond_info = condition_map.get(condition_raw, ('partly_cloudy', '🌤️'))

                temp = main.get('temp', 0)
                humidity_val = main.get('humidity', 0)

                # Generate farming advisory based on conditions
                advisory = _generate_advisory(condition_raw, temp, humidity_val)

                weather_data = {
                    'region': data.get('name', region or 'Your Region'),
                    'temperature': round(temp),
                    'temp': round(temp),
                    'humidity': humidity_val,
                    'condition': cond_info[0],
                    'description': description.capitalize(),
                    'wind_speed': round(wind.get('speed', 0) * 3.6),  # m/s to km/h
                    'rainfall': data.get('rain', {}).get('1h', 0),
                    'icon': cond_info[1],
                    'advisory': advisory,
                    'source': 'openweathermap',
                }

                return jsonify({
                    'success': True,
                    'data': weather_data
                }), 200

        except Exception as e:
            current_app.logger.warning(f'OpenWeatherMap API failed: {e}')
            # Fall through to mock data

    # Mock weather data fallback
    weather_data = {
        'region': region or 'Your Region',
        'temperature': 28,
        'temp': 28,
        'humidity': 65,
        'condition': 'partly_cloudy',
        'description': 'Partly Cloudy',
        'wind_speed': 12,
        'rainfall': 0,
        'icon': '🌤️',
        'advisory': 'Good conditions for harvesting. Light rain expected on Day 3 — consider covering crops.',
        'source': 'mock_data',
    }

    return jsonify({
        'success': True,
        'data': weather_data
    }), 200


def _generate_advisory(condition, temp, humidity):
    """Generate a farming advisory based on weather conditions."""
    advisories = []

    if condition in ('Rain', 'Drizzle', 'Thunderstorm'):
        advisories.append('Rain expected — postpone spraying and harvesting.')
        advisories.append('Ensure proper drainage in fields.')
    elif condition == 'Clear' and temp > 35:
        advisories.append('High heat expected — ensure adequate irrigation.')
        advisories.append('Consider mulching to retain soil moisture.')
    elif condition == 'Clear':
        advisories.append('Clear skies — good conditions for harvesting and drying crops.')

    if humidity > 80:
        advisories.append('High humidity — watch for fungal diseases.')
    elif humidity < 30:
        advisories.append('Low humidity — increase watering frequency.')

    if temp < 10:
        advisories.append('Cold conditions — protect frost-sensitive crops.')
    elif temp > 40:
        advisories.append('Extreme heat — provide shade for livestock and tender plants.')

    return ' '.join(advisories) if advisories else 'Moderate conditions — suitable for most farming activities.'

