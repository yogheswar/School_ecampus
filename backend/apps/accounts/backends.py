from django.contrib.auth import get_user_model

User = get_user_model()


class AdmissionNumberBackend:
    """
    Custom authentication backend.

    Authenticates a user by admission_number + password.
    This backend is registered in settings.AUTHENTICATION_BACKENDS
    so Django's authenticate() call will use it automatically.
    """

    def authenticate(self, request, admission_number=None, password=None, **kwargs):
        if not admission_number or not password:
            return None

        try:
            user = User.objects.get(
                admission_number=admission_number.strip().upper()
            )
        except User.DoesNotExist:
            # Run the default password hasher to prevent timing attacks
            User().set_password(password)
            return None

        if user.check_password(password) and self.user_can_authenticate(user):
            return user

        return None

    def get_user(self, user_id):
        try:
            return User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return None

    def user_can_authenticate(self, user):
        """Only allow active users to authenticate."""
        return getattr(user, "is_active", None)
