"""
Razorpay Payment utilities.
"""
import hmac
import hashlib


def verify_razorpay_signature(order_id, payment_id, signature, secret):
    """
    Verify Razorpay payment signature using HMAC SHA256.
    Prevents payment tampering.

    Args:
        order_id: Razorpay order ID
        payment_id: Razorpay payment ID
        signature: Razorpay signature from client
        secret: Razorpay key secret

    Returns:
        bool: True if signature is valid
    """
    message = f"{order_id}|{payment_id}"
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        message.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

    return hmac.compare_digest(expected_signature, signature)
