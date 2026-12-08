from django.contrib import admin

from .models import Address, LoginCode, Profile


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "phone"]
    search_fields = ["phone", "user__email", "user__first_name"]


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ["user", "label", "area", "address"]
    search_fields = ["user__email", "address"]


@admin.register(LoginCode)
class LoginCodeAdmin(admin.ModelAdmin):
    list_display = ["identifier", "created", "expires", "attempts", "used"]
    readonly_fields = ["identifier", "code_hash", "created", "expires", "attempts", "used"]
