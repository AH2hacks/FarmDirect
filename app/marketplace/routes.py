"""
Marketplace & Product Routes

FARMER endpoints (product management – matches Farmer Dashboard):
  POST   /api/products              – Add new product
  PUT    /api/products/<id>         – Edit product
  DELETE /api/products/<id>         – Delete product
  GET    /api/products/my           – Get farmer's own products

CONSUMER endpoints (marketplace – matches Consumer Dashboard):
  GET    /api/marketplace           – Browse all active products
  GET    /api/marketplace/search    – Search products by keyword
  GET    /api/products/<id>         – Product detail

CART endpoints (matches Consumer sidebar – Cart):
  GET    /api/cart                  – Get cart items
  POST   /api/cart                  – Add to cart
  PUT    /api/cart/<id>             – Update cart item quantity
  DELETE /api/cart/<id>             – Remove from cart
  DELETE /api/cart                  – Clear cart

SCHEMES endpoint (matches Farmer sidebar – Schemes):
  GET    /api/schemes               – Get government schemes

TRANSPORTATION endpoint (matches Farmer sidebar – Transportation Facilities):
  GET    /api/transportation        – Get logistics partners
"""
from flask import Blueprint, request, jsonify, g, current_app
from app.extensions import db
from app.models.product import Product
from app.models.cart import CartItem
from app.models.scheme import Scheme
from app.models.user import User
from app.auth.decorators import firebase_token_required, role_required

marketplace_bp = Blueprint('marketplace', __name__)


# ═══════════════════════════════════════════════
# FARMER: PRODUCT MANAGEMENT
# ═══════════════════════════════════════════════

@marketplace_bp.route('/products', methods=['POST'])
@firebase_token_required
@role_required('farmer')
def add_product():
    """
    Add a new product listing.
    Maps to Farmer Dashboard → "Add New Product" form.
    Body: { name, price, description?, quantity?, unit?, category?,
            crop_type?, image_url?, emoji?, region?, is_organic? }
    """
    user = g.current_user
    data = request.get_json()

    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    name = data.get('name', '').strip()
    price = data.get('price')

    if not name:
        return jsonify({'success': False, 'message': 'Product name is required'}), 400
    if price is None or price <= 0:
        return jsonify({'success': False, 'message': 'Valid price is required'}), 400

    product = Product(
        farmer_id=user.id,
        name=name,
        description=data.get('description', '').strip() or None,
        price=float(price),
        quantity=float(data.get('quantity', 0)),
        unit=data.get('unit', 'kg').strip(),
        category=data.get('category', '').strip() or None,
        crop_type=data.get('crop_type', '').strip() or None,
        image_url=data.get('image_url', '').strip() or None,
        emoji=data.get('emoji', '').strip() or None,
        region=data.get('region', '').strip() or user.region,
        is_organic=data.get('is_organic', False),
    )

    try:
        db.session.add(product)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Product creation failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to create product'}), 500

    return jsonify({
        'success': True,
        'message': 'Product added successfully',
        'data': {'product': product.to_dict()}
    }), 201


@marketplace_bp.route('/products/<int:product_id>', methods=['PUT'])
@firebase_token_required
@role_required('farmer')
def update_product(product_id):
    """
    Update a product listing.
    Maps to Farmer Dashboard → product card "Edit" button.
    """
    user = g.current_user
    product = Product.query.get(product_id)

    if not product:
        return jsonify({'success': False, 'message': 'Product not found'}), 404

    if product.farmer_id != user.id:
        return jsonify({'success': False, 'message': 'You can only edit your own products'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    # Update allowed fields
    updatable = ['name', 'description', 'price', 'quantity', 'unit',
                 'category', 'crop_type', 'image_url', 'emoji',
                 'region', 'is_organic', 'is_active', 'harvest_date']

    for field in updatable:
        if field in data:
            value = data[field]
            if field == 'price' and (value is None or value <= 0):
                return jsonify({'success': False, 'message': 'Price must be positive'}), 400
            setattr(product, field, value)

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Product update failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to update product'}), 500

    return jsonify({
        'success': True,
        'message': 'Product updated successfully',
        'data': {'product': product.to_dict()}
    }), 200


@marketplace_bp.route('/products/<int:product_id>', methods=['DELETE'])
@firebase_token_required
@role_required('farmer')
def delete_product(product_id):
    """
    Delete a product listing.
    Maps to Farmer Dashboard → product card "Delete" button.
    """
    user = g.current_user
    product = Product.query.get(product_id)

    if not product:
        return jsonify({'success': False, 'message': 'Product not found'}), 404

    if product.farmer_id != user.id:
        return jsonify({'success': False, 'message': 'You can only delete your own products'}), 403

    try:
        db.session.delete(product)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Product deletion failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to delete product'}), 500

    return jsonify({
        'success': True,
        'message': 'Product deleted successfully'
    }), 200


@marketplace_bp.route('/products/my', methods=['GET'])
@firebase_token_required
@role_required('farmer')
def get_my_products():
    """
    Get all products for the logged-in farmer.
    Maps to Farmer Dashboard → "Manage Products" section.
    """
    user = g.current_user
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)

    query = Product.query.filter_by(farmer_id=user.id).order_by(Product.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'success': True,
        'data': {
            'products': [p.to_dict() for p in pagination.items],
            'total': pagination.total,
            'page': pagination.page,
            'pages': pagination.pages,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev,
        }
    }), 200


