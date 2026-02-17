"""
Cart model – supports the Consumer Dashboard's cart functionality.
Each consumer can have multiple items in their cart.
"""
from datetime import datetime, timezone
from app.extensions import db


class CartItem(db.Model):
    __tablename__ = 'cart_items'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False, index=True)
    quantity = db.Column(db.Float, nullable=False, default=1)
    added_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationship
    product = db.relationship('Product', backref='cart_entries', lazy='joined')

    # Ensure one product per user in cart
    __table_args__ = (
        db.UniqueConstraint('user_id', 'product_id', name='uq_user_product_cart'),
    )

    def to_dict(self):
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'product_id': self.product_id,
            'quantity': self.quantity,
            'added_at': self.added_at.isoformat() if self.added_at else None,
        }
        if self.product:
            # Flatten key product fields for easy frontend access
            data['product_name'] = self.product.name
            data['name'] = self.product.name
            data['price'] = self.product.price
            data['unit'] = self.product.unit
            data['emoji'] = self.product.emoji
            data['category'] = self.product.category
            data['image_url'] = self.product.image_url
            data['farmer_id'] = self.product.farmer_id
            data['is_organic'] = self.product.is_organic
            data['product'] = self.product.to_dict()
        return data

    def __repr__(self):
        return f'<CartItem user={self.user_id} product={self.product_id} qty={self.quantity}>'
