
from rest_framework import serializers
from .models import Shuttle


class ShuttleSerializer(serializers.ModelSerializer):

    class Meta:
        model = Shuttle
        fields = [
            "id",
            "identifier",
            "status",
            "battery_percentage",
            "last_updated",
        ]
        read_only_fields = fields
