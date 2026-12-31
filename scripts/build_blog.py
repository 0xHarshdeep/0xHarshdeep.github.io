#!/usr/bin/env python3
"""Tiny static blog generator — zero dependencies.

Source posts live in blog/posts/YYYY-MM-DD-slug.md with simple front matter:

    ---
    title: Post title
    summary: One-line summary shown on the blog index and in RSS.
    date: 2026-12-23
    tags: GitHub Pages, DNS, Security
    ---

Run `python3 scripts/build_blog.py` to rebuild:
  - blog/<slug>/index.html
  - blog/index.html
  - blog/feed.xml
  - sitemap.xml

Pass --check to verify generated files are up to date without writing.
"""
from __future__ import annotations

import argparse
import json
import datetime as dt
import html
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
POSTS_DIR = ROOT / "blog" / "posts"
SITE_URL = "https://harshdeep.me"
SITE_TITLE = "Harshdeep Singh"
SITE_DESC = "Security engineering, detection & operations — notes and writeups."

FILENAME_RE = re.compile(r"^(\d{4}-\d{2}-\d{2})-(.+)\.md$")


def esc(text: str) -> str:
    return html.escape(text, quote=True)


def inline(text: str) -> str:
    """Render inline markdown: code spans, links, bold, italic."""
    codes: list[str] = []

    def stash_code(m: re.Match[str]) -> str:
        codes.append("<code>" + esc(m.group(1)) + "</code>")
        return f"\u0000CODE{len(codes) - 1}\u0000"

    text = re.sub(r"`([^`]+)`", stash_code, text)
    text = esc(text)

    def link(m: re.Match[str]) -> str:
        label, url = m.group(1), m.group(2)
        url = html.unescape(url)
        if not re.match(r"^(https?://|mailto:|/|#|\.\.?/)", url):
            return m.group(0)
        external = ' target="_blank" rel="noopener"' if url.startswith("http") else ""
        return f'<a href="{esc(url)}"{external}>{label}</a>'

    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![*\w])\*([^*\n]+)\*(?![*\w])", r"<em>\1</em>", text)
    for i, code in enumerate(codes):
        text = text.replace(f"\u0000CODE{i}\u0000", code)
    return text


def render_markdown(md: str) -> str:
    lines = md.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]

        if not line.strip():
            i += 1
            continue

        # Fenced code block
        fence = re.match(r"^```\s*([\w+#.-]*)\s*$", line)
        if fence:
            lang = fence.group(1)
            i += 1
            code_lines: list[str] = []
            while i < n and not re.match(r"^```\s*$", lines[i]):
                code_lines.append(lines[i])
                i += 1
            i += 1  # closing fence
            cls = f' class="language-{esc(lang)}"' if lang else ""
            out.append(f"<pre><code{cls}>{esc(chr(10).join(code_lines))}</code></pre>")
            continue

        # Headings
        heading = re.match(r"^(#{1,4})\s+(.*)$", line)
        if heading:
            level = min(3, max(2, len(heading.group(1))))
            out.append(f"<h{level}>{inline(heading.group(2).strip())}</h{level}>")
            i += 1
            continue

        # Horizontal rule
        if re.match(r"^\s*([-*_])(\s*\1){2,}\s*$", line):
            out.append("<hr>")
            i += 1
            continue

        # Table
        if "|" in line and i + 1 < n and re.match(r"^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$", lines[i + 1]):
            def cells(row: str) -> list[str]:
                row = row.strip()
                if row.startswith("|"):
                    row = row[1:]
                if row.endswith("|"):
                    row = row[:-1]
                return [c.strip() for c in row.split("|")]

            head = cells(line)
            aligns = []
            for spec in cells(lines[i + 1]):
                left, right = spec.startswith(":"), spec.endswith(":")
                aligns.append("center" if left and right else "right" if right else "left")
            i += 2
            rows = []
            while i < n and "|" in lines[i] and lines[i].strip():
                rows.append(cells(lines[i]))
                i += 1
            thead = "".join(
                f'<th style="text-align:{aligns[k] if k < len(aligns) else "left"}">{inline(c)}</th>'
                for k, c in enumerate(head)
            )
            body_rows = []
            for row in rows:
                tds = "".join(
                    f'<td style="text-align:{aligns[k] if k < len(aligns) else "left"}">{inline(c)}</td>'
                    for k, c in enumerate(row)
                )
                body_rows.append(f"<tr>{tds}</tr>")
            out.append(f"<div class=\"table-wrap\"><table><thead><tr>{thead}</tr></thead><tbody>{''.join(body_rows)}</tbody></table></div>")
            continue

        # Blockquote
        if re.match(r"^>\s?", line):
            quote: list[str] = []
            while i < n and re.match(r"^>\s?", lines[i]):
                quote.append(re.sub(r"^>\s?", "", lines[i]))
                i += 1
            inner = "<br>".join(inline(q) for q in quote)
            out.append(f"<blockquote><p>{inner}</p></blockquote>")
            continue

        # Unordered list
        if re.match(r"^\s*[-*]\s+", line):
            items: list[str] = []
            while i < n and re.match(r"^\s*[-*]\s+", lines[i]):
                items.append("<li>" + inline(re.sub(r"^\s*[-*]\s+", "", lines[i])) + "</li>")
                i += 1
            out.append("<ul>" + "".join(items) + "</ul>")
            continue

        # Ordered list
        if re.match(r"^\s*\d+\.\s+", line):
            items = []
            while i < n and re.match(r"^\s*\d+\.\s+", lines[i]):
                items.append("<li>" + inline(re.sub(r"^\s*\d+\.\s+", "", lines[i])) + "</li>")
                i += 1
            out.append("<ol>" + "".join(items) + "</ol>")
            continue

        # Paragraph (collect until blank or a new block starts)
        para: list[str] = []
        while i < n and lines[i].strip():
            nxt = lines[i]
            if para and (
                re.match(r"^```", nxt)
                or re.match(r"^#{1,4}\s+", nxt)
                or re.match(r"^>\s?", nxt)
                or re.match(r"^\s*[-*]\s+", nxt)
                or re.match(r"^\s*\d+\.\s+", nxt)
                or re.match(r"^\s*([-*_])(\s*\1){2,}\s*$", nxt)
            ):
                break
            para.append(nxt.strip())
            i += 1
        out.append("<p>" + inline(" ".join(para)) + "</p>")

    return "\n".join(out)


