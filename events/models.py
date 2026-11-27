from django.db import models
from django_countries.fields import CountryField


"""
here we prepare the participation level that will determine
who will be responsible on that event or who made that event possible 

"""
EVENTS_SPONSORING_LEVELS = (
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
    event_description = models.TextField(
        max_length=1500,
        help_text="the optional event description of the services, fights  match or show performances"
    )
    event_logo = models.ImageField(
        blank =False,
        null = False,
        help_text = " the event description logo, it will be the main image displayed on the event listing in the app"
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    last_updated = models.DateTimeField(
        auto_now=True
    )

class KeyParticipant(models.Model):
    event = models.ForeignKey(Event,
                              on_delete=models.CASCADE,
                              db_index=True,
                              blank = False,
                              null = False)
    name = models.CharField(max_length =100)
    home_country = CountryField()
    image  = models.ImageField(
        upload_to="keyparticipants/images",
        blank=True,
        null = True,

    )
    present_as = models.CharField(
        max_length=100,
        help_text="example host, guest, home , away"
    )

    records = models.TextField(
        max_length=1000,
        blank = True,
        null =True,
        help_text  =  "records held by that participants in the specialized field"
    )

    # optional description fields if the participant is the person(not a team or group)
    age = models.PositiveIntegerField()
    gender = models.CharField(
        choices=(
            ("M", "male"),
            ('F', 'female')
            )
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )
    last_updated = models.DateTimeField(
        auto_now=True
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
        choices=EVENTS_SPONSORING_LEVELS
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    last_updated = models.DateTimeField(
        auto_now = True
    )