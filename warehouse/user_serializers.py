
from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework.validators import UniqueValidator


class UserManagementSerializer(serializers.Serializer):
    """
    Used by Admin to create new Auditor and Technician accounts.
    """

    username = serializers.CharField(
        max_length=150,
        validators=[
            UniqueValidator(queryset=User.objects.all())
        ]
    )

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        required=True
    )

    role = serializers.ChoiceField(
        choices=[
            ("AUDITOR", "Auditor"),
            ("TECHNICIAN", "Technician"),
        ]
    )

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            password=validated_data["password"]
        )

        from .models import UserProfile

        UserProfile.objects.create(
            user=user,
            role=validated_data["role"]
        )

        return user


class UserListSerializer(serializers.ModelSerializer):
    """
    Used to return user information without exposing passwords.
    """

    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "is_active",
            "role",
        ]

    def get_role(self, obj):
        if hasattr(obj, "profile"):
            return obj.profile.role
        return None


class UserUpdateSerializer(serializers.Serializer):
    """
    Used by Admin to update a user's role or password.
    """

    role = serializers.ChoiceField(
        choices=[
            ("AUDITOR", "Auditor"),
            ("TECHNICIAN", "Technician"),
        ],
        required=False
    )

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        required=False
    )
