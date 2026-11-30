# Design System: AI Smartr, "Paper to Pipeline"

Chosen 2026-11-30 (mockup A). Approved mockup: `~/.gstack/projects/AiSmartr-aismartr-website/designs/design-system-20261130/variant-A.png`.

## Product Context
- **What this is:** Marketing site for AI Smartr, which builds custom AI agents for firms.
- **Who it's for:** Owners and operators of real estate, finance, legal and professional services firms whose work still runs on email, spreadsheets, paper and phone calls.
- **Project type:** Marketing site (static, GitHub Pages), with industry pages, a blog and a booking embed.
- **Memorable thing:** "They get how we work." The site looks like their own office, then shows it being modernized.

## Aesthetic Direction
- **Direction:** Editorial, warm. A legal pad or letterhead: paper, ledger rules, pencil sketches that become gold ink.
- **Decoration level:** Intentional. Faint ledger lines, a thin oxblood margin rule, and pencil-and-ink line drawings. No glows, gradients or glass.
- **Mood:** Inviting and familiar, quietly premium. The technology shows up as precision (gold lines, mono labels), never as neon.
- **Story device:** Each process step is drawn twice: graphite pencil first (how it works today), then redrawn in thin gold vector lines (how it works with us).

## Typography
- **Display and headings:** Fraunces (variable, opsz and wght), weights 400 to 600. It feels like letterhead.
- **Body:** Instrument Sans, 400 and 500.
- **Labels, step numbers and eyebrows:** DM Mono 400 and 500, uppercase, letter-spacing 0.14em.
- **Handwritten notes:** none as a webfont. Margin notes are SVG paths, so there's no extra font weight.
- **Retired:** Barlow Condensed and Outfit.
- **Loading:** Self-hosted woff2, Latin subset, `font-display: swap`. Preload only the hero display weight and body regular.
- **Scale (desktop / mobile):**

  | Level | Desktop | Mobile |
  |---|---|---|
  | Hero | 96 | 56 |
  | H2 | 48 | 34 |
  | H3 | 26 | 22 |
  | Body | 18 | 17 |
  | Small | 15 | 15 |
  | Label | 12 | 12 |

## Color
- **Approach:** Restrained. Paper and ink do the work; gold is the one accent; oxblood is rare.

| Token | Hex | Use |
|---|---|---|
| `--paper` | #F5EFE3 | Page background |
| `--paper-2` | #EDE5D4 | Alternate sections, cards |
| `--rule` | #E3D9C6 | Ledger lines, dividers |
| `--ink` | #1F1A14 | Headlines and body |
| `--ink-2` | #4A4237 | Secondary text |
| `--pencil` | #8A8172 | Sketch strokes, muted labels |
| `--gold` | #B8862B | Primary buttons, ink drawings, links |
| `--gold-dark` | #8C6418 | Link hover, text-size gold (passes AA on paper) |
| `--oxblood` | #7A1F24 | Margin rule, step numbers, underline flourishes, the "Today" label |

- **Dark section:** Only the closing booking block uses ink (#1F1A14) with paper text and gold.
- **Contrast:** Gold text smaller than 18px uses `--gold-dark`. The primary button is a solid gold fill with ink text.
- **Dark mode:** None for now. The paper theme is the brand.

## Spacing
- **Base unit:** 8px.
- **Density:** Spacious.
- **Scale:** 4, 8, 16, 24, 32, 48, 64, 96, 128.
- **Section padding:** 128px top and bottom on desktop, 72px on mobile.

## Layout
- **Approach:** Creative-editorial. Asymmetric hero: text on the left, the drawing on the right.
- **Margin rule:** A fixed thin oxblood line about 120px from the left edge on desktop. The squid sits in the margin.
- **Grid:** 12 columns, max content width 1200px; 1 column under 768px.
- **Process:** Four columns divided by thin rules with a gold arrow between them. Each column has a step number in oxblood Fraunces, a drawing, a title and a line of text.
- **Radius:** 2px on buttons and cards (square, document-like). No rounded pills.
- **Buttons:** Primary is a solid gold fill, ink DM Mono label and an arrow. Secondary is a text link in DM Mono with an arrow.

## Drawings
- Inline SVG line art only, stroke-based: pencil (`--pencil`, 1.25px, slightly rough) and ink (`--gold`, 1.5px, clean).
- Set: the messy desk (hero), the desk-to-flowchart transition, a discovery-call table, a mapped whiteboard, a laptop build, a run dashboard, and the squid in a suit.
- Each drawing is under 12KB. No raster illustrations above the fold.

## Motion
- **Approach:** Intentional. When a drawing scrolls into view, its pencil strokes draw in (stroke-dashoffset), then the gold ink lines draw over them. Elsewhere, short fades only.
- **Easing and timing:** ease-out; 600 to 900ms per drawing; 200ms for hovers.
- **Reduced motion:** Show the finished ink drawing with no animation.
- **Never:** canvas, WebGL, particles, parallax, or scroll-jacking.

## Rules
- Keep every URL, all page text, structured data and short-answer blocks unchanged. Short decorative chapter labels ("Today", "Step 01 Discovery") are allowed.
- Never show client logos or testimonials we don't have.
- Performance budget: Lighthouse mobile Performance 90 or higher, TBT 0ms, CLS 0. Total new font weight 80KB or less.
- Mobile first: the margin rule and squid collapse into a small header mark under 768px.

## Decisions Log
| Date | Decision | Rationale |
|---|---|---|
| 2026-11-30 | "The Deep" and the "Control Room" mockups rejected | Too dark and techy; didn't feel familiar to the buyer |
| 2026-11-30 | "Paper to Pipeline", mockup A | Warm and familiar, tells the modernization story; stands apart from the category's dark look |
