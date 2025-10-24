from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal


class Part(models.Model):
    """
    Model representing a part or product.
    Has a unique stock_code used to find matches with CSV.
    """

    stock_code = models.CharField(max_length=100, unique=True, db_index=True)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["stock_code"]
        indexes = [
            models.Index(fields=["stock_code"]),
        ]

    def __str__(self):
        return self.stock_code


class Quote(models.Model):
    """
    Model representing a quote.
    A quote can have multiple line items (QuoteLineItem).
    """

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    name = models.CharField(max_length=255, unique=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return f"{self.name} - {self.status}"


class QuoteLineItem(models.Model):
    """
    Model representing an individual line within a quote.
    Links a Quote with a Part, indicating quantity and price.
    """

    quote = models.ForeignKey(
        Quote, on_delete=models.CASCADE, related_name="line_items"
    )
    part = models.ForeignKey(
        Part, on_delete=models.CASCADE, related_name="quote_line_items"
    )
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    price = models.DecimalField(
        max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))]
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["quote", "id"]
        indexes = [
            models.Index(fields=["quote", "part"]),
        ]

    def __str__(self):
        return f"{self.quote.name} - {self.part.stock_code} (x{self.quantity})"


class CsvResult(models.Model):
    """
    Model storing CSV analysis results.
    Each record represents a processed stock_code with its statistics.
    """

    stock_code = models.CharField(max_length=100, db_index=True)
    quotes_found = models.IntegerField(default=0)
    total_price = models.DecimalField(
        max_digits=12, decimal_places=2, default=Decimal("0.00")
    )
    avg_price = models.DecimalField(
        max_digits=12, decimal_places=2, default=Decimal("0.00")
    )
    file_uploaded = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["stock_code"]),
            models.Index(fields=["file_uploaded"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return f"{self.stock_code} - {self.file_uploaded} ({self.quotes_found} quotes)"
