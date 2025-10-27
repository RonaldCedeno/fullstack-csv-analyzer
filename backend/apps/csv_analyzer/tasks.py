from celery import shared_task
from django.db.models import Sum, F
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
    
    This task:
    1. Reads a CSV file containing stock_code column
    2. For each unique stock_code:
       - Checks if Part exists in database
       - Finds all QuoteLineItems associated with that part
       - Calculates: number of distinct quotes, total price, average price
    3. Stores results in CsvResult table
    4. Sends WebSocket notification when complete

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

        # Remove duplicates and get unique stock codes to process
        stock_codes = df["stock_code"].unique()

        results_created = 0

        # Process each stock code
        for stock_code in stock_codes:
            # Skip empty or null values
            if pd.isna(stock_code) or stock_code == "":
                continue

            # Step 1: Find the Part with this stock_code in database
            try:
                part = Part.objects.get(stock_code=stock_code)
            except Part.DoesNotExist:
                # Part not found: create result with zeros
                CsvResult.objects.create(
                    stock_code=stock_code,
                    quotes_found=0,
                    total_price=Decimal("0.00"),
                    avg_price=Decimal("0.00"),
                    file_uploaded=file_name,
                )
                results_created += 1
                continue

            # Step 2: Get all QuoteLineItems for this part
            quote_line_items = QuoteLineItem.objects.filter(part=part)

            if not quote_line_items.exists():
                # Part exists but has no quotes: create result with zeros
                CsvResult.objects.create(
                    stock_code=stock_code,
                    quotes_found=0,
                    total_price=Decimal("0.00"),
                    avg_price=Decimal("0.00"),
                    file_uploaded=file_name,
                )
                results_created += 1
                continue

            # Step 3: Calculate statistics
            # Count distinct quotes (same quote can have multiple line items for same part)
            quotes_count = quote_line_items.values("quote").distinct().count()

            # Calculate total value: sum of (quantity × price) for all quote line items
            # This represents the total monetary value of all quotes for this part
            total_value = quote_line_items.aggregate(
                total=Sum(F("quantity") * F("price"))
            )["total"] or Decimal("0.00")

            # Calculate total quantity: sum of all quantities
            total_quantity = quote_line_items.aggregate(
                total_qty=Sum("quantity")
            )["total_qty"] or 0

            # Calculate average price: total_value / total_quantity
            # This is the weighted average price per unit
            avg_price = (
                total_value / Decimal(total_quantity) if total_quantity > 0 else Decimal("0.00")
            )

            # Store total_value as total_price
            total_price = total_value

            # Step 4: Create result record in CsvResult table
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
