"""
Seed database with sample data matching the frontend UI.

Run: python seed_data.py
"""
import sys
import os

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from app.extensions import db
from app.models.user import User
from app.models.product import Product
from app.models.scheme import Scheme


def seed():
    app = create_app()

    with app.app_context():
        print("🌱 Seeding database...")

        # ─── Create sample farmers ───
        farmer1 = User.query.filter_by(email='farmer1@farmdirect.com').first()
        if not farmer1:
            farmer1 = User(
                firebase_uid='seed_farmer_001',
                name='Rajesh Kumar',
                email='farmer1@farmdirect.com',
                phone='+91 9876543210',
                role='farmer',
                region='Maharashtra',
                address='Village Pimpri, Pune, Maharashtra',
                latitude=18.5204,
                longitude=73.8567,
                language='hi',
            )
            db.session.add(farmer1)
            print("  ✅ Created farmer: Rajesh Kumar")

        farmer2 = User.query.filter_by(email='farmer2@farmdirect.com').first()
        if not farmer2:
            farmer2 = User(
                firebase_uid='seed_farmer_002',
                name='Lakshmi Devi',
                email='farmer2@farmdirect.com',
                phone='+91 9123456789',
                role='farmer',
                region='Karnataka',
                address='Village Hosur, Bangalore Rural, Karnataka',
                latitude=12.9716,
                longitude=77.5946,
                language='kn',
            )
            db.session.add(farmer2)
            print("  ✅ Created farmer: Lakshmi Devi")

        # ─── Create sample consumer ───
        consumer1 = User.query.filter_by(email='consumer1@farmdirect.com').first()
        if not consumer1:
            consumer1 = User(
                firebase_uid='seed_consumer_001',
                name='Priya Sharma',
                email='consumer1@farmdirect.com',
                phone='+91 9988776655',
                role='consumer',
                region='Maharashtra',
                address='Andheri West, Mumbai, Maharashtra',
                latitude=19.0760,
                longitude=72.8777,
                language='en',
            )
            db.session.add(consumer1)
            print("  ✅ Created consumer: Priya Sharma")

        # ─── Create admin ───
        admin = User.query.filter_by(email='admin@farmdirect.com').first()
        if not admin:
            admin = User(
                firebase_uid='seed_admin_001',
                name='Admin',
                email='admin@farmdirect.com',
                role='admin',
                language='en',
            )
            db.session.add(admin)
            print("  ✅ Created admin user")

        db.session.commit()

        # Refresh references
        farmer1 = User.query.filter_by(email='farmer1@farmdirect.com').first()
        farmer2 = User.query.filter_by(email='farmer2@farmdirect.com').first()

        # ─── Create products (matching frontend UI) ───
        products_data = [
            # Farmer 1 products (matching Farmer Dashboard screenshots)
            {
                'farmer_id': farmer1.id,
                'name': 'Mixed Vegetables',
                'description': 'Daily vegetable mix directly from farms.',
                'price': 50, 'quantity': 200, 'unit': 'kg',
                'category': 'vegetables', 'crop_type': 'mixed_vegetables',
                'emoji': '🥬', 'region': 'Maharashtra',
            },
            {
                'farmer_id': farmer1.id,
                'name': 'Bananas',
                'description': 'Naturally ripened bananas.',
                'price': 40, 'quantity': 500, 'unit': 'kg',
                'category': 'fruits', 'crop_type': 'bananas',
                'emoji': '🍌', 'region': 'Maharashtra',
            },
            {
                'farmer_id': farmer1.id,
                'name': 'Apples',
                'description': 'Fresh Kashmiri apples.',
                'price': 120, 'quantity': 100, 'unit': 'kg',
                'category': 'fruits', 'crop_type': 'apples',
                'emoji': '🍎', 'region': 'Maharashtra',
            },
            {
                'farmer_id': farmer1.id,
                'name': 'Oranges',
                'description': 'Sweet Nagpur oranges.',
                'price': 60, 'quantity': 150, 'unit': 'kg',
                'category': 'fruits', 'crop_type': 'oranges',
                'emoji': '🍊', 'region': 'Maharashtra',
            },
            # Consumer dashboard products (from screenshot)
            {
                'farmer_id': farmer2.id,
                'name': 'Wheat',
                'description': 'Fresh wheat from local farms.',
                'price': 45, 'quantity': 1000, 'unit': 'kg',
                'category': 'grains', 'crop_type': 'wheat',
                'emoji': '🌾', 'region': 'Karnataka',
            },
            {
                'farmer_id': farmer2.id,
                'name': 'Rice',
                'description': 'Premium long-grain basmati rice.',
                'price': 60, 'quantity': 800, 'unit': 'kg',
                'category': 'grains', 'crop_type': 'rice',
                'emoji': '🍚', 'region': 'Karnataka',
            },
            {
                'farmer_id': farmer2.id,
                'name': 'Corn',
                'description': 'Organic sweet corn harvested today.',
                'price': 30, 'quantity': 300, 'unit': 'kg',
                'category': 'grains', 'crop_type': 'corn',
                'emoji': '🌽', 'region': 'Karnataka',
            },
            {
                'farmer_id': farmer2.id,
                'name': 'Millets',
                'description': 'Nutrient-rich organic millets.',
                'price': 55, 'quantity': 400, 'unit': 'kg',
                'category': 'grains', 'crop_type': 'millets',
                'emoji': '🌿', 'region': 'Karnataka',
            },
            {
                'farmer_id': farmer1.id,
                'name': 'Toor Dal',
                'description': 'Protein-rich toor dal for daily meals.',
                'price': 110, 'quantity': 200, 'unit': 'kg',
                'category': 'pulses', 'crop_type': 'toor_dal',
                'emoji': '🫘', 'region': 'Maharashtra',
            },
            {
                'farmer_id': farmer2.id,
                'name': 'Moong Dal',
                'description': 'High-quality moong dal.',
                'price': 95, 'quantity': 150, 'unit': 'kg',
                'category': 'pulses', 'crop_type': 'moong_dal',
                'emoji': '🫘', 'region': 'Karnataka',
            },
            {
                'farmer_id': farmer1.id,
                'name': 'Chana Dal',
                'description': 'Clean and fresh chana dal.',
                'price': 85, 'quantity': 250, 'unit': 'kg',
                'category': 'pulses', 'crop_type': 'chana_dal',
                'emoji': '🫘', 'region': 'Maharashtra',
            },
            {
                'farmer_id': farmer2.id,
                'name': 'Tomatoes',
                'description': 'Juicy and fresh tomatoes.',
                'price': 20, 'quantity': 500, 'unit': 'kg',
                'category': 'vegetables', 'crop_type': 'tomatoes',
                'emoji': '🍅', 'region': 'Karnataka',
            },
        ]

        existing_count = Product.query.count()
        if existing_count == 0:
            for p_data in products_data:
                product = Product(**p_data)
                db.session.add(product)
            db.session.commit()
            print(f"  ✅ Created {len(products_data)} products")
        else:
            print(f"  ⏭️  Products already exist ({existing_count} found)")

        # ─── Create Government Schemes ───
        schemes_data = [
            {
                'title': 'PM-KISAN',
                'description': 'Income support of ₹6,000 per year for all farmer families.',
                'eligibility': 'All farmer families with cultivable land',
                'benefits': '₹6,000 per year in 3 instalments',
                'website_url': 'https://pmkisan.gov.in',
                'category': 'subsidy',
            },
            {
                'title': 'Pradhan Mantri Fasal Bima Yojana',
                'description': 'Crop insurance scheme for financial support against crop loss.',
                'eligibility': 'All farmers growing notified crops',
                'benefits': 'Insurance cover for crop loss due to natural calamities',
                'website_url': 'https://pmfby.gov.in',
                'category': 'insurance',
            },
            {
                'title': 'Kisan Credit Card',
                'description': 'Short-term credit for farmers at subsidized interest rates.',
                'eligibility': 'All farmers, sharecroppers, tenant farmers',
                'benefits': 'Credit up to ₹3 lakh at 4% interest rate',
                'website_url': 'https://www.nabard.org',
                'category': 'loan',
            },
            {
                'title': 'Soil Health Card Scheme',
                'description': 'Free soil testing and nutrient recommendations.',
                'eligibility': 'All farmers',
                'benefits': 'Free soil health card with fertilizer recommendations',
                'website_url': 'https://soilhealth.dac.gov.in',
                'category': 'advisory',
            },
        ]

        existing_schemes = Scheme.query.count()
        if existing_schemes == 0:
            for s_data in schemes_data:
                scheme = Scheme(**s_data)
                db.session.add(scheme)
            db.session.commit()
            print(f"  ✅ Created {len(schemes_data)} government schemes")
        else:
            print(f"  ⏭️  Schemes already exist ({existing_schemes} found)")

        print("\n🎉 Seeding complete!")
        print(f"   Users: {User.query.count()}")
        print(f"   Products: {Product.query.count()}")
        print(f"   Schemes: {Scheme.query.count()}")


if __name__ == '__main__':
    seed()
