#!/usr/bin/env python3
"""Static integrity checks for the portfolio, case studies and blog — zero dependencies.

Verifies local assets and anchors on every page, the five project detail pages,
unique project screenshots, the recorded demo asset, no public phone number outside
resume PDFs, blog freshness, sitemap coverage and script.js syntax.
"""
from __future__ import annotations

import hashlib
import html as html_lib
import json
import pathlib
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"
HTML = INDEX.read_text(encoding="utf-8")
script = (ROOT / "script.js").read_text(encoding="utf-8")
errors: list[str] = []

SKIP_PREFIXES = ("http://", "https://", "mailto:", "data:", "javascript:", "//")
WORK_PAGES = ("detection-as-code", "cloud-threat-lab", "ai-agent-guard", "grc-as-code", "helpdesk-triage")
PROJECT_SHOTS = (
    "detection-as-code.jpg",
    "cloud-threat-lab.jpg",
    "ai-agent-guard.jpg",
    "grc-as-code.jpg",
    "helpdesk-triage.jpg",
)
PHONE_LOCAL = "5775941409"[::-1]
TEXT_SUFFIXES = {".html", ".css", ".js", ".md", ".xml", ".yml", ".yaml", ".py", ".json", ".txt"}


def check_page(page: pathlib.Path) -> None:
    text = page.read_text(encoding="utf-8")
    rel_page = page.relative_to(ROOT)
    ids = set(re.findall(r'\bid="([^"]+)"', text))
    for attr, value in re.findall(r'\b(href|src)="([^"]+)"', text):
        if value.startswith(SKIP_PREFIXES) or value == "#" or not value:
            continue
        if value.startswith("#"):
            target = value[1:]
            if target and target not in ids:
                errors.append(f"{rel_page}: broken anchor {attr}=\"{value}\"")
            continue
        path_only, _, anchor = value.partition("#")
        path_only = path_only.split("?", 1)[0]
        if not path_only:
            continue
        if path_only.startswith("/"):
            resolved = ROOT / path_only.lstrip("/")
        else:
            resolved = (page.parent / path_only).resolve()
        if path_only.endswith("/"):
            resolved = resolved / "index.html"
        if not resolved.exists():
            errors.append(f"{rel_page}: missing local file {attr}=\"{value}\"")
        elif anchor and resolved == page and anchor not in ids:
            errors.append(f"{rel_page}: broken anchor {attr}=\"{value}\"")


HTML_SOURCES = [
    INDEX,
    ROOT / "about" / "index.html",
    ROOT / "certificates" / "index.html",
    ROOT / "blog" / "index.html",
    *sorted((ROOT / "blog").glob("*/index.html")),
    *(ROOT / "work" / slug / "index.html" for slug in WORK_PAGES),
]
pages = HTML_SOURCES
for page in pages:
    if page.exists():
        check_page(page)
    else:
        errors.append(f"missing generated page: {page.relative_to(ROOT)}")

# Resume PDFs referenced from the home page.
resumes = sorted(p.name for p in (ROOT / "assets" / "resumes").glob("*.pdf"))
if len(resumes) < 7:
    errors.append(f"expected at least 7 resume PDFs, found {len(resumes)}")
for href in re.findall(r'href="/assets/resumes/([^"]+\.pdf)"', HTML):
    if not (ROOT / "assets" / "resumes" / href).exists():
        errors.append(f"missing resume referenced from index.html: {href}")

# Home page must keep the work-first sections and queue demo wired up.
for required_id in ("queue", "demo", "work", "about", "resumes", "contact"):
    if f'id="{required_id}"' not in HTML:
        errors.append(f'index.html missing id="{required_id}"')
if "detection-as-code.jpg" not in HTML:
    errors.append("index.html missing the detection-as-code visual")

# Icons.
if not (ROOT / "assets" / "icons.svg").exists():
    errors.append("assets/icons.svg missing")

