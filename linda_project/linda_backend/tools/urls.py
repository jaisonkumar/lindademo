from django.urls import path
from .views import PolicyComparatorView, HuggingFaceToolView

urlpatterns = [
    path("policy-comparator/", PolicyComparatorView.as_view(), name="policy-comparator"),
    path("huggingface/", HuggingFaceToolView.as_view(), name="huggingface"),
]
