# harshdeep.sec — Portfolio

Single-page portfolio for Harshdeep Singh. Pure HTML/CSS/JS, no build step, no trackers.
Built with the `design-system-playbook` + `design-system-skill`, referencing GitHub Primer,
Vercel Geist and Stripe (see `design-system/DESIGN.md`).

## Preview locally

```bash
cd ~/portfolio
python3 -m http.server 8080
# open http://localhost:8080
```

## Live

- `https://0xharshdeep.github.io/` — GitHub Pages, built from `main` of
  `0xHarshdeep/0xHarshdeep.github.io` (this repo).
- `https://harshdeep.me` — custom domain from Namecheap via GitHub Student Pack.
  Domain verified in GitHub profile Settings → Pages, `CNAME` committed, Pages
  custom domain set, HTTPS enforced (cert approved); `www` 301s to the apex.

  Active DNS (Namecheap BasicDNS):

  ```
  A     @      185.199.108.153
  A     @      185.199.109.153
  A     @      185.199.110.153
  A     @      185.199.111.153
  CNAME www    0xharshdeep.github.io
  TXT   _github-pages-challenge-0xharshdeep  <verification token>

  MX    @      mx.zoho.in (10), mx2.zoho.in (20), mx3.zoho.in (50)
  TXT   @      v=spf1 include:zohomail.in ~all
  TXT   zmail._domainkey  v=DKIM1; k=rsa; p=<Zoho public key>
  TXT   _dmarc v=DMARC1; p=none; rua=mailto:harshdeep.singh@harshdeep.me
  ```

  Email: `harshdeep@harshdeep.me` (Zoho Mail India, default mailbox address);
  `harshdeep.singh@harshdeep.me` remains an alias on the same mailbox.

Deploy = commit + `git push origin main`; Pages rebuilds automatically.

CI: `.github/workflows/checks.yml` runs `scripts/check.py` (local assets, anchors,
resume paths, project ids, JS syntax), Gitleaks secret scan, and Semgrep SAST on every
push. Run locally with `python3 scripts/check.py`.

## Writing / blog

Markdown posts live in `blog/posts/YYYY-MM-DD-slug.md` (see `_TEMPLATE.md`).
There is no framework or dependency — a small script generates the static pages,
blog index, RSS feed and sitemap:

```bash
cd ~/portfolio
cp blog/posts/_TEMPLATE.md blog/posts/2026-12-24-my-writeup.md
# edit the front matter + body, then:
python3 scripts/build_blog.py        # writes blog/<slug>/index.html, blog/index.html, blog/feed.xml, sitemap.xml
python3 scripts/check.py             # verifies links/assets + checks generated output is fresh
git add -A && git commit -m "post: my writeup" && git push
```

Live at `https://harshdeep.me/blog/`, feed at `https://harshdeep.me/blog/feed.xml`.

## Files

- `index.html` — hero, dossier, stats rail, ticker, recruiter role-matcher + interactive triage demo, in-browser JD fit check, five projects, about, toolkit, timeline, resume rail, contact
- `blog/posts/` — Markdown source for writeups; `blog/<slug>/index.html`, `blog/index.html`, `blog/feed.xml`, `sitemap.xml` are generated
- `blog/blog.css` — editorial dark theme for the blog, consuming the same five tokens (nav, index rows, article body, code/tables, CTA, footer)
- `favicon.svg` — monogram favicon using the same palette (referenced from portfolio + generated blog pages)
- `scripts/build_blog.py` — zero-dependency markdown-to-static-blog generator (`--check` for CI freshness)
- `scripts/check.py` — local asset/anchor checks across home + blog, resume/role-matcher checks, blog freshness, `node --check`
- `design-system/tokens.css` — the five UI tokens (`--ui-primary`, `--ui-accent`, `--ui-almost-black`, `--ui-almost-white`, `--ui-secondary-text`); every surface/border derives from them
- `design-system/DESIGN.md` — references studied, tokens, type, motion, forbidden patterns
- `styles.css` — cinematic dark theme consuming the tokens, with load choreography, reveal/mask/parallax motion
- `script.js` — page-load sequence, scroll reveals, expo stat counters, parallax + cursor tilt, active-nav tracking, resume rail (controls, wheel, drag), role matcher, alert-triage demo, in-browser JD fit scanner, copy-email, mobile nav, scroll progress
- `assets/resumes/` — 7 role-tuned PDFs copied from `~/job-hunt/cv/current/` (SOC, DFIR, DevSecOps/AppSec, Network/NOC, IT/App Support, Customer Success, Operations/BA)
- `assets/shots/` — real dashboard screenshots from the project repos
