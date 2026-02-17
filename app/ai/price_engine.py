"""
AI Price Recommendation Engine

Priority: Real-time mandi prices from data.gov.in → ML model → Baseline fallback

Uses the Government of India's Open Data Platform (data.gov.in) to fetch
current daily commodity prices from regulated markets (mandis) across India.
Falls back to ML model and then hardcoded baselines if API is unavailable.
"""
import os
import time
import logging
import joblib
import numpy as np
import requests
from datetime import datetime
from threading import Lock

logger = logging.getLogger(__name__)

# ── Real-time Price Cache ──────────────────────────────────────────────────
# Cache mandi prices for 15 minutes to avoid hammering the API
_price_cache = {}
_cache_lock = Lock()
CACHE_TTL_SECONDS = 900  # 15 minutes

# data.gov.in API (free, no registration needed with this demo key)
DATA_GOV_API_URL = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070"
DATA_GOV_API_KEY = "579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b"

# ── Crop name mapping: our app names → data.gov.in commodity names ──────
CROP_TO_COMMODITY = {
    'wheat': 'Wheat',
    'rice': 'Rice',
    'corn': 'Maize',
    'millets': 'Bajra(Pearl Millet/Cumbu)',
    'toor_dal': 'Arhar (Tur/Red Gram)(Whole)',
    'moong_dal': 'Green Gram(Moong)(Whole)',
    'chana_dal': 'Bengal Gram(Gram)(Whole)',
    'tomatoes': 'Tomato',
    'tomato': 'Tomato',
    'potatoes': 'Potato',
    'potato': 'Potato',
    'onions': 'Onion',
    'onion': 'Onion',
    'bananas': 'Banana',
    'banana': 'Banana',
    'apples': 'Apple',
    'apple': 'Apple',
    'oranges': 'Orange',
    'orange': 'Orange',
    'mixed_vegetables': 'Tomato',  # proxy
    'spinach': 'Other',
    'carrots': 'Carrot',
    'carrot': 'Carrot',
    'sugarcane': 'Sugarcane',
}

# Region name → state name for data.gov.in
REGION_TO_STATE = {
    'maharashtra': 'Maharashtra',
    'karnataka': 'Karnataka',
    'tamil_nadu': 'Tamil Nadu',
    'tamil nadu': 'Tamil Nadu',
    'kerala': 'Kerala',
    'andhra_pradesh': 'Andhra Pradesh',
    'andhra pradesh': 'Andhra Pradesh',
    'telangana': 'Telangana',
    'uttar_pradesh': 'Uttar Pradesh',
    'uttar pradesh': 'Uttar Pradesh',
    'madhya_pradesh': 'Madhya Pradesh',
    'madhya pradesh': 'Madhya Pradesh',
    'punjab': 'Punjab',
    'rajasthan': 'Rajasthan',
    'gujarat': 'Gujarat',
    'west_bengal': 'West Bengal',
    'west bengal': 'West Bengal',
}

# ── In-memory ML model cache ──────────────────────────────────────────────
_price_model = None

CROP_CATEGORIES = {
    'wheat': 0, 'rice': 1, 'corn': 2, 'millets': 3,
    'toor_dal': 4, 'moong_dal': 5, 'chana_dal': 6,
    'tomatoes': 7, 'potatoes': 8, 'onions': 9,
    'bananas': 10, 'apples': 11, 'oranges': 12,
    'mixed_vegetables': 13, 'spinach': 14, 'carrots': 15,
    'tomato': 7, 'potato': 8, 'onion': 9, 'banana': 10,
    'apple': 11, 'orange': 12, 'carrot': 15, 'sugarcane': 3,
}

REGION_CATEGORIES = {
    'maharashtra': 0, 'karnataka': 1, 'tamil_nadu': 2,
    'kerala': 3, 'andhra_pradesh': 4, 'telangana': 5,
    'uttar_pradesh': 6, 'madhya_pradesh': 7, 'punjab': 8,
    'rajasthan': 9, 'gujarat': 10, 'west_bengal': 11,
}

