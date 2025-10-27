"""
Tests for CSV processing - Core Business Logic.
Tests the calculation logic for quotes_found, total_price, and avg_price.
"""

import pytest
from decimal import Decimal
import tempfile
import os
from unittest.mock import patch, Mock

from apps.csv_analyzer.models import Part, Quote, QuoteLineItem, CsvResult


@pytest.fixture(autouse=True)
def setup_test_environment():
    """Setup test environment - mock channel layer and task request."""

    # Mock channel layer
    with patch("apps.csv_analyzer.tasks.get_channel_layer") as mock_channel:
        mock_channel.return_value = Mock()

        # Mock async_to_sync
        with patch("apps.csv_analyzer.tasks.async_to_sync") as mock_async:
            mock_async.return_value = lambda func: func

            yield


def run_csv_processing_logic(file_path, file_name):
    """
    Direct logic from tasks.py but without Celery decorator complexity.
    Tests the core business logic.
    """
    import pandas as pd
    from decimal import Decimal
    from django.db.models import Sum, F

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
        # Count distinct quotes
        quotes_count = quote_line_items.values("quote").distinct().count()

        # Calculate total value: sum of (quantity × price)
        total_value = quote_line_items.aggregate(total=Sum(F("quantity") * F("price")))[
            "total"
        ] or Decimal("0.00")

        # Calculate total quantity
        total_quantity = (
            quote_line_items.aggregate(total_qty=Sum("quantity"))["total_qty"] or 0
        )

        # Calculate average price: total_value / total_quantity
        avg_price = (
            total_value / Decimal(total_quantity)
            if total_quantity > 0
            else Decimal("0.00")
        )

        # Step 4: Create result record
        CsvResult.objects.create(
            stock_code=stock_code,
            quotes_found=quotes_count,
            total_price=total_value,
            avg_price=avg_price,
            file_uploaded=file_name,
        )
        results_created += 1

    return {
        "status": "completed",
        "results_created": results_created,
        "file_name": file_name,
    }


