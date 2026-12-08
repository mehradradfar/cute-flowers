from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from accounts import views as accounts
from catalog import views as catalog
from contact import views as contact
from orders import views as orders

router = DefaultRouter(trailing_slash=False)
router.register("me/addresses", accounts.AddressViewSet, basename="address")

api = [
    path("catalog", catalog.catalog),
    path("products/<slug:slug>", catalog.product_detail),
    path("orders", orders.create_order),
    path("orders/track/<str:number>", orders.track_order),
    path("me/orders", orders.my_orders),
    path("me", accounts.me),
    path("auth/code", accounts.request_code),
    path("auth/verify", accounts.verify_code),
    path("auth/logout", accounts.logout),
    path("contact", contact.contact),
    path("newsletter", contact.newsletter),
    path("", include(router.urls)),
]

admin.site.site_header = "Cute Flowers admin"
admin.site.site_title = "Cute Flowers"
admin.site.index_title = "Shop management"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(api)),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
