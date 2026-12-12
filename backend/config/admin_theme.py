"""Look and navigation of the Cute Flowers back office (django-unfold)."""
from django.templatetags.static import static
from django.urls import reverse_lazy
from django.utils.translation import gettext_lazy as _


def _new_orders(request):
    from orders.models import Order

    n = Order.objects.filter(status=Order.Status.CONFIRMED).count()
    return str(n) if n else None


def _open_messages(request):
    from contact.models import ContactMessage

    n = ContactMessage.objects.filter(handled=False).count()
    return str(n) if n else None


def _link(name):
    return reverse_lazy(f"admin:{name}")


UNFOLD = {
    "SITE_TITLE": "Cute Flowers",
    "SITE_HEADER": "Cute Flowers",
    "SITE_SUBHEADER": "Shop back office",
    "SITE_URL": "/",
    "SITE_SYMBOL": "local_florist",
    "SITE_LOGO": lambda request: static("admin-brand/logo.svg"),
    "SITE_FAVICONS": [{"rel": "icon", "type": "image/svg+xml", "href": lambda request: static("admin-brand/favicon.svg")}],
    "SHOW_HISTORY": True,
    "SHOW_VIEW_ON_SITE": False,
    "DASHBOARD_CALLBACK": "config.dashboard.dashboard",
    "STYLES": [lambda request: static("admin-brand/admin.css")],
    "LOGIN": {"image": lambda request: static("admin-brand/login.jpg")},
    "COLORS": {
        "base": {
            "50": "#fcfaf9", "100": "#f6f1f0", "200": "#ebe2e1", "300": "#dacdcc", "400": "#a8999a",
            "500": "#7d6d6e", "600": "#5c4a4b", "700": "#463637", "800": "#2e2122", "900": "#1f0a0b", "950": "#140506",
        },
        "primary": {
            "50": "#fdf4f4", "100": "#fbe6e7", "200": "#f5cdd0", "300": "#eba6ab", "400": "#d9737b",
            "500": "#b84a54", "600": "#93303b", "700": "#74202a", "800": "#560f17", "900": "#380002", "950": "#230001",
        },
    },
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": False,
        "navigation": [
            {
                "title": _("Today"),
                "items": [
                    {"title": _("Dashboard"), "icon": "space_dashboard", "link": _link("index")},
                    {"title": _("Orders"), "icon": "shopping_bag", "link": _link("orders_order_changelist"), "badge": "config.admin_theme._new_orders"},
                    {"title": _("Messages"), "icon": "mail", "link": _link("contact_contactmessage_changelist"), "badge": "config.admin_theme._open_messages"},
                ],
            },
            {
                "title": _("Shop"),
                "separator": True,
                "items": [
                    {"title": _("Products"), "icon": "local_florist", "link": _link("catalog_product_changelist")},
                    {"title": _("Gift add-ons"), "icon": "redeem", "link": _link("catalog_addon_changelist")},
                    {"title": _("Custom bouquet budgets"), "icon": "payments", "link": _link("catalog_custombudget_changelist")},
                    {"title": _("Occasions"), "icon": "celebration", "link": _link("catalog_occasion_changelist")},
                    {"title": _("Colour palettes"), "icon": "palette", "link": _link("catalog_palette_changelist")},
                    {"title": _("Flower types"), "icon": "spa", "link": _link("catalog_flowertype_changelist")},
                ],
            },
            {
                "title": _("Website"),
                "separator": True,
                "items": [
                    {"title": _("Pages & text"), "icon": "edit_note", "link": reverse_lazy("admin:content_sitecontent_change", args=[1])},
                    {"title": _("FAQs"), "icon": "help", "link": _link("content_faq_changelist")},
                    {"title": _("Terms & privacy"), "icon": "gavel", "link": _link("content_legalpage_changelist")},
                ],
            },
            {
                "title": _("Delivery & settings"),
                "separator": True,
                "collapsible": True,
                "items": [
                    {"title": _("Shop details & fees"), "icon": "storefront", "link": reverse_lazy("admin:catalog_shopsettings_change", args=[1])},
                    {"title": _("Delivery slots"), "icon": "schedule", "link": _link("catalog_deliveryslot_changelist")},
                    {"title": _("Delivery areas"), "icon": "map", "link": _link("catalog_deliveryarea_changelist")},
                ],
            },
            {
                "title": _("Customers & team"),
                "separator": True,
                "collapsible": True,
                "items": [
                    {"title": _("Customers"), "icon": "group", "link": _link("accounts_profile_changelist")},
                    {"title": _("Newsletter"), "icon": "forward_to_inbox", "link": _link("contact_newslettersubscriber_changelist")},
                    {"title": _("Team logins"), "icon": "badge", "link": _link("auth_user_changelist"), "permission": lambda request: request.user.is_superuser},
                    {"title": _("Team roles"), "icon": "admin_panel_settings", "link": _link("auth_group_changelist"), "permission": lambda request: request.user.is_superuser},
                ],
            },
        ],
    },
}
