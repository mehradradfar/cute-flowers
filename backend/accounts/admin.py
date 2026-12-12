from django.contrib import admin
from django.contrib.auth.admin import GroupAdmin as BaseGroupAdmin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group, User
from unfold.admin import ModelAdmin
from unfold.forms import AdminPasswordChangeForm, UserChangeForm, UserCreationForm

from .models import Address, LoginCode, Profile

admin.site.unregister(User)
admin.site.unregister(Group)


@admin.register(User)
class UserAdmin(BaseUserAdmin, ModelAdmin):
    form = UserChangeForm
    add_form = UserCreationForm
    change_password_form = AdminPasswordChangeForm


@admin.register(Group)
class GroupAdmin(BaseGroupAdmin, ModelAdmin):
    pass


@admin.register(Profile)
class ProfileAdmin(ModelAdmin):
    list_display = ["name", "phone", "email", "orders"]
    search_fields = ["phone", "user__email", "user__first_name", "user__last_name"]

    @admin.display(description="Name")
    def name(self, obj):
        return obj.user.get_full_name() or "—"

    @admin.display(description="Email")
    def email(self, obj):
        return obj.user.email

    @admin.display(description="Orders")
    def orders(self, obj):
        return obj.user.orders.count()


@admin.register(Address)
class AddressAdmin(ModelAdmin):
    list_display = ["user", "label", "area", "address"]
    search_fields = ["user__email", "address"]


@admin.register(LoginCode)
class LoginCodeAdmin(ModelAdmin):
    list_display = ["identifier", "created", "expires", "attempts", "used"]
    readonly_fields = ["identifier", "code_hash", "created", "expires", "attempts", "used"]

    def has_add_permission(self, request):
        return False