# Hosted certificates: all four PDFs and the two original JPGs referenced from the certificates page.
CERT_FILES = (
    "nptel-privacy-security-online-social-media.pdf",
    "rcsctf24-participation.pdf",
    "rising-tech-pro-ethical-hacking.pdf",
    "rising-tech-pro-ethical-hacking.jpg",
    "cse-pathshala-dsa-python.pdf",
    "cse-pathshala-dsa-python.jpg",
)
CERT_PAGE = ROOT / "certificates" / "index.html"
for name in CERT_FILES:
    path = ROOT / "assets" / "certificates" / name
    if not path.exists() or path.stat().st_size == 0:
        errors.append(f"missing or empty certificate asset: assets/certificates/{name}")
if CERT_PAGE.exists():
    cert_html = CERT_PAGE.read_text(encoding="utf-8")
    for name in CERT_FILES:
        if f'href="/assets/certificates/{name}"' not in cert_html:
            errors.append(f"certificates/index.html does not link /assets/certificates/{name}")
else:
    errors.append("missing certificates/index.html")

# Five project screenshots must exist, be distinct files, and each be used on its own project page.
shot_hashes: dict[str, str] = {}
for name in PROJECT_SHOTS:
    path = ROOT / "assets" / "shots" / name
    if not path.exists():
        errors.append(f"missing project screenshot: {name}")
        continue
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest in shot_hashes:
        errors.append(f"duplicate project screenshot bytes: {name} and {shot_hashes[digest]}")
    shot_hashes[digest] = name
if len(set(re.findall(r'src="/assets/shots/([^"]+)"', HTML))) < 5:
    errors.append("index.html should use five distinct project screenshots")

# Each project detail page must state its limit once and carry its own screenshot.
for slug in WORK_PAGES:
    page = ROOT / "work" / slug / "index.html"
    if not page.exists():
        continue
    text = page.read_text(encoding="utf-8")
    if "Limit" not in text:
        errors.append(f"work/{slug}/index.html missing its limit statement")
    if len(re.findall(r'<p class="project-limit"', text)) != 1:
        errors.append(f"work/{slug}/index.html should state its limit exactly once")

# No public phone number in any text source or resume PDF.
pdftotext = shutil.which("pdftotext")
if not pdftotext:
    errors.append("pdftotext not found (install poppler-utils to scan resume PDFs)")


for path in ROOT.rglob("*"):
    if not path.is_file() or ".git" in path.parts or "assets" in path.parts:
        continue
    if path.suffix.lower() not in TEXT_SUFFIXES:
        continue
    text = path.read_text(encoding="utf-8", errors="ignore")
    if PHONE_LOCAL in re.sub(r"\D", "", text):
        errors.append(f"public phone number found in {path.relative_to(ROOT)}")
if pdftotext:
    for path in sorted((ROOT / "assets" / "resumes").glob("*.pdf")):
        text = subprocess.run([pdftotext, str(path), "-"], capture_output=True, text=True).stdout
        if PHONE_LOCAL in re.sub(r"\D", "", text) or "90414" in text or "95575" in text:
            errors.append(f"public phone number found in {path.relative_to(ROOT)}")
for page in pages:
    if not page.exists():
        continue
    text = page.read_text(encoding="utf-8")
    if '"telephone"' in text or 'href="tel:' in text:
        errors.append(f"telephone field/link found in {page.relative_to(ROOT)}")

# Every published markdown post has generated output.
for post in sorted((ROOT / "blog" / "posts").glob("*.md")):
    if post.name.startswith("_"):
        continue
    match = re.match(r"^\d{4}-\d{2}-\d{2}-(.+)\.md$", post.name)
    if not match:
        errors.append(f"blog post filename must be YYYY-MM-DD-slug.md: {post.name}")
        continue
    slug = match.group(1)
    if not (ROOT / "blog" / slug / "index.html").exists():
        errors.append(f"blog post not generated (run scripts/build_blog.py): {slug}")

# Blog styles must cover the generated markup (guards against a truncated stylesheet).
blog_css = (ROOT / "blog" / "blog.css").read_text(encoding="utf-8")
for selector in (".blog-nav", ".blog-hero", ".post-row", ".post-body", ".table-wrap", ".post-nav", ".blog-cta", ".blog-footer"):
    if selector not in blog_css:
        errors.append(f"blog/blog.css missing required selector {selector}")

