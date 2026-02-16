"""
Order model – order lifecycle state machine.
States: created → pending_payment → confirmed → in_transit → delivered / cancelled
"""
from datetime import datetime, timezone
from app.extensions import db


# Valid order status transitions
ORDER_STATUS_TRANSITIONS = {
    'created': ['pending_payment', 'cancelled'],
    'pending_payment': ['confirmed', 'cancelled'],
    'confirmed': ['in_transit', 'cancelled'],
    'in_transit': ['delivered'],
    'delivered': [],
    'cancelled': [],
}


class Order(db.Model):
    __tablename__ = 'orders'

    id = db.Column(db.Integer, primary_key=True)
    buyer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False, index=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    quantity = db.Column(db.Float, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), nullable=False, default='created', index=True)
    delivery_address = db.Column(db.Text, nullable=True)
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc),
                           onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    transaction = db.relationship('Transaction', backref='order', uselist=False, lazy='joined')
    logistics_info = db.relationship('Logistics', backref='order', uselist=False, lazy='joined')
    farmer_user = db.relationship('User', foreign_keys=[farmer_id], backref='orders_as_farmer')

    def can_transition_to(self, new_status):
        """Check if the status transition is valid."""
        allowed = ORDER_STATUS_TRANSITIONS.get(self.status, [])
        return new_status in allowed

    def to_dict(self, include_details=False):
        """Serialize order for API response."""
        data = {
            'id': self.id,
            'buyer_id': self.buyer_id,
            'product_id': self.product_id,
            'farmer_id': self.farmer_id,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'total_price': self.total_price,
            'status': self.status,
            'delivery_address': self.delivery_address,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_details:
            if self.product:
                data['product'] = self.product.to_dict()
            if self.buyer:
                data['buyer'] = {'id': self.buyer.id, 'name': self.buyer.name}
            if self.farmer_user:
                data['farmer'] = {'id': self.farmer_user.id, 'name': self.farmer_user.name}
            if self.transaction:
                data['transaction'] = self.transaction.to_dict()
            if self.logistics_info:
                data['logistics'] = self.logistics_info.to_dict()
        return data

    def __repr__(self):
        return f'<Order #{self.id} [{self.status}] ₹{self.total_price}>'
