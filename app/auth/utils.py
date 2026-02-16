"""
Auth utilities – validation helpers.
"""
import re


def validate_email(email):
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None


def validate_role(role):
    """Validate user role."""
    valid_roles = ['farmer', 'consumer', 'admin']
    return role in valid_roles


def validate_language(language):
    """Validate supported language code."""
    supported = ['en', 'hi', 'ta', 'ml', 'kn', 'te']
    return language in supported
