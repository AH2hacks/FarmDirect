"""
Product model – maps to the Farmer Dashboard's product management.
Product cards show: name, description, price (₹), and optional emoji/image.
"""
from datetime import datetime, timezone
from app.extensions import db


class Product(db.Model):
    __tablename__ = 'products'

    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Float, nullable=False)  # Price in ₹
    quantity = db.Column(db.Float, nullable=False, default=0)  # in kg or units
    unit = db.Column(db.String(20), nullable=False, default='kg')  # kg, pieces, dozen, etc.
    category = db.Column(db.String(50), nullable=True)  # vegetables, fruits, grains, pulses, etc.
    crop_type = db.Column(db.String(50), nullable=True)  # specific crop
    image_url = db.Column(db.String(500), nullable=True)
    emoji = db.Column(db.String(10), nullable=True)  # 🥬 🍌 🍎 frontend uses emojis
    region = db.Column(db.String(100), nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    is_organic = db.Column(db.Boolean, default=False)
    harvest_date = db.Column(db.Date, nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc),
                           onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    order_items = db.relationship('Order', backref='product', lazy='dynamic')

    def to_dict(self, include_farmer=False):
        """Serialize product – matches the frontend product card format."""
        data = {
            'id': self.id,
            'farmer_id': self.farmer_id,
            'name': self.name,
            'description': self.description,
            'price': self.price,
            'quantity': self.quantity,
            'unit': self.unit,
            'category': self.category,
            'crop_type': self.crop_type,
            'image_url': self.image_url,
            'emoji': self.emoji,
            'region': self.region,
            'is_active': self.is_active,
            'is_organic': self.is_organic,
            'harvest_date': self.harvest_date.isoformat() if self.harvest_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_farmer and self.farmer:
            data['farmer'] = {
                'id': self.farmer.id,
                'name': self.farmer.name,
                'region': self.farmer.region,
            }
        return data

    def __repr__(self):
        return f'<Product {self.name} ₹{self.price}>'
