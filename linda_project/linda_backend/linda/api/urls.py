from django.urls import path
from .simple_chat import SimpleChatView
from .views import QueryView, RecommendView, QueryLogListAPI, UserListAPI
from .views import QueryView, RecommendView, GetColumnsView
from .views import (
    QueryView, RecommendView, GetColumnsView,
    QueryLogListAPI, UserListAPI,
    create_user, delete_user, toggle_premium, request_premium,
)
from .views import deny_premium_request
from .views import ChatView

urlpatterns = [
    path('query/', QueryView.as_view(), name='query'),
    path("chat/", ChatView.as_view(), name="chat"),
    path('recommend/', RecommendView.as_view(), name='recommend'),
    path('logs/', QueryLogListAPI.as_view(), name='query_logs'),
    path('users/', UserListAPI.as_view(), name='user_list'),
    path('chat/', SimpleChatView.as_view(), name='simple_chat'),
    path('get-columns/', GetColumnsView.as_view(), name='get_columns'),
    path("admin/create-user/", create_user, name="create_user"),
    path("admin/delete-user/<int:user_id>/", delete_user, name="delete_user"),
    path("admin/toggle-premium/<int:user_id>/", toggle_premium, name="toggle_premium"),
    path("request-premium/", request_premium, name="request_premium"),
    path("admin/deny-premium/<int:user_id>/", deny_premium_request),
]
