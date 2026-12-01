
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status

from .models import (
    WarehouseLocation,
    Pallet,
    UserProfile,
    Shuttle,
    DailyOccupancySnapshot,
)


class WarehouseAPITests(APITestCase):

    def setUp(self):
        # Create all 25 warehouse locations.
        for row in range(1, 6):
            for column_number, column_letter in enumerate("ABCDE", start=1):
                code = f"{column_letter}{row}"

                WarehouseLocation.objects.create(
                    code=code,
                    row=row,
                    column=column_number,
                    is_transfer_point=(code == "A1"),
                )

        # Create users with their roles.
        self.admin = self.create_user("test_admin", "ADMIN")
        self.auditor = self.create_user("test_auditor", "AUDITOR")
        self.technician = self.create_user("test_technician", "TECHNICIAN")

        # Create shuttle.
        Shuttle.objects.create(
            identifier="TEST-SHUTTLE",
            status="IDLE",
            battery_percentage=90,
        )

    def create_user(self, username, role):
        user = User.objects.create_user(
            username=username,
            password="TestPassword@123"
        )

        UserProfile.objects.create(
            user=user,
            role=role
        )

        return user

    def authenticate(self, user):
        response = self.client.post(
            "/api/auth/token/",
            {
                "username": user.username,
                "password": "TestPassword@123",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )

    def test_health_endpoint(self):
        response = self.client.get("/api/warehouse/health/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["success"])

    def test_jwt_login(self):
        response = self.client.post(
            "/api/auth/token/",
            {
                "username": "test_admin",
                "password": "TestPassword@123",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_locations_require_authentication(self):
        response = self.client.get("/api/warehouse/locations/")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_user_can_view_locations(self):
        self.authenticate(self.auditor)

        response = self.client.get("/api/warehouse/locations/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 25)

    def test_technician_can_load_pallet(self):
        self.authenticate(self.technician)

        response = self.client.post(
            "/api/warehouse/pallets/load/",
            {
                "pallet_number": "TEST-PALLET-001",
                "barcode": "TEST-BARCODE-001",
                "product_name": "Laptop",
                "quantity": 10,
                "destination_code": "A2",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Pallet.objects.filter(pallet_number="TEST-PALLET-001").exists()
        )

    def test_auditor_cannot_load_pallet(self):
        self.authenticate(self.auditor)

        response = self.client.post(
            "/api/warehouse/pallets/load/",
            {
                "pallet_number": "TEST-PALLET-002",
                "barcode": "TEST-BARCODE-002",
                "product_name": "Laptop",
                "quantity": 10,
                "destination_code": "A2",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_access_auditor_dashboard(self):
        self.authenticate(self.admin)

        response = self.client.get(
            "/api/warehouse/dashboard/auditor/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["current_stats"]["total_locations"], 24)

    def test_auditor_can_access_dashboard(self):
        self.authenticate(self.auditor)

        response = self.client.get(
            "/api/warehouse/dashboard/auditor/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_technician_cannot_access_auditor_dashboard(self):
        self.authenticate(self.technician)

        response = self.client.get(
            "/api/warehouse/dashboard/auditor/"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_authenticated_user_can_view_shuttle(self):
        self.authenticate(self.technician)

        response = self.client.get(
            "/api/warehouse/shuttle/status/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["shuttle"]["identifier"],
            "TEST-SHUTTLE"
        )

    def test_user_can_view_occupied_location_details(self):
        location = WarehouseLocation.objects.get(code="A2")

        Pallet.objects.create(
            pallet_number="DETAIL-PALLET-001",
            barcode="DETAIL-BARCODE-001",
            product_name="Laptop",
            quantity=5,
            location=location,
        )

        self.authenticate(self.auditor)

        response = self.client.get(
            "/api/warehouse/locations/A2/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["occupied"])
        self.assertEqual(
            response.data["pallet"]["pallet_number"],
            "DETAIL-PALLET-001"
        )

    # --------------------------------------------------
    # Additional stock operation and authorization tests
    # --------------------------------------------------

    def test_auditor_cannot_unload_pallet(self):
        location = WarehouseLocation.objects.get(code="A2")

        Pallet.objects.create(
            pallet_number="UNLOAD-001",
            barcode="UNLOAD-BARCODE-001",
            product_name="Laptop",
            quantity=5,
            location=location,
        )

        self.authenticate(self.auditor)

        response = self.client.post(
            "/api/warehouse/pallets/unload/A2/"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(
            Pallet.objects.filter(pallet_number="UNLOAD-001").exists()
        )

    def test_technician_can_unload_pallet(self):
        location = WarehouseLocation.objects.get(code="A2")

        Pallet.objects.create(
            pallet_number="UNLOAD-002",
            barcode="UNLOAD-BARCODE-002",
            product_name="Laptop",
            quantity=5,
            location=location,
        )

        self.authenticate(self.technician)

        response = self.client.post(
            "/api/warehouse/pallets/unload/A2/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(
            Pallet.objects.filter(pallet_number="UNLOAD-002").exists()
        )

    def test_admin_can_load_pallet(self):
        self.authenticate(self.admin)

        response = self.client.post(
            "/api/warehouse/pallets/load/",
            {
                "pallet_number": "ADMIN-PALLET-001",
                "barcode": "ADMIN-BARCODE-001",
                "product_name": "Monitor",
                "quantity": 5,
                "destination_code": "A2",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Pallet.objects.filter(pallet_number="ADMIN-PALLET-001").exists()
        )

    def test_admin_can_unload_pallet(self):
        location = WarehouseLocation.objects.get(code="A2")

        Pallet.objects.create(
            pallet_number="ADMIN-PALLET-002",
            barcode="ADMIN-BARCODE-002",
            product_name="Monitor",
            quantity=5,
            location=location,
        )

        self.authenticate(self.admin)

        response = self.client.post(
            "/api/warehouse/pallets/unload/A2/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(
            Pallet.objects.filter(pallet_number="ADMIN-PALLET-002").exists()
        )
