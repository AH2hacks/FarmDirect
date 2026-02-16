"""
User model – supports Farmer, Consumer, and Admin roles.
Firebase UID links to Firebase Authentication.
Local DB stores app-specific data (role, region, language, products, orders, etc.)
"""
from datetime import datetime, timezone
from app.extensions import db


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    firebase_uid = db.Column(db.String(128), unique=True, nullable=True, index=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=True)
    role = db.Column(db.String(20), nullable=False, default='consumer')  # 'farmer', 'consumer', 'admin'
    region = db.Column(db.String(100), nullable=True)
    address = db.Column(db.Text, nullable=True)
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    language = db.Column(db.String(5), nullable=False, default='en')  # en, hi, ta, ml, kn, te
    avatar_url = db.Column(db.String(500), nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc),
                           onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    products = db.relationship('Product', backref='farmer', lazy='dynamic',
                               foreign_keys='Product.farmer_id')
    orders_as_buyer = db.relationship('Order', backref='buyer', lazy='dynamic',
                                      foreign_keys='Order.buyer_id')
    cart_items = db.relationship('CartItem', backref='user', lazy='dynamic',
                                 foreign_keys='CartItem.user_id')

    def to_dict(self, include_email=False):
        """Serialize user to dictionary – safe for API responses."""
        data = {
            'id': self.id,
            'name': self.name,
            'role': self.role,
            'region': self.region,
            'language': self.language,
            'avatar_url': self.avatar_url,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
        if include_email:
            data['email'] = self.email
            data['phone'] = self.phone
            data['address'] = self.address
            data['latitude'] = self.latitude
            data['longitude'] = self.longitude
        return data

    def __repr__(self):
        return f'<User {self.name} ({self.role})>'
