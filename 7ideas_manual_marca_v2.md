# 7iDeas — Brand System v2

Visual, motion and communication rules for designing and generating assets for **7iDeas** and its products.

v2 keeps everything in v1 (identity, palette, typography, tone) and adds what was built and validated on the web: **premium finish**, **motion system** and **vector animation language**. Every value here comes from the shipped site, not from a mood board.

---

## What changed from v1

| Area | v1 | v2 |
|---|---|---|
| Color | Palette only | Working neutrals for interfaces, where each color is allowed |
| Shape | "Geometric shapes" | Square corners as a hard rule; circles only for round things |
| Typography | Weights | Tracking, numerals, kickers |
| Finish | — | Hairlines, tinted shadows, hover behavior |
| Motion | — | Tokens, curves, durations, triggers, accessibility |
| Vector animation | — | Explanatory SVG scenes: vocabulary and rules |
| Products | — | Sub-brand rules (ConcilIA) |

---

# 1. Brand Identity

**Brand name:** 7iDeas
**Category:** Argentinian software services company.
**Slogan:** Tu aliado tecnológico

7iDeas builds custom software, integrates systems and gives technology strategy to medium-sized companies. It acts as a **technological partner**, not just a provider. The focus is business technology management, not just coding.

**Technology with criteria. Technology with responsibility. Technology integrated into business.**

### Personality

Professional, reliable, strategic, intelligent, modern, structured, minimal, corporate.

Avoid playful startup aesthetics, excessive color, chaotic layouts and cyberpunk futurism. It should feel like **high-level technology consulting**.

---

# 2. Color

## Brand colors

| Role | HEX | Use |
|---|---|---|
| Red | `#FF0000` | Accent: primary CTA, the key word in a headline, the "it matched / it's solved" moment in an animation |
| Black | `#000000` | Logo, maximum contrast |
| Yellow | `#FFC400` | Highlight only, and preferably on dark backgrounds |
| White | `#FFFFFF` | Space |

## Interface neutrals (v2)

Pure black and v1 grays are for print and social media. On screens, use these softer working values:

