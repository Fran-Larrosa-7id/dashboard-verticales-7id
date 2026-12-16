---
name: Vertical Intelligence Studio
description: Read-only case file for a market vertical. Ink rail, hairline pages, one red focal point, evidence one step away.
colors:
  signal-red: "#FF0000"
  signal-red-on-ink-hover: "#FF5C5C"
  highlight-yellow: "#FFC400"
  ink: "#191919"
  ink-raised: "#2B2B2B"
  ink-line: "#333333"
  paper: "#FAFAFA"
  white: "#FFFFFF"
  hairline: "#E0E0E0"
  hairline-strong: "#C9C9C9"
  muted: "#636363"
  on-ink-muted: "#A3A3A3"
  rail-text: "#CFCFCF"
  rail-quiet: "#8A8A8A"
  evidence-gray: "#9E9E9E"
  ordinal-gray: "#BDBDBD"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(36px, 4.4vw, 60px)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.045em"
    fontFeature: "'cv11', 'ss01'"
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(22px, 2vw, 28px)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  record-title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(24px, 2.4vw, 32px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  figure:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(36px, 3.6vw, 52px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.05em"
    fontFeature: "'tnum', 'cv11'"
  lede:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.55
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.55
    letterSpacing: "-0.006em"
    fontFeature: "'cv11', 'ss01'"
  small:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.14em"
  identifier:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.02em"
    fontFeature: "'tnum'"
rounded:
  none: "0px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "56px"
  gutter: "clamp(20px, 3vw, 48px)"
  block-pad: "clamp(28px, 3.2vw, 48px)"
  rail: "256px"
  topbar: "64px"
  panel: "min(660px, 100vw)"
  measure: "68ch"
components:
  button:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "42px"
    padding: "0 18px"
  button-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  button-primary:
    backgroundColor: "{colors.signal-red}"
    textColor: "{colors.white}"
    rounded: "{rounded.none}"
    height: "42px"
    padding: "0 18px"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  button-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.none}"
    height: "42px"
    padding: "0 18px"
  button-on-ink:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "42px"
    padding: "0 18px"
  button-small:
    height: "34px"
    padding: "0 12px"
  field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "42px"
    padding: "0 14px"
  tag:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.identifier}"
    rounded: "{rounded.none}"
    height: "24px"
    padding: "3px 9px"
  tag-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  reference-chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "26px"
    padding: "0 9px"
  rail:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    width: "{spacing.rail}"
  nav-link:
    textColor: "{colors.rail-text}"
    padding: "9px 12px"
  nav-link-active:
    backgroundColor: "{colors.ink-raised}"
    textColor: "{colors.white}"
  topbar:
    backgroundColor: "{colors.white}"
    height: "{spacing.topbar}"
  ink-block:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    padding: "{spacing.block-pad}"
  ledger-cell:
    typography: "{typography.figure}"
    padding: "28px 24px 26px"
  record-panel:
    backgroundColor: "{colors.white}"
    width: "{spacing.panel}"
  record-sheet:
    typography: "{typography.record-title}"
    padding: "32px 36px 56px"
  search-dialog:
    backgroundColor: "{colors.white}"
    width: "min(680px, calc(100vw - 32px))"
---

# Design System: Vertical Intelligence Studio

## Overview

**Creative North Star: "The Consulting Case File"**

Studio reads like a bound consulting case file laid open on a desk: an ink spine on the left (the rail), wide white pages separated by 1px hairlines, and a record sheet that slides in beside the page you are reading instead of replacing it. Hierarchy comes from Inter at tight bold sizes, from rules drawn in ink or hairline gray, and from inversion: the one element that matters most on a page is printed in ink with white text. It is a 7iDeas sub-brand and inherits that system wholesale (single red, Inter, square corners, hairlines, ink-tinted shadows, motion tokens, explanatory line-drawn SVG scenes).

