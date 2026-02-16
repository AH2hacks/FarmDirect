"""
Demand Forecasting Engine

Uses historical order data to predict 7-day crop demand.
Falls back to simple moving average when Prophet is not available.
"""
import logging
from datetime import datetime, timedelta
from collections import defaultdict

logger = logging.getLogger(__name__)


def get_demand_forecast(crop_name, days=7):
    """
    Get demand forecast for a crop over the next `days` days.

    Returns:
        dict with forecast data, trend, and confidence
    """
    crop_key = crop_name.lower().strip()

    try:
        # Try to use actual order data
        from app.models.order import Order
        from app.models.product import Product
        from app.extensions import db
        from sqlalchemy import func

        # Get order volume over last 30 days grouped by date
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)

        results = db.session.query(
            func.date(Order.created_at).label('date'),
            func.sum(Order.quantity).label('total_quantity'),
            func.count(Order.id).label('order_count')
        ).join(Product).filter(
            Product.name.ilike(f'%{crop_key}%'),
            Order.created_at >= thirty_days_ago,
            Order.status != 'cancelled'
        ).group_by(func.date(Order.created_at)).all()

        if results and len(results) >= 5:
            # Use simple moving average for prediction
            quantities = [float(r.total_quantity or 0) for r in results]
            avg_demand = sum(quantities[-7:]) / min(len(quantities), 7)

            # Generate forecast
            forecast = []
            trend = _detect_trend(quantities)

            for i in range(days):
                date = datetime.utcnow() + timedelta(days=i + 1)
                # Apply trend adjustment
                multiplier = 1 + (trend * 0.05 * (i + 1))
                predicted = round(avg_demand * multiplier, 2)
                forecast.append({
                    'date': date.strftime('%Y-%m-%d'),
                    'predicted_demand': max(predicted, 0),
                    'day_name': date.strftime('%A'),
                })

            return {
                'crop': crop_name,
                'forecast': forecast,
                'trend': 'increasing' if trend > 0 else ('decreasing' if trend < 0 else 'stable'),
                'avg_daily_demand': round(avg_demand, 2),
                'data_points': len(results),
                'confidence': min(0.9, 0.5 + (len(results) * 0.02)),
                'source': 'historical_data',
            }

    except Exception as e:
        logger.warning(f'Forecast from historical data failed: {str(e)}')

    # Fallback: generate sample forecast based on baseline demand patterns
    return _generate_baseline_forecast(crop_name, days)


def _detect_trend(values):
    """Simple trend detection: returns +1 (rising), -1 (falling), or 0 (stable)."""
    if len(values) < 3:
        return 0

    first_half = sum(values[:len(values) // 2]) / (len(values) // 2)
    second_half = sum(values[len(values) // 2:]) / (len(values) - len(values) // 2)

    if second_half > first_half * 1.1:
        return 1
    elif second_half < first_half * 0.9:
        return -1
    return 0


def _generate_baseline_forecast(crop_name, days):
    """Generate baseline forecast using typical demand patterns."""
    # Baseline daily demand estimates (units/day)
    BASELINE_DEMAND = {
        'wheat': 50, 'rice': 80, 'corn': 30, 'millets': 20,
        'toor_dal': 25, 'moong_dal': 15, 'chana_dal': 20,
        'tomatoes': 100, 'potatoes': 90, 'onions': 120,
        'bananas': 70, 'apples': 40, 'oranges': 35,
        'mixed_vegetables': 60, 'spinach': 30, 'carrots': 25,
    }

    crop_key = crop_name.lower().strip().replace(' ', '_')
    base_demand = BASELINE_DEMAND.get(crop_key, 40)

    forecast = []
    for i in range(days):
        date = datetime.utcnow() + timedelta(days=i + 1)
        # Add some natural variation (weekdays vs weekends)
        day_of_week = date.weekday()
        weekend_boost = 1.15 if day_of_week in [5, 6] else 1.0
        predicted = round(base_demand * weekend_boost, 2)

        forecast.append({
            'date': date.strftime('%Y-%m-%d'),
            'predicted_demand': predicted,
            'day_name': date.strftime('%A'),
        })

    return {
        'crop': crop_name,
        'forecast': forecast,
        'trend': 'stable',
        'avg_daily_demand': base_demand,
        'data_points': 0,
        'confidence': 0.4,
        'source': 'baseline_estimate',
    }
