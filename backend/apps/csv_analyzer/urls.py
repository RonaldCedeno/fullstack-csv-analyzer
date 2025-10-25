from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import QuoteViewSet, PartViewSet, QuoteLineItemViewSet, CsvResultViewSet

router = DefaultRouter()
router.register(r"parts", PartViewSet, basename="part")
router.register(r"quotes", QuoteViewSet, basename="quote")
router.register(r"quote-line-items", QuoteLineItemViewSet, basename="quotelineitem")
router.register(r"csv-results", CsvResultViewSet, basename="csvresult")

urlpatterns = [
    path("", include(router.urls)),
]
