"""Tiny JSON/form HTTP helper on the standard library, so no extra dependency is needed."""
import base64
import json
import urllib.error
import urllib.parse
import urllib.request


class ProviderError(Exception):
    pass


def request(method, url, *, json_body=None, form=None, headers=None, basic=None, timeout=20):
    headers = dict(headers or {})
    data = None
    if json_body is not None:
        data = json.dumps(json_body).encode()
        headers.setdefault("Content-Type", "application/json")
    elif form is not None:
        data = urllib.parse.urlencode(form).encode()
        headers.setdefault("Content-Type", "application/x-www-form-urlencoded")
    if basic:
        headers["Authorization"] = "Basic " + base64.b64encode(f"{basic[0]}:{basic[1]}".encode()).decode()
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read()
    except urllib.error.HTTPError as e:
        raise ProviderError(f"{e.code} from {urllib.parse.urlsplit(url).netloc}: {e.read()[:300]!r}") from e
    except urllib.error.URLError as e:
        raise ProviderError(str(e.reason)) from e
    return json.loads(body) if body else {}
