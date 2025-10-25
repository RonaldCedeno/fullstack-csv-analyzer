from celery import shared_task
from django.db.models import Sum, Avg, Count
import pandas as pd
from decimal import Decimal
import logging
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

from .models import Part, QuoteLineItem, CsvResult

logger = logging.getLogger(__name__)


@shared_task(bind=True)
def process_csv_file(self, file_path, file_name):
    """
    Process CSV file and analyze stock codes.

    Args:
        file_path: Path to the uploaded CSV file
        file_name: Original filename for traceability

    Returns:
        dict: Processing results summary
    """
    channel_layer = get_channel_layer()

    try:
        # Read CSV file
        df = pd.read_csv(file_path)

        # Validate that stock_code column exists
        if "stock_code" not in df.columns:
            raise ValueError("CSV file must contain 'stock_code' column")

        # Remove duplicates and get unique stock codes
        stock_codes = df["stock_code"].unique()

        results_created = 0

        # Process each stock code
        for stock_code in stock_codes:
            # Skip empty or null values
            if pd.isna(stock_code) or stock_code == "":
                continue

            # Find the Part with this stock_code
            try:
                part = Part.objects.get(stock_code=stock_code)
            except Part.DoesNotExist:
                # If part doesn't exist, create result with zeros
                CsvResult.objects.create(
                    stock_code=stock_code,
                    quotes_found=0,
                    total_price=Decimal("0.00"),
                    avg_price=Decimal("0.00"),
                    file_uploaded=file_name,
                )
                results_created += 1
                continue

            # Get all QuoteLineItems for this part
            quote_line_items = QuoteLineItem.objects.filter(part=part)

            if not quote_line_items.exists():
                # No quotes found for this part
                CsvResult.objects.create(
                    stock_code=stock_code,
                    quotes_found=0,
                    total_price=Decimal("0.00"),
                    avg_price=Decimal("0.00"),
                    file_uploaded=file_name,
                )
                results_created += 1
                continue

            # Calculate statistics
            quotes_count = quote_line_items.values("quote").distinct().count()

            aggregated = quote_line_items.aggregate(
                total=Sum("price"), average=Avg("price")
            )

            total_price = aggregated["total"] or Decimal("0.00")
            avg_price = aggregated["average"] or Decimal("0.00")

            # Create result record
            CsvResult.objects.create(
                stock_code=stock_code,
                quotes_found=quotes_count,
                total_price=total_price,
                avg_price=avg_price,
                file_uploaded=file_name,
            )
            results_created += 1

            # Update task progress (optional)
            self.update_state(
                state="PROGRESS",
                meta={
                    "current": results_created,
                    "total": len(stock_codes),
                    "status": f"Processing {stock_code}...",
                },
            )

        logger.info(
            f"Successfully processed {results_created} stock codes from {file_name}"
        )

        # Send WebSocket notification on success
        async_to_sync(channel_layer.group_send)(
            "csv_processing",
            {
                "type": "csv_processing_complete",
                "task_id": self.request.id,
                "file_name": file_name,
                "results_created": results_created,
                "status": "completed",
            },
        )

        return {
            "status": "completed",
            "results_created": results_created,
            "file_name": file_name,
        }

    except Exception as e:
        logger.error(f"Error processing CSV file {file_name}: {str(e)}")

        # Send WebSocket notification on error
        async_to_sync(channel_layer.group_send)(
            "csv_processing",
            {
                "type": "csv_processing_error",
                "task_id": self.request.id,
                "file_name": file_name,
                "error": str(e),
                "status": "failed",
            },
        )

        raise
