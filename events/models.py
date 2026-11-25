from django.db import models


"""
here we prepare the participation level that will determine
who will be responsible on that event or who made that event possible 

"""
EVENTS_PARTIPATION_LEVELS = (
    ("host", "HOST"),
    ("main_sponsor", "MAIN SPONSOR"),
    ("sponsor", "SPONSOR")
)

# Create your models here.
class Event(models.Model):

    category_tag = models.CharField(
        max_length=250,
        blank=False,
        null=False,
        help_text="used to locate appropriate event category in the events utils mapping machine"
    )
    venue = models.CharField(
        max_length=255,
        blank =False,
        null = False,
        db_index = True
    )
    audience_size = models.PositiveBigIntegerField(
        blank = False,
        null=False
    )
    location_tag = models.CharField(
        max_length=100,
        help_text=" a simple tag that will be used to determine the location of the venue. "
    )
    accurate_location = models.JSONField()

    start_time = models.DateTimeField(
        blank=False,
        null=False
    )
    timezone  = models.CharField(
        blank = False,
        null = False
    )




class EventSponsor(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="sponsoredevent",
        blank  = False,
        null = False,
        db_index=True
    )
    sponsor = models.ForeignKey(
      "core.SponsorProfile",
      on_delete=models.CASCADE,
      related_name="eventsponsor"  
    )
    participation_level = models.CharField(
        max_length=255,
        help_text="the level of participation in the preparation of that event",
        choices=EVENTS_PARTIPATION_LEVELS
    )