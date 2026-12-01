
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    profile = getattr(request.user, "profile", None)

    if profile is None:
        return Response(
            {"success": False, "message": "User profile not found."},
            status=404
        )

    return Response({
        "id": request.user.id,
        "username": request.user.username,
        "role": profile.role,
    })
