from django.urls import path

from core.views import LocationResolveView


urlpatterns = [
    path("resolve/", LocationResolveView.as_view(), name="location-resolve"),
]
