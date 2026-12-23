#!/usr/bin/env python3
"""Static integrity checks for the portfolio and blog — zero dependencies.

Verifies that every local asset and in-page anchor resolves on every generated
page, resume PDFs and role-matcher paths exist, blog output is up to date,
and script.js parses cleanly.
"""
from __future__ import annotations

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"
HTML = INDEX.read_text(encoding="utf-8")
script = (ROOT / "script.js").read_text(encoding="utf-8")
errors: list[str] = []

SKIP_PREFIXES = ("http://", "https://", "mailto:", "tel:", "data:", "javascript:", "//")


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


pages = [INDEX, ROOT / "blog" / "index.html"] + sorted((ROOT / "blog").glob("*/index.html"))
for page in pages:
    if page.exists():
        check_page(page)
    else:
        errors.append(f"missing generated page: {page.relative_to(ROOT)}")

# Resume PDFs and role-matcher paths.
resumes = sorted(p.name for p in (ROOT / "assets" / "resumes").glob("*.pdf"))
if len(resumes) < 7:
    errors.append(f"expected at least 7 resume PDFs, found {len(resumes)}")
for path in re.findall(r"resume:\s*'([^']+)'", script):
    if not (ROOT / path).exists():
        errors.append(f"role matcher resume path missing: {path}")

# Every project pid used by the role matcher exists in the markup.
pids = set(re.findall(r'data-pid="(\d+)"', HTML))
for group in re.findall(r"projects:\s*\[([^\]]*)\]", script):
    for pid in re.findall(r"\d+", group):
        if pid not in pids:
            errors.append(f"role matcher references data-pid=\"{pid}\" not present in index.html")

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

print(f"OK — {len(pages)} pages, {len(resumes)} resumes, blog fresh, script.js parses")
