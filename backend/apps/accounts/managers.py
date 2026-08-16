from django.contrib.auth.models import BaseUserManager


class CustomUserManager(BaseUserManager):
    """
    Custom manager for CustomUser.
    Authenticates users by admission_number instead of username.
    """

    def create_user(self, admission_number, password=None, **extra_fields):
        if not admission_number:
            raise ValueError("Admission number is required.")
        admission_number = admission_number.strip().upper()
        user = self.model(admission_number=admission_number, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, admission_number, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", "ADMIN")

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(admission_number, password, **extra_fields)
