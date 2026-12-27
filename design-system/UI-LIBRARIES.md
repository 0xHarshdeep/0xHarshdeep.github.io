# UI library reference

Saved 2026-12-23. This portfolio is static HTML/CSS/JS with no framework or build step, so React-only libraries are reference for patterns, not direct dependencies. Anything borrowed still has to obey `DESIGN.md`: 5 tokens, no glow blobs, vignettes, gradients, fake terminals or glass.

## Primitives and interaction components

| Library | URL | Notes |
|---|---|---|
| shadcn/ui | https://ui.shadcn.com | Copy-paste React components over Radix/Base UI + Tailwind. Code is owned in-repo. |
| Base UI | https://base-ui.com | Unstyled, accessible React primitives from the Radix/MUI orbit. |
| Radix | https://www.radix-ui.com | Accessible unstyled React primitives (Dialog, Popover, Tooltip, etc.). |
| Sonner | https://sonner.emilkowal.ski | Toast component for React. |
| Vaul | https://vaul.emilkowal.ski | Mobile bottom-sheet / drawer for React. |
| cmdk | https://cmdk.paco.me | Command menu (⌘K) component for React. |
| NumberFlow | https://number-flow.barvian.me | Animated number component, distributed as a web component (framework-agnostic). |

## Galleries and animated component sets

| Library | URL | Notes |
|---|---|---|
| Beautiful UI | https://beautifului.dev | Component gallery / inspiration. |
| RareUI | https://rareui.in | Animated React + Tailwind components. |
| Magic UI | https://magicui.design | Animated marketing components, shadcn-compatible. Mostly glow/marquee/gradient territory. |
| Aceternity UI | https://ui.aceternity.com | Animated React + Tailwind marketing components. Same caveat. |
| 21st.dev | https://21st.dev | Community registry for shadcn-style components. |

## Tooling

| Item | URL | Notes |
|---|---|---|
| pick-ui-library skill | https://github.com/emilkowalski/skills | Emil Kowalski's agent skill for choosing a UI library. |

## Fit for this repo

- **No framework:** shadcn, Radix, Base UI, Sonner, Vaul, cmdk, RareUI, Magic UI and Aceternity all target React; use them as behavior/accessibility references only.
- **Usable pattern-wise:** NumberFlow-style animated counters can be hand-rolled with the existing CSS/JS patterns; cmdk's keyboard/ARIA model is the useful part of the queue widget if it ever needs a command palette feel.
- **Conflicts with `DESIGN.md`:** Magic UI and Aceternity defaults (glow, gradient, marquee, particles, shimmer) are out of bounds here.

## In use (2026-12-23 app build)

`app/` implements the new home page with shadcn/ui-style components on Radix, Base UI
(Accordion, Progress), Sonner toasts, Vaul mobile drawer, cmdk command palette,
NumberFlow counters and motion reveals, plus custom SpotlightCard/Marquee/GridBackdrop
patterns borrowed from Magic UI, Aceternity UI and 21st.dev. Sources live in
`app/src/components`. It still uses the five tokens from `tokens.css`.
