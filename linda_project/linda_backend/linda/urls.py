from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('linda.api.urls')),
    path('users/', include('linda.users.urls')),
    path('api/tools/', include('tools.urls')),
]
