from django.db import models
from django.contrib.auth import get_user_model
from phonenumber_field.modelfields import PhoneNumberField

User = get_user_model()
from events.models import Event
class TicketClass(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="ticketclasses",
        blank = False,
        null = False
    )
    name  = models.CharField(
        max_length=100,
        blank = False,
        null = False,
        help_text="example vvip"
    )
    price = models.DecimalField(

    )
    currency = models.CharField()
    available_seats = models.PositiveIntegerField()
    seats_order = models.CharField(
        max_length=100,
        help_text = "example 1-100, 500-899, 60000-98000"
    )
    service_description = models.TextField(
        max_length=1000,
        help_text="the optional description of the favpurs on that ticket class"
    )
    people_covered = models.IntegerField(
        default=1
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    last_updated = models.DateTimeField(
        auto_now = True
    )





class Ticket(models.Model):
    user = models.ForeignKey(
            User,
            related_name = "purchased_tickets"
        )
    t_class = models.ForeignKey(
        TicketClass,
        related_name = "tickets",
        on_delete = models.PROTECT,
    )
    buyer_name = models.CharField(
        max_length=100
    )
    buyer_contact = PhoneNumberField()
    ticket_ref = models.TextField(
        max_length=100,
        blank =False,
        null = False
    )
    seat_num = models.PositiveIntegerField(
        blank = False,
        null = False
    )
    is_paid = models.BooleanField(
        default = False
    )
    is_verified = models.BooleanField(
        default=False
    )
    # verification fields
    verified_by = models.ForeignKey(
        User,
        related_name="verifiedtickets",
        on_delete = models.SET_NULL,
        null = True,
        blank =True
        )
    verified_at = models.DateTimeField(
        blank = True,
        null = True
    )

    created_at = models.DateTimeField(auto_now_add = True)
    last_updated = models.DateTimeField(auto_now = True)

    class Meta:
        unique_togethe = ['ticket_ref, t_class__event']




# Create your models here.
