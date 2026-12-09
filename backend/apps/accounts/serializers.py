from django.contrib.auth import get_user_model, authenticate
from rest_framework import serializers
from .models import StudentProfile, StudentFamilyDetails

User = get_user_model()


# ---------------------------------------------------------------------------
# StudentProfile serializer
# ---------------------------------------------------------------------------
class StudentProfileSerializer(serializers.ModelSerializer):
    """
    Serializes the StudentProfile model.
    """

    class Meta:
        model = StudentProfile
        fields = ["id", "created_at", "updated_at"]
        read_only_fields = fields


class StudentFamilyDetailsSerializer(serializers.ModelSerializer):
    """
    Serializes family details for a student.
    """

    class Meta:
        model = StudentFamilyDetails
        fields = [
            "father_name",
            "mother_name",
            "guardian_name",
            "father_occupation",
            "mother_occupation",
            "guardian_occupation",
            "father_mobile",
            "mother_mobile",
            "guardian_mobile",
            "parent_email",
            "alternate_parent_email",
            "emergency_contact_name",
            "emergency_contact_relationship",
            "parent_address",
            "guardian_address",
        ]
        read_only_fields = fields


class StudentProfileDetailSerializer(serializers.ModelSerializer):
    """
    Detailed StudentProfile serializer for GET /api/students/me/.
    Combines User + Profile + Family Details into a single clean dictionary.
    """

    admission_number = serializers.CharField(source="user.admission_number", read_only=True)
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    first_name = serializers.CharField(source="user.first_name", read_only=True)
    last_name = serializers.CharField(source="user.last_name", read_only=True)
    email = serializers.CharField(source="user.email", read_only=True)
    profile_photo = serializers.SerializerMethodField()
    family_details = StudentFamilyDetailsSerializer(read_only=True)

    class Meta:
        model = StudentProfile
        fields = [
            "id",
            "admission_number",
            "full_name",
            "first_name",
            "last_name",
            "email",
            "student_id",
            "application_number",
            "roll_number",
            "class_name",
            "section",
            "academic_year",
            "batch",
            "date_of_birth",
            "gender",
            "blood_group",
            "date_of_admission",
            "student_status",
            "school_name",
            "course_program",
            "medium_of_instruction",
            "profile_photo",
            # Communication fields
            "personal_email",
            "student_mobile",
            "alternate_mobile",
            "permanent_address",
            "current_address",
            "city",
            "state",
            "country",
            "pincode",
            "emergency_contact_number",
            # School & Other fields
            "previous_school",
            "previous_class",
            "tc_number",
            "admission_category",
            "student_type",
            "transport_route",
            "bus_number",
            "house_team",
            "class_teacher",
            "languages_known",
            "nationality",
            "mother_tongue",
            "library_id",
            "fee_category",
            "scholarship_status",
            "special_category",
            "remarks",
            # Legacy fallback fields
            "parent_name",
            "parent_contact",
            "address",
            # Nested Family details
            "family_details",
        ]
        read_only_fields = fields

    def get_profile_photo(self, obj):
        if obj.profile_photo:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.profile_photo.url)
            return obj.profile_photo.url
        return None


# ---------------------------------------------------------------------------
# Authenticated user serializer (GET /api/auth/me/)
# ---------------------------------------------------------------------------
class UserMeSerializer(serializers.ModelSerializer):
    """
    Serializes the currently authenticated user.
    Password and sensitive internal fields are NEVER included.
    """

    full_name = serializers.CharField(read_only=True)
    student_profile = StudentProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "admission_number",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "role",
            "is_active",
            "last_login",
            "date_joined",
            "student_profile",
        ]
        read_only_fields = fields


# ---------------------------------------------------------------------------
# Login serializer — validates credentials, returns tokens + user info
# ---------------------------------------------------------------------------
class LoginSerializer(serializers.Serializer):
    admission_number = serializers.CharField(
        max_length=50,
        required=True,
        error_messages={
            "required": "Admission number is required.",
            "blank": "Admission number cannot be blank.",
        },
    )
    password = serializers.CharField(
        write_only=True,
        required=True,
        style={"input_type": "password"},
        error_messages={
            "required": "Password is required.",
            "blank": "Password cannot be blank.",
        },
    )

    def validate(self, attrs):
        admission_number = attrs.get("admission_number", "").strip()
        password = attrs.get("password", "")

        if not admission_number:
            raise serializers.ValidationError(
                {"admission_number": "Admission number is required."}
            )
        if not password:
            raise serializers.ValidationError({"password": "Password is required."})

        user = authenticate(
            request=self.context.get("request"),
            admission_number=admission_number,
            password=password,
        )

        if not user:
            raise serializers.ValidationError(
                "Invalid admission number or password. Please try again."
            )

        if not user.is_active:
            raise serializers.ValidationError(
                "Your account has been deactivated. Please contact the administrator."
            )

        attrs["user"] = user
        return attrs


# ---------------------------------------------------------------------------
# Token response serializer (used in login response)
# ---------------------------------------------------------------------------
class TokenResponseSerializer(serializers.Serializer):
    access = serializers.CharField(read_only=True)
    refresh = serializers.CharField(read_only=True)
    user = UserMeSerializer(read_only=True)


# ---------------------------------------------------------------------------
# Logout serializer
# ---------------------------------------------------------------------------
class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(
        required=True,
        error_messages={"required": "Refresh token is required for logout."},
    )


# ---------------------------------------------------------------------------
# Change Password serializer
# ---------------------------------------------------------------------------
class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(
        required=True,
        write_only=True,
        style={"input_type": "password"},
        error_messages={
            "required": "Current password is required.",
            "blank": "Current password cannot be blank.",
        },
    )
    new_password = serializers.CharField(
        required=True,
        write_only=True,
        min_length=6,
        style={"input_type": "password"},
        error_messages={
            "required": "New password is required.",
            "blank": "New password cannot be blank.",
            "min_length": "New password must be at least 6 characters long.",
        },
    )
    confirm_new_password = serializers.CharField(
        required=True,
        write_only=True,
        style={"input_type": "password"},
        error_messages={
            "required": "Please confirm your new password.",
            "blank": "Please confirm your new password.",
        },
    )

    def validate(self, attrs):
        user = self.context.get("request").user
        current_password = attrs.get("current_password")
        new_password = attrs.get("new_password")
        confirm_new_password = attrs.get("confirm_new_password")

        if not user.check_password(current_password):
            raise serializers.ValidationError({"current_password": "Current password is incorrect."})

        if new_password != confirm_new_password:
            raise serializers.ValidationError({"confirm_new_password": "New password and confirmation do not match."})

        if current_password == new_password:
            raise serializers.ValidationError({"new_password": "New password cannot be the same as the current password."})

        return attrs

