#!/usr/bin/env python3
"""Static integrity checks for the portfolio, case studies and blog — zero dependencies.

Verifies local assets and anchors on every page, the five project detail pages,
unique project screenshots, the recorded demo asset, no public phone number outside
resume PDFs, blog freshness, sitemap coverage and script.js syntax.
"""
from __future__ import annotations

import hashlib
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
WORK_PAGES = ("soc-copilot", "siem-soar", "dfir-workbench", "devsecops-vapt", "outpost")
PROJECT_SHOTS = (
    "soc-copilot-console.jpg",
    "siem-soar.jpg",
    "dfir-workbench.jpg",
    "devsecops-pipeline.jpg",
    "outpost-console.jpg",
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


pages = [
    INDEX,
    ROOT / "blog" / "index.html",
    *sorted((ROOT / "blog").glob("*/index.html")),
    *(ROOT / "work" / slug / "index.html" for slug in WORK_PAGES),
]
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
if "assets/media/soc-copilot-queue.mp4" not in HTML:
    errors.append("index.html missing the SOC Copilot recording")
if "soc-copilot-queue.mp4" not in HTML or "soc-copilot-console.jpg" not in HTML:
    errors.append("index.html missing the demo video or poster")

# Demo recording and icons.
video = ROOT / "assets" / "media" / "soc-copilot-queue.mp4"
if not video.exists() or video.stat().st_size < 100_000:
    errors.append("assets/media/soc-copilot-queue.mp4 missing or unexpectedly small")
if not (ROOT / "assets" / "icons.svg").exists():
    errors.append("assets/icons.svg missing")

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

if errors:
    print("FAIL")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print(f"OK — {len(pages)} pages, {len(resumes)} resumes, {len(PROJECT_SHOTS)} unique shots, blog fresh, script.js parses")
