"""Demo only: sign every back-office visitor in as the demo owner. Used by settings_vercel.py, never by the live shop."""
from django.contrib.auth import get_user_model, login


class DemoLoginMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith("/admin") and not request.user.is_authenticated:
            user = get_user_model().objects.filter(username="demo", is_superuser=True).first()
            if user:
                login(request, user, backend="django.contrib.auth.backends.ModelBackend")
        return self.get_response(request)