# ═══════════════════════════════════════════════
# CONSUMER: MARKETPLACE BROWSING
# ═══════════════════════════════════════════════

@marketplace_bp.route('/marketplace', methods=['GET'])
@firebase_token_required
def browse_marketplace():
    """
    Browse all active products.
    Maps to Consumer Dashboard → product grid.

    Query params:
      ?category=vegetables    Filter by category
      ?crop=wheat            Filter by crop type
      ?min_price=10          Minimum price
      ?max_price=100         Maximum price
      ?region=Maharashtra    Filter by region
      ?sort=price_asc        Sort: price_asc, price_desc, newest, name
      ?page=1                Pagination
      ?per_page=20           Items per page
    """
    query = Product.query.filter_by(is_active=True)

    # Apply filters
    category = request.args.get('category')
    if category:
        query = query.filter(Product.category.ilike(f'%{category}%'))

    crop = request.args.get('crop')
    if crop:
        query = query.filter(Product.crop_type.ilike(f'%{crop}%'))

    min_price = request.args.get('min_price', type=float)
    if min_price is not None:
        query = query.filter(Product.price >= min_price)

    max_price = request.args.get('max_price', type=float)
    if max_price is not None:
        query = query.filter(Product.price <= max_price)

    region = request.args.get('region')
    if region:
        query = query.filter(Product.region.ilike(f'%{region}%'))

    is_organic = request.args.get('is_organic')
    if is_organic is not None:
        query = query.filter(Product.is_organic == (is_organic.lower() == 'true'))

    # Sorting
    sort = request.args.get('sort', 'newest')
    sort_map = {
        'price_asc': Product.price.asc(),
        'price_desc': Product.price.desc(),
        'newest': Product.created_at.desc(),
        'name': Product.name.asc(),
    }
    query = query.order_by(sort_map.get(sort, Product.created_at.desc()))

    # Pagination
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'success': True,
        'data': {
            'products': [p.to_dict(include_farmer=True) for p in pagination.items],
            'total': pagination.total,
            'page': pagination.page,
            'pages': pagination.pages,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev,
        }
    }), 200


@marketplace_bp.route('/marketplace/search', methods=['GET'])
@firebase_token_required
def search_products():
    """
    Search products by keyword.
    Query: ?q=wheat
    """
    query_text = request.args.get('q', '').strip()
    if not query_text:
        return jsonify({'success': False, 'message': 'Search query is required'}), 400

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)

    query = Product.query.filter(
        Product.is_active == True,
        db.or_(
            Product.name.ilike(f'%{query_text}%'),
            Product.description.ilike(f'%{query_text}%'),
            Product.crop_type.ilike(f'%{query_text}%'),
            Product.category.ilike(f'%{query_text}%'),
        )
    ).order_by(Product.created_at.desc())

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'success': True,
        'data': {
            'products': [p.to_dict(include_farmer=True) for p in pagination.items],
            'total': pagination.total,
            'query': query_text,
        }
    }), 200


@marketplace_bp.route('/products/<int:product_id>', methods=['GET'])
@firebase_token_required
def get_product(product_id):
    """Get a single product detail."""
    product = Product.query.get(product_id)

    if not product:
        return jsonify({'success': False, 'message': 'Product not found'}), 404

    return jsonify({
        'success': True,
        'data': {'product': product.to_dict(include_farmer=True)}
    }), 200


# ═══════════════════════════════════════════════
# CONSUMER: SHOPPING CART
# ═══════════════════════════════════════════════

@marketplace_bp.route('/cart', methods=['GET'])
@firebase_token_required
@role_required('consumer')
def get_cart():
    """
    Get all items in the consumer's cart.
    Maps to Consumer Dashboard → Cart sidebar section.
    """
    user = g.current_user
    items = CartItem.query.filter_by(user_id=user.id).all()

    total = sum(item.product.price * item.quantity for item in items if item.product)

    return jsonify({
        'success': True,
        'data': {
            'items': [item.to_dict() for item in items],
            'item_count': len(items),
            'total': round(total, 2),
        }
    }), 200


@marketplace_bp.route('/cart', methods=['POST'])
@firebase_token_required
@role_required('consumer')
def add_to_cart():
    """
    Add a product to cart.
    Maps to Consumer Dashboard → product card "Add to Cart" button.
    Body: { product_id, quantity? }
    """
    user = g.current_user
    data = request.get_json()

    product_id = data.get('product_id')
    quantity = data.get('quantity', 1)

    if not product_id:
        return jsonify({'success': False, 'message': 'Product ID is required'}), 400

    product = Product.query.get(product_id)
    if not product or not product.is_active:
        return jsonify({'success': False, 'message': 'Product not available'}), 404

    # Check if already in cart
    existing = CartItem.query.filter_by(user_id=user.id, product_id=product_id).first()
    if existing:
        existing.quantity += float(quantity)
        db.session.commit()
        return jsonify({
            'success': True,
            'message': 'Cart updated',
            'data': {'item': existing.to_dict()}
        }), 200

    cart_item = CartItem(
        user_id=user.id,
        product_id=product_id,
        quantity=float(quantity),
    )

    try:
        db.session.add(cart_item)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Failed to add to cart'}), 500

    return jsonify({
        'success': True,
        'message': 'Added to cart',
        'data': {'item': cart_item.to_dict()}
    }), 201


