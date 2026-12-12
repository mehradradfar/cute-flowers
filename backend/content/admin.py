from django.contrib import admin
from django.shortcuts import redirect
from unfold.admin import ModelAdmin, TabularInline

from .models import AboutValue, Faq, LegalPage, SiteContent


class ValueInline(TabularInline):
    model = AboutValue
    extra = 0
    fields = ["title", "body", "position"]
    verbose_name_plural = "About page: what we stand for"
    tab = True


@admin.register(SiteContent)
class SiteContentAdmin(ModelAdmin):
    inlines = [ValueInline]
    warn_unsaved_form = True
    fieldsets = [
        ("Home page", {"fields": ["announcement", "hero_badge", "hero_title", "hero_intro", "hero_video", "hero_poster", "statement"], "classes": ["tab"]}),
        ("About page", {"fields": ["about_title", "about_intro", "about_story", "about_image"], "classes": ["tab"]}),
        ("Contact page", {"fields": ["contact_title", "contact_intro", "instagram"], "classes": ["tab"]}),
    ]

    def has_add_permission(self, request):
        return not SiteContent.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        return redirect("admin:content_sitecontent_change", SiteContent.load().pk)


@admin.register(Faq)
class FaqAdmin(ModelAdmin):
    list_display = ["question", "is_active", "position"]
    list_editable = ["is_active", "position"]
    search_fields = ["question", "answer"]


@admin.register(LegalPage)
class LegalPageAdmin(ModelAdmin):
    list_display = ["title", "updated"]
    readonly_fields = ["updated"]

    def has_delete_permission(self, request, obj=None):
        return False
