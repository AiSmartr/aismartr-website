# AI Smartr Design System: The Deep

Chosen 2026-11-30. Live on the home page first (`index.html`, `deep.css`, `deep.js`); roll out to other pages after review.

## Idea

The visitor descends from a burgundy surface to a dark seabed. The gold squid is the guide. Each section is a depth, and the page gets darker and the gold glows brighter the deeper you go.

## Tokens

| Token | Value | Use |
|---|---|---|
| Surface | `#7a0f20` to `#1a0408` | Hero and the first sections |
| Abyss | `#06070b` | Base background below the surface |
| Gold | `#C4982B` | Brand accent, borders, links |
| Glow | `#FFD36B` | Light in the deep: depth labels, gauge, particles |
| Cream | `#fff7e6` | Headlines and body on dark |

Type stays the same: Barlow Condensed for headlines, Outfit for body, DM Mono for labels and depth readouts.

## Pieces

- **Water** (`.deep-water`): fixed layers whose opacity follows `--d`, scroll depth from 0 to 1.
- **Light rays** (`.dw-rays`): near the surface only, fading out by about 30% depth.
- **Marine snow** (`#deep-snow`): canvas particles, cream near the surface and gold in the deep. 56 on desktop and 26 on mobile; they pause when the tab is hidden.
- **Depth gauge** (`.deep-gauge`): a fixed readout on the right on wide screens. Phones get a small pill at the bottom right instead.
- **Depth marks** (`.depth-mark`): a mono label such as "200 m" above each section's eyebrow.
- **Tentacle** (`.deep-tentacle`): a gold line in the left gutter that draws as you scroll. Wide screens only.
- **Companion squid** (`.deep-companion`): a faint silhouette that sinks and glows with depth.
- **Cards**: dark glass (`rgba(9,9,14,.62)`) with a thin gold border, and a gold glow on hover.

## Rules

- Mark a section as a depth zone with `data-depth="<meters>"` and `data-zone="<label>"`, and add `class="deep-in"` to its inner wrapper.
- Effects are decorative and `aria-hidden`. The page must work and read fully without JavaScript.
- With reduced motion on, there are no particles, sway or bob, and the tentacle is drawn in full.
- Performance budget: TBT 0 ms, CLS 0, Lighthouse Performance 90 or above on mobile. No WebGL and no large images.
- Keep URLs, page text, structured data and the short-answer blocks unchanged when restyling.