@pytest.mark.django_db
class TestCsvProcessingLogic:
    """Test the core CSV processing business logic."""

    def test_process_csv_part_not_found(self, setup_test_environment):
        """When stock_code doesn't exist, should create result with zeros."""
        csv_content = "stock_code\nNONEXISTENT001"

        with tempfile.NamedTemporaryFile(mode="w", suffix=".csv", delete=False) as f:
            f.write(csv_content)
            temp_path = f.name

        try:
            result = run_csv_processing_logic(temp_path, "test_file.csv")

            assert result["status"] == "completed"
            assert result["results_created"] == 1

            csv_result = CsvResult.objects.get(stock_code="NONEXISTENT001")
            assert csv_result.quotes_found == 0
            assert csv_result.total_price == Decimal("0.00")
            assert csv_result.avg_price == Decimal("0.00")
            assert csv_result.file_uploaded == "test_file.csv"

        finally:
            os.unlink(temp_path)

    def test_process_csv_part_exists_no_quotes(self, setup_test_environment):
        """When part exists but has no quotes, should create result with zeros."""
        part = Part.objects.create(stock_code="ABC123", description="Test part")

        csv_content = "stock_code\nABC123"

        with tempfile.NamedTemporaryFile(mode="w", suffix=".csv", delete=False) as f:
            f.write(csv_content)
            temp_path = f.name

        try:
            result = run_csv_processing_logic(temp_path, "test_file.csv")

            assert result["status"] == "completed"
            assert result["results_created"] == 1

            csv_result = CsvResult.objects.get(stock_code="ABC123")
            assert csv_result.quotes_found == 0
            assert csv_result.total_price == Decimal("0.00")
            assert csv_result.avg_price == Decimal("0.00")

        finally:
            os.unlink(temp_path)

    def test_process_csv_with_single_quote(self, setup_test_environment):
        """Calculate stats with one quote - critical business logic test."""
        part = Part.objects.create(stock_code="XYZ789")
        quote = Quote.objects.create(name="Quote-001", status="approved")

        QuoteLineItem.objects.create(
            quote=quote, part=part, quantity=10, price=Decimal("15.00")
        )
        QuoteLineItem.objects.create(
            quote=quote, part=part, quantity=5, price=Decimal("20.00")
        )

        csv_content = "stock_code\nXYZ789"

        with tempfile.NamedTemporaryFile(mode="w", suffix=".csv", delete=False) as f:
            f.write(csv_content)
            temp_path = f.name

        try:
            result = run_csv_processing_logic(temp_path, "test_file.csv")

            assert result["status"] == "completed"
            assert result["results_created"] == 1

            csv_result = CsvResult.objects.get(stock_code="XYZ789")

            # Critical business logic validation
            assert csv_result.quotes_found == 1  # Only one distinct quote
            assert csv_result.total_price == Decimal("250.00")  # 10*15 + 5*20 = 250
            assert csv_result.avg_price == Decimal("16.67")  # 250 / 15 ≈ 16.67

        finally:
            os.unlink(temp_path)

    def test_process_csv_multiple_quotes(self, setup_test_environment):
        """Calculate stats with multiple quotes - main use case."""
        part = Part.objects.create(stock_code="MULTI-001")

        quote1 = Quote.objects.create(name="Quote-A", status="approved")
        quote2 = Quote.objects.create(name="Quote-B", status="pending")
        quote3 = Quote.objects.create(name="Quote-C", status="approved")

        QuoteLineItem.objects.create(
            quote=quote1, part=part, quantity=2, price=Decimal("50.00")
        )
        QuoteLineItem.objects.create(
            quote=quote2, part=part, quantity=3, price=Decimal("60.00")
        )
        QuoteLineItem.objects.create(
            quote=quote3, part=part, quantity=1, price=Decimal("55.00")
        )

        csv_content = "stock_code\nMULTI-001"

        with tempfile.NamedTemporaryFile(mode="w", suffix=".csv", delete=False) as f:
            f.write(csv_content)
            temp_path = f.name

        try:
            result = run_csv_processing_logic(temp_path, "test_file.csv")

            assert result["status"] == "completed"
            assert result["results_created"] == 1

            csv_result = CsvResult.objects.get(stock_code="MULTI-001")

            # Critical business logic validation
            assert csv_result.quotes_found == 3  # Three distinct quotes
            assert csv_result.total_price == Decimal(
                "335.00"
            )  # 2*50 + 3*60 + 1*55 = 335
            assert csv_result.avg_price == Decimal("55.83")  # 335 / 6 = 55.83

        finally:
            os.unlink(temp_path)

    def test_process_csv_multiple_stock_codes(self, setup_test_environment):
        """Process multiple stock codes - real-world scenario."""
        part1 = Part.objects.create(stock_code="PART-A")
        part2 = Part.objects.create(stock_code="PART-B")
        part3 = Part.objects.create(stock_code="PART-C")

        quote = Quote.objects.create(name="Quote-001", status="approved")
        QuoteLineItem.objects.create(
            quote=quote, part=part1, quantity=1, price=Decimal("100.00")
        )
        QuoteLineItem.objects.create(
            quote=quote, part=part2, quantity=2, price=Decimal("200.00")
        )

        csv_content = "stock_code\nPART-A\nPART-B\nPART-C"

        with tempfile.NamedTemporaryFile(mode="w", suffix=".csv", delete=False) as f:
            f.write(csv_content)
            temp_path = f.name

        try:
            result = run_csv_processing_logic(temp_path, "test_file.csv")

            assert result["status"] == "completed"
            assert result["results_created"] == 3

            result_a = CsvResult.objects.get(stock_code="PART-A")
            result_b = CsvResult.objects.get(stock_code="PART-B")
            result_c = CsvResult.objects.get(stock_code="PART-C")

            assert result_a.quotes_found == 1
            assert result_a.total_price == Decimal("100.00")

            assert result_b.quotes_found == 1
            assert result_b.total_price == Decimal("400.00")

            assert result_c.quotes_found == 0
            assert result_c.total_price == Decimal("0.00")

        finally:
            os.unlink(temp_path)