# Baseline market prices (₹ per kg) – last resort fallback
BASELINE_PRICES = {
    'wheat': 30, 'rice': 45, 'corn': 25, 'millets': 50,
    'toor_dal': 100, 'moong_dal': 85, 'chana_dal': 75,
    'tomatoes': 20, 'potatoes': 25, 'onions': 30,
    'bananas': 40, 'apples': 120, 'oranges': 60,
    'mixed_vegetables': 50, 'spinach': 30, 'carrots': 35,
    'tomato': 20, 'potato': 25, 'onion': 30, 'banana': 40,
    'apple': 120, 'orange': 60, 'carrot': 35, 'sugarcane': 3,
}


def _get_season(month=None):
    """Get season index from month."""
    if month is None:
        month = datetime.now().month
    if month in [12, 1, 2]:
        return 0  # Winter
    elif month in [3, 4]:
        return 1  # Spring
    elif month in [5, 6]:
        return 2  # Summer
    elif month in [7, 8, 9]:
        return 3  # Monsoon
    else:
        return 4  # Autumn


def fetch_live_mandi_prices(crop_name, region=None):
    """
    Fetch real-time commodity prices from data.gov.in (Government of India).

    Returns:
        dict with min_price, max_price, modal_price, market, state, date
        or None if API fails
    """
    crop_key = crop_name.lower().strip().replace(' ', '_')
    region_key = (region or 'maharashtra').lower().strip().replace(' ', '_')

    # Check cache first
    cache_key = f"{crop_key}_{region_key}"
    with _cache_lock:
        if cache_key in _price_cache:
            cached_data, cached_time = _price_cache[cache_key]
            if time.time() - cached_time < CACHE_TTL_SECONDS:
                logger.info(f'Using cached mandi price for {cache_key}')
                return cached_data

    # Map to data.gov.in commodity name
    commodity = CROP_TO_COMMODITY.get(crop_key)
    if not commodity:
        logger.warning(f'No commodity mapping for crop: {crop_key}')
        return None

    state = REGION_TO_STATE.get(region_key, 'Maharashtra')

    try:
        # Use env variable for API key, fall back to demo key
        api_key = os.environ.get('DATA_GOV_API_KEY', DATA_GOV_API_KEY)

        params = {
            'api-key': api_key,
            'format': 'json',
            'limit': 20,
            'filters[commodity]': commodity,
            'filters[state]': state,
        }

        resp = requests.get(DATA_GOV_API_URL, params=params, timeout=8)

        if resp.status_code == 429:
            logger.warning('data.gov.in API rate limited (429)')
            return None

        if resp.status_code == 200:
            data = resp.json()
            records = data.get('records', [])

            if not records:
                # Try without state filter (get any market for this commodity)
                params.pop('filters[state]', None)
                resp = requests.get(DATA_GOV_API_URL, params=params, timeout=8)
                if resp.status_code == 200:
                    data = resp.json()
                    records = data.get('records', [])

            if records:
                # Aggregate prices across markets
                min_prices = [float(r.get('min_price', 0)) for r in records if r.get('min_price')]
                max_prices = [float(r.get('max_price', 0)) for r in records if r.get('max_price')]
                modal_prices = [float(r.get('modal_price', 0)) for r in records if r.get('modal_price')]

                # Prices from data.gov.in are per quintal (100 kg), convert to per kg
                avg_min = round(sum(min_prices) / len(min_prices) / 100, 2) if min_prices else None
                avg_max = round(sum(max_prices) / len(max_prices) / 100, 2) if max_prices else None
                avg_modal = round(sum(modal_prices) / len(modal_prices) / 100, 2) if modal_prices else None

                result = {
                    'min_price': avg_min,
                    'max_price': avg_max,
                    'modal_price': avg_modal,
                    'market_average': avg_modal,
                    'markets_sampled': len(records),
                    'state': records[0].get('state', state),
                    'sample_market': records[0].get('market', 'N/A'),
                    'arrival_date': records[0].get('arrival_date', 'N/A'),
                    'total_records': data.get('total', 0),
                }

                # Cache the result
                with _cache_lock:
                    _price_cache[cache_key] = (result, time.time())

                logger.info(f'Fetched live mandi prices for {commodity} in {state}: '
                            f'₹{avg_min}-{avg_max} (modal: ₹{avg_modal}/kg)')
                return result

    except requests.Timeout:
        logger.warning(f'data.gov.in API timeout for {commodity}')
    except requests.RequestException as e:
        logger.warning(f'data.gov.in API error: {e}')
    except Exception as e:
        logger.warning(f'Unexpected error fetching mandi prices: {e}')

    return None


