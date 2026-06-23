# Casero — design system

Single source of truth: **`packages/ui/styles/theme.css`**, imported by both
`apps/web` and `apps/admin` `globals.css` (after `@import "tailwindcss"`). Edit
colors there once; both apps update. Tailwind v4 CSS-first (`@theme`), oklch
colors, light + dark.

## Palette

| Token | Role | Light |
| --- | --- | --- |
| `--primary` | Brand violet (buttons, links, active) | `oklch(0.55 0.245 290)` |
| `--secondary` / `--accent` | Soft violet wash (chips, hovers) | `oklch(0.94 0.03 295)` |
| `--background` | App surface (soft lavender) | `oklch(0.975 0.006 300)` |
| `--card` / `--popover` | Raised surfaces | white |
| `--muted-foreground` | Secondary text | `oklch(0.52 0.04 300)` |
| `--mint` `--aqua` `--amber` `--coral` | Category / accent colors | see file |
| `--success` `--warning` `--danger` | Status semantics | see file |
| `*-wash` | Soft tinted backgrounds for the above | see file |

Each accent/semantic color has a `-wash` variant for tinted backgrounds (e.g.
`bg-success-wash text-success` for a positive badge). Dark-mode values are
defined under `.dark`.

## Type
- **Body:** Plus Jakarta Sans → `--font-sans`.
- **Headings** (`h1–h3`, `.font-display`): Bricolage Grotesque → `--font-heading`, tight tracking.
- **Mono:** Geist Mono → `--font-mono`.

## Radius & elevation
- `--radius: 0.9rem` with the `--radius-sm…4xl` scale (use `rounded-lg/xl/2xl`).
- `.shadow-soft` / `.shadow-soft-lg` — brand-tinted elevation for cards/popovers.

## Brand helpers (utility classes)
- `.text-gradient` — violet→aqua clipped to text (hero accents).
- `.bg-grad-violet` / `.bg-grad-mint` / `.bg-grad-aqua` / `.bg-grad-amber` — full-bleed feature/category gradients.

## Icons
Use **lucide-react**, sized `size-4` (inline/buttons) or `size-5` (nav/cards).
Icon-only controls must carry an `aria-label`. Prefer an icon + label for nav
and primary actions; decorative icons get `aria-hidden`.

## Responsive
Mobile-first. Containers cap at `max-w-6xl` with `px-4`. Breakpoints: `sm` 640,
`md` 768, `lg` 1024. Tables scroll horizontally below `sm`; primary nav collapses
to a menu below `md`. Tap targets ≥ 40px.
