# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS with native ES modules, no build step and no runtime dependencies. Served locally by a small Node static server (`studio/serve.mjs`). Chosen by the user over Angular and Vite+TS; the data-access layer (repositories) is kept separate so a later port to Angular stays straightforward.

## Users

Three internal 7iDeas audiences, weighted equally on the home screen:

- **Dirección**: reads the conditional recommendation, opens the leading opportunity, sees what is missing and decides whether to authorize a validation through the established channel.
- **Comercial**: searches an organization (e.g. Nueva Clínica Chacabuco, Lamansys), checks its record, sites, links and sources, then the prospect linked to an opportunity and its pending test.
- **Investigación**: explores technologies and processes, separates offer / documented adoption / unknown validity, and traces a claim to its evidence and source.

## Product Purpose

Vertical Intelligence Studio is the single read-only interface for consuming what Vertical Intelligence produces for a market vertical: documentary research and commercial analysis. It answers what we know, what we could do, what we don't know, and where the backing is, without users opening folders, multiple HTML reports or memorizing catalog IDs. Success: a user picks a market and walks from conclusion to evidence and back without losing context.

## Positioning

Studio is not another agent. It does not run research, does not produce commercial judgments, does not recompute CR-1 scores and does not replace human approvals. It is an honest projection of sealed, versioned deliverables that keeps documentary, commercial and human-validation states visibly distinct.

## Operating Context

- Data comes only from `03-datos-reales/`: the two ZIPs are opened and decompressed in the browser, their SHA-256 checked against the integrity manifest, and their JSON read: research `data/research.json` + `data/intelligence/*.json`; commercial `edicion/analysis.json`.
- Pilot market: VI-002 Salud, Tandil and zone of influence. Level 1, partial sufficiency, cutoff 2026-12-11. Commercial revision r000006, closed internally 2026-12-14.
- Desktop-first business use, adaptable to mobile. Internal, local, read-only.

## Capabilities and Constraints

- Read-only. No writing to publications, seals, manifests, profiles or analyses.
- CR-1 axes (A atractivo, E encaje, V viabilidad) are never averaged, ranked or turned into success percentages. Validation order comes from `validation_sequence`, not from scores.
- Missing data is shown as missing: never zero, never invented.
- Sites (establecimientos) are not organizations; prospects are not sales or clients.
- 0 human results, 45 pending tasks, no action permissions: show exactly that, no invented progress.
- Source text, URLs and Markdown are untrusted data: escape everything, only http(s) external links.
- Must not hardcode VI-002 into screens: markets come from a catalog file so a new publication can be added without touching components.
- Schema/integrity failures are explicit, blocking errors.

## Brand Commitments

Binding: `7ideas_manual_marca_v2.md` (7iDeas Brand System v2). Studio is a 7iDeas product sub-brand: inherits red #FF0000 as the single accent, Inter, square corners, hairlines, ink-tinted shadows, the motion tokens and the explanatory SVG vector-animation vocabulary; carries a way back to 7iDeas in navigation. No gradients, glows, AI purple, generic 3D or ornamental emoji. Tone: clear, direct, strategic; no buzzwords.

## Evidence on Hand

- Real data: the two ZIPs in `03-datos-reales/` (89 organizations, 155 establishments, 83 people, 213 relationships, 327 sources, 408 evidence records, 241 metrics, 288 domain records; 9 opportunities, 18 evaluated alternatives + 9 baselines, 27 prospect records over 18 organizations, 45 validation tasks, 17 actions, 7 courses, 0 human results).
- Closing act: `03-datos-reales/Acta-de-Cierre-Documental-VI-002-r000006.md`.
- Reference prototype: `01-prototipo/` (functional reference, not visual spec). Technical guide: `02-guia-tecnica/`.
- No product logo exists for Vertical Intelligence Studio; no testimonials, clients or pricing may be invented.

## Product Principles

1. Question first, file never: screens are organized by business questions, IDs stay available as audit metadata.
2. Every claim one step from its evidence and source.
3. Uncertainty is information: intervals, partial sufficiency and gaps are shown, not smoothed away.
4. Documentary, commercial and human-validated are three different states and always look different.
5. Context is never lost: detail opens beside the list, filters survive the round trip.

## Accessibility & Inclusion

Keyboard navigation and visible focus throughout, AA contrast, `prefers-reduced-motion` shows final states, content never hidden behind animation.