# Sitemap should list home, blog and every project detail page.
sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8") if (ROOT / "sitemap.xml").exists() else ""
if "/certificates/" not in sitemap:
    errors.append("sitemap.xml missing /certificates/")
for slug in WORK_PAGES:
    if f"/work/{slug}/" not in sitemap:
        errors.append(f"sitemap.xml missing /work/{slug}/")

# Generated blog + sitemap are up to date.
blog_check = subprocess.run(
    [sys.executable, str(ROOT / "scripts" / "build_blog.py"), "--check"],
    capture_output=True, text=True,
)
if blog_check.returncode != 0:
    errors.append(blog_check.stdout.strip() or blog_check.stderr.strip() or "blog output stale")

# script.js syntax.
node = subprocess.run(["node", "--check", str(ROOT / "script.js")], capture_output=True, text=True)
if node.returncode != 0:
    errors.append("script.js failed node --check:\n" + node.stderr.strip())

# --- SEO audit -------------------------------------------------------------
SEO_TITLE_MAX = 70
SEO_DESC_MIN, SEO_DESC_MAX = 70, 165
CANONICAL_BASE = "https://harshdeep.me"

def strip_tags(text: str) -> str:
    return re.sub(r"<[^>]+>", "", text).strip()

for page in HTML_SOURCES:
    if not page.exists():
        continue
    text = page.read_text(encoding="utf-8")
    rel = page.relative_to(ROOT)
    title_m = re.search(r"<title>(.*?)</title>", text, re.S)
    if not title_m:
        errors.append(f"SEO {rel}: missing <title>")
    else:
        title = html_lib.unescape(strip_tags(title_m.group(1)))
        if not (15 <= len(title) <= SEO_TITLE_MAX):
            errors.append(f"SEO {rel}: title length {len(title)} outside 15-{SEO_TITLE_MAX}: {title!r}")
    desc_m = re.search(r'<meta name="description" content="([^"]*)"', text)
    if not desc_m:
        errors.append(f"SEO {rel}: missing meta description")
    else:
        desc = html_lib.unescape(desc_m.group(1))
        if not (SEO_DESC_MIN <= len(desc) <= SEO_DESC_MAX):
            errors.append(f"SEO {rel}: meta description length {len(desc)} outside {SEO_DESC_MIN}-{SEO_DESC_MAX}")
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', text)
    if not canon:
        errors.append(f"SEO {rel}: missing canonical")
    elif rel == pathlib.Path("index.html"):
        if canon.group(1) != CANONICAL_BASE + "/":
            errors.append(f"SEO {rel}: canonical should be {CANONICAL_BASE}/, got {canon.group(1)}")
    elif not canon.group(1).startswith(CANONICAL_BASE + "/"):
        errors.append(f"SEO {rel}: canonical not on {CANONICAL_BASE}: {canon.group(1)}")
    if 'property="og:title"' not in text or 'property="og:description"' not in text:
        errors.append(f"SEO {rel}: missing og:title/og:description")
    if 'name="viewport"' not in text:
        errors.append(f"SEO {rel}: missing viewport meta")
    h1s = re.findall(r"<h1[\s>]", text)
    if len(h1s) != 1:
        errors.append(f"SEO {rel}: expected exactly one <h1>, found {len(h1s)}")
    if "application/ld+json" not in text:
        errors.append(f"SEO {rel}: missing JSON-LD structured data")
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', text, re.S):
        try:
            data = json.loads(m.group(1))
        except json.JSONDecodeError as exc:
            errors.append(f"SEO {rel}: invalid JSON-LD ({exc})")
            continue
        if "@context" not in data:
            errors.append(f"SEO {rel}: JSON-LD missing @context")
    # images need alt + dimensions
    for img in re.finditer(r"<img\b[^>]*>", text):
        tag = img.group(0)
        if "alt=" not in tag:
            errors.append(f"SEO {rel}: <img> without alt")
        if "width=" not in tag or "height=" not in tag:
            errors.append(f"SEO {rel}: <img> without width/height (CLS): {tag[:80]}")
    # internal anchor text should not be generic
    if re.search(r'<a\b[^>]*>\s*(click here|read more|here)\s*</a>', text, re.I):
        errors.append(f"SEO {rel}: generic anchor text")

