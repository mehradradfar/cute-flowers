from django.contrib import admin
from unfold.admin import ModelAdmin
from unfold.decorators import display

from .models import ContactMessage, NewsletterSubscriber


@admin.register(ContactMessage)
class ContactMessageAdmin(ModelAdmin):
    list_display = ["name", "topic", "email", "phone", "created", "handled"]
    list_filter = ["handled", "topic"]
    list_editable = ["handled"]
    search_fields = ["name", "email", "message"]
    readonly_fields = ["created"]


@admin.register(NewsletterSubscriber)
class NewsletterAdmin(ModelAdmin):
    list_display = ["email", "created"]
    search_fields = ["email"]
