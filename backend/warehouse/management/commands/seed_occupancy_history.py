
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from warehouse.models import (
    WarehouseLocation,
    Pallet,
    DailyOccupancySnapshot,
)


class Command(BaseCommand):
    help = "Create reproducible seven-day warehouse occupancy history."

    def handle(self, *args, **options):
        today = timezone.localdate()

        total_locations = WarehouseLocation.objects.filter(
            is_transfer_point=False
        ).count()

        if total_locations == 0:
            self.stdout.write(
                self.style.ERROR("No warehouse storage locations found.")
            )
            return

        current_occupied = Pallet.objects.filter(
            location__is_transfer_point=False
        ).count()

        # Generate six sample historical days.
        sample_occupancy = [3, 4, 2, 5, 3, 2]

        for days_ago, occupied in enumerate(
            reversed(sample_occupancy), start=1
        ):
            snapshot_date = today - timedelta(days=days_ago)

            occupied = min(occupied, total_locations)
            free = total_locations - occupied

            DailyOccupancySnapshot.objects.update_or_create(
                snapshot_date=snapshot_date,
                defaults={
                    "occupied_count": occupied,
                    "free_count": free,
                }
            )

        # Today's values must always reflect the real database.
        DailyOccupancySnapshot.objects.update_or_create(
            snapshot_date=today,
            defaults={
                "occupied_count": current_occupied,
                "free_count": total_locations - current_occupied,
            }
        )

        self.stdout.write(
            self.style.SUCCESS(
                "Seven-day occupancy history created successfully."
            )
        )
