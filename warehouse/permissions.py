from rest_framework.permissions import BasePermission
from .models import UserProfile

class HasRole(BasePermission):
    allowed_roles = []

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        try:
            return user.profile.role in self.allowed_roles
        except UserProfile.DoesNotExist:
         return False


class IsAdmin(HasRole):
    allowed_roles = ["ADMIN"]


class IsAuditor(HasRole):
    allowed_roles = ["AUDITOR"]


class IsTechnician(HasRole):
    allowed_roles = ["TECHNICIAN"]


class IsAdminOrTechnician(HasRole):
    allowed_roles = ["ADMIN", "TECHNICIAN"]


class IsAdminOrAuditor(HasRole):
    allowed_roles = ["ADMIN", "AUDITOR"]