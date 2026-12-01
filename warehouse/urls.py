from django.urls import path
from .views import (
    health_check,
    get_locations,
    load_pallet,
    unload_pallet
)
from .user_views import manage_users, manage_user_detail
from .views import get_location_details
from .shuttle_views import get_shuttle_status
from .dashboard_views import auditor_dashboard

urlpatterns = [
    path('health/', health_check, name='health-check'),

    path('locations/', get_locations, name='get-locations'),

    path('pallets/load/', load_pallet, name='load-pallet'),

    path(
    'pallets/unload/<str:location_code>/',
    unload_pallet,
    name='unload-pallet'
    ),
path("users/", manage_users, name="manage_users"),

path("users/<int:user_id>/", manage_user_detail, name="manage_user_detail"),

path("locations/<str:location_code>/", get_location_details, name="get_location_details"),

path("shuttle/status/", get_shuttle_status, name="get_shuttle_status"),

path("dashboard/auditor/", auditor_dashboard, name="auditor_dashboard"),
]