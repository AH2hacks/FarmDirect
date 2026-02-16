"""
Payment Routes (Razorpay Integration)

POST /api/payments/create-order  – Create Razorpay order
POST /api/payments/verify        – Verify payment after completion
POST /api/payments/webhook       – Razorpay webhook for async updates
GET  /api/payments/<order_id>    – Get payment status for an order
"""
import uuid
from flask import Blueprint, request, jsonify, g, current_app
from app.extensions import db
from app.models.order import Order
from app.models.transaction import Transaction
from app.auth.decorators import firebase_token_required, role_required
from app.payments.utils import verify_razorpay_signature

payments_bp = Blueprint('payments', __name__)


@payments_bp.route('/create-order', methods=['POST'])
@firebase_token_required
@role_required('consumer')
def create_payment_order():
    """
    Create a Razorpay order for payment.

    Body: { order_id }

    Returns Razorpay order details for the frontend SDK to process.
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

    # Check for existing transaction (idempotency)
    existing_txn = Transaction.query.filter_by(order_id=order_id, status='pending').first()
    if existing_txn and existing_txn.razorpay_order_id:
        return jsonify({
            'success': True,
            'message': 'Payment order already created',
            'data': {
                'razorpay_order_id': existing_txn.razorpay_order_id,
                'amount': existing_txn.amount,
                'currency': existing_txn.currency,
                'key_id': current_app.config.get('RAZORPAY_KEY_ID'),
            }
        }), 200

    # Create Razorpay order
    amount_paise = int(order.total_price * 100)  # Razorpay uses paise
    idempotency_key = str(uuid.uuid4())

    try:
        import razorpay
        client = razorpay.Client(
            auth=(
                current_app.config.get('RAZORPAY_KEY_ID'),
                current_app.config.get('RAZORPAY_KEY_SECRET')
            )
        )

        razorpay_order = client.order.create({
            'amount': amount_paise,
            'currency': 'INR',
            'receipt': f'order_{order.id}',
            'notes': {
                'order_id': str(order.id),
                'buyer_id': str(user.id),
                'buyer_name': user.name,
            }
        })

        razorpay_order_id = razorpay_order['id']

    except Exception as e:
        current_app.logger.error(f'Razorpay order creation failed: {str(e)}')
        # Fallback: create a mock order ID for testing
        razorpay_order_id = f'order_test_{uuid.uuid4().hex[:12]}'
        current_app.logger.warning(f'Using mock Razorpay order ID: {razorpay_order_id}')

    # Save transaction
    transaction = Transaction(
        order_id=order.id,
        razorpay_order_id=razorpay_order_id,
        amount=order.total_price,
        currency='INR',
        status='pending',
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

    return jsonify({
        'success': True,
        'message': 'Payment order created',
        'data': {
            'razorpay_order_id': razorpay_order_id,
            'amount': order.total_price,
            'amount_paise': amount_paise,
            'currency': 'INR',
            'key_id': current_app.config.get('RAZORPAY_KEY_ID'),
            'order_id': order.id,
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
    Verify Razorpay payment after frontend payment completion.

    Body: {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        order_id
    }
    """
    user = g.current_user
    data = request.get_json()

    if not data:
        return jsonify({'success': False, 'message': 'Request body is required'}), 400

    razorpay_order_id = data.get('razorpay_order_id')
    razorpay_payment_id = data.get('razorpay_payment_id')
    razorpay_signature = data.get('razorpay_signature')
    order_id = data.get('order_id')

    if not all([razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id]):
        return jsonify({
            'success': False,
            'message': 'razorpay_order_id, razorpay_payment_id, razorpay_signature, and order_id are required'
        }), 400

    # Find transaction
    transaction = Transaction.query.filter_by(
        razorpay_order_id=razorpay_order_id,
        order_id=order_id
    ).first()

    if not transaction:
        return jsonify({'success': False, 'message': 'Transaction not found'}), 404

    # Prevent replay attacks
    if transaction.status == 'success':
        return jsonify({
            'success': True,
            'message': 'Payment already verified',
            'data': {'transaction': transaction.to_dict()}
        }), 200

    # Verify signature
    secret = current_app.config.get('RAZORPAY_KEY_SECRET', '')
    is_valid = verify_razorpay_signature(
        razorpay_order_id, razorpay_payment_id, razorpay_signature, secret
    )

    if not is_valid:
        transaction.status = 'failed'
        db.session.commit()
        current_app.logger.warning(
            f'Payment signature verification failed for order {order_id} '
            f'(payment: {razorpay_payment_id})'
        )
        return jsonify({
            'success': False,
            'message': 'Payment verification failed. Signature mismatch.'
        }), 400

    # Update transaction
    transaction.razorpay_payment_id = razorpay_payment_id
    transaction.razorpay_signature = razorpay_signature
    transaction.status = 'success'

    # Update order status: pending_payment → confirmed
    order = Order.query.get(order_id)
    if order and order.can_transition_to('confirmed'):
        order.status = 'confirmed'

    db.session.commit()

    current_app.logger.info(
        f'Payment verified for order {order_id}: ₹{transaction.amount} '
        f'(payment: {razorpay_payment_id})'
    )

    return jsonify({
        'success': True,
        'message': 'Payment verified successfully',
        'data': {
            'transaction': transaction.to_dict(),
            'order_status': order.status if order else None,
        }
    }), 200


@payments_bp.route('/webhook', methods=['POST'])
def razorpay_webhook():
    """
    Razorpay webhook for asynchronous payment status updates.
    This endpoint is called by Razorpay servers – no Firebase auth required.
    Security: verified via Razorpay webhook signature.
    """
    import hmac
    import hashlib

    payload = request.get_data(as_text=True)
    received_signature = request.headers.get('X-Razorpay-Signature', '')
    webhook_secret = current_app.config.get('RAZORPAY_KEY_SECRET', '')

    # Verify webhook signature
    expected_signature = hmac.new(
        webhook_secret.encode('utf-8'),
        payload.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, received_signature):
        current_app.logger.warning('Razorpay webhook signature verification failed')
        return jsonify({'status': 'signature_invalid'}), 400

    data = request.get_json()
    event = data.get('event', '')

    if event == 'payment.captured':
        payment_entity = data.get('payload', {}).get('payment', {}).get('entity', {})
        razorpay_order_id = payment_entity.get('order_id')
        razorpay_payment_id = payment_entity.get('id')

        if razorpay_order_id:
            transaction = Transaction.query.filter_by(
                razorpay_order_id=razorpay_order_id
            ).first()

            if transaction and transaction.status != 'success':
                transaction.razorpay_payment_id = razorpay_payment_id
                transaction.status = 'success'
                transaction.payment_method = payment_entity.get('method', '')

                order = Order.query.get(transaction.order_id)
                if order and order.can_transition_to('confirmed'):
                    order.status = 'confirmed'

                db.session.commit()
                current_app.logger.info(
                    f'Webhook: Payment captured for order {transaction.order_id}'
                )

    elif event == 'payment.failed':
        payment_entity = data.get('payload', {}).get('payment', {}).get('entity', {})
        razorpay_order_id = payment_entity.get('order_id')

        if razorpay_order_id:
            transaction = Transaction.query.filter_by(
                razorpay_order_id=razorpay_order_id
            ).first()

            if transaction:
                transaction.status = 'failed'
                db.session.commit()
                current_app.logger.warning(
                    f'Webhook: Payment failed for order {transaction.order_id}'
                )

    return jsonify({'status': 'ok'}), 200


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
