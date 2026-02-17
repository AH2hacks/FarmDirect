"""
Payment utilities for UPI-based payment processing.
"""
import hmac
import hashlib
import uuid


def generate_upi_transaction_id():
    """Generate a unique UPI transaction reference ID."""
    return f"FD{uuid.uuid4().hex[:12].upper()}"


def generate_upi_deep_link(payee_vpa, payee_name, amount, txn_ref, note="FarmDirect Payment"):
    """
    Generate a UPI deep link for payment.

    This creates a standard UPI intent URL that works with all UPI apps
    (Google Pay, PhonePe, Paytm, BHIM, etc.)

    Args:
        payee_vpa: Merchant UPI VPA (e.g., farmdirect@upi)
        payee_name: Display name of merchant
        amount: Amount in INR
        txn_ref: Transaction reference
        note: Payment note/description

    Returns:
        str: UPI deep link URL
    """
    import urllib.parse

    params = {
        'pa': payee_vpa,
        'pn': payee_name,
        'am': f"{amount:.2f}",
        'cu': 'INR',
        'tr': txn_ref,
        'tn': note,
    }

    query_string = urllib.parse.urlencode(params)
    return f"upi://pay?{query_string}"


def verify_upi_payment_signature(txn_ref, upi_txn_id, signature, secret):
    """
    Verify UPI payment callback signature using HMAC SHA256.

    Args:
        txn_ref: Our transaction reference
        upi_txn_id: UPI transaction ID from payment app
        signature: Signature from callback
        secret: Our app secret key

    Returns:
        bool: True if signature is valid
    """
    message = f"{txn_ref}|{upi_txn_id}"
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        message.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

    return hmac.compare_digest(expected_signature, signature)
