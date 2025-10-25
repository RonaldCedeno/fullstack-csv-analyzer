from rest_framework import serializers
from .models import Quote, Part, QuoteLineItem, CsvResult


class PartSerializer(serializers.ModelSerializer):
    class Meta:
        model = Part
        fields = "__all__"
        read_only_fields = ["id", "created_at"]


class QuoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Quote
        fields = "__all__"
        read_only_fields = ["id", "created_at"]


class QuoteLineItemSerializer(serializers.ModelSerializer):
    quote_name = serializers.CharField(source="quote.name", read_only=True)
    part_stock_code = serializers.CharField(source="part.stock_code", read_only=True)

    class Meta:
        model = QuoteLineItem
        fields = [
            "id",
            "quote",
            "quote_name",
            "part",
            "part_stock_code",
            "quantity",
            "price",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class CsvResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = CsvResult
        fields = "__all__"
        read_only_fields = ["id", "created_at"]


class CsvUploadSerializer(serializers.Serializer):
    """
    Serializer for CSV file upload.
    Validates that the uploaded file is a CSV.
    """

    file = serializers.FileField()

    def validate_file(self, value):
        """
        Validate that the uploaded file is a CSV.
        """
        if not value.name.endswith(".csv"):
            raise serializers.ValidationError("Only CSV files are allowed.")

        # Check file size (max 10MB)
        if value.size > 10 * 1024 * 1024:
            raise serializers.ValidationError("File size must not exceed 10MB.")

        return value
