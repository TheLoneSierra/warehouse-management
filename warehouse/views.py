
from django.db import transaction, IntegrityError
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import WarehouseLocation, Pallet, StockMovement
from .serializers import (
    WarehouseLocationSerializer,
    PalletLoadSerializer,
    PalletDetailsSerializer,
)
from .permissions import IsAdminOrTechnician


@api_view(["GET"])
def health_check(request):
    return Response({
        "success": True,
        "message": "Warehouse API is working!",
        "application": "Warehouse Management System"
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_locations(request):
    locations = WarehouseLocation.objects.all().order_by("row", "column")

    serializer = WarehouseLocationSerializer(
        locations,
        many=True
    )

    return Response({
        "success": True,
        "count": len(serializer.data),
        "locations": serializer.data
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_location_details(request, location_code):
    try:
        location = WarehouseLocation.objects.get(code=location_code)

        try:
            pallet = location.pallet
            pallet_data = PalletDetailsSerializer(pallet).data
            occupied = True
        except Pallet.DoesNotExist:
            pallet_data = None
            occupied = False

        return Response({
            "success": True,
            "location": location.code,
            "is_transfer_point": location.is_transfer_point,
            "occupied": occupied,
            "pallet": pallet_data
        })

    except WarehouseLocation.DoesNotExist:
        return Response({
            "success": False,
            "message": "Warehouse location does not exist."
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(["POST"])
@permission_classes([IsAdminOrTechnician])
def load_pallet(request):
    serializer = PalletLoadSerializer(data=request.data)

    if not serializer.is_valid():
        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data

    try:
        with transaction.atomic():
            location = WarehouseLocation.objects.select_for_update().get(
                code=data["destination_code"]
            )

            if location.is_transfer_point:
                return Response({
                    "success": False,
                    "message": "Cannot store pallets at transfer point A1."
                }, status=status.HTTP_400_BAD_REQUEST)

            if Pallet.objects.filter(location=location).exists():
                return Response({
                    "success": False,
                    "message": "This storage location is already occupied."
                }, status=status.HTTP_409_CONFLICT)

            if Pallet.objects.filter(
                pallet_number=data["pallet_number"]
            ).exists():
                return Response({
                    "success": False,
                    "message": "Pallet number already exists."
                }, status=status.HTTP_409_CONFLICT)

            if Pallet.objects.filter(barcode=data["barcode"]).exists():
                return Response({
                    "success": False,
                    "message": "Barcode already exists."
                }, status=status.HTTP_409_CONFLICT)

            pallet = Pallet.objects.create(
                pallet_number=data["pallet_number"],
                barcode=data["barcode"],
                product_name=data["product_name"],
                quantity=data["quantity"],
                location=location
            )

            StockMovement.objects.create(
                pallet_number=pallet.pallet_number,
                barcode=pallet.barcode,
                product_name=pallet.product_name,
                quantity=pallet.quantity,
                location_code=location.code,
                movement_type=StockMovement.MovementType.LOAD
            )

    except WarehouseLocation.DoesNotExist:
        return Response({
            "success": False,
            "message": "Destination location does not exist."
        }, status=status.HTTP_404_NOT_FOUND)

    except IntegrityError:
        return Response({
            "success": False,
            "message": "A conflicting pallet or location already exists."
        }, status=status.HTTP_409_CONFLICT)

    return Response({
        "success": True,
        "message": "Pallet loaded successfully.",
        "pallet": {
            "pallet_number": pallet.pallet_number,
            "barcode": pallet.barcode,
            "product_name": pallet.product_name,
            "quantity": pallet.quantity,
            "location": location.code
        }
    }, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAdminOrTechnician])
def unload_pallet(request, location_code):
    try:
        with transaction.atomic():
            location = WarehouseLocation.objects.get(code=location_code)

            if location.is_transfer_point:
                return Response({
                    "success": False,
                    "message": "A1 is a transfer point, not a storage location."
                }, status=status.HTTP_400_BAD_REQUEST)

            pallet = Pallet.objects.select_for_update().get(
                location=location
            )

            StockMovement.objects.create(
                pallet_number=pallet.pallet_number,
                barcode=pallet.barcode,
                product_name=pallet.product_name,
                quantity=pallet.quantity,
                location_code=location.code,
                movement_type=StockMovement.MovementType.UNLOAD
            )

            unloaded_pallet = {
                "pallet_number": pallet.pallet_number,
                "barcode": pallet.barcode,
                "product_name": pallet.product_name,
                "quantity": pallet.quantity,
                "previous_location": location.code
            }

            pallet.delete()

    except WarehouseLocation.DoesNotExist:
        return Response({
            "success": False,
            "message": "Warehouse location does not exist."
        }, status=status.HTTP_404_NOT_FOUND)

    except Pallet.DoesNotExist:
        return Response({
            "success": False,
            "message": "No pallet found at this location."
        }, status=status.HTTP_404_NOT_FOUND)

    return Response({
        "success": True,
        "message": "Pallet unloaded successfully.",
        "unloaded_pallet": unloaded_pallet
    }, status=status.HTTP_200_OK)
