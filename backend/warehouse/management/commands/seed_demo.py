
import os

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from warehouse.models import (
    WarehouseLocation,
    UserProfile,
    Shuttle,
    DailyOccupancySnapshot,
)
from warehouse.management.commands.seed_occupancy_history import (
    Command as OccupancyHistoryCommand,
)


class Command(BaseCommand):
    help = "Initialize warehouse demo data."

    @transaction.atomic
    def handle(self, *args, **options):

        self.stdout.write("Creating warehouse locations...")

        for row in range(1, 6):
            for column_number, column_letter in enumerate("ABCDE", start=1):
                code = f"{column_letter}{row}"

                WarehouseLocation.objects.update_or_create(
                    code=code,
                    defaults={
                        "row": row,
                        "column": column_number,
                        "is_transfer_point": code == "A1",
                    },
                )

        self.stdout.write(self.style.SUCCESS("25 locations ready."))

        demo_users = [
            ("EVAL_ADMIN_USERNAME", "EVAL_ADMIN_PASSWORD", "ADMIN"),
            ("EVAL_AUDITOR_USERNAME", "EVAL_AUDITOR_PASSWORD", "AUDITOR"),
            ("EVAL_TECHNICIAN_USERNAME", "EVAL_TECHNICIAN_PASSWORD", "TECHNICIAN"),
        ]

        self.stdout.write("Creating demo users...")

        for username_env, password_env, role in demo_users:
            username = os.environ.get(username_env)
            password = os.environ.get(password_env)

            if not username or not password:
                raise CommandError(
                    f"Set {username_env} and {password_env} environment variables."
                )

            if not 12 <= len(password) <= 128 or any(c.isspace() for c in password):
                raise CommandError(
                    f"{password_env} must contain 12-128 characters without whitespace."
                )

            user, created = User.objects.get_or_create(
                username=username,
            )

            if created:
                user.set_password(password)
                user.save()

            else:
                # Keep the supplied demo credentials usable on repeated runs.
                user.set_password(password)
                user.is_active = True
                user.save(update_fields=["password", "is_active"])

            UserProfile.objects.update_or_create(
                user=user,
                defaults={"role": role},
            )

        self.stdout.write(self.style.SUCCESS("Demo users ready."))

        self.stdout.write("Creating shuttle...")

        Shuttle.objects.get_or_create(
            identifier="SHUTTLE-001",
            defaults={
                "status": "IDLE",
                "battery_percentage": 95,
            },
        )

        self.stdout.write(self.style.SUCCESS("Shuttle ready."))

        self.stdout.write("Creating occupancy history...")

        OccupancyHistoryCommand().handle()

        self.stdout.write(
            self.style.SUCCESS("Demo database initialization completed.")
        )