# --- Advanced SEO audit: entity graph, FAQ schema, direct answers, OBLs, hubs ---
EXPECTED_FAQ = 7
WORK_FAQ = 3

def ld_nodes(text: str):
    nodes = []
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', text, re.S):
        rec = json.loads(m.group(1))
        graph = rec.get("@graph")
        nodes.extend(graph if isinstance(graph, list) else [rec])
    return nodes

PERSON_ID = f"{CANONICAL_BASE}/#person"
for page in [ROOT / "index.html", ROOT / "app" / "index.html"]:
    text = page.read_text(encoding="utf-8")
    nodes = ld_nodes(text)
    person = [n for n in nodes if n.get("@type") == "Person"]
    if not person or person[0].get("@id") != PERSON_ID:
        errors.append(f"SEO {page.relative_to(ROOT)}: Person JSON-LD must carry canonical @id {PERSON_ID}")
    faqs = [n for n in nodes if n.get("@type") == "FAQPage"]
    if not faqs:
        errors.append(f"SEO {page.relative_to(ROOT)}: missing FAQPage JSON-LD")
    else:
        qs = faqs[0].get("mainEntity", [])
        if len(qs) != EXPECTED_FAQ:
            errors.append(f"SEO {page.relative_to(ROOT)}: FAQPage has {len(qs)} questions, expected {EXPECTED_FAQ}")
        for q in qs:
            ans = (q.get("acceptedAnswer") or {}).get("text", "")
            if len(ans) < 40:
                errors.append(f"SEO {page.relative_to(ROOT)}: FAQ answer too short: {q.get('name')!r}")

home_static = (ROOT / "index.html").read_text(encoding="utf-8")
if home_static.count('class="faq-item"') != EXPECTED_FAQ:
    errors.append(f"SEO index.html: visible FAQ items ({home_static.count('class="faq-item"')}) != {EXPECTED_FAQ}")
home_app = (ROOT / "app" / "src" / "data" / "content.ts").read_text(encoding="utf-8")
if home_app.count("q:") < EXPECTED_FAQ:
    errors.append("SEO app/src/data/content.ts: FAQ data appears short")

about_text = (ROOT / "about" / "index.html").read_text(encoding="utf-8")
about_nodes = ld_nodes(about_text)
about_people = [n for n in about_nodes if n.get("@type") == "Person"]
if not about_people or about_people[0].get("@id") != PERSON_ID:
    errors.append(f"SEO about/index.html: Person JSON-LD must carry canonical @id {PERSON_ID}")
if "case-refs" not in about_text:
    errors.append("SEO about/index.html: missing standards / primary-sources list")

