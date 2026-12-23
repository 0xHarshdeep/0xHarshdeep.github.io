#!/usr/bin/env python3
"""Static integrity checks for the portfolio — zero dependencies.

Verifies that every local asset referenced from index.html exists, every
in-page #anchor resolves to a real id, every role-tagged resume card points
at a PDF in assets/resumes, and script.js parses cleanly.
"""
from __future__ import annotations

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
errors: list[str] = []

# 1. Local href/src references resolve to files on disk.
ids = set(re.findall(r'\bid="([^"]+)"', HTML))
for attr, value in re.findall(r'\b(href|src)="([^"]+)"', HTML):
    if value.startswith(("http://", "https://", "mailto:", "tel:", "data:", "javascript:")):
        continue
    if value == "#":
        continue
    if value.startswith("#"):
        target = value[1:]
        if target not in ids:
            errors.append(f"broken anchor {attr}=\"{value}\" (no id=\"{target}\")")
        continue
    path = value.split("#", 1)[0].split("?", 1)[0]
    if not (ROOT / path.lstrip("/")).exists():
        errors.append(f"missing local file {attr}=\"{value}\"")

# 2. Every resume referenced by the role matcher exists on disk.
resumes = sorted(p.name for p in (ROOT / "assets" / "resumes").glob("*.pdf"))
if not resumes:
    errors.append("assets/resumes has no PDFs")
script = (ROOT / "script.js").read_text(encoding="utf-8")
for path in re.findall(r"resume:\s*'([^']+)'", script):
    if not (ROOT / path).exists():
        errors.append(f"role matcher resume path missing: {path}")

# 3. Every project pid used by the role matcher exists in the markup.
pids = set(re.findall(r'data-pid="(\d+)"', HTML))
for group in re.findall(r'projects:\s*\[([^\]]*)\]', script):
    for pid in re.findall(r"\d+", group):
        if pid not in pids:
            errors.append(f"role matcher references data-pid=\"{pid}\" not present in index.html")

# 4. script.js syntax.
node = subprocess.run(["node", "--check", str(ROOT / "script.js")], capture_output=True, text=True)
if node.returncode != 0:
    errors.append("script.js failed node --check:\n" + node.stderr.strip())

if errors:
    print("FAIL")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print(f"OK — {len(ids)} ids, {len(resumes)} resumes, script.js parses")
