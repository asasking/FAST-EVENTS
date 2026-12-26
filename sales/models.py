from django.db import models
from events.models import Event
from phonenumber_field.modelfields import PhoneNumberField
from django.contrib.auth import get_user_model
User = get_user_model()
# Create your models here.
class TicketSalesDistro(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="salesdistribution",
        blank = False,
        null=False
    )
    name = models.CharField(
        max_length=150,
        help_text=" the name of the member receiving this sales proportion",
        blank = False,
        null = False
        
    )
    mob_pay_num = PhoneNumberField(
        blank = True,
        null = True,
        help_text="the phonenumber that will receive the sales amount when the event has passed an dthe owner clicks withdraw"
    )
    mob_channel = models.CharField(
        blank=True,
        null = True
    )

    bank_pay_acc = models.CharField(
        blank =True,
        null = True,
        help_text=" the bank account that will receive the funds if the payout is to transfer via bank "
    )
    bank_name  = models.CharField(
        blank = True, 
        null  =True
    )
    percent_benefit = models.DecimalField(
        
        decimal_places=4
    )

    created_by = models.ForeignKey(
        User,
        on_delete =  models.PROTECT,
        related_name="distrocreated"
    )
    created_at = models.DateTimeField(
        auto_now_add = True
    )
    last_updated =  models.DateTimeField(
        auto_now=True
    )