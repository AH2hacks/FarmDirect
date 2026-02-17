"""
Logistics utilities – distance calculation & route optimization.
"""
import math


def haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calculate the great-circle distance between two points
    on Earth using the Haversine formula.

    Returns distance in kilometers.
    """
    if None in (lat1, lon1, lat2, lon2):
        return None

    R = 6371  # Earth radius in km
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    c = 2 * math.asin(math.sqrt(a))

    return round(R * c, 2)


def estimate_delivery_cost(distance_km):
    """
    Estimate delivery cost based on distance.
    Pricing tiers:
      - 0-50 km:   ₹30 base + ₹2/km
      - 50-200 km:  ₹80 base + ₹1.5/km
      - 200+ km:   ₹200 base + ₹1/km
    """
    if distance_km is None:
        return 50.0  # Default flat rate

    if distance_km <= 50:
        cost = 30 + (distance_km * 2)
    elif distance_km <= 200:
        cost = 80 + (distance_km * 1.5)
    else:
        cost = 200 + (distance_km * 1.0)

    return round(cost, 2)


def estimate_delivery_days(distance_km):
    """
    Estimate delivery time in days based on distance.
    """
    if distance_km is None:
        return 5

    if distance_km <= 50:
        return 1
    elif distance_km <= 200:
        return 2
    elif distance_km <= 500:
        return 3
    elif distance_km <= 1000:
        return 5
    else:
        return 7


# Logistics provider details – matches frontend Transportation Facilities page
LOGISTICS_PROVIDERS = {
    'delhivery': {
        'name': 'Delhivery',
        'contact': '+91 9876543210',
        'services': 'Fast & Reliable Delivery',
        'website': 'https://www.delhivery.com',
        'icon': '📦',
        'speed_multiplier': 0.8,   # 20% faster
        'cost_multiplier': 1.2,    # 20% more expensive
        'rating': 4.3,
        'price_per_km': 12,
        'vehicle_type': 'Mini Truck / Tempo',
        'available': True,
    },
    'bluedart': {
        'name': 'Blue Dart',
        'contact': '+91 9801234567',
        'services': 'Premium Delivery Services',
        'website': 'https://www.bluedart.com',
        'icon': '🚀',
        'speed_multiplier': 0.7,   # 30% faster (premium)
        'cost_multiplier': 1.5,    # 50% more expensive
        'rating': 4.6,
        'price_per_km': 18,
        'vehicle_type': 'Refrigerated Van',
        'available': True,
    },
    'indiapost': {
        'name': 'India Post Logistics',
        'contact': '1800 266 6868',
        'services': 'Affordable Nationwide Delivery',
        'website': 'https://www.indiapost.gov.in',
        'icon': '🏢',
        'speed_multiplier': 1.3,   # 30% slower
        'cost_multiplier': 0.7,    # 30% cheaper
        'rating': 3.9,
        'price_per_km': 7,
        'vehicle_type': 'Cargo Truck',
        'available': True,
    },
}
