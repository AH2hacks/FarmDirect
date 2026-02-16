"""
AI Price Recommendation Engine

Uses Linear Regression on historical market data to suggest fair prices.
Features: crop_type, region, season, supply_quantity
Fallback: returns average market price if model unavailable.
"""
import os
import logging
import joblib
import numpy as np
from datetime import datetime

logger = logging.getLogger(__name__)

# In-memory model cache
_price_model = None
_price_encoder = None

# Crop category mappings for encoding
CROP_CATEGORIES = {
    'wheat': 0, 'rice': 1, 'corn': 2, 'millets': 3,
    'toor_dal': 4, 'moong_dal': 5, 'chana_dal': 6,
    'tomatoes': 7, 'potatoes': 8, 'onions': 9,
    'bananas': 10, 'apples': 11, 'oranges': 12,
    'mixed_vegetables': 13, 'spinach': 14, 'carrots': 15,
}

REGION_CATEGORIES = {
    'maharashtra': 0, 'karnataka': 1, 'tamil_nadu': 2,
    'kerala': 3, 'andhra_pradesh': 4, 'telangana': 5,
    'uttar_pradesh': 6, 'madhya_pradesh': 7, 'punjab': 8,
    'rajasthan': 9, 'gujarat': 10, 'west_bengal': 11,
}

# Baseline market prices (₹ per kg) – used as fallback
BASELINE_PRICES = {
    'wheat': 30, 'rice': 45, 'corn': 25, 'millets': 50,
    'toor_dal': 100, 'moong_dal': 85, 'chana_dal': 75,
    'tomatoes': 20, 'potatoes': 25, 'onions': 30,
    'bananas': 40, 'apples': 120, 'oranges': 60,
    'mixed_vegetables': 50, 'spinach': 30, 'carrots': 35,
}


def _get_season(month=None):
    """Get season index from month (0=Winter, 1=Spring, 2=Summer, 3=Monsoon, 4=Autumn)."""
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


def get_price_suggestion(crop_name, region=None, quantity=1):
    """
    Get AI-suggested price for a crop.

    Returns:
        dict with suggested_price, confidence, baseline_price, source
    """
    crop_key = crop_name.lower().strip().replace(' ', '_')
    region_key = (region or 'maharashtra').lower().strip().replace(' ', '_')

    baseline_price = BASELINE_PRICES.get(crop_key, 50)
    season = _get_season()

    # Try ML model first
    try:
        model_path = os.path.join(os.getenv('AI_MODELS_DIR', 'ai_models'), 'price_model.pkl')
        if os.path.exists(model_path):
            global _price_model
            if _price_model is None:
                _price_model = joblib.load(model_path)

            crop_idx = CROP_CATEGORIES.get(crop_key, 0)
            region_idx = REGION_CATEGORIES.get(region_key, 0)

            features = np.array([[crop_idx, region_idx, season, float(quantity)]])
            predicted_price = float(_price_model.predict(features)[0])

            return {
                'suggested_price': round(max(predicted_price, 1), 2),
                'baseline_price': baseline_price,
                'confidence': 0.75,
                'source': 'ml_model',
                'crop': crop_name,
                'region': region or 'default',
                'season': ['Winter', 'Spring', 'Summer', 'Monsoon', 'Autumn'][season],
            }
    except Exception as e:
        logger.warning(f'ML price prediction failed, using baseline: {str(e)}')

    # Fallback: adjusted baseline price with seasonal variation
    seasonal_multipliers = [0.95, 1.0, 1.1, 0.85, 1.0]  # season-dependent
    adjusted_price = baseline_price * seasonal_multipliers[season]

    # Supply-demand adjustment (higher quantity → lower per-unit price)
    if quantity > 100:
        adjusted_price *= 0.9
    elif quantity > 50:
        adjusted_price *= 0.95

    return {
        'suggested_price': round(adjusted_price, 2),
        'baseline_price': baseline_price,
        'confidence': 0.5,
        'source': 'baseline_adjusted',
        'crop': crop_name,
        'region': region or 'default',
        'season': ['Winter', 'Spring', 'Summer', 'Monsoon', 'Autumn'][season],
    }
