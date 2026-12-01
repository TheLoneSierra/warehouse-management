from django.contrib.auth.models import User
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .permissions import IsAdmin
from .models import UserProfile
from .user_serializers import (
    UserManagementSerializer,
    UserListSerializer,
    UserUpdateSerializer,
)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated, IsAdmin])
def manage_users(request):

    if request.method == "GET":
        users = User.objects.filter(
            is_superuser=False
        ).select_related("profile").order_by("id")

        serializer = UserListSerializer(users, many=True)

        return Response({
            "success": True,
            "users": serializer.data
        })

    serializer = UserManagementSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    with transaction.atomic():
        user = serializer.save()

    return Response({
        "success": True,
        "message": "User created successfully.",
        "user": UserListSerializer(user).data
    }, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated, IsAdmin])
def manage_user_detail(request, user_id):

    user = get_object_or_404(
        User.objects.select_related("profile"),
        id=user_id,
        is_superuser=False
    )

    if user.id == request.user.id:
        return Response({
            "success": False,
            "message": "You cannot modify or deactivate your own account here."
        }, status=status.HTTP_400_BAD_REQUEST)

    if request.method == "DELETE":
        user.is_active = False
        user.save(update_fields=["is_active"])

        return Response({
            "success": True,
            "message": "User access has been removed."
        })

    serializer = UserUpdateSerializer(
        data=request.data,
        partial=True
    )
    serializer.is_valid(raise_exception=True)

    data = serializer.validated_data

    if "role" in data:
        user.profile.role = data["role"]
        user.profile.save(update_fields=["role"])

    if "password" in data:
        user.set_password(data["password"])
        user.save(update_fields=["password"])

    return Response({
        "success": True,
        "message": "User updated successfully.",
        "user": UserListSerializer(user).data
    })