from django.contrib import admin

from .models import ContactMessage, NewsletterSubscriber


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["name", "topic", "email", "phone", "created", "handled"]
    list_filter = ["handled", "topic"]
    list_editable = ["handled"]
    search_fields = ["name", "email", "message"]


@admin.register(NewsletterSubscriber)
class NewsletterAdmin(admin.ModelAdmin):
    list_display = ["email", "created"]
    search_fields = ["email"]
