# Creative Design Skills Guide

This document catalogs all **42 skills** installed in this workspace (`41` tracked in [`skills-lock.json`](skills-lock.json) plus `impeccable` v4.13.16) and explains how to use them together for **creative web, UI, motion, and product design**.

> **Where skills live:** All 42 skills exist in `.agents/skills/`, `.claude/skills/`, and `.hermes/skills/`. `impeccable` is also present in `.agent/skills/`, `.gemini/skills/`, and `.github/skills/`.

---

## Quick Overview by Ecosystem

| Ecosystem | Source | Count | Focus |
|---|---|---:|---|
| **Impeccable** | Local (`v4.13.16`) | 1 (23 subcommands) | End-to-end design director workflow: product truth, visual worlds, critique, polish, bold/quiet styling, typography, color, motion, live browser picking |
| **Emil Design Eng** | `emilkowalski/skills` | 22 | Design-engineering craft, Apple-inspired interaction feel, web/Expo motion, choreography, gestures, interactive prototyping, UI libraries, layout shift & interruptibility checks |
| **Better Interface** | `jakubkrehel/skills` | 17 | Domain craft systems (color, typography, layout, surfaces/icons, motion, UX copy, WCAG 2.2 accessibility), Figma-to-code, component variants, state workbenches, stress testing, viewport audits |
| **Companion Utilities** | `mattpocock/skills`, `cursor/plugins` | 2 | Requirement/design interviewing (`grill-me`) and code cleanup (`deslop`) |

---

## Creative Design Workflow (Idea to Shipped)

Use this sequence when designing and building a creative frontend experience from scratch or refining an existing one:

1. **Define Product & Concept**
   - `/impeccable init` → capture durable product facts (`PRODUCT.md`).
   - `/impeccable shape` or `/grill-me` → resolve UX architecture, user flow, and design decisions before writing code.
   - `/explain-interface` → inspect how a reference site, visual effect, or animation was built from a URL or screenshot.
2. **Explore Bold Visual Directions**
   - `/prototype` → build genuinely distinct interactive directions behind a live visual picker and promote the winner.
   - `/variant` → compare 3 purposeful variations of a specific component along one axis (Structure, Density, Emphasis, Type, or Voice).
   - `/impeccable` (`bolder`, `quieter`, `overdrive`, `delight`, `live`, `generate`) → amplify visual ambition, refine tone, or generate variants directly in the browser.
   - `build-design` → translate a Figma file or design screenshot into code using existing tokens and components.
3. **Craft the Visual System**
   - `better-colors` → OKLCH color ramps, semantic tokens, and measured contrast pairs.
   - `better-typography` → type scales, optical sizing, font features, wrapping, and truncation.
   - `better-layout` → spacing ratios, grouping, reading order, responsive structure, and RTL readiness.
   - `better-ui` + `emil-design-eng` + `apple-design` → surface depth, borders/shadows, icon states, press feedback, and translucent materials.
   - `better-writing` → microcopy, labels, empty states, and error clarity.
   - `/pick-ui-library` (+ `ask-sonner`) → pick proven primitives (`base-ui`, `cmdk`, `Sonner`, `motion`, `NumberFlow`, `Cobe`, etc.) instead of hand-rolling fragile widgets.
4. **Add Purposeful Motion & Gestures**
   - `animate` / `better-motion` → decide *whether* to animate, then set exact curves, durations, scales, and exit behavior.
   - `choreograph` → sequence hero entrances, staggers, view swaps, and multi-part transitions.
   - `gestures` → 1:1 finger-tracking drag, swipe, drawers, and rubber-banding.
   - `animation-vocabulary` → find the exact motion term for a visual effect you want to prompt or design.
5. **Critique, Stress-Test & Polish**
   - `better-interface` / `/interface-review` / `/impeccable critique` → holistic heuristic review across craft dimensions.
   - `better-accessibility` / `/impeccable audit` → WCAG 2.2 keyboard, focus, ARIA, and contrast compliance.
   - `/review-animations`, `animation-performance`, `interrupt-ui`, `fix-layout-shift` → enforce 60fps composited motion, mid-animation interruptibility, and zero CLS jumps.
   - `/break`, `break-ui`, `/state-machine`, `/viewport-audit`, `mobile-native` → stress-test worst-case content, component states, every viewport width, and mobile touch behavior.
   - `/impeccable polish` / `distill` / `harden` → final craft pass before shipping.
6. **Capture Rules & Maintain**
   - `/impeccable document` & `extract` → record `DESIGN.md` and reusable tokens/components.
   - `/learn-taste` → convert your design corrections from a session into permanent project rules.
   - `deslop` → remove AI-generated code slop after fast iteration.

---

## Complete Skill Catalog (All 42 Skills)

> **Invocation legend:** Skills marked **Manual (`/command`)** have `disable-model-invocation: true` in their frontmatter and are meant to be invoked explicitly when you want that workflow. All other skills activate automatically when relevant or can be requested by name.

### A. Full-Lifecycle Design Systems & Routing (3)

#### 1. `impeccable` — Master Creative Design & Craft Suite
- **Source:** Local (`v4.13.16`) · **File:** [`.agents/skills/impeccable/SKILL.md`](.agents/skills/impeccable/SKILL.md)
- **What it does:** Comprehensive frontend design-director skill covering websites, landing pages, portfolios, dashboards, product UI, and native iOS/Android screens. Scales ambition by surface mode (**Persuade**, **Operate**, **Read**, **Experience**) and enforces a craft floor (`reference/craft-floor.md`), bundled linting scripts, subagent reviewers, and live browser element picking.
- **Impeccable Subcommands (23 + 1 alias):**

| Category | Command | Purpose in Creative Design |
|---|---|---|
| **Build** | `init` *(alias: `teach`)* | Capture product truth in `PRODUCT.md` without inventing visuals yet |
| | `shape` | Plan UX, structure, and brief before writing UI code |
| | `document` | Generate `DESIGN.md` from an existing codebase |
| | `extract` | Extract reusable design tokens and components |
| | `craft` *(deprecated)* | Deprecated alias for `new-work` |
| **Evaluate** | `critique` | UX and visual design review with heuristic scoring |
| | `audit` | Accessibility, performance, and responsive checks (web & native) |
| **Refine** | `polish` | Final visual and interaction quality pass before shipping |
| | `bolder` | Amplify safe, generic, or bland designs into something distinctive |
| | `quieter` | Tone down overly loud, cluttered, or aggressive interfaces |
| | `distill` | Strip an interface down to its essence and remove unnecessary complexity |
| | `harden` | Production edge cases, error states, and internationalization |
| | `onboard` | Design first-run experiences and empty states |
| **Enhance** | `animate` | Add purposeful motion and transitions |
| | `colorize` | Introduce strategic, cohesive color to flat interfaces |
| | `typeset` | Upgrade typography, font pairing, scale, and readability |
| | `layout` | Fix spacing, visual rhythm, and hierarchy |
| | `delight` | Add memorable personality and micro-interactions |
| | `overdrive` | Push creative execution past conventional limits (ambitious effects) |
| **Fix** | `clarify` | Improve UX copy, labels, and error messages |
| | `adapt` | Adapt layouts across devices and screen sizes (web & native) |
| | `optimize` | Diagnose and fix UI rendering/runtime performance |
| **Iterate** | `live` | Visual mode to pick and edit elements directly in a live browser |
| | `generate` | Generate variants or versions of a named element in the live browser |

#### 2. `ask-emil` — Design-Engineering Skill Router
- **Source:** `emilkowalski/skills` · **Invocation:** Manual (`/ask-emil`) · **File:** [`.agents/skills/ask-emil/SKILL.md`](.agents/skills/ask-emil/SKILL.md)
- **What it does:** Recommends the single best skill or short sequence from Emil Kowalski's workflow (`prototype` → build → break/verify → `learn-taste`, plus upkeep and references) for whatever UI situation you describe.

#### 3. `better-interface` — Cross-Discipline Interface Reviewer
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/better-interface/SKILL.md`](.agents/skills/better-interface/SKILL.md) (`review-format.md`)
- **What it does:** Orchestrates a complete review across all seven `better-*` disciplines (`accessibility`, `layout`, `writing`, `typography`, `color`, `ui`, `motion`) and produces one ranked, evidence-backed report.

---

### B. Concept Sharpening, Ideation & Visual Exploration (6)

#### 4. `grill-me` — Relentless Design & Plan Interview
- **Source:** `mattpocock/skills` · **Invocation:** Manual (`/grill-me`) · **File:** [`.agents/skills/grill-me/SKILL.md`](.agents/skills/grill-me/SKILL.md)
- **What it does:** Interviews you relentlessly to expose unexamined assumptions and sharpen a plan or creative design concept before implementation.

#### 5. `prototype` — Multi-Direction Interactive Prototyper
- **Source:** `emilkowalski/skills` · **Invocation:** Manual (`/prototype`) · **File:** [`.agents/skills/prototype/SKILL.md`](.agents/skills/prototype/SKILL.md) (`PICKER.md`)
- **What it does:** Builds multiple genuinely different, working interactive versions of a UI piece behind a live visual picker so you can flip between directions in the browser and promote the winning concept into real code.

#### 6. `variant` — Component Variant Explorer
- **Source:** `jakubkrehel/skills` · **Invocation:** Manual (`/variant`) · **File:** [`.agents/skills/variant/SKILL.md`](.agents/skills/variant/SKILL.md) (`picker.md`)
- **What it does:** Builds three distinct variants of a specific UI component inside the real page behind an interactive picker, varying purposefully along one axis (**Structure**, **Density**, **Emphasis**, **Type**, or **Voice**) while keeping craft standards intact.

#### 7. `state-machine` — Component State Workbench
- **Source:** `jakubkrehel/skills` · **Invocation:** Manual (`/state-machine`) · **File:** [`.agents/skills/state-machine/SKILL.md`](.agents/skills/state-machine/SKILL.md) (`switcher.md`)
- **What it does:** Renders every reachable state of one component (loading, empty, error, plan tiers, permissions, feature flags) on a temporary scratch page with mock data and a keyboard switcher so you can refine every state visually.

#### 8. `build-design` — Figma & Design-Image Implementation
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/build-design/SKILL.md`](.agents/skills/build-design/SKILL.md) (`figma.md`)
- **What it does:** Implements UI faithfully from a Figma file (via Figma MCP) or exported design image using the project's existing design tokens and components, then visually verifies the build against the source design.

#### 9. `explain-interface` — Visual Effect & Frontend Reverse-Engineer
- **Source:** `jakubkrehel/skills` · **Invocation:** Manual (`/explain-interface`) · **File:** [`.agents/skills/explain-interface/SKILL.md`](.agents/skills/explain-interface/SKILL.md) (`read-the-system.md`, `find-the-effect.md`, `from-an-image.md`, `no-browser.md`)
- **What it does:** Breaks down how an inspiring website, layout system, visual effect, or animation was built from a live URL or screenshot—explaining the architecture or layer stack in paint order.

---

### C. Core Visual Systems & Design Philosophy (9)

#### 10. `emil-design-eng` — Design Engineering Craft Philosophy
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/emil-design-eng/SKILL.md`](.agents/skills/emil-design-eng/SKILL.md)
- **What it does:** Core taste and interaction-craft guide covering unseen details that compound: press states (`scale(0.97)`), popover `transform-origin`, tooltip timing, CSS transitions vs keyframes, `clip-path` reveals, and when *not* to animate.

#### 11. `apple-design` — Fluid Physical Interfaces & HIG Principles for Web
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/apple-design/SKILL.md`](.agents/skills/apple-design/SKILL.md)
- **What it does:** Translates Apple's interface principles to the web: spring physics, momentum and interruptible transitions, gesture-driven drawers/sheets, translucent layered materials and depth, optical typography (sizing, tracking, leading), and spatial consistency.

#### 12. `better-colors` — Color Systems, Ramps & Contrast
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/better-colors/SKILL.md`](.agents/skills/better-colors/SKILL.md) (`palette-generation.md`, `palette-structure.md`, `token-naming.md`, `color-usage.md`, `contrast.md`, `color-formats.md`, `reporting.md`)
- **What it does:** Generates neutral, accent, and status color ramps (defaulting to perceptual `oklch()` or matching existing formats), maps steps to semantic tokens, converts formats, and measures exact rendered contrast ratios.

#### 13. `better-typography` — Type Scales, Font Features & Rendering
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/better-typography/SKILL.md`](.agents/skills/better-typography/SKILL.md) (`choosing-fonts.md`, `spacing-and-sizing.md`, `variable-fonts-and-opentype.md`, `wrapping-and-punctuation.md`, `details-and-accessibility.md`, `css-cheat-sheet.md`, `reporting.md`)
- **What it does:** Establishes and audits font selection, type scale, line length/height, OpenType/variable font features, wrapping, truncation, punctuation, and CSS/Tailwind typographic polish.

#### 14. `better-layout` — Visual Hierarchy, Spacing & Responsive Structure
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/better-layout/SKILL.md`](.agents/skills/better-layout/SKILL.md) (`grouping-and-alignment.md`, `spacing-and-adaptivity.md`, `reporting.md`)
- **What it does:** Designs grouping (space first, background shapes second, divider lines last), alignment, reading order, responsive grids, sticky-chrome offsets, translation expansion room, and RTL mirroring.

#### 15. `better-ui` — Surface Polish, Borders, Shadows & Icons
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/better-ui/SKILL.md`](.agents/skills/better-ui/SKILL.md) (`surfaces.md`, `icons.md`, `reporting.md`)
- **What it does:** Polishes visual surfaces and iconography with exact values for concentric border radii, optical alignment, layered shadows, hover gating, scroll containment, and icon sizing/states.

#### 16. `better-writing` — Product Voice & Microcopy
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/better-writing/SKILL.md`](.agents/skills/better-writing/SKILL.md) (`patterns.md`, `reporting.md`)
- **What it does:** Crafts and audits interface copy—button labels, headings, error messages, empty states, and confirmations—so it matches product voice and guides users clearly.

#### 17. `pick-ui-library` — Curated Creative Frontend Library Picker
- **Source:** `emilkowalski/skills` · **Invocation:** Manual (`/pick-ui-library`) · **File:** [`.agents/skills/pick-ui-library/SKILL.md`](.agents/skills/pick-ui-library/SKILL.md)
- **What it does:** Matches UI tasks to a taste-curated library list: `base-ui` (primitives/drawers), `cmdk` (command menus), `Sonner` (toasts), `input-otp`, `Leva` (control GUIs), `motion` (springs/layout/exits), `NumberFlow`, `torph` (animated text), `Cobe` (3D globes), `Satori` (OG images), `shiki`, `Liveline` & `recharts`, `dnd kit`, `Virtuoso`, `zustand`, `clsx`, `cva`, and `next-themes`.

#### 18. `ask-sonner` — React Toast Implementation & Styling
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/ask-sonner/SKILL.md`](.agents/skills/ask-sonner/SKILL.md) (`API.md`)
- **What it does:** Guides installation, theming, Tailwind styling, custom icons, loading/promise toasts, dark mode, and modal layering for the Sonner toast library.

---

### D. Motion, Choreography, Gestures & Performance (11)

#### 19. `animate` — Web Animation Builder
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/animate/SKILL.md`](.agents/skills/animate/SKILL.md) (`RECIPES.md`)
- **What it does:** Builds web animations from scratch in strict decision order: whether to animate at all, purpose, tool (CSS vs Motion), GPU-friendly properties, easing curve and duration, interruption, and exit behavior.

#### 20. `better-motion` — Motion Rules & Exact Interaction Recipes
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/better-motion/SKILL.md`](.agents/skills/better-motion/SKILL.md) (`enter-exit.md`, `transitions.md`, `icon-transitions.md`, `layout-animation.md`, `drag.md`, `performance.md`, `slow-motion.md`, `reporting.md`)
- **What it does:** Provides exact numeric values for duration, easing, scale (`0.96` press), and travel distance along with implementation recipes for enters/exits, icon swaps, shared layout transitions, height animation, and drag.

#### 21. `choreograph` — Multi-Element Sequencing & Hero Entrances
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/choreograph/SKILL.md`](.agents/skills/choreograph/SKILL.md) (`RECIPES.md`)
- **What it does:** Coordinates several elements moving together—staggered lists, hero entrances, container view swaps, sibling gap closing on exit, and rich multi-part state morphs—so motion reads as one unified gesture.

#### 22. `gestures` — 1:1 Drag, Swipe & Sheet Physics
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/gestures/SKILL.md`](.agents/skills/gestures/SKILL.md)
- **What it does:** Builds interruptible, finger-tracking touch/pointer interactions: drawers, bottom sheets with snap points, swipe-to-dismiss toasts/cards, drag-to-reorder, pull-to-refresh, rubber-banding, and hold-to-confirm.

#### 23. `animate-expo` — React Native & Expo Motion
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/animate-expo/SKILL.md`](.agents/skills/animate-expo/SKILL.md) (`RECIPES.md`)
- **What it does:** Builds native mobile animations in React Native/Expo using Reanimated, Gesture Handler, Expo Router, and `expo-haptics`—running work on the UI thread with proper gesture handoff.

#### 24. `animation-vocabulary` — Motion Effect Reverse-Lookup Glossary
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/animation-vocabulary/SKILL.md`](.agents/skills/animation-vocabulary/SKILL.md)
- **What it does:** Turns vague descriptions of motion effects (e.g., *"the bouncy thing when a popover opens"* → *Pop in*) into exact design-engineering terminology so you can prompt or communicate ideas precisely.

#### 25. `animation-performance` — 60fps Frame-Budget Optimization
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/animation-performance/SKILL.md`](.agents/skills/animation-performance/SKILL.md)
- **What it does:** Keeps web animations smooth by restricting motion to composited properties (`transform`, `opacity`, `clip-path`), avoiding layout/paint triggers, managing GPU layers (`will-change`), and diagnosing dropped frames.

#### 26. `interrupt-ui` — Mid-Animation Interruptibility Tester & Fixer
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/interrupt-ui/SKILL.md`](.agents/skills/interrupt-ui/SKILL.md)
- **What it does:** Tests animations by interrupting them halfway (rapid clicks, closing a dialog while it opens) and fixes jumps, animation restarts, or blocked pointer events.

#### 27. `find-animation-opportunities` — Motion Discovery Audit
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/find-animation-opportunities/SKILL.md`](.agents/skills/find-animation-opportunities/SKILL.md)
- **What it does:** Read-only scan of a UI/codebase to pinpoint places where purposeful motion would elevate the experience (with exact proposed values) while rejecting places that should stay static.

#### 28. `improve-animations` — Codebase Motion Roadmap Planner
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/improve-animations/SKILL.md`](.agents/skills/improve-animations/SKILL.md) (`AUDIT.md`, `PLAN-TEMPLATE.md`)
- **What it does:** Read-only motion audit across a full codebase that outputs a prioritized list of self-contained implementation plans to elevate existing animations.

#### 29. `remove-animations` — Motion Subtraction & De-cluttering
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/remove-animations/SKILL.md`](.agents/skills/remove-animations/SKILL.md)
- **What it does:** Finds and removes harmful or unnecessary animations—such as delays on keyboard shortcuts, high-frequency surfaces, functional data, and purposeless decoration—to make interfaces feel snappy.

---

### E. Critique, Accessibility, Stress-Testing & Polish (8)

#### 30. `review-animations` — Strict Motion Code Reviewer
- **Source:** `emilkowalski/skills` · **Invocation:** Manual (`/review-animations`) · **File:** [`.agents/skills/review-animations/SKILL.md`](.agents/skills/review-animations/SKILL.md) (`STANDARDS.md`)
- **What it does:** Audits animation and motion code against Emil Kowalski's craft bar, flagging bad easing, slow durations, non-composited properties, missing exit/interruption behavior, and purposeless movement.

#### 31. `better-accessibility` — WCAG 2.2 Accessibility Review & Fixes
- **Source:** `jakubkrehel/skills` · **File:** [`.agents/skills/better-accessibility/SKILL.md`](.agents/skills/better-accessibility/SKILL.md) (`focus-and-keyboard.md`, `semantics-and-aria.md`, `forms.md`, `hit-areas.md`, `screen-readers.md`, `motion-and-zoom.md`, `reporting.md`)
- **What it does:** Performs keyboard-only and screen-reader walks against WCAG 2.2 Level A/AA—fixing semantic HTML, focus rings (`:focus-visible`), form accessibility, announcements, zoom, and reduced-motion support.

#### 32. `interface-review` — Diff / PR Interface Regression Review
- **Source:** `jakubkrehel/skills` · **Invocation:** Manual (`/interface-review`) · **File:** [`.agents/skills/interface-review/SKILL.md`](.agents/skills/interface-review/SKILL.md) (`scope-resolution.md`, `removed-signals.md`)
- **What it does:** Reviews uncommitted changes, a branch, or a pull request specifically for interface regressions across accessibility, layout, copy, typography, color, UI polish, and motion.

#### 33. `break` — Component Scenario Stress-Test Harness
- **Source:** `jakubkrehel/skills` · **Invocation:** Manual (`/break`) · **File:** [`.agents/skills/break/SKILL.md`](.agents/skills/break/SKILL.md) (`scenarios.md`)
- **What it does:** Renders an isolated component on a temporary harness page under every hostile/edge scenario that can reach it and visually flags what broke.

#### 34. `break-ui` — Worst-Case Data Toggle & Resilience Checker
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/break-ui/SKILL.md`](.agents/skills/break-ui/SKILL.md) (`CATALOG.md`)
- **What it does:** Injects worst-case data (extra-long names, unbreakable strings, zero items, huge counts, non-Latin scripts, emoji, missing fields) behind a *"Demo data / Worst case"* toggle, documents what breaks, and fixes overflow/truncation issues.

#### 35. `viewport-audit` — Multi-Width Responsive Sweep
- **Source:** `jakubkrehel/skills` · **Invocation:** Manual (`/viewport-audit`) · **File:** [`.agents/skills/viewport-audit/SKILL.md`](.agents/skills/viewport-audit/SKILL.md) (`browsers.md`, `checks.md`, `measure.js`, `sweep.mjs`, `no-browser.md`, `regression-test.md`, `reporting.md`)
- **What it does:** Sweeps an app across every breakpoint from mobile to wide desktop, fixes constraint/layout breaks, and captures annotated before/after screenshots.

#### 36. `fix-layout-shift` — CLS & Interaction Jump Eliminator
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/fix-layout-shift/SKILL.md`](.agents/skills/fix-layout-shift/SKILL.md) (`CATALOG.md`)
- **What it does:** Tests pages on slow throttled connections at mobile and desktop widths to catch content jumps from fonts, images, late data, or dynamic text widths, fixes root causes, and verifies with before/after video.

#### 37. `mobile-native` — Native-Feeling Mobile Web Polish
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/mobile-native/SKILL.md`](.agents/skills/mobile-native/SKILL.md)
- **What it does:** Eliminates browser-feel giveaways on phones: sticky hover states, tap-highlight flashes, `100vh` viewport bugs, input auto-zoom, pull-to-refresh collisions, notch safe-areas, accidental text selection, and carousel scroll behavior.

---

### F. Design Memory, Automation & Engineering Utilities (5)

These skills sit alongside the design skills in this folder to persist design taste, clean up code, automate background improvements, or support native Swift/iOS builds:

#### 38. `learn-taste` — Session Design Rule Recorder
- **Source:** `emilkowalski/skills` · **Invocation:** Manual (`/learn-taste`) · **File:** [`.agents/skills/learn-taste/SKILL.md`](.agents/skills/learn-taste/SKILL.md)
- **What it does:** Audits your corrections and manual edits from the current design session, generalizes each into a clear rule with its *why*, and (with approval) saves it to `DESIGN.md`, project rules, or lint checks.

#### 39. `deslop` — AI Code Slop Cleanup
- **Source:** `cursor/plugins` · **File:** [`.agents/skills/deslop/SKILL.md`](.agents/skills/deslop/SKILL.md)
- **What it does:** Removes AI-generated code slop and cleans up code style after rapid prototyping or implementation.

#### 40. `afk` — Unattended Project Exploration & Improvement
- **Source:** `jakubkrehel/skills` · **Invocation:** Manual (`/afk`) · **File:** [`.agents/skills/afk/SKILL.md`](.agents/skills/afk/SKILL.md)
- **What it does:** Explores a repository while you are away, generates evidenced UX/product improvements matching the repo's tokens and conventions, implements the strongest ones on a local branch, and leaves a short summary report.

#### 41. `upskill` — Workflow Skill & Hook Proposer
- **Source:** `jakubkrehel/skills` · **Invocation:** Manual (`/upskill`) · **File:** [`.agents/skills/upskill/SKILL.md`](.agents/skills/upskill/SKILL.md) (`reader-brief.md`, `sources.md`)
- **What it does:** Studies the project and past agent sessions to propose and generate custom skills, hooks, or automations tailored to recurring workflows.

#### 42. `write-swift` — Modern Swift & Native Apple Engineering
- **Source:** `emilkowalski/skills` · **File:** [`.agents/skills/write-swift/SKILL.md`](.agents/skills/write-swift/SKILL.md)
- **What it does:** Modern Swift (6.2–6.4) engineering guide covering value types, Swift 6 concurrency, protocols/generics, performance, and Swift Testing—used for native iOS/macOS apps rather than web design.
