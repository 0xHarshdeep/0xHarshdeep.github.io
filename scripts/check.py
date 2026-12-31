#!/usr/bin/env python3
"""Static integrity checks for the editorial portfolio — zero dependencies."""
from __future__ import annotations

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE_URL = "https://harshdeep.me"
WORK_PAGES = (
    "detection-as-code", "cloud-threat-lab", "ai-agent-guard",
    "grc-as-code", "helpdesk-triage",
)
BLOG_SLUGS = (
    "llm-agent-runtime-guard", "helpdesk-triage-bm25-sla", "grc-as-code-offline-readiness",
    "detection-as-code-sigma-ci-pipeline", "cloudtrail-detection-lab-offline",
    "harshdeep-me-domain-takeover",
)
EDITORIAL = [
    "index.html", "work/index.html",
    *(f"work/{slug}/index.html" for slug in WORK_PAGES),
    "about/index.html", "contact/index.html", "privacy/index.html", "terms/index.html",
    "blog/index.html",
    *(f"blog/{slug}/index.html" for slug in BLOG_SLUGS),
]
REQUIRED_MARKERS = {
    "index.html": ["Entry-module__IISk4a__title", "Plate-module__fncsWa__plate", "Senses-module__F_sOMq__senses"],
    "work/index.html": ["Work-module__YKK3bG__field", "PlateFigure-module__eLGjUG__frame"],
    "about/index.html": ["about-module__-i9KWa__hero", "LetterPlate-module__4ZglRG__letter", "Senses-module__F_sOMq__senses"],
    "contact/index.html": ["Intake-module__HT8f0G__intake", "Intake-module__HT8f0G__side", "NextStepsPlate-module__kJxw7q__stages"],
    "privacy/index.html": ["LegalPage-module__jXgtnq__opening", "LegalPage-module__jXgtnq__ledger"],
    "terms/index.html": ["LegalPage-module__jXgtnq__opening", "LegalPage-module__jXgtnq__ledger"],
    "blog/index.html": ["Work-module__YKK3bG__field", "Work-module__YKK3bG__open"],
    **{f"blog/{slug}/index.html": ["CaseStudy-module__iWgjwW__openRow", "article-body"] for slug in BLOG_SLUGS},
}
SKIP_PREFIXES = ("http://", "https://", "mailto:", "data:", "javascript:", "//")
FORBIDDEN = (
    "Sami Bentaleb", "SamDev", "Annaba", "Algeria", "Formspree", "cal.com", "sami@", "UTC+1",
    "Dockmule", "Keystra", "Hadrel",
    "/pricing", "/process", "Pricing &amp; packages", "What each package includes", "See pricing",
    "Review session", "Detection pack", "Ongoing help", "from $",
)
errors: list[str] = []


def strip_tags(text: str) -> str:
    return re.sub(r"<[^>]+>", "", text).strip()


def check_page(page: pathlib.Path) -> None:
    text = page.read_text(encoding="utf-8")
    rel = page.relative_to(ROOT)
    ids = set(re.findall(r'\bid="([^"]+)"', text))
    for attr, value in re.findall(r'\b(href|src)="([^"]+)"', text):
        if not value or value == "#" or value.startswith(SKIP_PREFIXES):
            continue
        if value.startswith("#"):
            if value[1:] not in ids:
                errors.append(f'{rel}: broken anchor {attr}="{value}"')
            continue
        path_only, _, anchor = value.partition("#")
        path_only = path_only.split("?", 1)[0]
        if not path_only:
            continue
        resolved = ROOT / path_only.lstrip("/") if path_only.startswith("/") else (page.parent / path_only).resolve()
        if path_only.endswith("/"):
            resolved = resolved / "index.html"
        if not resolved.exists():
            errors.append(f'{rel}: missing local file {attr}="{value}"')
        elif anchor and resolved == page and anchor not in ids:
            errors.append(f'{rel}: broken same-page anchor {attr}="{value}"')