| Token | HEX | Use |
|---|---|---|
| Ink | `#191919` (`#171717` on the main site) | Text, dark blocks, the featured card |
| Paper | `#FAFAFA` | Alternate section background |
| Line | `#E0E0E0` | Hairlines, card borders, dividers |
| Muted | `#636363` | Secondary text (meets AA on white; v1's `#6E6E6E` is fine only for large text) |
| Dark gray | `#2B2B2B` | Secondary dark surfaces |

## Rules

- Red is an accent, not a background. One red focal point per screen.
- Use one red only. Don't add hover variants like "light red" or "coral" as new colors; on dark backgrounds, `#FF5C5C` is allowed for a hovered link.
- Yellow never goes behind body text on white. On dark backgrounds it marks a single fact (e.g. "You save 17% paying yearly" on the recommended plan).
- No gradients, glows or neon. Color comes in flat areas.

---

# 3. Shape and finish (v2)

What makes it look **premium** is restraint and precision, not effects.

## Corners

- **Square corners on all buttons, cards, inputs, tags and images.** `border-radius: 0` everywhere.
- Use circles only for things that are actually round: status dots, clocks, avatars, the cursor in a demo.
- Never use pill shapes or "slightly rounded" boxes.

## Lines

- Separate content with **1px hairlines** in `#E0E0E0` before reaching for a card.
- On hover, an unselected card darkens its border to ink (`#191919`). It doesn't lift, grow or glow.

## Elevation

- Shadows are rare, soft and tinted with the ink color, never pure black:
  - Resting card: `0 5px 20px #19191908`
  - Lifted element (panel, screenshot): `0 24px 60px #1919190D`
  - Modal: `0 25px 100px #00000033` (the only strong one)
- If the hierarchy reads without a shadow, leave it out.

## Hierarchy through contrast

- The featured element (e.g. the recommended plan) **inverts**: ink background, white text, yellow for its one highlight. It isn't made bigger or framed in color.
- Large geometric overlays (squares, frames, "+") at **10% opacity**, as in v1.

---

# 4. Typography

**Inter** for everything.

| Level | Weight | Detail |
|---|---|---|
| Display / H1–H2 | Bold | Tight tracking: `-0.06em` on very large sizes, `-0.02em` on medium titles |
| Kicker (label above a title) | Bold, UPPERCASE | Open tracking `0.14em`, small size, often red or muted |
| Subtitles | Medium | — |
| Body | Medium / Regular | Lines of 60–70 characters |
| Figures (prices, %, counters) | Bold | `font-variant-numeric: tabular-nums` so digits don't jump |

- To emphasize a word in a headline, use **red or a line break**, never a different font.
- Prices: `$ 49.000` with an Argentine thousands separator and the period right next to it, in small muted text: `/ mes + IVA`.

---

# 5. Motion system (v2)

## Principles

1. **Motion explains, it doesn't decorate.** Every animation shows where something comes from, what changed or how the product works.
2. **Slow enough to read.** Explanatory scenes run calmly, with a pause on the result. Interface feedback stays fast.
3. **It plays once.** Entrances play the first time something enters the viewport and never repeat when you scroll back up.
4. **It never hides content.** Text that arrives from the server is visible without JavaScript. Animation only adds movement on top.
5. **Accessibility is not optional.** With `prefers-reduced-motion`, everything shows in its final state.

## Tokens

These live in `src/motion.scss` and `src/app/shared/motion/motion-tokens.ts`; the two files must match.

| Token | Value | Use |
|---|---|---|
| `--motion-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances, reveals: the brand's main curve |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Interface: hover, press, state changes |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Something moving from one place to another on screen |
| `--motion-quick` | `180ms` | Header, buttons, borders |
| `--motion-reveal` | `640ms` | Content entrance |
| `--motion-stagger` | `85ms` | Delay between items in a group (cap: `255ms`, i.e. 4 items) |
| `--motion-distance` | `24px` | How far content travels on entrance (`22px` sideways) |
| count-up | `950–1200ms`, ease-out quint | Counting up to a figure |

> Note: the code still has near-duplicate curves (`0.2,0.65,0.3,1`, `0.22,0.75,0.25,1`, `0.25,0.45,0.3,1`). New work uses only the three above, and the rest should converge on them.

## Durations

| Type | Duration | Curve |
|---|---|---|
| Hover, color, border | 180–200ms | `ease-out` / `ease` |
| Button press | Scale `0.97–0.98`, 120–160ms | `ease-out` |
| Panel, dropdown, menu | 200–350ms | `ease-out` |
| Content entrance on scroll | 640–720ms | `--motion-ease` |
| Explanatory illustration (plays once) | 0.8–3.4s in total, staged | `--motion-ease` |
| Explanatory loop scene | 8–10s cycle | Mixed, see §6 |

## Never

- `ease-in` on interface elements (it starts slow at exactly the moment the user is looking).
- `scale(0)`: start at `0.6–0.95` together with `opacity: 0`.
- Bounce or elastic effects. The brand is precise, not playful.
- `transition: all`. Animating `width`, `height`, `top`, `left` or `margin`. Use `transform` and `opacity`.
- Infinite animations on controls (pulsing buttons, glowing badges).
- Animating what the user does a hundred times a day, or keyboard shortcuts.
- Parallax or decorative mouse-tracking on data the user is reading.

## Triggers

- **Scroll entrance:** `IntersectionObserver`. Only elements entering through the bottom of the screen animate; anything already visible on load (a reload, an anchor link, a restored scroll position) stays put.
- **Loop scenes** play only while they're on screen (the `cl-motion-play` class) and pause when they leave.
- **Hover with movement** only under `@media (hover: hover) and (pointer: fine)`; on a touch screen, a tap doesn't trigger fake hovers.
- **Pointer parallax** (the home hero): desktop with a precise pointer only. Each layer follows the mouse at its own speed (smoothing 0.065–0.16) to create depth without dizziness.

## Reduced motion

`prefers-reduced-motion: reduce` → no translation, rotation or scaling. Show the final frame of each scene; counters show the real figure; at most a short opacity fade.

---

# 6. Vector animation language (v2)

The product illustrations are **SVG scenes that explain a process**: files arrive, records get matched, an exception gets sorted out. They aren't decoration. Each scene answers "what does this do for me?"

## Drawing

- Lines between **1.5 and 2px**, square geometry, few elements.
- Ink on white or paper. **Red only for the moment of the outcome** (the match, the alert, the button that resolves). Yellow, if it appears, is for one marker.
- Documents are rectangles with gray bars standing in for text. Never write fake real data.
- Every scene has a short caption that states what happens, e.g. "Todo empieza a encajar." ("Everything starts to fit.")

## Vocabulary (the building blocks the site already uses)

| Gesture | How it's built | What it means |
|---|---|---|
| **Stroke drawing** | `pathLength="1"` + `stroke-dashoffset` 1 → 0 | Two things connect |
| **Marching dashes** | dashed line with `stroke-dashoffset` → `-16`, linear, continuous | Data flowing along a route |
| **Document arriving** | `translate` + slight rotation (±16–24°) that settles to 0 | A real file comes in, messy, and the system puts it in order |
| **Spot reveal** | `scale 0.6 → 1` + opacity, `--ease-out` | Result, confirmation (a check, a node) |
| **Scan** | a bar crossing the document vertically and fading out | The system reads the file |
| **Bar / line growing** | `scaleX` / `scaleY` from 0, origin at one end | Progress, a measurement, a link |
| **State swap** | crossfade between "pending" and "matched" (≈5% of the cycle) | It changed state, no theatrics |
| **Exception path** | moves straight on, then turns aside using `--ease-in-out` | Something doesn't match and goes somewhere else to be reviewed |
| **Cursor + press** | the cursor travels to the button; the button goes to `scale(0.92)` and back | A person decides: the team stays in control |
| **Clock / calendar** | hands rotating, calendar arriving with rotation | Time saved, the month-end close |

## Loop timing

A loop scene is a **story with a pause**, not a spinning wheel:

```
0%      7%                          85%   92%   100%
|-enter-|------ result held ---------|-out-|-rest-|
```

- 8–10s cycles. The result stays visible for most of the cycle so it can be read.
- Elements come in staggered (offsets of ~0.3s via `--at: calc(var(--n) * 0.3s)`).
- It ends with a short rest before starting over, so the loop doesn't feel like it's in a hurry.
- The human gesture (cursor and press) comes near the end: the machine prepares, the person confirms.

## Animated illustration checklist

- [ ] Does it explain a real step in the product?
- [ ] Is red only in the outcome?
- [ ] Is the static frame (reduced motion) already understandable on its own?
- [ ] Does it only run while on screen?
- [ ] Does it use only `transform`, `opacity` and `stroke-dashoffset`?
- [ ] Does it read well on mobile without the cursor gesture?

---

# 7. Products and sub-brands (v2)

Products such as **ConcilIA** inherit the 7iDeas system: same red, same Inter, same square corners, same motion system.

- The product has its own logo; endorsement by 7iDeas appears in the footer and the sign-up page ("Más de 20 años convirtiendo problemas reales en software." / "More than 20 years turning real problems into software.").
- **A way back to the company:** arrow + "7iDeas" at the top left of the product's navigation, separated by a hairline. On mobile, inside the menu ("Ir a 7iDeas").
- Prices and figures are always real and confirmed. No invented statistics or testimonials.
- Commercial copy states tax and conditions clearly ("Precios en pesos, más IVA.").

---

# 8. Graphic elements and imagery

**Geometric:** squares, rectangles, frames, the "+" symbol, diagonals, overlapping modules. Circles only as in §3.

**Photography:** real business environments, teams, software development, decisions. It should feel real and professional, without exaggerated emotions or sci-fi tech.

Avoid organic shapes, cartoons and decorative graphics.

---

# 9. Tone of communication

Clear, direct, strategic, confident. No buzzwords, no "revolutionary", no vague innovation. Talk about **business outcomes**.

> Tecnología pensada para resolver.
> Estrategia, desarrollo y visión de negocio en un mismo equipo.
> Pasá de buscar diferencias a entenderlas. Tu equipo al mando.

---

# 10. Instructions for AI and designers

When you generate assets or interfaces for 7iDeas:

1. Use the palette from §2: red as the only accent, ink and white as the base, yellow only as a highlight.
2. Square corners. Hairlines before cards. Soft shadows tinted with ink.
3. Inter Bold for titles with tight tracking; kickers uppercase with open tracking.
4. Motion only if it explains something; use the curves and durations from §5, with no bounce, `ease-in` or `scale(0)`.
5. Vector illustrations follow the vocabulary in §6: line, document, result in red.
6. Always respect `prefers-reduced-motion`, and never hide content behind an animation.
7. No gradients, glows, AI purple, generic 3D or ornamental emoji.

The result should feel like **a high-level technology consulting firm that pays attention to detail**.
