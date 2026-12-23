# Design system — harshdeep.me

## References studied (awesome-design-systems)

- **GitHub Primer** — hairline borders, functional density, clear link affordances.
- **Vercel Geist** — monochrome hierarchy, tight display tracking, restrained accent use.
- **Stripe** — editorial spacing, strong numeric/data blocks, quiet surfaces instead of decoration.

## Tokens (`design-system/tokens.css`) — dark cinematic theme

| Token | Value | Role |
| --- | --- | --- |
| `--ui-primary` | `#63d6ad` | actions, links, active states, section marks |
| `--ui-accent` | `#ef8a68` | sparing highlight, severity, index numerals, limit marks |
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

## SOC-console look

- Monospace labels for metadata, section numbers, diagram steps and video captions.
- Severity tones: primary for low/benign, accent for high/critical, mixed accent for medium.
- Status tags on projects: Shipped (primary), Lab (accent), Team (muted).
- One pipeline diagram per project: numbered steps, with the human/audit gate marked.
- No matrix rain, no fake terminal typing, no emoji, no glow blobs, no stock gradients.

## Motion

- Curves: exponential only — `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`.
- Page load: masked hero headline lines rise, hero copy and queue panel settle in.
- Scroll: IntersectionObserver reveals (22px rise, 800ms expo, optional `--d` stagger).
- Data: numeric stat counters run on expo-out.
- Pointer: subtle tilt on project frames for fine pointers only.
- Video: poster shown with a centre play button; native controls after playback starts.
- All motion disables cleanly under `prefers-reduced-motion: reduce`.

## Engagement

- **Play the queue**: three held-out alerts in a triage widget — the visitor calls
  Benign / Suspicious / Malicious, then sees their call beside the model verdict, the
  severity/route tag and a one-line reason captured from the real router + guard.
- **26-second recording**: real SOC Copilot `Router` + `investigate()` output showing
  alert arrival, routing and retrieval, human approval, containment/closure, and the
  injected alert held on the guard route.
- **Resumes**: SOC, DFIR and DevSecOps PDFs up front; four other role variants under
  an accessible `<details>` disclosure.
- **Case studies**: each project links to `/work/<slug>/` with stats, a pipeline
  diagram, result, links and its limit stated exactly once.

## Writing

- Blog index at `/blog/`, posts at `/blog/<slug>/`, RSS at `/blog/feed.xml`.
- Markdown stays in `blog/posts/`; generated HTML is committed and checked by CI.
- `blog/blog.css` mirrors the type stack, tokens and motion: sticky nav, index rows,
  serif article headers, 72ch measure, code/tables, pull quotes, footer nav.

## Forbidden patterns

No glow blobs, no vignette, no emoji, no status eyebrow pills, no matrix rain, no
fake terminal typing, no stock gradients, no trackers, no framework/build step.
Icons are inline SVG line icons. Project screenshots must be distinct and free of
credentials, usernames or emails.
