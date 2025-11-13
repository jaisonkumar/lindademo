from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
        is_premium = models.BooleanField(default=False)
        premium_requested = models.BooleanField(default=False)
        upload_count = models.IntegerField(default=0)
        query_count = models.IntegerField(default=0)
        model_count = models.IntegerField(default=0)
        chat_count = models.IntegerField(default=0)
