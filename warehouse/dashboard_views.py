
from datetime import timedelta

from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import WarehouseLocation, Pallet, DailyOccupancySnapshot
from .permissions import IsAdminOrAuditor


@api_view(["GET"])
@permission_classes([IsAdminOrAuditor])
def auditor_dashboard(request):

    # Exclude A1 because it is a transfer point, not storage.
    total_locations = WarehouseLocation.objects.filter(
        is_transfer_point=False
    ).count()

    occupied_count = Pallet.objects.filter(
        location__is_transfer_point=False
    ).count()

    free_count = total_locations - occupied_count

    # Refresh today's snapshot using actual current database values.
    today = timezone.localdate()

    DailyOccupancySnapshot.objects.update_or_create(
        snapshot_date=today,
        defaults={
            "occupied_count": occupied_count,
            "free_count": free_count
        }
    )

    # Retrieve the latest seven calendar days, including today.
    start_date = today - timedelta(days=6)

    history = DailyOccupancySnapshot.objects.filter(
        snapshot_date__gte=start_date,
        snapshot_date__lte=today
    ).order_by("snapshot_date")

    history_data = [
        {
            "date": snapshot.snapshot_date.isoformat(),
            "occupied_count": snapshot.occupied_count,
            "free_count": snapshot.free_count
        }
        for snapshot in history
    ]

    return Response({
        "success": True,
        "current_stats": {
            "total_locations": total_locations,
            "occupied_count": occupied_count,
            "free_count": free_count,
            "occupancy_percentage": round(
                (occupied_count / total_locations) * 100, 2
            ) if total_locations else 0
        },
        "seven_day_history": history_data
    })
