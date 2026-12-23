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

## Publish (GitHub Pages)

The repo is already initialized and committed on `main`. Push it and enable Pages:

```bash
cd ~/portfolio
gh repo create portfolio --public --source=. --push
gh api -X POST repos/0xHarshdeep/portfolio/pages -f source[branch]=main -f source[path]=/
```

Site: `https://0xharshdeep.github.io/portfolio/` (or `https://harshdeepsingh.me` once the
Namecheap Student Pack `.me` domain is claimed and a `CNAME` file with `harshdeepsingh.me`
is committed; DNS: `A @ 185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
`185.199.111.153` + `CNAME www → 0xharshdeep.github.io`).

CI: `.github/workflows/checks.yml` runs `scripts/check.py` (local assets, anchors,
resume paths, project ids, JS syntax), Gitleaks secret scan, and Semgrep SAST on every
push. Run locally with `python3 scripts/check.py`.

## Files

- `index.html` — hero, dossier, stats rail, ticker, recruiter role-matcher + interactive triage demo, in-browser JD fit check, five projects, about, toolkit, timeline, resume rail, contact
- `design-system/tokens.css` — the five UI tokens (`--ui-primary`, `--ui-accent`, `--ui-almost-black`, `--ui-almost-white`, `--ui-secondary-text`); every surface/border derives from them
- `design-system/DESIGN.md` — references studied, tokens, type, motion, forbidden patterns
- `styles.css` — cinematic dark theme consuming the tokens, with load choreography, reveal/mask/parallax motion
- `script.js` — page-load sequence, scroll reveals, expo stat counters, parallax + cursor tilt, active-nav tracking, resume rail (controls, wheel, drag), role matcher, alert-triage demo, in-browser JD fit scanner, copy-email, mobile nav, scroll progress
- `assets/resumes/` — 7 role-tuned PDFs copied from `~/job-hunt/cv/current/` (SOC, DFIR, DevSecOps/AppSec, Network/NOC, IT/App Support, Customer Success, Operations/BA)
- `assets/shots/` — real dashboard screenshots from the project repos
