from django.contrib.gis.db.models.functions import Distance
from django.contrib.gis.geos import Point
from cities.models import City, District


def resolve_location(point: Point) -> dict | None:
    nearest_city = (
        City.objects.select_related("country", "region", "subregion")
        .annotate(distance=Distance("location", point))
        .order_by("distance", "pk")
        .first()
    )
    nearest_district = (
        District.objects.select_related(
            "city__country",
            "city__region",
            "city__subregion",
        )
        .annotate(distance=Distance("location", point))
        .order_by("distance", "pk")
        .first()
    )
    nearest_place = min(
        (
            (place, place_type)
            for place, place_type in (
                (nearest_district, "district"),
                (nearest_city, "city"),
            )
            if place is not None
        ),
        key=lambda candidate: candidate[0].distance.m,
        default=None,
    )
    if nearest_place is None:
        return None

    place, place_type = nearest_place
    city = place.city if place_type == "district" else place
    district = place if place_type == "district" else None
    region = city.region
    subregion = city.subregion
    country = city.country

    return {
        "place_type": place_type,
        "display_name": (
            f"{district.name}, {city.name}" if district else city.name
        ),
        "place": {"id": place.pk, "name": place.name},
        "city": {"id": city.pk, "name": city.name},
        "district": (
            {"id": district.pk, "name": district.name} if district else None
        ),
        "region": (
            {"id": region.pk, "name": region.name, "code": region.code}
            if region
            else None
        ),
        "subregion": (
            {
                "id": subregion.pk,
                "name": subregion.name,
                "code": subregion.code,
            }
            if subregion
            else None
        ),
        "country": {
            "id": country.pk,
            "name": country.name,
            "code": country.code,
        },
        "distance_km": round(place.distance.km, 2),
    }
