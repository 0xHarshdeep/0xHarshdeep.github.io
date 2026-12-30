# harshdeep.me — Portfolio

Work-first portfolio for Harshdeep Singh. The home page is a React app in `app/`
(Vite + TypeScript + Tailwind v4 + shadcn/ui, with Base UI, Radix, Sonner, Vaul,
cmdk, NumberFlow and motion); the case studies, blog, resumes and media stay static.
No trackers.

- `/` — `app/` — hero with **Triage the queue** interactive widget over three
  detection-as-code fixtures, a detection-as-code pipeline section, five projects in
  a spotlight bento, stats, about, resumes, contact, ⌘K command palette and mobile drawer.
- `/work/<slug>/` — five static case-study pages: Detection-as-Code, Cloud Threat
  Detection Lab, AI Agent Runtime Guard, GRC-as-Code and Helpdesk AI Triage.
- `/blog/` — generated static writing, RSS feed and sitemap.
- `/about/` — long-form About / profile page (education, certifications, projects, contact)
  with `ProfilePage` + `Person` JSON-LD; linked from every nav and footer.
- `/certificates/` — hosted copies of the four certificates (NPTEL, Ethical Hacking,
  DSA in Python, RCSCTF-24) with credential IDs and links to the PDFs/JPGs in
  `assets/certificates/`. The role-tuned CV PDFs link to these hosted URLs.

Both surfaces derive from the five UI tokens in `design-system/tokens.css`.
`app/sync-static.mjs` copies `about/`, `work/`, `blog/`, `certificates/`, `assets/`
and `design-system/` into `app/public/` (gitignored) on dev/build so Vite serves the
whole domain.

## SEO

- `npm run build` prerenders the React home page (`app/prerender.mjs` +
  `app/src/entry-server.tsx`) so `app/dist/index.html` ships the full H1, projects,
  stats, about, resumes and accordion/tab text before JavaScript runs; the client
  hydrates that markup. `Reveal` and `NumberStat` render visible text server-side
  (no `opacity:0` or `0` placeholders).
- Every page has a unique title (15–70 chars), meta description (70–165 chars),
  canonical URL on `https://harshdeep.me`, Open Graph/Twitter tags, one `<h1>`,
  alt text and width/height on images, and valid JSON-LD:
  - `/` (root `index.html` and prerendered `app/dist/index.html`): `WebSite`
    (`#website`) + `ProfilePage` (`#webpage`) + `Person` (`#person` — the canonical
    `@id` reused across the site) + `ItemList` (`#projects`) + `FAQPage` (`#faq`).
    The React app renders an equivalent visible FAQ section (`app/src/components/faq.tsx`).
  - `/about/`: `ProfilePage` + the same `Person` `#person` (education, credentials,
    awards, `knowsAbout`, `sameAs`) + `BreadcrumbList`.
  - each `/work/<slug>/`: `SoftwareSourceCode` (creator → `#person`, `codeRepository`,
    `programmingLanguage`, `keywords`, `about`/`mentions`/`citation` things) +
    `FAQPage` (3 Q&A) + `BreadcrumbList`.
  - `/blog/`: `Blog` (`#blog`, posts → `#person`) + `BreadcrumbList`; each post:
    `BlogPosting` (`#article`, author/publisher → `#person`, `isPartOf` → `#blog`) +
    `BreadcrumbList`.
- Passage optimization: every case study opens with a visible direct answer
  (`.case-answer`), an FAQ section, `Primary sources` outbound links (OBLs) and
  `Related work` links; the About page has an "In one sentence" passage, a standards
  list and credential links. Each case study has a matching blog writeup; the blog
  index has a topic-hubs block linking the five projects, About, and primary sources.
- `sitemap.xml` lists all 15 URLs with `lastmod`; `robots.txt` points at it.
- `scripts/check.py` enforces all of the above; CI runs it on every push.

## Preview locally

```bash
cd ~/portfolio/app
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview   # http://localhost:4173, production build
```

The legacy static home page at the repo root still works with
`python3 -m http.server 8080` until the Pages source is switched.

## Deploying the React app

GitHub Pages still serves `main` root (legacy build). To switch to the app:

```bash
gh api -X PUT repos/0xHarshdeep/0xHarshdeep.github.io/pages -f build_type=workflow
git push origin main   # .github/workflows/pages.yml builds app/ and deploys app/dist
```

`app/dist` carries `CNAME`, `.nojekyll`, the built home page and every static
case study, blog post, resume PDF and screenshot.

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
Each post is the long-form companion to one `/work/<slug>/` case study, with a
direct-answer opening paragraph, descriptive H2/H3 headings, at least one outbound
link to a primary source, and cross-links to the sibling posts and case study.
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

- `index.html` — hero + interactive detection queue, stats rail, detection-as-code
  pipeline section, selected work (3 featured + 2 compact), about, resumes (SOC /
  DFIR / DevSecOps up front, 4 under Other roles), contact, footer.
- `work/<slug>/index.html` — five static case studies with stats, pipeline diagram,
  one explicit limit and project links.
- `styles.css` — SOC-console dark theme on `design-system/tokens.css` (mono labels,
  severity colours, status tags, flow diagrams, case-study layout, reduced-motion).
- `script.js` — mobile nav, scroll progress, reveal observer, stat counters, hero
  triage widget, subtle pointer tilt, copy email.
- `assets/shots/` — five distinct 1600×1000 project screenshots:
  `detection-as-code.jpg`, `cloud-threat-lab.jpg`, `ai-agent-guard.jpg`,
  `grc-as-code.jpg`, `helpdesk-triage.jpg`.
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
  IT/App Support, Customer Success, Operations/BA), each with clickable links to the
  hosted certificates.
- `assets/certificates/` — hosted PDF/JPG copies of the four certificates linked
  from `/certificates/`, `/about/` and the CV PDFs.
- `certificates/index.html` — certificate index with credential IDs, verification
  notes and stable links.
