"""
Government Scheme model – for the Farmer Dashboard's "Schemes" section.
"""
from datetime import datetime, timezone
from app.extensions import db


class Scheme(db.Model):
    __tablename__ = 'schemes'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    eligibility = db.Column(db.Text, nullable=True)
    benefits = db.Column(db.Text, nullable=True)
    website_url = db.Column(db.String(500), nullable=True)
    category = db.Column(db.String(50), nullable=True)  # subsidy, loan, insurance, etc.
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'eligibility': self.eligibility,
            'benefits': self.benefits,
            'website_url': self.website_url,
            'category': self.category,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f'<Scheme {self.title}>'
