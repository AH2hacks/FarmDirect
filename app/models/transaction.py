"""
Transaction model – tracks Razorpay payment records.
"""
from datetime import datetime, timezone
from app.extensions import db


class Transaction(db.Model):
    __tablename__ = 'transactions'

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False, unique=True, index=True)
    razorpay_order_id = db.Column(db.String(100), nullable=True, unique=True)
    razorpay_payment_id = db.Column(db.String(100), nullable=True, unique=True)
    razorpay_signature = db.Column(db.String(256), nullable=True)
    amount = db.Column(db.Float, nullable=False)  # in ₹
    currency = db.Column(db.String(10), default='INR')
    status = db.Column(db.String(20), nullable=False, default='pending')  # pending, success, failed, refunded
    payment_method = db.Column(db.String(50), nullable=True)
    idempotency_key = db.Column(db.String(100), nullable=True, unique=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc),
                           onupdate=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'order_id': self.order_id,
            'razorpay_order_id': self.razorpay_order_id,
            'razorpay_payment_id': self.razorpay_payment_id,
            'amount': self.amount,
            'currency': self.currency,
            'status': self.status,
            'payment_method': self.payment_method,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f'<Transaction #{self.id} [{self.status}] ₹{self.amount}>'
