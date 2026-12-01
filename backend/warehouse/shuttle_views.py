
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Shuttle
from .shuttle_serializers import ShuttleSerializer


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_shuttle_status(request):

    shuttle = Shuttle.objects.first()

    if shuttle is None:
        return Response({
            "success": False,
            "message": "No shuttle information is available."
        }, status=status.HTTP_404_NOT_FOUND)

    serializer = ShuttleSerializer(shuttle)

    return Response({
        "success": True,
        "shuttle": serializer.data
    })