def parse_post(path: pathlib.Path) -> dict:
    name_match = FILENAME_RE.match(path.name)
    if not name_match:
        raise ValueError(f"Post filename must be YYYY-MM-DD-slug.md: {path.name}")
    file_date, slug = name_match.groups()
    raw = path.read_text(encoding="utf-8")
    meta: dict[str, str] = {}
    body = raw
    if raw.startswith("---"):
        parts = raw.split("---", 2)
        if len(parts) == 3:
            front, body = parts[1], parts[2].lstrip("\n")
            for line in front.splitlines():
                if not line.strip() or line.lstrip().startswith("#"):
                    continue
                if ":" not in line:
                    raise ValueError(f"Bad front matter line in {path.name}: {line}")
                key, value = line.split(":", 1)
                meta[key.strip().lower()] = value.strip().strip('"').strip("'")
    if not meta.get("title"):
        raise ValueError(f"{path.name} is missing a title in front matter")
    date_str = meta.get("date") or file_date
    date = dt.date.fromisoformat(date_str)
    tags = [t.strip() for t in meta.get("tags", "").split(",") if t.strip()]
    words = len(re.findall(r"\b[\w'-]+\b", body))
    return {
        "slug": slug,
        "path": path,
        "title": meta["title"],
        "seo_title": meta.get("seo_title") or f"{meta['title']} — {SITE_TITLE}",
        "summary": meta.get("summary", ""),
        "date": date,
        "date_iso": date.isoformat(),
        "date_display": date.strftime("%b %d, %Y").replace(" 0", " "),
        "tags": tags,
        "body_md": body,
        "body_html": render_markdown(body),
        "minutes": max(1, round(words / 220)),
    }


