# Design system — harshdeep.sec

## References studied (awesome-design-systems)

- **GitHub Primer** — hairline borders, functional density, clear link affordances.
- **Vercel Geist** — monochrome hierarchy, tight display tracking, restrained accent use.
- **Stripe** — editorial spacing, strong numeric/data blocks, quiet surfaces instead of decoration.

## Tokens (`design-system/tokens.css`) — dark cinematic theme

| Token | Value | Role |
| --- | --- | --- |
| `--ui-primary` | `#63d6ad` | actions, links, active states, section marks |
| `--ui-accent` | `#ef8a68` | sparing highlight, index numerals, small accents |
| `--ui-almost-black` | `#0b0e0d` | page canvas, deep ink surfaces |
| `--ui-almost-white` | `#f0f2ec` | headings, primary ink, contact inversion panel |
| `--ui-secondary-text` | `#9aa39a` | body copy, captions, metadata |

Contrast (WCAG AA+): ink/ground 17.2:1 · secondary/ground 7.5:1 · primary/ground 10.9:1 ·
accent/ground 7.9:1 · ground/primary 10.9:1 · ground/accent 7.9:1.
Every surface, border and tint is derived from the five tokens via `color-mix()`.

## Type

- Display: **Instrument Serif** (regular + italic) — 400 only, tight leading.
- Text: **Inter** 400/500/600.
- Labels/meta: **JetBrains Mono** 400/500, uppercase with tracking.

## Motion (cinetic grammar applied to web)

- Curves: exponential only — `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`,
  `--ease-in-out`, `--ease-in`. No linear ramps except the ticker loop.
- Page load: nav drops in, hero lines mask-reveal from below (1.15s expo, staggered),
  lead/actions rise, dossier slides in rotated; frame 0 already moving.
- Always in motion: dossier has a slow 7.5s live drift; ticker is a continuous marquee.
- Scroll: IntersectionObserver reveals (30px rise, 900ms expo, 80ms stagger);
  project screenshots clip-path mask reveal + 1.14→1 scale settle;
  ledger/timeline rows slide in from left; section rules draw in with scaleX.
- Pointer: project frames tilt up to 2.5° toward the cursor; buttons and rail controls lift.
- Data: stat counters run on expo-out over 1.4s.
- Carousel: scroll-snap rail with prev/next, wheel-to-horizontal scroll (Uniquel
  ScrollableCarousel pattern), and pointer drag.
- All motion disables cleanly under `prefers-reduced-motion: reduce`.

## Recruiter engagement

- **Fast-track role matcher**: chip selects a target role, updates the recommended
  resume download, highlights the best-fit resume card in the rail, and dims
  non-matching projects.
- **Play the queue**: a three-alert interactive triage demo (Sysmon, Wazuh, Suricata)
  with Benign / Suspicious / Malicious calls, instant explanation, and score.

- **In-browser fit check**: paste any job description, get a best-fit role, match
  percentage, matched/missing signal chips, matching projects and the right resume
  download — all client-side, no upload, no model call. Includes two sample JDs.

## Writing

- Blog index at `/blog/`, individual posts at `/blog/<slug>/`, RSS at `/blog/feed.xml`.
- Markdown source stays in `blog/posts/`; generated HTML is committed and checked
  by CI (`scripts/build_blog.py --check` + `scripts/check.py`).
- `blog/blog.css` mirrors the portfolio's type stack, tokens and expo motion:
  sticky nav, index rows with mono metadata, serif article headers, 72ch body
  measure, code blocks, scrollable tables, pull-quote blocks and post footer nav.

## Forbidden patterns (checked)

No glow blobs, no vignette, no emoji, no status eyebrow pills, no stock gradients
(only mask-image edge fade on the ticker). Icons are inline SVG line icons.
