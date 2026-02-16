"""
Buyer-Seller Smart Matching Engine

Algorithm:
  1. Location proximity (Haversine distance)
  2. Past buying pattern match
  3. Crop demand score

Returns ranked list of products/farmers best suited for a buyer.
"""
import math
import logging
from app.models.product import Product
from app.models.order import Order
from app.models.user import User
from app.extensions import db
from sqlalchemy import func

logger = logging.getLogger(__name__)


def haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calculate distance between two coordinates in kilometers.
    """
    if None in (lat1, lon1, lat2, lon2):
        return float('inf')

    R = 6371  # Earth's radius in km
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    c = 2 * math.asin(math.sqrt(a))

    return R * c


def get_smart_matches(buyer_id, limit=10):
    """
    Get smart product/farmer matches for a buyer.

    Scoring:
      - Proximity Score (40%): closer farmers rank higher
      - Purchase History Score (30%): products similar to past purchases
      - Demand Score (30%): products in high demand rank higher

    Returns list of products with match scores.
    """
    buyer = User.query.get(buyer_id)
    if not buyer:
        return {'matches': [], 'message': 'Buyer not found'}

    # Get all active products
    products = Product.query.filter_by(is_active=True).all()
    if not products:
        return {'matches': [], 'message': 'No products available'}

    # Get buyer's purchase history
    past_orders = Order.query.filter_by(buyer_id=buyer_id).all()
    purchased_crops = set()
    purchased_categories = set()
    for order in past_orders:
        if order.product:
            if order.product.crop_type:
                purchased_crops.add(order.product.crop_type.lower())
            if order.product.category:
                purchased_categories.add(order.product.category.lower())

    # Get demand scores (order count per product)
    demand_counts = db.session.query(
        Order.product_id,
        func.count(Order.id).label('order_count')
    ).filter(Order.status != 'cancelled').group_by(Order.product_id).all()

    demand_map = {d.product_id: d.order_count for d in demand_counts}
    max_demand = max(demand_map.values()) if demand_map else 1

    # Score each product
    scored_products = []
    for product in products:
        # Don't recommend buyer's own products (if they're also a farmer)
        if product.farmer_id == buyer_id:
            continue

        scores = {}

        # 1. Proximity Score (0-100, closer = higher)
        if buyer.latitude and buyer.longitude and product.farmer:
            farmer = product.farmer
            if farmer.latitude and farmer.longitude:
                distance = haversine_distance(
                    buyer.latitude, buyer.longitude,
                    farmer.latitude, farmer.longitude
                )
                scores['proximity'] = max(0, 100 - (distance / 5))  # 500km = 0 score
            else:
                scores['proximity'] = 50  # Default for unknown location
        else:
            scores['proximity'] = 50

        # 2. Purchase History Score (0-100)
        history_score = 0
        if product.crop_type and product.crop_type.lower() in purchased_crops:
            history_score += 60
        if product.category and product.category.lower() in purchased_categories:
            history_score += 40
        scores['history'] = min(history_score, 100)

        # 3. Demand Score (0-100)
        product_demand = demand_map.get(product.id, 0)
        scores['demand'] = (product_demand / max_demand) * 100 if max_demand > 0 else 10

        # Weighted composite score
        composite = (
            scores['proximity'] * 0.4 +
            scores['history'] * 0.3 +
            scores['demand'] * 0.3
        )

        scored_products.append({
            'product': product.to_dict(include_farmer=True),
            'match_score': round(composite, 2),
            'scores': {
                'proximity': round(scores['proximity'], 2),
                'history': round(scores['history'], 2),
                'demand': round(scores['demand'], 2),
            }
        })

    # Sort by composite score descending
    scored_products.sort(key=lambda x: x['match_score'], reverse=True)

    return {
        'matches': scored_products[:limit],
        'total_available': len(products),
        'buyer_id': buyer_id,
    }
