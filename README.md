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
  `CNAME` is committed; DNS records still need to be added in Namecheap
  (Domain List → harshdeep.me → Manage → Advanced DNS):

  ```
  A     @      185.199.108.153
  A     @      185.199.109.153
  A     @      185.199.110.153
  A     @      185.199.111.153
  CNAME www    0xharshdeep.github.io
  ```

  Remove any default Namecheap parking records and set nameservers to Namecheap
  BasicDNS (`dns1.registrar-servers.com` / `dns2.registrar-servers.com`, already active).

Deploy = commit + `git push origin main`; Pages rebuilds automatically.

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
