from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Custom DRF exception handler.

    Normalizes error responses into a consistent format and
    prevents Django stack traces from leaking to the frontend.
    """
    response = exception_handler(exc, context)

    if response is not None:
        # Normalize response to always include 'detail' and 'code'
        error_data = {
            "success": False,
            "detail": _extract_detail(response.data),
            "code": response.status_code,
        }
        response.data = error_data

    return response


def _extract_detail(data):
    """Extract a human-readable message from DRF error data."""
    if isinstance(data, dict):
        # Check for common DRF keys
        for key in ("detail", "non_field_errors"):
            if key in data:
                val = data[key]
                if hasattr(val, "__iter__") and not isinstance(val, str):
                    return str(val[0])
                return str(val)
        # Return first field error found
        for key, val in data.items():
            if isinstance(val, list) and val:
                return f"{key}: {val[0]}"
            return str(val)
    if isinstance(data, list) and data:
        return str(data[0])
    return str(data)