Density is that of a working document, not a dashboard. Pages are lists, ledgers, tables and definition lists drawn with hairlines; there are no card grids with colored icon tiles, no gradients, no glows. Color is almost absent so that it can carry meaning: red marks the single outcome a screen is about, yellow marks the single fact inside an ink block, and everything else is ink on white.

The system's distinctive discipline is data honesty made visible. Evidence states (verified, documented, hypothesis, pending, absent) are encoded by **shape and line style**, never by hue. Missing data is drawn as missing (dashed, hollow, "sin dato"), CR-1 axes are drawn as separate intervals and never merged, and zero is shown as zero.

**Key Characteristics:**
- Ink rail, white stage, paper (#FAFAFA) only for hover, selection and quiet notices.
- Square corners everywhere; 1px hairlines instead of containers.
- One red focal point per screen; yellow only on ink.
- Tabular figures for every number; large tight-tracked figures for counts.
- State encoded by shape (filled, hollow, dashed, rotated, circle), never by color.
- Detail opens in a stacked record panel beside the list, with a trail back.
- Calm motion: entrances once, below the fold only; explanatory SVG loops pause off-screen.

## Colors

A near-monochrome ink-on-white palette with one signal red and one highlight yellow, both rationed.

### Primary
- **Signal Red** (signal-red): the outcome of a screen and nothing else. Used for the key phrase of the recommendation (the opportunity to validate first), the ordinal of the first opportunity in the ranked list, the primary button where one exists, the search-hit match underline, the "matched" square in explanatory scenes, the boot error marker, and the brand marks (the red square in the product mark, the "7" in "Ir a 7iDeas").
- **Signal Red, Hover on Ink** (signal-red-on-ink-hover): only the hover state of a text link sitting on an ink block. Not a second accent.

### Secondary
- **Highlight Yellow** (highlight-yellow): one fact on ink. The big "0 resultados de validación humana" figure in the decision block, the "solo lectura" status dot in the rail, the status-marker square of tags placed on ink, the focus ring on ink surfaces, and the scan line of the boot scene.

### Neutral
- **Ink** (ink): body text, the rail, inverted featured blocks (recommendation, decision, human-validation, recommendation-in-full), section rules under section heads, table tops, active tab underline, focus ring on white, chart fills.
- **Raised Ink** (ink-raised): the active rail link background and the hover of solid buttons.
- **Ink Line** (ink-line): hairlines inside ink surfaces (rail dividers, the split between recommendation and decision, rules around the yellow fact).
- **White** (white): the stage, record panel, search dialog, buttons, fields, tags.
- **Paper** (paper): row hover, selected row, selected search hit, notices, report preformatted text, dropzone over-state. Never a page background for whole sections.
- **Hairline** (hairline): every divider, field and chip border, table row rule.
- **Strong Hairline** (hairline-strong): field hover, axis baselines and ticks, meter outline, crumb separators, link underlines at rest.
- **Muted** (muted): secondary text, labels, identifiers, legend text (AA on white).
- **On-Ink Muted** (on-ink-muted): secondary text and labels inside ink blocks.
- **Rail Text** (rail-text) and **Rail Quiet** (rail-quiet): rail link text and rail group labels/icons/footnotes respectively.
- **Evidence Gray** (evidence-gray): dashed border of hypothesis tags, graph node outlines, legend swatch outlines.
- **Ordinal Gray** (ordinal-gray): non-leading sequence and opportunity ordinals, trail separators.

### Named Rules
**The One Red Rule.** Each screen has at most one red focal point, and it marks the outcome (the thing to do or the thing that matched). Brand marks in the rail are exempt. Never add a light red, coral or red tint; the only variant is the on-ink link hover.

**The Yellow-on-Ink Rule.** Yellow appears only on ink surfaces and marks a single fact or a status dot. It never sits behind or as body text on white or paper.

**The Gray-Shade Partition Rule.** Parts of a whole are distinguished by ink-to-gray shades (#191919, #5C5C5C, #8A8A8A, #D4D4D4 in the partition bar) plus a legend with values, never by a hue palette.

## Typography

**Display Font:** Inter (variable, self-hosted, with ui-sans-serif, system-ui, Segoe UI fallback)
**Body Font:** Inter
**Label/Mono Font:** Inter with tabular numerals; no monospace face.

**Character:** One family doing every job. Headings are Inter Bold with aggressively negative tracking (to -0.05em on figures) so titles read as set, not typed; body runs at medium weight (500) with the cv11 and ss01 alternates for a cleaner single-storey a and straight-sided forms.

### Hierarchy
- **Display** (700, clamp(36px, 4.4vw, 60px), 1.02): the market title at the top of each page. Shrinks to clamp(32px, 3vw, 44px) when the record panel is docked.
- **Headline** (700, clamp(22px, 2vw, 28px), 1.15): section titles; the recommendation headline uses a larger clamp(26px, 2.2vw, 34px) at -0.04em, capped at 22ch.
- **Record Title** (700, clamp(24px, 2.4vw, 32px), 1.1): the title of a sheet in the record panel.
- **Title** (700, 17px, 1.3): list item and block titles; 18-20px variants for role questions and opportunity titles.
- **Figure** (700, clamp(36px, 3.6vw, 52px), 1, -0.05em, tabular): ledger counts; 44-52px for the validation ledger and the yellow fact; 26-40px for ordinals.
- **Lede** (500, 17px, 1.55, muted): the line under the page title, max 68ch.
- **Body** (500, 15px, 1.55): reading text, max 68ch (`--measure`); 14-14.5px inside lists, claims and tables.
- **Small / Tiny** (500, 13px / 12px, muted): metadata, captions, legends.
- **Label** (700, 11px, 0.14em, uppercase): structural labels only: rail group names, table column headers (0.12em), record-panel block heads, search result group names.
- **Identifier** (500, 11.5px, 0.02em, tabular): catalog IDs kept as audit metadata beside human names.

### Named Rules
**The Tabular Figures Rule.** Every number that can be compared (counts, values, percentages, IDs, ordinals) uses tabular numerals.

**The Question-First Rule.** Human names and business questions are the type; catalog IDs are set in the small identifier style, never as titles.

## Layout

A fixed two-column shell: a 256px sticky ink rail and a fluid stage whose content caps at 1480px with a fluid gutter of clamp(20px, 3vw, 48px). A 64px sticky topbar (white at 94% with a light backdrop blur, hairline below) carries breadcrumbs, search and the integrity check. Sections are separated by 56px of space and opened by a section head with a 1px ink rule; quiet sections use a hairline rule instead.

Content is composed in hairline-divided grids with zero gap: 4-column ledger, 3-column roles/segments/docs/trust rows, 12-column brief split 7/5. Columns are separated by 1px vertical hairlines with 24-28px inner padding, and the first column hugs the left edge (2px). Reading text is capped at 68ch.

Responsive behavior:
- **At 1241px and above** the record panel docks: the stage reserves the panel width on the right and the page re-flows to its tablet composition (brief stacks, 3-column grids collapse to one, ledger becomes 2x2, search button collapses to its icon).
- **At 1240px and below** the brief and splits stack, and the record panel overlays with a scrim.
- **At 960px and below** the rail becomes an off-canvas drawer (min(300px, 86vw)) behind a menu button; the topbar is 60px; ledgers become 2x2 and 3-column grids one column.
- **At 640px and below** tables become stacked rows, definition lists stack, and the record sheet padding tightens to 24px 20px.

## Elevation & Depth

Flat by default. Depth is conveyed by inversion (ink blocks), hairlines and the stacked panel edges, not by shadows. Shadows are rare, soft and tinted with ink; only the modal shadow is strong.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 24px 60px #1919190D`): the home recommendation brief and the docked record panel.
- **Modal** (`box-shadow: 0 25px 100px #00000033`): the overlaid record panel, the search dialog and the mobile rail drawer.

### Named Rules
**The No-Lift Hover Rule.** Hover never raises, grows or glows. Rows and cells take a paper background; bordered elements darken their border to ink; arrows nudge 3px.

**The Stacked Sheet Rule.** When the record panel holds more than one sheet, its depth is drawn as one or two offset white slivers with hairline edges on its left side, not as a shadow.

## Shapes

Square corners are a global invariant (`border-radius: 0` on every element). Form is built from 1px lines: hairline borders for fields, chips, claim boxes and option blocks; ink borders for buttons and the chosen option. Circles appear only where they carry meaning: the status dot, the hypothesis marker in a tag, and person nodes in the relationship graph. Line style is semantic: solid means recorded, dashed means hypothetical, pending or missing; diagonal hatching means an open (unbounded) interval. Explanatory SVG scenes use 1.5-2px strokes with square caps and miter joins, drawn in currentColor.

## Components

### Buttons
Rectangular, outlined, quick to respond.
- **Shape:** square (0px), 42px tall, 18px horizontal padding, 14px semibold; small variant 34px.
- **Default:** white with an ink 1px border; hover inverts to ink with white text.
- **Primary:** signal red fill, white text; hover turns ink. Counts as the screen's red focal point.
- **Solid:** ink fill; hover raised ink. **On ink:** white fill, ink text; hover paper. **Ghost on ink:** transparent with a #555 border that whitens on hover.
- **Press:** scale(0.97) over 140ms. Trailing arrows nudge 3px on hover.
- **Links:** semibold with a hairline-strong underline offset 4px that darkens to ink on hover; on ink, white with the on-ink red hover.

### Tags (status)
Small outlined labels whose leading 6px marker encodes evidence state by shape:
- **Verified:** filled ink square.
- **Documented:** hollow ink square.
- **Hypothesis:** dashed gray border and a hollow circle marker.
- **Pending:** dashed 8px square marker.
- **Absent:** muted text and a hollow square rotated 45 degrees.
- **Dark / on ink:** ink or transparent fill with a yellow marker.
Reference chips (26px, hairline border, muted key prefix) link to records; a missing reference is a dashed chip in muted text.

### Inputs / Fields
- **Style:** 42px, white, hairline border, square, 14px text; placeholder #8A8A8A; selects use an inline ink chevron.
- **Hover:** strong hairline border. **Focus:** ink border plus a 1px ink ring (no glow).

### Navigation
- **Rail:** ink, 256px, sticky. Top row "Ir a 7iDeas" returns to the parent brand; then product mark, market switcher (bordered ink-line box), uppercase group labels, and links with an 18px line icon, label and a tabular count.
- **Link states:** rest rail-text; hover white on #222; active raised ink, 600 weight, and a 2px white bar on the left edge.
- **Foot:** read-only status with a yellow dot.
- **Tabs:** 14px semibold muted labels, active in ink with a 2px ink underline that scales in from the left (260ms).
- **Focus:** 2px ink outline offset 3px on white; yellow on ink.

### Page Head
Display market title, lede, and a right-aligned row of status tags (sufficiency level, cutoff date). Stacks when narrow or docked.

### Brief (signature)
The first-viewport recommendation printed on ink with the lift shadow, split 7/5. Left: the recommendation headline with its key phrase in red, body text in #D6D6D6, an explanatory SVG scene with caption, and actions (on-ink button plus a link). Right, separated by an ink-line rule: what direction must decide, a yellow fact (52px figure between ink-line rules) and a list of hollow-square bullets.

### Ledger Counters
A hairline row of four cells, each a label, a large tabular figure that counts up once (ease-out quint, 950-1200ms) and a short note; hover takes paper and reveals a "go" link. Collapses to 2x2.

### CR-1 Axes Track
Each axis (A atractivo, E encaje, V viabilidad) gets its own row: label, an 18px track with a strong-hairline baseline and ticks, the interval as a translucent ink band (14% opacity) with 2px end caps, a 12px square point when a point value exists, and the value text. An open interval is drawn with 135-degree diagonal hatching at 50% opacity instead of a band. Axes are never combined into one bar, score or rank.

### Partition Bar
A 44px bar of segments separated by 2px gaps in ink-to-gray shades, growing from the left once, each segment a button that opens its record; a hairline legend lists name, tabular value and percentage.

### Record Panel (signature)
A white sheet, min(660px, 100vw) wide, entering from the right (340ms). A 64px bar holds back and close icon buttons (38px, hairline bordered) and the trail: the path of opened sheets in muted text with the current one in ink; earlier steps are clickable. Each opened reference pushes a new sheet (slides in 22px over 300ms); back pops it (240ms). Sheets hold a record title, tags, a lead, and blocks with uppercase label heads over definition lists, claim boxes, row lists and option blocks. At 1241px and above it docks beside the page with the lift shadow and no scrim; below, it overlays with a 18% ink scrim and the modal shadow, and traps focus.

### Search Dialog
Centered at 12vh, min(680px, 100vw - 32px), hairline border with the modal shadow; fades and scales from 0.97. A 64px input row at 18px, grouped results under uppercase labels, the selected hit on paper with a 2px ink inset bar, matched text underlined in red, and a keyboard-hint foot.

### Relationship Graph
A hairline-framed canvas with a 320px side list. Nodes encode type by shape (rect, circle for people, dashed diamond for opportunities) in white with evidence-gray outlines; edges are 1.5px gray, dashed when hypothetical; highlight and focus turn strokes ink at 2px.

### Motion
Interface feedback uses ease-out at 180ms. Entrances (opacity plus 24px rise, 640ms, 85ms stagger capped at 3) happen once, and only for elements below the fold at mount. Bars grow from the left once (900ms). Explanatory scenes loop on 9-10s cycles with a pause on the result, and pause when off-screen. Reduced motion shows final states.

## Do's and Don'ts

### Do:
- **Do** separate content with 1px hairlines before reaching for a box; use the ink rule (1px) to open a section.
- **Do** invert the single featured block to ink with white text, and give it at most one yellow fact.
- **Do** spend the screen's one red on the outcome: the key phrase, the first-ranked ordinal, or the primary action.
- **Do** encode evidence state with the tag shapes (filled, hollow, dashed, circle, rotated) and keep the tag text explicit.
- **Do** draw missing values as missing: dashed reference chips, "absent" tags, hatch for open intervals, a literal 0 when the count is zero.
- **Do** draw each CR-1 axis as its own interval track.
- **Do** open detail in the record panel beside the list and push a sheet for each followed reference.
- **Do** use tabular figures for every comparable number.
- **Do** gate movement-on-hover behind `(hover: hover) and (pointer: fine)` and respect reduced motion.

### Don't:
- **Don't** round corners; circles are reserved for the status dot, hypothesis marker and person nodes.
- **Don't** use color to encode evidence state or to separate parts of a whole.
- **Don't** average, sum, rank or turn CR-1 axes into a percentage, score bar or success meter.
- **Don't** show missing data as 0, an empty bar or an invented value.
- **Don't** use yellow on white or paper, or as text color for body copy.
- **Don't** add a second red, a red tint, or a hover red outside ink surfaces.
- **Don't** use gradients, glows, AI purple, generic 3D or ornamental emoji; the diagonal hatch is a line texture for open intervals, not a gradient fill.
- **Don't** lift, scale or shadow elements on hover.
- **Don't** replace the list with the detail view; the record panel never drops the list behind it.
- **Don't** build rounded SaaS card grids with colored KPI icon tiles.