def page_head(
    title: str,
    description: str,
    canonical: str,
    extra_meta: str = "",
    *,
    og_type: str = "article",
    og_image: str | None = None,
    json_ld: dict | None = None,
) -> str:
    image_meta = (
        f'<meta property="og:image" content="{esc(og_image)}">\n'
        f'<meta name="twitter:card" content="summary_large_image">\n'
        if og_image
        else ""
    )
    ld_meta = (
        f'<script type="application/ld+json">{json.dumps(json_ld, ensure_ascii=False)}</script>\n'
        if json_ld
        else ""
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="{esc(SITE_TITLE)}">
<meta property="og:url" content="{esc(canonical)}">
{image_meta}<meta name="theme-color" content="#0b0e0d">
{ld_meta}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/design-system/tokens.css">
<link rel="stylesheet" href="/blog/blog.css">
{extra_meta}</head>"""


def nav_html(active: str = "") -> str:
    def link(href: str, label: str, key: str) -> str:
        cls = ' class="is-active"' if key == active else ""
        return f'<a href="{href}"{cls}>{label}</a>'

    return f"""<header class="blog-nav">
  <div class="blog-nav-inner">
    <a class="wordmark" href="/">Harshdeep Singh<span class="wordmark-dot">.</span></a>
    <nav class="blog-nav-links" aria-label="Primary">
      {link('/blog/', 'Writing', 'writing')}
      {link('/#work', 'Work', 'work')}
      {link('/about/', 'About', 'about')}
      {link('/#contact', 'Contact', 'contact')}
    </nav>
    <a class="nav-cta" href="/#resumes">Resume</a>
  </div>
</header>"""


def footer_html() -> str:
    year = dt.date.today().year
    return f"""<footer class="blog-footer">
  <div class="wrap blog-footer-inner">
    <p>© {year} Harshdeep Singh · Static HTML/CSS, no trackers. <a href="/blog/feed.xml">RSS</a></p>
    <a href="/">Back to portfolio</a>
  </div>
</footer>"""


def render_index(posts: list[dict]) -> str:
    cards = []
    for p in posts:
        tags = "".join(f"<span>{esc(t)}</span>" for t in p["tags"])
        cards.append(f"""    <article class="post-row">
      <div class="post-row-meta">
        <time datetime="{p['date_iso']}">{p['date_display']}</time>
        <span>{p['minutes']} min read</span>
      </div>
      <div class="post-row-body">
        <h2><a href="/blog/{p['slug']}/">{esc(p['title'])}</a></h2>
        <p>{esc(p['summary'])}</p>
        <div class="tag-row">{tags}</div>
      </div>
      <a class="post-row-arrow" href="/blog/{p['slug']}/" aria-label="Read {esc(p['title'])}">Read →</a>
    </article>""")

    if not cards:
        cards.append('    <p class="empty-note">First writeup is on the workbench — check back soon.</p>')

    return f"""{page_head(
        f"Writing — {SITE_TITLE}",
        "Writeups on detection engineering, cloud security, LLM agent guards, GRC and building in public.",
        f"{SITE_URL}/blog/",
        og_type="website",
        og_image=f"{SITE_URL}/assets/shots/detection-as-code.jpg",
        json_ld={
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Blog",
                    "@id": f"{SITE_URL}/blog/#blog",
                    "name": f"Writing — {SITE_TITLE}",
                    "url": f"{SITE_URL}/blog/",
                    "description": "Writeups on detection engineering, cloud security, LLM agent guards, GRC and building in public.",
                    "inLanguage": "en",
                    "isPartOf": {"@id": f"{SITE_URL}/#website"},
                    "author": {"@id": f"{SITE_URL}/#person"},
                    "publisher": {"@id": f"{SITE_URL}/#person"},
                    "blogPost": [
                        {
                            "@type": "BlogPosting",
                            "@id": f"{SITE_URL}/blog/{p['slug']}/#article",
                            "headline": p["title"],
                            "url": f"{SITE_URL}/blog/{p['slug']}/",
                            "datePublished": p["date_iso"],
                            "dateModified": p["date_iso"],
                            "author": {"@id": f"{SITE_URL}/#person"},
                        }
                        for p in posts
                    ],
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_URL}/"},
                        {"@type": "ListItem", "position": 2, "name": "Writing", "item": f"{SITE_URL}/blog/"},
                    ],
                },
            ],
        },
    )}
