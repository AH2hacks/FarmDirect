"""
Order Lifecycle Routes

POST   /api/orders              – Place order (consumer)
GET    /api/orders              – List user's orders
GET    /api/orders/<id>         – Order detail
PATCH  /api/orders/<id>/confirm – Farmer confirms order
PATCH  /api/orders/<id>/status  – Update order status
POST   /api/orders/from-cart    – Create orders from cart items

Maps to Consumer Dashboard → "Orders" sidebar section.
"""
from flask import Blueprint, request, jsonify, g, current_app
from app.extensions import db
from app.models.order import Order, ORDER_STATUS_TRANSITIONS
from app.models.product import Product
from app.models.cart import CartItem
from app.auth.decorators import firebase_token_required, role_required

orders_bp = Blueprint('orders', __name__)


# ─────────────────────────────────────────────
# POST /api/orders
# ─────────────────────────────────────────────
@orders_bp.route('/orders', methods=['POST'])
@firebase_token_required
@role_required('consumer')
def create_order():
    """
    Place a new order.
    Body: { product_id, quantity, delivery_address?, notes? }
    """
    user = g.current_user
    data = request.get_json()

    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    product_id = data.get('product_id')
    quantity = data.get('quantity', 1)

    if not product_id:
        return jsonify({'success': False, 'message': 'Product ID is required'}), 400

    product = Product.query.get(product_id)
    if not product or not product.is_active:
        return jsonify({'success': False, 'message': 'Product not available'}), 404

    if quantity <= 0:
        return jsonify({'success': False, 'message': 'Quantity must be positive'}), 400

    if product.quantity > 0 and quantity > product.quantity:
        return jsonify({
            'success': False,
            'message': f'Only {product.quantity} {product.unit} available'
        }), 400

    total_price = round(product.price * float(quantity), 2)

    order = Order(
        buyer_id=user.id,
        product_id=product.id,
        farmer_id=product.farmer_id,
        quantity=float(quantity),
        unit_price=product.price,
        total_price=total_price,
        status='created',
        delivery_address=data.get('delivery_address', user.address),
        notes=data.get('notes', '').strip() or None,
    )

    try:
        # Reduce product quantity
        if product.quantity > 0:
            product.quantity -= float(quantity)

        db.session.add(order)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Order creation failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to create order'}), 500

    return jsonify({
        'success': True,
        'message': 'Order placed successfully',
        'data': {'order': order.to_dict(include_details=True)}
    }), 201


# ─────────────────────────────────────────────
# POST /api/orders/from-cart
# ─────────────────────────────────────────────
@orders_bp.route('/orders/from-cart', methods=['POST'])
@firebase_token_required
@role_required('consumer')
def create_orders_from_cart():
    """
    Convert all cart items into orders.
    Body: { delivery_address? }
    """
    user = g.current_user
    data = request.get_json() or {}
    delivery_address = data.get('delivery_address', user.address)

    cart_items = CartItem.query.filter_by(user_id=user.id).all()
    if not cart_items:
        return jsonify({'success': False, 'message': 'Cart is empty'}), 400

    created_orders = []
    errors = []

    for item in cart_items:
        product = item.product
        if not product or not product.is_active:
            errors.append(f'{item.product_id}: Product not available')
            continue

        if product.quantity > 0 and item.quantity > product.quantity:
            errors.append(f'{product.name}: Only {product.quantity} {product.unit} available')
            continue

        total_price = round(product.price * item.quantity, 2)
        order = Order(
            buyer_id=user.id,
            product_id=product.id,
            farmer_id=product.farmer_id,
            quantity=item.quantity,
            unit_price=product.price,
            total_price=total_price,
            status='created',
            delivery_address=delivery_address,
        )

        if product.quantity > 0:
            product.quantity -= item.quantity

        db.session.add(order)
        created_orders.append(order)

    try:
        # Clear cart
        CartItem.query.filter_by(user_id=user.id).delete()
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Cart checkout failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Checkout failed'}), 500

    return jsonify({
        'success': True,
        'message': f'{len(created_orders)} order(s) placed successfully',
        'data': {
            'orders': [o.to_dict(include_details=True) for o in created_orders],
            'errors': errors,
        }
    }), 201


