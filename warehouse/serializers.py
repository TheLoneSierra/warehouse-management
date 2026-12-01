
from rest_framework import serializers
from .models import WarehouseLocation, Pallet


class PalletDetailsSerializer(serializers.ModelSerializer):

    class Meta:
        model = Pallet
        fields = [
            "pallet_number",
            "barcode",
            "product_name",
            "quantity",
        ]


class WarehouseLocationSerializer(serializers.ModelSerializer):

    occupied = serializers.SerializerMethodField()
    pallet = serializers.SerializerMethodField()

    class Meta:
        model = WarehouseLocation
        fields = [
            "id",
            "code",
            "row",
            "column",
            "is_transfer_point",
            "occupied",
            "pallet",
        ]

    def get_occupied(self, obj):
        return hasattr(obj, "pallet")

    def get_pallet(self, obj):
        try:
            return PalletDetailsSerializer(obj.pallet).data
        except Pallet.DoesNotExist:
            return None


class PalletLoadSerializer(serializers.Serializer):

    pallet_number = serializers.CharField(max_length=50)
    barcode = serializers.CharField(max_length=100)
    product_name = serializers.CharField(max_length=200)
    quantity = serializers.IntegerField(min_value=1)
    destination_code = serializers.CharField(max_length=2)