<body class="blog">
<a class="skip" href="#main">Skip to content</a>
{nav_html('writing')}
<main id="main">
  <section class="blog-hero wrap">
    <p class="blog-eyebrow">Writing / Writeups</p>
    <h1>Field notes from<br><em>security and operations.</em></h1>
    <p class="blog-intro">Things I build, break, measure and fix — written down with the commands, failures and limits included. Long-form notes on detection engineering, cloud security, LLM runtime guards, GRC and shipping on the open web.</p>
    <p class="blog-sub"><a href="/blog/feed.xml">RSS feed</a> · {len(posts)} published</p>
  </section>
  <section class="blog-list wrap" aria-label="Posts">
{chr(10).join(cards)}
  </section>
  <section class="blog-hubs wrap" aria-label="Topic hubs">
    <p class="blog-eyebrow">Topic hubs</p>
    <h2 class="hub-title">Each writeup belongs to a <em>project and a source.</em></h2>
    <div class="hub-grid">
      <a class="hub-card" href="/work/detection-as-code/"><span class="hub-tag">Detection engineering</span><strong>Detection-as-Code</strong><span class="hub-link">84 Sigma rules, 252 converted queries, 59 ATT&amp;CK techniques →</span></a>
      <a class="hub-card" href="/work/cloud-threat-lab/"><span class="hub-tag">Cloud security</span><strong>Cloud Threat Detection Lab on AWS</strong><span class="hub-link">20 CloudTrail rules, 20 IAM escalation primitives, Terraform sandbox →</span></a>
      <a class="hub-card" href="/work/ai-agent-guard/"><span class="hub-tag">AI / LLM security</span><strong>AI Agent Runtime Guard</strong><span class="hub-link">10/10 scripted red-team scenarios blocked, three enforcement points →</span></a>
      <a class="hub-card" href="/work/grc-as-code/"><span class="hub-tag">GRC &amp; compliance</span><strong>GRC-as-Code</strong><span class="hub-link">112 controls, ISO 27001 / SOC 2 / DPDP / NIST CSF 2.0 mappings →</span></a>
      <a class="hub-card" href="/work/helpdesk-triage/"><span class="hub-tag">ITSM &amp; operations</span><strong>Helpdesk AI Triage &amp; SLA Analytics</strong><span class="hub-link">400 synthetic tickets, BM25 KB suggestions, SLA breach-risk scoring →</span></a>
      <a class="hub-card" href="/about/"><span class="hub-tag">Background</span><strong>About Harshdeep Singh</strong><span class="hub-link">Education, certifications, awards and the standards I build against →</span></a>
    </div>
    <p class="hub-refs">Primary sources cited across the writeups: <a href="https://github.com/SigmaHQ/sigma-specification">Sigma rule specification</a> · <a href="https://attack.mitre.org/">MITRE ATT&amp;CK</a> · <a href="https://genai.owasp.org/llm-top-10/">OWASP Top 10 for LLM Applications</a> · <a href="https://www.nist.gov/cyberframework">NIST CSF 2.0</a> · <a href="https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html">AWS CloudTrail User Guide</a> · <a href="https://www.iso.org/standard/27001">ISO/IEC 27001:2022</a></p>
  </section>
  <section class="blog-cta wrap">
    <div>
      <p class="blog-eyebrow">Have a role or a puzzle?</p>
      <h2>Let's talk about the <em>queue.</em></h2>
    </div>
    <a class="btn-solid" href="/#contact">Contact me →</a>
  </section>
</main>
{footer_html()}
</body>
</html>
"""


def render_post(post: dict) -> str:
    tags = "".join(f"<span>{esc(t)}</span>" for t in post["tags"])
    canonical = f"{SITE_URL}/blog/{post['slug']}/"
    return f"""{page_head(
        post["seo_title"],
        post["summary"] or post["title"],
        canonical,
        f'<meta property="article:published_time" content="{post["date_iso"]}">\n'
        f'<meta property="article:modified_time" content="{post["date_iso"]}">\n'
        f'<meta name="author" content="{SITE_TITLE}">\n',
        og_image=f"{SITE_URL}/assets/shots/detection-as-code.jpg",
        json_ld={
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "BlogPosting",
                    "@id": f"{canonical}#article",
                    "headline": post["title"],
                    "description": post["summary"] or post["title"],
                    "datePublished": post["date_iso"],
                    "dateModified": post["date_iso"],
                    "author": {"@id": f"{SITE_URL}/#person"},
                    "publisher": {"@id": f"{SITE_URL}/#person"},
                    "isPartOf": {"@id": f"{SITE_URL}/blog/#blog"},
                    "mainEntityOfPage": {"@id": f"{canonical}#webpage"},
                    "url": canonical,
                    "image": f"{SITE_URL}/assets/shots/detection-as-code.jpg",
                    "keywords": ", ".join(post["tags"]),
                    "articleSection": post["tags"][0] if post["tags"] else "Security",
                    "inLanguage": "en",
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_URL}/"},
                        {"@type": "ListItem", "position": 2, "name": "Writing", "item": f"{SITE_URL}/blog/"},
                        {"@type": "ListItem", "position": 3, "name": post["title"], "item": canonical},
                    ],
                },
            ],
        },
    )}
<body class="blog">
<a class="skip" href="#main">Skip to content</a>
{nav_html('writing')}
<main id="main">
  <article class="post">
    <header class="post-header wrap">
      <p class="blog-eyebrow"><a href="/blog/">← All writing</a></p>
      <h1>{esc(post['title'])}</h1>
      {f'<p class="post-summary">{esc(post["summary"])}</p>' if post["summary"] else ''}
      <div class="post-meta">
        <time datetime="{post['date_iso']}">{post['date_display']}</time>
        <span>{post['minutes']} min read</span>
        <div class="tag-row">{tags}</div>
      </div>
    </header>
    <div class="post-body wrap">
{post['body_html']}
    </div>
  </article>
  <nav class="post-nav wrap" aria-label="Post navigation">
    <a href="/blog/">← All writing</a>
    <a href="/">Portfolio</a>
  </nav>
