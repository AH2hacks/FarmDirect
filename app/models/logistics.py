"""
Logistics model – delivery tracking.
Maps to the Farmer Dashboard's "Transportation Facilities" section.
"""
from datetime import datetime, timezone
from app.extensions import db


class Logistics(db.Model):
    __tablename__ = 'logistics'

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, unique=True, index=True)
    provider = db.Column(db.String(100), nullable=True)  # Delhivery, Blue Dart, India Post
    tracking_id = db.Column(db.String(100), nullable=True)
    origin_address = db.Column(db.Text, nullable=True)
    origin_lat = db.Column(db.Float, nullable=True)
    origin_lng = db.Column(db.Float, nullable=True)
    destination_address = db.Column(db.Text, nullable=True)
    destination_lat = db.Column(db.Float, nullable=True)
    destination_lng = db.Column(db.Float, nullable=True)
    distance_km = db.Column(db.Float, nullable=True)
    estimated_delivery = db.Column(db.DateTime, nullable=True)
    actual_delivery = db.Column(db.DateTime, nullable=True)
    status = db.Column(db.String(30), nullable=False, default='pending')
    # pending, picked_up, in_transit, out_for_delivery, delivered
    delivery_cost = db.Column(db.Float, nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc),
                           onupdate=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'order_id': self.order_id,
            'provider': self.provider,
            'tracking_id': self.tracking_id,
            'origin_address': self.origin_address,
            'destination_address': self.destination_address,
            'distance_km': self.distance_km,
            'estimated_delivery': self.estimated_delivery.isoformat() if self.estimated_delivery else None,
            'actual_delivery': self.actual_delivery.isoformat() if self.actual_delivery else None,
            'status': self.status,
            'delivery_cost': self.delivery_cost,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f'<Logistics #{self.id} [{self.status}] via {self.provider}>'
