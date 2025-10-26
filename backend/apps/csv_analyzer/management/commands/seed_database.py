"""
Management command to populate database with sample data for testing
"""

from django.core.management.base import BaseCommand
from django.db import transaction
from apps.csv_analyzer.models import Part, Quote, QuoteLineItem
from decimal import Decimal
import random


class Command(BaseCommand):
    help = "Populates database with sample data for testing"

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Clear existing data before seeding",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options["clear"]:
            self.stdout.write("Clearing existing data...")
            QuoteLineItem.objects.all().delete()
            Quote.objects.all().delete()
            Part.objects.all().delete()
            self.stdout.write(self.style.SUCCESS("Data cleared!"))

        self.stdout.write("Creating sample Parts...")
        parts = []
        for i in range(1, 21):
            part, created = Part.objects.get_or_create(
                stock_code=f"STOCK{i:03d}",
                defaults={"description": f"Sample part {i} for testing"},
            )
            parts.append(part)
            if created:
                self.stdout.write(f"  ✓ Created Part: {part.stock_code}")

        self.stdout.write("\nCreating sample Quotes...")
        quotes = []
        statuses = ["pending", "approved", "rejected"]
        for i in range(1, 11):
            quote, created = Quote.objects.get_or_create(
                name=f"Quote_{i:04d}", defaults={"status": random.choice(statuses)}
            )
            quotes.append(quote)
            if created:
                self.stdout.write(f"  ✓ Created Quote: {quote.name} ({quote.status})")

        self.stdout.write("\nCreating sample QuoteLineItems...")
        line_items_created = 0
        for quote in quotes:
            # Each quote has 2-5 line items
            num_items = random.randint(2, 5)
            selected_parts = random.sample(parts, num_items)

            for part in selected_parts:
                quantity = random.randint(1, 10)
                price = Decimal(random.uniform(10.0, 500.0)).quantize(Decimal("0.01"))

                QuoteLineItem.objects.get_or_create(
                    quote=quote,
                    part=part,
                    defaults={"quantity": quantity, "price": price},
                )
                line_items_created += 1

        self.stdout.write(self.style.SUCCESS(f"\n✓ Seed completed successfully!"))
        self.stdout.write(self.style.SUCCESS(f"  - {len(parts)} Parts"))
        self.stdout.write(self.style.SUCCESS(f"  - {len(quotes)} Quotes"))
        self.stdout.write(
            self.style.SUCCESS(f"  - {line_items_created} QuoteLineItems")
        )
        self.stdout.write(
            self.style.WARNING(
                "\nNow you can upload CSV files with stock codes like: STOCK001, STOCK002, etc."
            )
        )
