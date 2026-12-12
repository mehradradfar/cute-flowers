from catalog.serializers import image_url

from .models import Faq, LegalPage, SiteContent


def _paragraphs(text):
    return [p.strip() for p in text.replace("\r\n", "\n").split("\n\n") if p.strip()]


def _sections(body):
    """Turns '## Heading' + paragraphs into [{heading, text}]."""
    out = []
    for block in _paragraphs(body):
        if block.startswith("## "):
            out.append({"heading": block[3:].strip(), "text": ""})
        elif out:
            out[-1]["text"] = (out[-1]["text"] + "\n\n" + block).strip()
        else:
            out.append({"heading": "", "text": block})
    return out


def site_content(request):
    c = SiteContent.load()
    return {
        "announcement": c.announcement,
        "hero": {
            "badge": c.hero_badge, "title": c.hero_title, "intro": c.hero_intro,
            "video": image_url(request, c.hero_video), "poster": image_url(request, c.hero_poster),
        },
        "statement": c.statement,
        "about": {
            "title": c.about_title, "intro": c.about_intro, "story": _paragraphs(c.about_story),
            "image": image_url(request, c.about_image),
            "values": [{"title": v.title, "body": v.body} for v in c.values.all()],
        },
        "contact": {"title": c.contact_title, "intro": c.contact_intro, "instagram": c.instagram},
        "faqs": [{"q": f.question, "a": f.answer} for f in Faq.objects.filter(is_active=True)],
        "legal": {p.slug: {"title": p.title, "updated": p.updated.isoformat(), "sections": _sections(p.body)} for p in LegalPage.objects.all()},
    }
