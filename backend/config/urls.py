from django.conf import settings
from django.contrib import admin
from django.shortcuts import redirect
from django.urls import include, path, re_path
from django.views.static import serve
from rest_framework.routers import DefaultRouter

from accounts import views as accounts
from catalog import views as catalog
from contact import views as contact
from orders import views as orders
from payments import views as payments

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
    path("orders/<str:number>/payment/verify", payments.verify),
    path("orders/<str:number>/payment/retry", payments.retry),
    path("payments/stripe/webhook", payments.stripe_webhook),
    path("contact", contact.contact),
    path("newsletter", contact.newsletter),
    path("", include(router.urls)),
]


urlpatterns = [
    path("", lambda r: redirect("admin:index")),
    path("admin/", admin.site.urls),
    path("api/", include(api)),
    # Product photos and hero media uploaded in the back office. Fine for a boutique's traffic; put a CDN in front if it grows.
    re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
]
