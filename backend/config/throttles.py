from rest_framework.settings import api_settings
from rest_framework.throttling import SimpleRateThrottle


class _ByIP(SimpleRateThrottle):
    def get_rate(self):
        return api_settings.DEFAULT_THROTTLE_RATES[self.scope]  # read live so settings overrides apply

    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": self.get_ident(request)}


class FormsThrottle(_ByIP):
    scope = "forms"


class TrackThrottle(_ByIP):
    scope = "track"


class OtpThrottle(_ByIP):
    scope = "otp"
