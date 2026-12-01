
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.conf import settings


class WarehouseLocation(models.Model):

    code = models.CharField(max_length=2, unique=True)
    row = models.PositiveSmallIntegerField()
    column = models.PositiveSmallIntegerField()
    is_transfer_point = models.BooleanField(default=False)

    def __str__(self):
        return self.code


class Pallet(models.Model):

    pallet_number = models.CharField(max_length=50, unique=True)
    barcode = models.CharField(max_length=100, unique=True)
    product_name = models.CharField(max_length=200)

    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1)]
    )

    location = models.OneToOneField(
        WarehouseLocation,
        on_delete=models.PROTECT,
        related_name="pallet"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.pallet_number


class StockMovement(models.Model):

    class MovementType(models.TextChoices):
        LOAD = "LOAD", "Load"
        UNLOAD = "UNLOAD", "Unload"

    pallet_number = models.CharField(max_length=50)
    barcode = models.CharField(max_length=100)
    product_name = models.CharField(max_length=200)
    quantity = models.PositiveIntegerField()
    location_code = models.CharField(max_length=2)

    movement_type = models.CharField(
        max_length=10,
        choices=MovementType.choices
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.pallet_number} - {self.movement_type}"


class UserProfile(models.Model):

    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        AUDITOR = "AUDITOR", "Auditor"
        TECHNICIAN = "TECHNICIAN", "Technician"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile"
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.TECHNICIAN
    )

    def __str__(self):
        return f"{self.user.username} - {self.role}"


class Shuttle(models.Model):

    class ShuttleStatus(models.TextChoices):
        IDLE = "IDLE", "Idle"
        MOVING = "MOVING", "Moving"
        CHARGING = "CHARGING", "Charging"
        MAINTENANCE = "MAINTENANCE", "Maintenance"

    identifier = models.CharField(max_length=50, unique=True)

    status = models.CharField(
        max_length=20,
        choices=ShuttleStatus.choices,
        default=ShuttleStatus.IDLE
    )

    battery_percentage = models.PositiveSmallIntegerField(
        default=100,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100)
        ]
    )

    last_updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.identifier


class DailyOccupancySnapshot(models.Model):

    snapshot_date = models.DateField(unique=True)

    occupied_count = models.PositiveSmallIntegerField()

    free_count = models.PositiveSmallIntegerField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.snapshot_date} - Occupied: {self.occupied_count}, Free: {self.free_count}"
