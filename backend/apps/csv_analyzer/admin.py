from django.contrib import admin
from .models import Part, Quote, QuoteLineItem, CsvResult


@admin.register(Part)
class PartAdmin(admin.ModelAdmin):
    list_display = ["stock_code", "description", "created_at"]
    search_fields = ["stock_code", "description"]
    ordering = ["stock_code"]


@admin.register(Quote)
class QuoteAdmin(admin.ModelAdmin):
    list_display = ["name", "status", "created_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["name"]
    ordering = ["-created_at"]


@admin.register(QuoteLineItem)
class QuoteLineItemAdmin(admin.ModelAdmin):
    list_display = ["quote", "part", "quantity", "price", "created_at"]
    list_filter = ["created_at"]
    search_fields = ["quote__name", "part__stock_code"]
    ordering = ["quote", "id"]


@admin.register(CsvResult)
class CsvResultAdmin(admin.ModelAdmin):
    list_display = [
        "stock_code",
        "quotes_found",
        "total_price",
        "avg_price",
        "file_uploaded",
        "created_at",
    ]
    list_filter = ["file_uploaded", "created_at"]
    search_fields = ["stock_code", "file_uploaded"]
    ordering = ["-created_at"]