def get_price_suggestion(crop_name, region=None, quantity=1):
    """
    Get price suggestion for a crop.

    Priority:
    1. Real-time mandi prices from data.gov.in
    2. ML model prediction
    3. Baseline adjusted prices

    Returns:
        dict with suggested_price, confidence, market data, source
    """
    crop_key = crop_name.lower().strip().replace(' ', '_')
    region_key = (region or 'maharashtra').lower().strip().replace(' ', '_')
    baseline_price = BASELINE_PRICES.get(crop_key, 50)
    season = _get_season()
    season_name = ['Winter', 'Spring', 'Summer', 'Monsoon', 'Autumn'][season]
    global _price_model

    # ── Priority 1: Real-time mandi prices from data.gov.in ──
    live_data = fetch_live_mandi_prices(crop_name, region)

    if live_data and live_data.get('modal_price'):
        # Use modal price as the market average, then blend with ML for recommendation
        market_price = live_data['modal_price']

        # Try ML model to get a "recommended selling price" relative to market
        ml_price = None
        try:
            model_path = os.path.join(os.getenv('AI_MODELS_DIR', 'ai_models'), 'price_model.pkl')
            if os.path.exists(model_path):
                if _price_model is None:
                    _price_model = joblib.load(model_path)

                crop_idx = CROP_CATEGORIES.get(crop_key, 0)
                region_idx = REGION_CATEGORIES.get(region_key, 0)
                features = np.array([[crop_idx, region_idx, season, float(quantity)]])
                ml_price = float(_price_model.predict(features)[0])
        except Exception as e:
            logger.warning(f'ML model failed during live price blend: {e}')

        # Blend: 70% real market + 30% ML recommendation
        if ml_price and ml_price > 0:
            suggested = round(market_price * 0.7 + ml_price * 0.3, 2)
            confidence = 0.90
        else:
            suggested = market_price
            confidence = 0.85

        return {
            'suggested_price': round(suggested, 2),
            'market_average': live_data['market_average'],
            'min_price': live_data['min_price'],
            'max_price': live_data['max_price'],
            'baseline_price': baseline_price,
            'confidence': confidence,
            'source': 'live_mandi_data',
            'crop': crop_name,
            'region': region or 'Maharashtra',
            'season': season_name,
            'data_source': 'data.gov.in (Govt. of India)',
            'markets_sampled': live_data.get('markets_sampled', 0),
            'arrival_date': live_data.get('arrival_date', 'N/A'),
            'last_updated': datetime.now().strftime('%Y-%m-%d %H:%M'),
        }

    # ── Priority 2: ML Model prediction ──
    try:
        model_path = os.path.join(os.getenv('AI_MODELS_DIR', 'ai_models'), 'price_model.pkl')
        if os.path.exists(model_path):
            if _price_model is None:
                _price_model = joblib.load(model_path)

            crop_idx = CROP_CATEGORIES.get(crop_key, 0)
            region_idx = REGION_CATEGORIES.get(region_key, 0)
            features = np.array([[crop_idx, region_idx, season, float(quantity)]])
            predicted_price = float(_price_model.predict(features)[0])

            return {
                'suggested_price': round(max(predicted_price, 1), 2),
                'baseline_price': baseline_price,
                'confidence': 0.70,
                'source': 'ml_model',
                'crop': crop_name,
                'region': region or 'default',
                'season': season_name,
                'note': 'Live market data unavailable; using AI model prediction',
            }
    except Exception as e:
        logger.warning(f'ML price prediction failed: {str(e)}')

    # ── Priority 3: Baseline adjusted ──
    seasonal_multipliers = [0.95, 1.0, 1.1, 0.85, 1.0]
    adjusted_price = baseline_price * seasonal_multipliers[season]

    if quantity > 100:
        adjusted_price *= 0.9
    elif quantity > 50:
        adjusted_price *= 0.95

    return {
        'suggested_price': round(adjusted_price, 2),
        'baseline_price': baseline_price,
        'confidence': 0.40,
        'source': 'baseline_adjusted',
        'crop': crop_name,
        'region': region or 'default',
        'season': season_name,
        'note': 'Using baseline estimates; live market data and AI model unavailable',
    }