# ─────────────────────────────────────────────
# GET /api/orders
# ─────────────────────────────────────────────
@orders_bp.route('/orders', methods=['GET'])
@firebase_token_required
def list_orders():
    """
    List orders for the current user.
    Farmers see orders for their products.
    Consumers see their own orders.

    Query: ?status=confirmed&page=1&per_page=20
    """
    user = g.current_user
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status_filter = request.args.get('status')

    if user.role == 'farmer':
        query = Order.query.filter_by(farmer_id=user.id)
    else:
        query = Order.query.filter_by(buyer_id=user.id)

    if status_filter:
        query = query.filter_by(status=status_filter)

    query = query.order_by(Order.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'success': True,
        'data': {
            'orders': [o.to_dict(include_details=True) for o in pagination.items],
            'total': pagination.total,
            'page': pagination.page,
            'pages': pagination.pages,
        }
    }), 200


# ─────────────────────────────────────────────
# GET /api/orders/<id>
# ─────────────────────────────────────────────
@orders_bp.route('/orders/<int:order_id>', methods=['GET'])
@firebase_token_required
def get_order(order_id):
    """Get order detail."""
    user = g.current_user
    order = Order.query.get(order_id)

    if not order:
        return jsonify({'success': False, 'message': 'Order not found'}), 404

    # Only buyer, farmer, or admin can view
    if order.buyer_id != user.id and order.farmer_id != user.id and user.role != 'admin':
        return jsonify({'success': False, 'message': 'Access denied'}), 403

    return jsonify({
        'success': True,
        'data': {'order': order.to_dict(include_details=True)}
    }), 200


# ─────────────────────────────────────────────
# PATCH /api/orders/<id>/confirm
# ─────────────────────────────────────────────
@orders_bp.route('/orders/<int:order_id>/confirm', methods=['PATCH'])
@firebase_token_required
@role_required('farmer')
def confirm_order(order_id):
    """
    Farmer confirms an order.
    Transitions: pending_payment → confirmed
    """
    user = g.current_user
    order = Order.query.get(order_id)

    if not order:
        return jsonify({'success': False, 'message': 'Order not found'}), 404

    if order.farmer_id != user.id:
        return jsonify({'success': False, 'message': 'You can only confirm orders for your products'}), 403

    if not order.can_transition_to('confirmed'):
        return jsonify({
            'success': False,
            'message': f'Cannot confirm order in "{order.status}" status'
        }), 400

    order.status = 'confirmed'
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Order confirmed',
        'data': {'order': order.to_dict(include_details=True)}
    }), 200


# ─────────────────────────────────────────────
# PATCH /api/orders/<id>/status
# ─────────────────────────────────────────────
@orders_bp.route('/orders/<int:order_id>/status', methods=['PATCH'])
@firebase_token_required
def update_order_status(order_id):
    """
    Update order status (state machine enforced).
    Body: { status: "pending_payment"|"confirmed"|"in_transit"|"delivered"|"cancelled" }
    """
    user = g.current_user
    order = Order.query.get(order_id)

    if not order:
        return jsonify({'success': False, 'message': 'Order not found'}), 404

    # Check permissions
    if order.buyer_id != user.id and order.farmer_id != user.id and user.role != 'admin':
        return jsonify({'success': False, 'message': 'Access denied'}), 403

    data = request.get_json()
    new_status = data.get('status', '').strip().lower()

    if not new_status:
        return jsonify({'success': False, 'message': 'Status is required'}), 400

    if not order.can_transition_to(new_status):
        allowed = ORDER_STATUS_TRANSITIONS.get(order.status, [])
        return jsonify({
            'success': False,
            'message': f'Cannot transition from "{order.status}" to "{new_status}". '
                       f'Allowed: {", ".join(allowed) if allowed else "none"}'
        }), 400

    # Cancellation: restore product quantity
    if new_status == 'cancelled' and order.product:
        order.product.quantity += order.quantity

    order.status = new_status
    db.session.commit()

    return jsonify({
        'success': True,
        'message': f'Order status updated to "{new_status}"',
        'data': {'order': order.to_dict(include_details=True)}
    }), 200
