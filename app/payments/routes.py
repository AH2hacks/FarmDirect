"""
Payment Routes (UPI Integration)

POST /api/payments/create-order  – Initiate UPI payment
POST /api/payments/verify        – Verify/confirm UPI payment
GET  /api/payments/<order_id>    – Get payment status for an order
"""
import uuid
from flask import Blueprint, request, jsonify, g, current_app
from app.extensions import db
from app.models.order import Order
from app.models.transaction import Transaction
from app.auth.decorators import firebase_token_required, role_required
from app.payments.utils import generate_upi_transaction_id, generate_upi_deep_link

payments_bp = Blueprint('payments', __name__)

# Default merchant UPI VPA (configurable via env)
DEFAULT_UPI_VPA = 'farmdirect@upi'
DEFAULT_MERCHANT_NAME = 'FarmDirect'


@payments_bp.route('/create-order', methods=['POST'])
@firebase_token_required
@role_required('consumer')
def create_payment_order():
    """
    Initiate a UPI payment for an order.

    Body: { order_id }

    Returns UPI payment details including deep link for UPI apps.
    """
    user = g.current_user
    data = request.get_json()

    if not data or not data.get('order_id'):
        return jsonify({'success': False, 'message': 'order_id is required'}), 400

    order_id = data['order_id']
    order = Order.query.get(order_id)

    if not order:
        return jsonify({'success': False, 'message': 'Order not found'}), 404

    if order.buyer_id != user.id:
        return jsonify({'success': False, 'message': 'You can only pay for your own orders'}), 403

    if order.status not in ('created', 'pending_payment'):
        return jsonify({
            'success': False,
            'message': f'Order is in "{order.status}" status and cannot be paid'
        }), 400

    # Check for existing pending transaction (idempotency)
    existing_txn = Transaction.query.filter_by(order_id=order_id, status='pending').first()
    if existing_txn and existing_txn.upi_txn_ref:
        upi_vpa = current_app.config.get('UPI_VPA', DEFAULT_UPI_VPA)
        merchant_name = current_app.config.get('MERCHANT_NAME', DEFAULT_MERCHANT_NAME)

        return jsonify({
            'success': True,
            'message': 'Payment already initiated',
            'data': {
                'upi_txn_ref': existing_txn.upi_txn_ref,
                'amount': existing_txn.amount,
                'currency': existing_txn.currency,
                'upi_deep_link': generate_upi_deep_link(
                    upi_vpa, merchant_name, existing_txn.amount,
                    existing_txn.upi_txn_ref, f'Order #{order_id}'
                ),
                'upi_vpa': upi_vpa,
                'method': 'upi',
            }
        }), 200

    # Generate UPI transaction reference
    upi_txn_ref = generate_upi_transaction_id()
    upi_vpa = current_app.config.get('UPI_VPA', DEFAULT_UPI_VPA)
    merchant_name = current_app.config.get('MERCHANT_NAME', DEFAULT_MERCHANT_NAME)
    idempotency_key = str(uuid.uuid4())

    # Save transaction
    transaction = Transaction(
        order_id=order.id,
        upi_txn_ref=upi_txn_ref,
        amount=order.total_price,
        currency='INR',
        status='pending',
        payment_method='upi',
        idempotency_key=idempotency_key,
    )

    # Update order status
    if order.status == 'created':
        order.status = 'pending_payment'

    try:
        db.session.add(transaction)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f'Transaction save failed: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to create payment'}), 500

    # Generate UPI deep link
    upi_link = generate_upi_deep_link(
        upi_vpa, merchant_name, order.total_price,
        upi_txn_ref, f'Order #{order_id}'
    )

    return jsonify({
        'success': True,
        'message': 'UPI payment initiated',
        'data': {
            'upi_txn_ref': upi_txn_ref,
            'amount': order.total_price,
            'currency': 'INR',
            'order_id': order.id,
            'upi_deep_link': upi_link,
            'upi_vpa': upi_vpa,
            'method': 'upi',
            'prefill': {
                'name': user.name,
                'email': user.email,
                'contact': user.phone or '',
            }
        }
    }), 201


@payments_bp.route('/verify', methods=['POST'])
@firebase_token_required
@role_required('consumer')
def verify_payment():
    """
    Verify/Confirm UPI payment after completion.

    Body: {
        upi_txn_ref,
        upi_txn_id,     (UPI transaction ID from the payment app)
        order_id
    }
    """
    user = g.current_user
    data = request.get_json()

    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    upi_txn_ref = data.get('upi_txn_ref')
    upi_txn_id = data.get('upi_txn_id')
    order_id = data.get('order_id')

    if not all([upi_txn_ref, upi_txn_id, order_id]):
        return jsonify({
            'success': False,
            'message': 'upi_txn_ref, upi_txn_id, and order_id are required'
        }), 400

    # Find transaction
    transaction = Transaction.query.filter_by(
        upi_txn_ref=upi_txn_ref,
        order_id=order_id
    ).first()

    if not transaction:
        return jsonify({'success': False, 'message': 'Transaction not found'}), 404

    # Prevent replay
    if transaction.status == 'success':
        return jsonify({
            'success': True,
            'message': 'Payment already verified',
            'data': {'transaction': transaction.to_dict()}
        }), 200

    # Update transaction with UPI details
    transaction.upi_txn_id = upi_txn_id
    transaction.status = 'success'

    # Update order status: pending_payment → confirmed
    order = Order.query.get(order_id)
    if order and order.can_transition_to('confirmed'):
        order.status = 'confirmed'

    db.session.commit()

    current_app.logger.info(
        f'UPI Payment verified for order {order_id}: ₹{transaction.amount} '
        f'(UPI txn: {upi_txn_id})'
    )

    return jsonify({
        'success': True,
        'message': 'Payment verified successfully',
        'data': {
            'transaction': transaction.to_dict(),
            'order_status': order.status if order else None,
        }
    }), 200


@payments_bp.route('/<int:order_id>', methods=['GET'])
@firebase_token_required
def get_payment_status(order_id):
    """Get payment status for an order."""
    user = g.current_user
    order = Order.query.get(order_id)

    if not order:
        return jsonify({'success': False, 'message': 'Order not found'}), 404

    if order.buyer_id != user.id and order.farmer_id != user.id and user.role != 'admin':
        return jsonify({'success': False, 'message': 'Access denied'}), 403

    transaction = Transaction.query.filter_by(order_id=order_id).first()

    if not transaction:
        return jsonify({
            'success': True,
            'data': {'payment_status': 'not_initiated', 'transaction': None}
        }), 200

    return jsonify({
        'success': True,
        'data': {
            'payment_status': transaction.status,
            'transaction': transaction.to_dict(),
        }
    }), 200