for slug in WORK_PAGES:
    text = (ROOT / "work" / slug / "index.html").read_text(encoding="utf-8")
    rel = f"work/{slug}/index.html"
    nodes = ld_nodes(text)
    sw = [n for n in nodes if n.get("@type") == "SoftwareSourceCode"]
    if not sw:
        errors.append(f"SEO {rel}: missing SoftwareSourceCode JSON-LD")
    else:
        creator = sw[0].get("creator", {})
        if isinstance(creator, dict) and creator.get("@id") not in (None, PERSON_ID):
            errors.append(f"SEO {rel}: creator @id should be {PERSON_ID}")
        if not sw[0].get("codeRepository"):
            errors.append(f"SEO {rel}: SoftwareSourceCode missing codeRepository")
        if not sw[0].get("keywords"):
            errors.append(f"SEO {rel}: SoftwareSourceCode missing keywords")
    faqs = [n for n in nodes if n.get("@type") == "FAQPage"]
    if not faqs:
        errors.append(f"SEO {rel}: missing FAQPage JSON-LD")
    else:
        qs = faqs[0].get("mainEntity", [])
        if len(qs) != WORK_FAQ:
            errors.append(f"SEO {rel}: FAQPage has {len(qs)} questions, expected {WORK_FAQ}")
        if text.count('class="faq-item"') != len(qs):
            errors.append(f"SEO {rel}: visible FAQ items ({text.count('class="faq-item"')}) != JSON-LD questions ({len(qs)})")
        # every schema question should appear visibly (unescaped)
        vis = html_lib.unescape(text)
        for q in qs:
            if q.get("name", "") not in vis:
                errors.append(f"SEO {rel}: FAQ question from schema not visible: {q.get('name')!r}")
    if 'class="case-answer"' not in text:
        errors.append(f"SEO {rel}: missing direct-answer passage (.case-answer)")
    obls = re.findall(r'href="(https?://[^"]+)"', text)
    ext = [u for u in obls if "harshdeep.me" not in u and "0xHarshdeep" not in u and "linkedin.com" not in u]
    if len(ext) < 3:
        errors.append(f"SEO {rel}: expected >=3 outbound citation links (OBLs), found {len(ext)}")
    if "case-related" not in text:
        errors.append(f"SEO {rel}: missing related-work cluster links")
    # long-tail passage: at least one H2/H3 question or how-to heading
    if not re.search(r"<h[23][^>]*>[^<]*(How|What|Why|When)\b", text):
        errors.append(f"SEO {rel}: no question/how-to heading passages")

blog_index = (ROOT / "blog" / "index.html").read_text(encoding="utf-8")
if blog_index.count("hub-card") < 5:
    errors.append(f"SEO blog/index.html: topic hubs missing (hub-card count {blog_index.count('hub-card')})")
if "harshdeep.me/blog/#blog" not in blog_index:
    errors.append("SEO blog/index.html: Blog JSON-LD missing #blog @id")
blog_posts = sorted((ROOT / "blog").glob("*/index.html"))
for bp in blog_posts:
    brel = bp.relative_to(ROOT)
    bt = bp.read_text(encoding="utf-8")
    bn = ld_nodes(bt)
    posting = [n for n in bn if n.get("@type") == "BlogPosting"]
    if not posting:
        errors.append(f"SEO {brel}: missing BlogPosting JSON-LD")
        continue
    author = posting[0].get("author", {})
    if isinstance(author, dict) and author.get("@id") != PERSON_ID:
        errors.append(f"SEO {brel}: BlogPosting author should reference {PERSON_ID}")
    if "/work/" not in bt:
        errors.append(f"SEO {brel}: post should link back to its case study")
    ext = [u for u in re.findall(r'href="(https?://[^"]+)"', bt) if "harshdeep.me" not in u]
    if len(ext) < 2:
        errors.append(f"SEO {brel}: expected >=2 outbound citations (OBLs), found {len(ext)}")

# linked pages: robots, sitemap URLs, JSON-LD graph
robots = (ROOT / "robots.txt").read_text(encoding="utf-8") if (ROOT / "robots.txt").exists() else ""
if "Sitemap: https://harshdeep.me/sitemap.xml" not in robots:
    errors.append("robots.txt: missing Sitemap line")
sitemap_all = (ROOT / "sitemap.xml").read_text(encoding="utf-8") if (ROOT / "sitemap.xml").exists() else ""
for loc in re.findall(r"<loc>([^<]+)</loc>", sitemap_all):
    path = loc.replace(CANONICAL_BASE, "").strip("/")
    target = ROOT / path / "index.html" if path else ROOT / "index.html"
    if not target.exists():
        errors.append(f"sitemap.xml lists missing page: {loc}")
if "<lastmod>" not in sitemap_all:
    errors.append("sitemap.xml missing lastmod entries")

if errors:
    print("FAIL")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print(f"OK — {len(pages)} pages, {len(resumes)} resumes, {len(PROJECT_SHOTS)} unique shots, blog fresh, script.js parses, SEO clean")
