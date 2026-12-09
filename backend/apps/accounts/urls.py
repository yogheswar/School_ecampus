from django.urls import path
from .views import LoginView, MeView, LogoutView, TokenRefreshView, ChangePasswordView

app_name = "accounts"

urlpatterns = [
    # POST  /api/auth/login/            — authenticate with admission_number + password
    path("login/", LoginView.as_view(), name="login"),

    # POST  /api/auth/refresh/          — get a new access token from a refresh token
    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # GET   /api/auth/me/               — return the authenticated user's profile
    path("me/", MeView.as_view(), name="me"),

    # POST  /api/auth/logout/           — blacklist the refresh token
    path("logout/", LogoutView.as_view(), name="logout"),

    # POST  /api/auth/change-password/  — change password for authenticated user
    path("change-password/", ChangePasswordView.as_view(), name="change_password"),
]