for rel in EDITORIAL:
    page = ROOT / rel
    if not page.exists():
        errors.append(f"missing page: {rel}")
        continue
    text = page.read_text(encoding="utf-8")
    check_page(page)
    for marker in ("Head-module__IUe_Ua__head", "Shoulder-module__K9b5RG__shoulder", "Shell-module__8To4nG__main", "Foot-module__zEI0dW__foot"):
        if marker not in text:
            errors.append(f"{rel}: missing shell marker {marker}")
    for marker in REQUIRED_MARKERS.get(rel, []):
        if marker not in text:
            errors.append(f"{rel}: missing content marker {marker}")
    if len(re.findall(r"<h1[\s>]", text)) != 1:
        errors.append(f"{rel}: expected exactly one <h1>")
    title = re.search(r"<title>(.*?)</title>", text, re.S)
    if not title or not (12 <= len(strip_tags(title.group(1))) <= 90):
        errors.append(f"{rel}: missing or unsuitable <title>")
    if not re.search(r'<meta name="description" content="[^"]{40,240}"', text):
        errors.append(f"{rel}: missing or short meta description")
    if not re.search(r'<link rel="canonical" href="https://harshdeep\.me/', text):
        errors.append(f"{rel}: missing canonical")
    if '<meta name="viewport"' not in text:
        errors.append(f"{rel}: missing viewport meta")
    for img in re.findall(r"<img\b[^>]*>", text):
        if "alt=" not in img or "width=" not in img or "height=" not in img:
            errors.append(f"{rel}: image missing alt/width/height: {img[:90]}")
    html = text.replace("&amp;", "&")
    for word in FORBIDDEN:
        if word in html:
            errors.append(f"{rel}: forbidden reference {word!r}")

# All pages, including preserved blog and certificate pages, must have valid local links.
for page in sorted(ROOT.rglob("*.html")):
    if any(part in {"app", ".git", "_site", "scripts"} for part in page.parts):
        continue
    check_page(page)

# Blog output must use the shared editorial shell, not the retired blog theme.
for blog_page in (ROOT / "blog").rglob("*.html"):
    text = blog_page.read_text(encoding="utf-8")
    if "blog.css" in text or "design-system/tokens.css" in text:
        errors.append(f"{blog_page.relative_to(ROOT)}: still references retired blog theme")

# Required editorial assets and legacy surfaces.
for rel in ("assets/ref/site.css", "assets/editorial.css", "assets/editorial.js", "assets/plate-harshdeep.svg",
            "lexicon/headpiece.svg", "lexicon/fleuron.svg", "certificates/index.html", "blog/index.html"):
    if not (ROOT / rel).exists():
        errors.append(f"missing asset/page: {rel}")

# Contact form names must agree with the progressive-enhancement script.
contact = (ROOT / "contact/index.html").read_text(encoding="utf-8")
script = (ROOT / "assets/editorial.js").read_text(encoding="utf-8")
for name in ("name", "email", "subject", "message"):
    if f'name="{name}"' not in contact:
        errors.append(f"contact form missing field: {name}")
for marker in ("mailto:", "harshdeep@harshdeep.me", "FormData", "subject", "message"):
    if marker not in script:
        errors.append(f"editorial.js missing contact marker: {marker}")

for stale in ("pricing", "process"):
    if (ROOT / stale).exists():
        errors.append(f"stale service route still present: {stale}/")

# Sitemap coverage.
sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8") if (ROOT / "sitemap.xml").exists() else ""
for route in ("/", "/work/", "/about/", "/contact/", "/privacy/", "/terms/", "/certificates/", "/blog/"):
    if f"{SITE_URL}{route}" not in sitemap:
        errors.append(f"sitemap.xml missing {route}")
for slug in WORK_PAGES:
    if f"{SITE_URL}/work/{slug}/" not in sitemap:
        errors.append(f"sitemap.xml missing /work/{slug}/")

# No public phone number in text sources.
phone_local = "5775941409"[::-1]
for path in ROOT.rglob("*"):
    if not path.is_file() or any(part in {"app", ".git", "_site", "assets"} for part in path.parts):
        continue
    if path.suffix.lower() not in {".html", ".css", ".js", ".md", ".xml", ".py", ".json", ".txt"}:
        continue
    if phone_local in re.sub(r"\D", "", path.read_text(encoding="utf-8", errors="ignore")):
        errors.append(f"public phone number found in {path.relative_to(ROOT)}")

blog_check = subprocess.run([sys.executable, str(ROOT / "scripts" / "build_blog.py"), "--check"], capture_output=True, text=True)
if blog_check.returncode != 0:
    errors.append(blog_check.stdout.strip() or blog_check.stderr.strip() or "blog output stale")

if errors:
    print("\n".join(errors))
    print(f"\n{len(errors)} check(s) failed")
    sys.exit(1)
print(f"OK — {len(EDITORIAL)} editorial pages, local links, assets, contact form and sitemap verified")