</main>
{footer_html()}
</body>
</html>
"""


def render_feed(posts: list[dict]) -> str:
    items = []
    for p in posts:
        pub = dt.datetime.combine(p["date"], dt.time(9, 0), tzinfo=dt.timezone.utc)
        items.append(f"""    <item>
      <title>{esc(p['title'])}</title>
      <link>{SITE_URL}/blog/{p['slug']}/</link>
      <guid isPermaLink="true">{SITE_URL}/blog/{p['slug']}/</guid>
      <pubDate>{pub.strftime('%a, %d %b %Y %H:%M:%S +0000')}</pubDate>
      <description>{esc(p['summary'])}</description>
    </item>""")
    if posts:
        latest = dt.datetime.combine(posts[0]["date"], dt.time(9, 0), tzinfo=dt.timezone.utc)
    else:
        latest = dt.datetime(2026, 1, 1, 9, 0, tzinfo=dt.timezone.utc)
    last_build = latest.strftime("%a, %d %b %Y %H:%M:%S +0000")
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>{esc(SITE_TITLE)} — Writing</title>
    <link>{SITE_URL}/blog/</link>
    <description>{esc(SITE_DESC)}</description>
    <language>en</language>
    <lastBuildDate>{last_build}</lastBuildDate>
{chr(10).join(items)}
  </channel>
</rss>
"""


WORK_PAGES = (
    "detection-as-code",
    "cloud-threat-lab",
    "ai-agent-guard",
    "grc-as-code",
    "helpdesk-triage",
)
SITE_REVISED = "2026-12-31"


def render_sitemap(posts: list[dict]) -> str:
    latest_post = max((p["date_iso"] for p in posts), default=SITE_REVISED)
    urls = [
        (f"{SITE_URL}/", SITE_REVISED),
        (f"{SITE_URL}/work/", SITE_REVISED),
        (f"{SITE_URL}/pricing/", SITE_REVISED),
        (f"{SITE_URL}/process/", SITE_REVISED),
        (f"{SITE_URL}/about/", SITE_REVISED),
        (f"{SITE_URL}/contact/", SITE_REVISED),
        (f"{SITE_URL}/privacy/", SITE_REVISED),
        (f"{SITE_URL}/terms/", SITE_REVISED),
        (f"{SITE_URL}/certificates/", SITE_REVISED),
        (f"{SITE_URL}/blog/", latest_post),
    ]
    urls += [(f"{SITE_URL}/blog/{p['slug']}/", p["date_iso"]) for p in posts]
    urls += [(f"{SITE_URL}/work/{slug}/", SITE_REVISED) for slug in WORK_PAGES]
    body = "\n".join(
        f"  <url>\n    <loc>{esc(url)}</loc>\n    <lastmod>{mod}</lastmod>\n  </url>"
        for url, mod in urls
    )
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
{body}
</urlset>
"""


def build_outputs() -> tuple[list[dict], dict[pathlib.Path, str]]:
    posts = []
    for path in sorted(POSTS_DIR.glob("*.md")):
        if path.name.startswith("_"):
            continue
        posts.append(parse_post(path))
    posts.sort(key=lambda p: (p["date"], p["slug"]), reverse=True)

    outputs: dict[pathlib.Path, str] = {
        ROOT / "blog" / "index.html": render_index(posts),
        ROOT / "blog" / "feed.xml": render_feed(posts),
        ROOT / "sitemap.xml": render_sitemap(posts),
    }
    for post in posts:
        outputs[ROOT / "blog" / post["slug"] / "index.html"] = render_post(post)
    return posts, outputs


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="check generated files are up to date")
    args = parser.parse_args()

    posts, outputs = build_outputs()
    if args.check:
        stale = [
            str(path.relative_to(ROOT))
            for path, content in outputs.items()
            if not path.exists() or path.read_text(encoding="utf-8") != content
        ]
        if stale:
            print("Blog output is stale. Rebuild with: python3 scripts/build_blog.py")
            for s in stale:
                print(" -", s)
            return 1
        print(f"OK — {len(posts)} post(s), generated files up to date")
        return 0

    for path, content in outputs.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        print("wrote", path.relative_to(ROOT))
    print(f"Built {len(posts)} post(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
