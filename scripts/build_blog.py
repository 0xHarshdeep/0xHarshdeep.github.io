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


ARROW = (
    '<svg class="Arrow-module__J08O-q__mk" viewBox="0 0 8 10" aria-hidden="true">'
    '<path d="M0 0L8 5L0 10Z"></path></svg>'
)
EMAIL = "harshdeep@harshdeep.me"
SHORT_LOC = "Phagwara, Punjab"


def arrow_link(label: str, href: str, cls: str = "ArrowLink-module__W-qu5W__inline",
               external: bool = False, aria_label: str = "") -> str:
    target = ' target="_blank" rel="noopener noreferrer"' if external else ""
    aria = f' aria-label="{esc(aria_label)}"' if aria_label else ""
    return f'<a class="{cls}" href="{esc(href)}"{target}{aria}>{label}{ARROW}</a>'


def page_head(title: str, description: str, canonical: str,
              extra_meta: str = "", json_ld: dict | None = None) -> str:
    ld_meta = (
        f'<script type="application/ld+json">{json.dumps(json_ld, ensure_ascii=False)}</script>\n'
        if json_ld
        else ""
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{esc(canonical)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Harshdeep Singh — Writing" href="/blog/feed.xml">
<link rel="stylesheet" href="/assets/ref/site.css">
<link rel="stylesheet" href="/assets/editorial.css">
<script defer src="/assets/editorial.js"></script>
{extra_meta}{ld_meta}</head>
<body class="Site-body">"""


def nav_html(active: str = "") -> str:
    nav_items = [("work", "/work", "Work"), ("writing", "/blog", "Writing"),
                 ("about", "/about", "About")]
    links = "\n".join(
        f'<a{" aria-current=\"page\"" if key == active else ""} href="{href}">{label}</a>'
        for key, href, label in nav_items
    )
    contact = (
        f'<span class="Head-module__IUe_Ua__contact" aria-current="page">Contact{ARROW}</span>'
        if active == "contact"
        else f'<a class="Head-module__IUe_Ua__contact" href="/contact">Contact{ARROW}</a>'
    )
    return f"""<header class="Head-module__IUe_Ua__head" aria-label="Site">
<nav class="Head-module__IUe_Ua__nav" aria-label="Primary">
{links}
</nav>
<a class="Head-module__IUe_Ua__mast" aria-label="Harshdeep Singh, Detection engineering and cloud security, home" href="/">
<span class="Head-module__IUe_Ua__name">Harshdeep Singh</span>
<img alt="" loading="eager" width="64" height="16" decoding="async" class="Head-module__IUe_Ua__orn" src="/lexicon/fleuron.svg"/>
<span class="Head-module__IUe_Ua__role">Detection engineering &amp; cloud security</span>
</a>
{contact}
</header>
<nav class="Strip-module__PrBHaW__strip" aria-label="Primary">
{links}
</nav>"""


def shoulder_html(links: list[tuple[str, str]], title: str = "On this page") -> str:
    items = "\n".join(
        f'<li><a href="#entry-{anchor}" data-index="entry-{anchor}">{esc(label)}</a></li>'
        for anchor, label in links
    )
    return f"""<aside class="Shoulder-module__K9b5RG__shoulder">
<p class="Shoulder-module__K9b5RG__title">{esc(title)}</p>
<ol class="Shoulder-module__K9b5RG__thumb" aria-label="On this page">
{items}
</ol>
</aside>"""


def footer_html() -> str:
    return f"""<footer class="Foot-module__zEI0dW__foot">
<p>© 2026 Harshdeep Singh · Phagwara, Punjab</p>
<p>{SHORT_LOC}, India · UTC+5:30</p>
<p class="Foot-module__zEI0dW__links">
<a href="/privacy">Privacy</a>
<a href="/terms">Terms</a>
<a href="/blog/">Writing</a>
<a href="/certificates/">Certificates</a>
</p>
</footer>"""


def page_html(title: str, description: str, canonical: str, shoulder: str,
              main_html: str, extra_meta: str = "", json_ld: dict | None = None) -> str:
    return (
        page_head(title, description, canonical, extra_meta, json_ld)
        + "\n"
        + nav_html("writing")
        + '\n<div class="Shell-module__8To4nG__page">\n'
        + shoulder
        + f'\n<main class="Shell-module__8To4nG__main">\n{main_html}\n</main>\n</div>\n'
        + footer_html()
        + "\n</body>\n</html>\n"
    )


def render_index(posts: list[dict]) -> str:
    shoulder_links = [("open", "Field notes")]
    for p in posts:
        shoulder_links.append((p["slug"], p["title"]))
    shoulder_links.append(("yours", "Get in touch"))

    fields: list[str] = []
    for p in posts:
        tag_text = " · ".join(p["tags"]) if p["tags"] else "Security"
        first_tag = p["tags"][0] if p["tags"] else "Security"
        fields.append(f"""<div class="Work-module__YKK3bG__field">
<section class="Entry-module__IISk4a__entry" id="entry-{esc(p['slug'])}" data-entry="{esc(p['slug'])}" aria-labelledby="h-{esc(p['slug'])}">
<h2 id="h-{esc(p['slug'])}" class="Work-module__YKK3bG__fhw">{esc(p['date_display'])} <i>{p['minutes']} min read</i></h2>
<div class="Work-module__YKK3bG__sense">
<h3 class="Work-module__YKK3bG__name"><a href="/blog/{esc(p['slug'])}/">{esc(p['title'])}</a><i>{esc(first_tag)}</i></h3>
<p class="Work-module__YKK3bG__definition">{esc(p['summary'])}</p>
<dl class="facts">
<div><dt>Published</dt><dd><time datetime="{p['date_iso']}">{esc(p['date_display'])}</time></dd></div>
<div><dt>Reading</dt><dd>{p['minutes']} min</dd></div>
<div><dt>Topics</dt><dd>{esc(tag_text)}</dd></div>
</dl>
<p class="Work-module__YKK3bG__links">
{arrow_link('Read the entry', f"/blog/{p['slug']}/")}
</p>
</div>
</section>
</div>""")

    if not fields:
        fields.append("""<div class="Work-module__YKK3bG__field">
<section class="Entry-module__IISk4a__entry" id="entry-open-note" data-entry="open-note">
<p class="Entry-module__IISk4a__body">First writeup is on the workbench — check back soon.</p>
</section>
</div>""")

    main = f"""<div class="Work-module__YKK3bG__open">
<section class="Entry-module__IISk4a__entry" id="entry-open" data-entry="open" aria-labelledby="h-open">
<p class="Entry-module__IISk4a__headword">Writing <i>field notes</i></p>
<h1 id="h-open" class="Entry-module__IISk4a__title Work-module__YKK3bG__title">Field notes from <em>security</em> and operations.</h1>
<p class="Entry-module__IISk4a__deck Work-module__YKK3bG__deck">Things I build, break, measure and fix — written down with the commands, failures and limits included. Long-form notes on detection engineering, cloud security, LLM runtime guards, GRC and shipping on the open web.</p>
<p class="Entry-module__IISk4a__body">{arrow_link('RSS feed', '/blog/feed.xml')} · {len(posts)} published</p>
</section>
</div>
{chr(10).join(fields)}
<div class="Work-module__YKK3bG__foot">
<section class="Entry-module__IISk4a__entry" id="entry-yours" data-entry="yours" aria-labelledby="h-yours">
<h2 id="h-yours" class="Work-module__YKK3bG__fhw">Get in touch</h2>
<p>If you’d like to discuss a role, a research idea or one of these projects, send a note.</p>
<div class="Work-module__YKK3bG__footActions">
{arrow_link('Get in touch', '/contact', 'ArrowLink-module__W-qu5W__btn')}
{arrow_link('See the work', '/work', 'ArrowLink-module__W-qu5W__ruled')}
{arrow_link('RSS feed', '/blog/feed.xml', 'ArrowLink-module__W-qu5W__ruled')}
</div>
</section>
</div>"""

    description = "Writeups on detection engineering, cloud security, LLM agent guards, GRC and building in public."
    json_ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Blog",
                "@id": f"{SITE_URL}/blog/#blog",
                "name": f"Writing — {SITE_TITLE}",
                "url": f"{SITE_URL}/blog/",
                "description": description,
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
    }
    return page_html(
        f"Writing — {SITE_TITLE}", description, f"{SITE_URL}/blog/",
        shoulder_html(shoulder_links), main, json_ld=json_ld,
    )


def render_post(post: dict, next_post: dict | None = None) -> str:
    canonical = f"{SITE_URL}/blog/{post['slug']}/"
    tag_text = " · ".join(post["tags"]) if post["tags"] else "Security"
    shoulder_links = [
        ("open", "Overview"),
        ("note", "The note"),
    ]
    if next_post:
        shoulder_links.append(("next", "Next note"))
    else:
        shoulder_links.append(("next", "All writing"))

    next_html = ""
    if next_post:
        next_html = f"""<div class="Entry-module__IISk4a__row Entry-module__IISk4a__rowLast CaseStudy-module__iWgjwW__next" id="entry-next" data-entry="next">
<a class="CaseStudy-module__iWgjwW__nextEntry" href="/blog/{esc(next_post['slug'])}/">
<span class="CaseStudy-module__iWgjwW__nextName">{esc(next_post['title'])}
<i>the next note</i>
{ARROW}
</span>
</a>
<div class="CaseStudy-module__iWgjwW__nextAct">
<div class="Entry-module__IISk4a__ctas">
{arrow_link('Get in touch', '/contact', 'ArrowLink-module__W-qu5W__btn')}
</div>
<div class="CaseStudy-module__iWgjwW__more">
{arrow_link('All writing', '/blog/')}
</div>
</div>
</div>"""
    else:
        next_html = f"""<div class="Entry-module__IISk4a__row Entry-module__IISk4a__rowLast CaseStudy-module__iWgjwW__next" id="entry-next" data-entry="next">
<a class="CaseStudy-module__iWgjwW__nextEntry" href="/blog/">
<span class="CaseStudy-module__iWgjwW__nextName">All writing
<i>more field notes</i>
{ARROW}
</span>
</a>
<div class="CaseStudy-module__iWgjwW__nextAct">
<div class="Entry-module__IISk4a__ctas">
{arrow_link('Get in touch', '/contact', 'ArrowLink-module__W-qu5W__btn')}
</div>
<div class="CaseStudy-module__iWgjwW__more">
{arrow_link('See the work', '/work')}
</div>
</div>
</div>"""

    main = f"""<div class="Entry-module__IISk4a__row Entry-module__IISk4a__rowOpen CaseStudy-module__iWgjwW__openRow">
<section class="Entry-module__IISk4a__entry" id="entry-open" data-entry="open" aria-labelledby="h-open">
<p class="Entry-module__IISk4a__headword">Writing <i>{esc(post['date_display'])} · {post['minutes']} min read</i></p>
<h1 id="h-open" class="Entry-module__IISk4a__title CaseStudy-module__iWgjwW__title">{esc(post['title'])}</h1>
{f'<p class="Entry-module__IISk4a__deck CaseStudy-module__iWgjwW__deck">{esc(post["summary"])}</p>' if post["summary"] else ''}
<dl class="CaseStudy-module__iWgjwW__factsRule" style="--facts:3">
<div><dt>Published</dt><dd><time datetime="{post['date_iso']}">{esc(post['date_display'])}</time></dd></div>
<div><dt>Reading</dt><dd>{post['minutes']} min</dd></div>
<div><dt>Topics</dt><dd>{esc(tag_text)}</dd></div>
</dl>
</section>
</div>
<div class="Entry-module__IISk4a__row CaseStudy-module__iWgjwW__sense">
<section class="Entry-module__IISk4a__entry" id="entry-note" data-entry="note" aria-labelledby="h-note">
<div class="CaseStudy-module__iWgjwW__senseHead">
<span class="CaseStudy-module__iWgjwW__senseN" aria-hidden="true">1</span>
<h2 id="h-note">The note</h2>
<p class="CaseStudy-module__iWgjwW__gloss">written from the source and the measurements</p>
</div>
<div class="CaseStudy-module__iWgjwW__senseBody article-body">
{post['body_html']}
</div>
<p class="article-back">{arrow_link('All writing', '/blog/')}</p>
</section>
</div>
{next_html}"""

    json_ld = {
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
    }
    extra = (
        f'<meta property="article:published_time" content="{post["date_iso"]}">\n'
        f'<meta property="article:modified_time" content="{post["date_iso"]}">\n'
        f'<meta name="author" content="{esc(SITE_TITLE)}">\n'
    )
    return page_html(
        post["seo_title"], post["summary"] or post["title"], canonical,
        shoulder_html(shoulder_links, "In this note"), main,
        extra_meta=extra, json_ld=json_ld,
    )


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
    for idx, post in enumerate(posts):
        next_post = posts[idx + 1] if idx + 1 < len(posts) else None
        outputs[ROOT / "blog" / post["slug"] / "index.html"] = render_post(post, next_post)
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
