from rest_framework.permissions import BasePermission


class IsStudent(BasePermission):
    """
    Grants access only to authenticated users with the STUDENT role.

    Extensible pattern: future modules can define IsTeacher, IsAdmin,
    or IsTeacherOrAdmin without changing this class.
    """

    message = "Access restricted to students only."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "STUDENT"
        )


class IsTeacher(BasePermission):
    """Grants access only to authenticated TEACHER users. (Future module)"""

    message = "Access restricted to teachers only."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "TEACHER"
        )


class IsAdminUser(BasePermission):
    """Grants access only to authenticated ADMIN users. (Future module)"""

    message = "Access restricted to administrators only."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "ADMIN"
        )


class IsStudentOrTeacher(BasePermission):
    """Grants access to STUDENT or TEACHER roles. (Future module)"""

    message = "Access restricted to students and teachers."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ("STUDENT", "TEACHER")
        )
