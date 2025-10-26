from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from rest_framework.views import APIView
import pandas as pd

from .models import Quote, Part, QuoteLineItem, CsvResult
from .serializers import (
    QuoteSerializer,
    PartSerializer,
    QuoteLineItemSerializer,
    CsvResultSerializer,
    CsvUploadSerializer,
)
from .tasks import process_csv_file


class PartViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Part model.
    Provides CRUD operations for parts.
    """

    queryset = Part.objects.all()
    serializer_class = PartSerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["stock_code"]
    search_fields = ["stock_code"]
    ordering_fields = ["created_at", "stock_code"]
    ordering = ["stock_code"]


class QuoteViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Quote model.
    Provides CRUD operations for quotes.
    """

    queryset = Quote.objects.all()
    serializer_class = QuoteSerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["status"]
    search_fields = ["name"]
    ordering_fields = ["created_at", "name"]
    ordering = ["-created_at"]


class QuoteLineItemViewSet(viewsets.ModelViewSet):
    """
    ViewSet for QuoteLineItem model.
    Provides CRUD operations for quote line items.
    """

    queryset = QuoteLineItem.objects.all()
    serializer_class = QuoteLineItemSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ["quote", "part"]
    ordering_fields = ["created_at", "price"]
    ordering = ["quote", "id"]


class CsvResultViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for CsvResult model.
    Provides read-only access to CSV processing results.
    Supports filtering by stock_code, file_uploaded, and date range.
    """

    queryset = CsvResult.objects.all()
    serializer_class = CsvResultSerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["file_uploaded"]
    search_fields = ["stock_code"]
    ordering_fields = ["created_at", "quotes_found", "total_price", "avg_price"]
    ordering = ["-created_at"]

    def get_queryset(self):
        """
        Optionally filter by date range.
        """
        queryset = self.queryset

        # Filter by date range
        start_date = self.request.query_params.get("start_date", None)
        end_date = self.request.query_params.get("end_date", None)

        if start_date:
            queryset = queryset.filter(created_at__gte=start_date)
        if end_date:
            queryset = queryset.filter(created_at__lte=end_date)

        return queryset


class UploadCsvViewSet(viewsets.ViewSet):
    """
    ViewSet for uploading CSV files.
    Supports POST /upload-csv/ via the create action.
    """

    parser_classes = [MultiPartParser, FormParser]

    def create(self, request):
        """Handle CSV file upload."""
        serializer = CsvUploadSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        uploaded_file = serializer.validated_data["file"]

        # Save file temporarily
        file_name = uploaded_file.name
        file_path = default_storage.save(
            f"temp/{file_name}", ContentFile(uploaded_file.read())
        )
        full_path = default_storage.path(file_path)

        try:
            # Validate CSV has stock_code column
            df = pd.read_csv(full_path)

            if "stock_code" not in df.columns:
                # Delete the temporary file
                default_storage.delete(file_path)
                return Response(
                    {"error": 'CSV file must contain a "stock_code" column.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Trigger Celery task
            task = process_csv_file.delay(full_path, file_name)

            return Response(
                {
                    "message": "CSV file uploaded successfully. Processing started.",
                    "task_id": task.id,
                    "file_name": file_name,
                },
                status=status.HTTP_202_ACCEPTED,
            )

        except Exception as e:
            # Delete the temporary file if validation fails
            if default_storage.exists(file_path):
                default_storage.delete(file_path)

            return Response(
                {"error": f"Error processing file: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )
