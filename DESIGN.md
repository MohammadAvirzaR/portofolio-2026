# Avirza Terminal — dark neon portfolio design system

Source: the portfolio of Mohammad Avirza Radyatanza (Design artifact, `Main.dc.html`, 1440 × 4100 fluid page).
Dark theme only. Never introduce a light theme, light sections or a light mode toggle.

## Overview

A black, terminal-flavoured page. Widely tracked monospaced capitals, one hot-pink emphasis word per heading, faint outlined stages and small charcoal "tip" panels. Colour comes only from small gradient proof cards and the plates behind the hero device. Copy is sparse and concrete.

### Essentials

- Headlines are commands: Source Code Pro 42px/50px, weight 700, uppercase, 5px tracking. One meaningful word is pink (`#ee1f66`), the rest white.
- The hero is a framed stage: 1170px max width, 662px min height, 15px corners, left-hand promise, a ~350px upright profile panel on the right that breaks above the frame.
- Commands are rounded rectangles, not pills: 265 × 45px, 10px corners, 12px bold capitals, 5px tracking, led by a small white dot.
- Black owns the page. Charcoal `#29292a` is limited to navigation, tip panels and the closing directory.
- Gradients appear only in small cards and hero plates, never as full-width bands.
- Evidence floats: overlapping dark panels and gradient cards with slight perspective, crossing the stage edge where possible.
- The page ends in a charcoal directory panel with three columns and a lower action-and-legal row.

## Colors

| Name | Value | Use |
| --- | --- | --- |
| Black canvas | `#000000` | Page background everywhere |
| Hot pink | `#ee1f66` | Emphasis word, numbers, link hover, `●`/`▸` markers |
| Pink command fill | `#d9145a` | Button fill only (white label passes 4.5:1); hover `#ee1f66` |
| Charcoal panel | `#29292a` | Navigation, tip cards, directory |
| Device panel | `#0c0c0d` | Dark interface panels (border `rgba(255,255,255,.18)`) |
| Device rim | `#1c1c1d` | 6px rim on the hero device |
| Stage edge | `rgba(255,255,255,.15)` | Stage outline |
| White | `#ffffff` | Headings, body, nav |
| Muted label | `#b8b8b8` | Tip titles, prompt labels, `// comments` |
| Rail silver | `#d6d6d6` | Organisation names, legal line |
| Golden proof | `#ffc400` → `#ff33e0` | Warm gradient (cards, hero plate), horizontal or vertical |
| Blue to mint | `#33beff` → `#33ffb8` | Cool gradient (cards, hero plate) |
| Silver to white | `#cfcfcf` → `#ffffff` | Neutral proof card |

Text on gradient cards is `#000000`.

## Typography

**Source Code Pro** (400, 600, 700) with `font-feature-settings: "zero"`. Stack: `"Source Code Pro", ui-monospace, monospace`. Do not use a proportional sans for headings.

| Recipe | Weight | Size / line | Tracking | Use |
| --- | --- | --- | --- | --- |
| display | 700 | 42px / 50px | 5px, uppercase | Hero and every chapter heading, the big number too |
| label | 700 | 16px / 30px | 5px, uppercase | Credibility line, rail heading, directory title |
| action | 700 | 12px / 20px | 5px, uppercase | Command labels |
| annotation | 400 | 10px / 2 | 4px, uppercase | Tip cards, footer links |
| navigation | 600 | 10px | 5px, uppercase | Top links |
| panel | 400 | 11px / 1.9 | 1px, uppercase | Interface panels (terminal panel is sentence case) |
| card | 400 | 11px / 2 | 0.1em | Proof-card text; `strong` inside is 16px, 2px tracking |
| rail | 700 | 11px / 1.6 | 2px, uppercase | Organisation names |

Keep tracking positive, even in large headings. Keep the metric at 42px; hierarchy comes from the pink, not from a bigger numeral.

## Layout

- **Container:** `max-width: 1170px`, side padding 30px, centred. Page side gutter 15px.
- **Stage:** 1px `rgba(255,255,255,.15)` border, 15px radius, 30px padding, flex-wrap, 30px gap, min height 520px (hero 662px).
- **Halves:** text half and visual half, each `flex: 1 1 360px`. Alternate sides between chapters. They stack on narrow screens.
- **Visual half:** relatively positioned, 440px tall (hero 600px), children absolutely positioned.

| Spacing | Use |
| --- | --- |
| 10px | Nav link padding, compact gaps |
| 15px | Tip padding, button dot-to-label gap, nav top offset |
| 20px | Card horizontal padding, nav side padding |
| 25px | Heading-to-tip, tip-to-button |
| 30px | Stage padding, gaps between halves and rail items |
| 50px | Headline group to action row, links to bottom row |
| 100px | Hero and rail top padding, footer top and bottom |
| 150px | Top padding before each chapter stage |

## Corner radius

| Element | Radius |
| --- | --- |
| Stage, nav, directory | 15px |
| Tip, command, card, panel | 10px (panels 12px) |
| Hero device and plates | 24px |

## Components

- **Floating nav:** sticky, 15px from top, 60px high, `#29292a`, 15px radius. Wordmark `> AVIRZA_` left (700), links right (navigation recipe).
- **Terminal tip:** `#29292a`, 15px padding, 265px wide, 25px vertical margin. First line is muted `> 0N / TITLE`, second is a white `> sentence`.
- **Primary command:** `#d9145a`, 265 × 45px, 10px radius, white dot (14px circle) then a 2–3 word label. Same label ("Email me") on every chapter.
- **Panel:** `#0c0c0d`, 1px light border, 16px padding. Pink `em` for the title line; pink `▸` or `●` for markers.
- **Proof card:** gradient fill, black text, 15px 20px padding, 10px radius, bold 16px headline plus one short line.
- **Rail:** 150px-wide text cells, 30px gap, wrapping; a 16px label above.
- **Directory:** `#29292a`, 15px radius, 35px 30px padding; three equal columns, each led by a muted `> Title`; every link and line starts with `>`.

## Imagery and graphics

- **Hero device:** upright panel, 350 × 560px, 6px `#1c1c1d` rim, 24px radius, rising ~40px above the stage. Behind it, two 300 × 500px plates: a yellow→pink vertical gradient offset up-left, and a blue→mint vertical gradient offset down-right. Plates are crisp, never blurred.
- **Floating collage:** two overlapping dark panels (one slightly lower, brighter border) plus one gradient card. Perspective accent: `perspective(900px) rotateY(±10–12deg)`. Leave generous black space.
- **Proof stack:** three cards of different widths (276, 327, 366px), staggered vertically, the silver card forward, shared `rotateX(10deg) rotateY(-10deg)`. Headline beside it stays level.
- No photos, stock art or emoji. Icons are text glyphs (`>`, `▸`, `●`) or the white dot.

## Page flow

1. **Promise:** outlined hero stage with headline, credibility line, tip, command and device.
2. **Credibility:** "Leading teams at" plus the organisation rail.
3. **Capability chapters:** three alternating stages (web systems, games, deployment), each with one pink headline word, one tip, one command, one collage.
4. **Quantified proof:** pink number headline beside the proof stack.
5. **Directory:** contact, work, education, then command and legal line.

## Writing

- Direct, friendly and concrete. Speak in actions and outcomes, not company-speak.
- Headings 3–8 words; the pink word carries the benefit ("Ship real **web** systems").
- Tips are one sentence, 10–20 words, naming the actual stack or feature.
- Use only facts from the CV. No invented metrics, testimonials, logos or endorsements.
- Avoid: synergy, revolutionary, ecosystem, long manifestos.

## Do

- Keep display at 42px/50px, 700, 5px tracking.
- One pink word or number per heading.
- Center frames at 1170px with 30px inner padding.
- Keep the tip card and command at the same 265px width as one unit.
- Let the hero device and cards cross the stage boundary.
- Keep the faint-outline stages on black.

## Don't

- Don't add any light background, light section or light theme.
- Don't use a proportional sans for headings or negative tracking.
- Don't turn commands into fully rounded pills.
- Don't fill every stage with `#29292a`.
- Don't add soft drop shadows to panels; separation comes from fill and outline.
- Don't make the metric larger than 42px.
- Don't make proof cards a uniform grid.
- Don't add an email signup or a large closing slogan to the directory.

## Accessibility

- Pink `#ee1f66` on black is ~5:1; keep the white button label on `#d9145a`, not on lighter pinks.
- Use real `<a>` and `<nav>` elements; decorative glyphs stay out of headings.
- Keep touch targets 44px or taller where possible (commands are 45px).
- Minimum text is 10px uppercase; keep it to short phrases because tracking consumes width.

## Using this file

1. Keep the tokens above as the single source of truth.
2. Plan the content into the five-part page flow before building.
3. Build with the component specs; recreate the hero device and proof stack from the graphics recipes.
4. Check at desktop (1440) and phone (390) widths against the Do and Don't lists.
