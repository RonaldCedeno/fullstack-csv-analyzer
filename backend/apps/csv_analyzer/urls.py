from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    QuoteViewSet,
    PartViewSet,
    QuoteLineItemViewSet,
    CsvResultViewSet,
    UploadCsvViewSet,
)

router = DefaultRouter()
router.register(r"parts", PartViewSet, basename="part")
router.register(r"quotes", QuoteViewSet, basename="quote")
router.register(r"quote-line-items", QuoteLineItemViewSet, basename="quotelineitem")
router.register(r"csv-results", CsvResultViewSet, basename="csvresult")
router.register(r"upload-csv", UploadCsvViewSet, basename="uploadcsv")

urlpatterns = [
    path("", include(router.urls)),
]