@marketplace_bp.route('/cart/<int:item_id>', methods=['PUT'])
@firebase_token_required
@role_required('consumer')
def update_cart_item(item_id):
    """
    Update cart item quantity.
    Body: { quantity }
    """
    user = g.current_user
    item = CartItem.query.get(item_id)

    if not item or item.user_id != user.id:
        return jsonify({'success': False, 'message': 'Cart item not found'}), 404

    data = request.get_json()
    quantity = data.get('quantity', 1)

    if quantity <= 0:
        db.session.delete(item)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Item removed from cart'}), 200

    item.quantity = float(quantity)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Cart updated',
        'data': {'item': item.to_dict()}
    }), 200


@marketplace_bp.route('/cart/<int:item_id>', methods=['DELETE'])
@firebase_token_required
@role_required('consumer')
def remove_from_cart(item_id):
    """Remove item from cart."""
    user = g.current_user
    item = CartItem.query.get(item_id)

    if not item or item.user_id != user.id:
        return jsonify({'success': False, 'message': 'Cart item not found'}), 404

    db.session.delete(item)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Item removed from cart'}), 200


@marketplace_bp.route('/cart', methods=['DELETE'])
@firebase_token_required
@role_required('consumer')
def clear_cart():
    """Clear all items from the cart."""
    user = g.current_user
    CartItem.query.filter_by(user_id=user.id).delete()
    db.session.commit()

    return jsonify({'success': True, 'message': 'Cart cleared'}), 200


# ═══════════════════════════════════════════════
# FARMER: SCHEMES
# ═══════════════════════════════════════════════

@marketplace_bp.route('/schemes', methods=['GET'])
@firebase_token_required
def get_schemes():
    """
    Get government schemes for farmers.
    Serves curated, real government scheme data (32+ schemes).
    Also merges any additional schemes from the DB.
    Supports ?category= and ?search= query params.
    """
    from app.schemes_data import get_all_schemes, get_schemes_by_category, search_schemes

    category = request.args.get('category')
    search_q = request.args.get('search')

    # Get curated schemes
    if search_q:
        curated = search_schemes(search_q)
    elif category and category.lower() != 'all':
        curated = get_schemes_by_category(category)
    else:
        curated = get_all_schemes()

    # Also get any custom DB schemes (if admin added extras)
    try:
        db_query = Scheme.query.filter_by(is_active=True)
        if category and category.lower() != 'all':
            db_query = db_query.filter(Scheme.category.ilike(f'%{category}%'))
        db_schemes = [s.to_dict() for s in db_query.all()]
    except Exception:
        db_schemes = []

    # Merge: curated first, then DB extras
    all_schemes = curated + db_schemes

    # Get all categories for filter
    from app.schemes_data import get_scheme_categories, get_recent_updates
    categories = get_scheme_categories()
    recent_updates = get_recent_updates()

    from datetime import datetime
    return jsonify({
        'success': True,
        'data': {
            'schemes': all_schemes,
            'categories': categories,
            'total': len(all_schemes),
            'recent_updates': recent_updates,
            'last_synced': datetime.now().strftime('%d %b %Y, %I:%M %p'),
            'source': 'Ministry of Agriculture & Farmers Welfare, PIB, myscheme.gov.in',
        }
    }), 200


# ═══════════════════════════════════════════════
# FARMER: TRANSPORTATION FACILITIES
# ═══════════════════════════════════════════════

@marketplace_bp.route('/transportation', methods=['GET'])
@firebase_token_required
def get_transportation_partners():
    """
    Get logistics partners.
    Maps to Farmer Dashboard → Transportation Facilities page.
    Returns static partner data (Delhivery, Blue Dart, India Post Logistics).
    """
    partners = [
        {
            'id': 1,
            'name': 'Delhivery',
            'contact': '+91 9876543210',
            'services': 'Fast & Reliable Delivery',
            'website': 'https://www.delhivery.com',
            'icon': '📦',
        },
        {
            'id': 2,
            'name': 'Blue Dart',
            'contact': '+91 9801234567',
            'services': 'Premium Delivery Services',
            'website': 'https://www.bluedart.com',
            'icon': '🚀',
        },
        {
            'id': 3,
            'name': 'India Post Logistics',
            'contact': '1800 266 6868',
            'services': 'Affordable Nationwide Delivery',
            'website': 'https://www.indiapost.gov.in',
            'icon': '🏢',
        },
    ]

    return jsonify({
        'success': True,
        'data': {'partners': partners}
    }), 200
