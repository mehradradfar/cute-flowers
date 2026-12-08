from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.throttles import OtpThrottle

from .delivery import send_code
from .models import Address, LoginCode, Profile, normalize_identifier

User = get_user_model()


def _identifier(request):
    try:
        return normalize_identifier(request.data.get("identifier", ""))
    except ValueError as e:
        raise serializers.ValidationError({"identifier": str(e)})


def user_data(user):
    profile = getattr(user, "profile", None)
    return {"name": user.get_full_name() or user.first_name, "email": user.email, "phone": profile.phone if profile else None}


@api_view(["POST"])
@throttle_classes([OtpThrottle])
def request_code(request):
    kind, ident = _identifier(request)
    code = LoginCode.issue(ident)
    send_code(kind, ident, code)
    out = {"sent": True, "channel": kind}
    if settings.DEBUG:
        out["debug_code"] = code  # development only, never in production
    return Response(out)


@transaction.atomic
def _user_for(kind, ident):
    if kind == "email":
        user = User.objects.filter(email__iexact=ident).first()
        if not user:
            user = User.objects.create_user(username=ident, email=ident)
            Profile.objects.create(user=user)
    else:
        profile = Profile.objects.filter(phone=ident).select_related("user").first()
        if profile:
            return profile.user
        user = User.objects.create_user(username=ident)
        Profile.objects.create(user=user, phone=ident)
    return user


@api_view(["POST"])
@throttle_classes([OtpThrottle])
def verify_code(request):
    kind, ident = _identifier(request)
    if not LoginCode.verify(ident, str(request.data.get("code", ""))):
        raise serializers.ValidationError({"code": "That code is wrong or has expired."})
    user = _user_for(kind, ident)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": user_data(user)})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response({"ok": True})


class MeIn(serializers.Serializer):
    name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def me(request):
    user = request.user
    if request.method == "PATCH":
        data = MeIn(data=request.data, partial=True)
        data.is_valid(raise_exception=True)
        if "name" in data.validated_data:
            user.first_name = data.validated_data["name"]
        if "email" in data.validated_data:
            email = data.validated_data["email"]
            if email and User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
                raise serializers.ValidationError({"email": "That email belongs to another account."})
            user.email = email
        user.save()
    return Response(user_data(user))


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ["id", "label", "recipient_name", "recipient_phone", "area", "address", "is_default"]


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return self.request.user.addresses.all()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
