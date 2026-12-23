# harshdeep.me — Portfolio

Work-first portfolio for Harshdeep Singh. Pure static HTML/CSS/JS — no build step,
no framework, no trackers.

- `/` — hero with **Play the queue** interactive triage widget, 26-second SOC Copilot
  recording, five projects (three in-depth), stats, about, resumes and contact.
- `/work/<slug>/` — five case-study pages: SOC Copilot, Enterprise SIEM/SOAR lab,
  DFIR workbench, DevSecOps pipeline and Outpost.
- `/blog/` — generated static writing, RSS feed and sitemap.

All surfaces, borders and tints derive from the five UI tokens in
`design-system/tokens.css` via `color-mix()`.

## Preview locally

```bash
cd ~/portfolio
python3 -m http.server 8080
# open http://localhost:8080
```

## Live

- `https://harshdeep.me` — GitHub Pages from `main` of
  `0xHarshdeep/0xHarshdeep.github.io` (this repo).
- `https://0xharshdeep.github.io/` — Pages default hostname; `www.harshdeep.me`
  redirects to the apex.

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
  TXT   _dmarc v=DMARC1; p=quarantine; pct=100; rua=mailto:harshdeep.singh@harshdeep.me
  CAA   @     0 issue "letsencrypt.org"
  ```

  Email: `harshdeep@harshdeep.me` (Zoho Mail India, default mailbox and public
  contact); `harshdeep.singh@harshdeep.me` remains an alias on the same mailbox.
  The public phone number is removed from the site, structured data, scripts and
  all 7 resume PDFs (`scripts/check.py` scans the resume PDFs too).

  Takeover hardening: Namecheap Domain Lock ON, WHOIS privacy ON, auto-renew ON;
  GitHub Pages custom domain verified with HTTPS enforced; CAA restricts issuance
  to Let's Encrypt; DMARC p=quarantine with DKIM + SPF aligned on Zoho Mail India.

Deploy = commit + `git push origin main`; GitHub Pages rebuilds automatically.

CI: `.github/workflows/checks.yml` runs `scripts/check.py`, Gitleaks secret scan and
Semgrep SAST on every push.

## Checks

```bash
python3 scripts/build_blog.py --check && python3 scripts/check.py
```

`scripts/check.py` verifies local links/anchors on the home page, five case studies
and generated blog; required sections and media; distinct screenshots per project;
one limit statement per case study; sitemap coverage; absence of the public phone
number in text sources and resume PDFs; resume paths; blog freshness and `node --check script.js`.

## Writing / blog

Markdown posts live in `blog/posts/YYYY-MM-DD-slug.md` (see `_TEMPLATE.md`).
A zero-dependency script generates the static pages, index, RSS feed and sitemap:

```bash
cp blog/posts/_TEMPLATE.md blog/posts/2026-12-24-my-writeup.md
# edit front matter + body, then:
python3 scripts/build_blog.py
python3 scripts/check.py
git add -A && git commit -m "post: my writeup" && git push
```

Live at `https://harshdeep.me/blog/`, feed at `https://harshdeep.me/blog/feed.xml`.

## Files

- `index.html` — hero + interactive alert queue, stats rail, 26 s demo section,
  selected work (3 featured + 2 compact), about, resumes (SOC / DFIR / DevSecOps up
  front, 4 under Other roles), contact, footer.
- `work/<slug>/index.html` — five static case studies with stats, pipeline diagram,
  one explicit limit and project links.
- `styles.css` — SOC-console dark theme on `design-system/tokens.css` (mono labels,
  severity colours, status tags, flow diagrams, case-study layout, reduced-motion).
- `script.js` — mobile nav, scroll progress, reveal observer, stat counters, hero
  triage widget, video playback, subtle pointer tilt, copy email.
- `assets/shots/` — five distinct project screenshots:
  `soc-copilot-console.jpg`, `siem-soar.jpg`, `dfir-workbench.jpg`,
  `devsecops-pipeline.jpg`, `outpost-console.jpg`.
- `assets/media/soc-copilot-queue.mp4` — 26 s recording of the real SOC Copilot
  `Router` + `investigate()` output on three held-out alerts (1280×800, H.264).
- `assets/icons.svg` — inline SVG icon sprite (no emoji, no icon font).
- `blog/posts/` — Markdown source; `blog/<slug>/`, `blog/index.html`,
  `blog/feed.xml`, `sitemap.xml` are generated.
- `blog/blog.css` — editorial dark theme on the same five tokens.
- `design-system/tokens.css` — the five UI tokens; every surface/border derives
  from them via `color-mix()`.
- `design-system/DESIGN.md` — references, tokens, type, motion and forbidden
  patterns.
- `scripts/build_blog.py` — markdown-to-static-blog generator + sitemap (`--check`
  for CI freshness).
- `scripts/check.py` — static integrity checks for CI.
- `assets/resumes/` — 7 role-tuned PDFs (SOC, DFIR, DevSecOps/AppSec, Network/NOC,
  IT/App Support, Customer Success, Operations/BA).
