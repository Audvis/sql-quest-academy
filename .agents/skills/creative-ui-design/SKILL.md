---
name: creative-ui-design
description: >-
  Opinionated visual art direction and modern UI architecture skill for web applications.
  Use when designing or redesigning interfaces so they look intentional, crafted, and distinctive
  instead of generic AI-generated Tailwind templates. Covers anti-slop rules, typography pairings,
  cohesive color systems, split-pane workbench layouts, and micro-interaction craft.
---

# Creative UI Design — Anti-Generic Web Craft

Use this skill whenever building or redesigning a web interface that should feel like a real, thoughtfully art-directed product rather than a generic SaaS template.

## 1. Anti-Slop Rules (What to Eliminate)

Before writing a single line of CSS or JSX, strip out the habits that make interfaces look generic:

- **No card-inside-card nesting**: Avoid wrapping every heading, prompt, editor, table, and sidebar in rounded bordered cards floating on a dark background. Use **structural hairline dividers (1px)**, **docked split panes**, and **surface elevation steps** instead.
- **No default Tailwind indigo-on-slate**: Never default to `bg-slate-950` + `bg-slate-900` + `bg-indigo-600` + `border-slate-800`. Craft an intentional palette with named CSS custom properties (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--border-subtle`, `--accent-primary`, `--accent-signal`).
- **No pill-badge or emoji spam**: Replace decorative emojis (`🚀`, `📊`, `🌱`) and clusters of glowing pill badges with crisp monochrome/semantic icons, uppercase tracked micro-labels (`10px–11px`), and clean typographic hierarchy.
- **No redundant chrome**: Never put a subtitle that repeats the title, a bloated row of 14 shortcut chips above an editor, or helper text explaining obvious buttons.

## 2. Commit to ONE Visual Direction

Choose one cohesive direction tailored to the product's domain and apply it consistently across every view:

1. **Carbon Workbench (Developer Tools / IDEs / Interactive Coding)**
   - **Palette**: Deep carbon canvas (`#090B0E`), panel surface (`#101318`), elevated surface (`#171B22`), hairline borders (`#222834`), crisp bone-white ink (`#F4F5F7`), muted steel (`#8B95A5`), and one electric signature accent (e.g., Acid Lime `#C6F135` with dark ink `#090B0E` on primary buttons, paired with warm Amber `#F5A524` for XP/streaks and Cyan `#38BDF8` for data types).
   - **Typography**: Expressive geometric display (`Bricolage Grotesque` or `Space Grotesk`) for titles + `Plus Jakarta Sans` for prose + `JetBrains Mono` for code, SQL, and tabular metrics (`font-variant-numeric: tabular-nums`).
   - **Layout**: Full-viewport docked split panes (like Linear, Raycast, Supabase Studio, or DataGrip) where instructions, code editor, live results, and database schema stay visible side-by-side without scrolling past stacked boxes.

2. **Editorial Tactile Light (Learning / Reading / Productivity)**
   - **Palette**: Warm paper (`#F7F4EE`), crisp white cards (`#FFFFFF`), charcoal ink (`#141413`), vermilion (`#E54D2E`) or cobalt (`#1D4ED8`) accent, 1px warm stone rules (`#E5DFD5`).
   - **Typography**: High-contrast editorial serif (`Instrument Serif` / `Fraunces`) for display headings + clean grotesque sans for UI.

3. **Neo-Brutalist Arcade (Gamified / Playful Apps)**
   - **Palette**: High-contrast cream/off-white or deep ink canvas with bold primary blocks, crisp `2px` solid borders, and tactile hard offset shadows (`4px 4px 0`).

## 3. Layout & Hierarchy Principles

- **One focal action per screen**: The primary CTA (e.g., *Ejecutar*, *Continuar*) is the only element wearing the solid primary accent fill. Everything else uses ghost, subtle surface, or hairline styles.
- **Keep reference context beside the work**: In coding/SQL apps, the schema/tables and the mission objective must sit adjacent to the editor on desktop/laptop screens — never buried below the results fold.
- **Clean spatial rhythm**: Align panels to a single grid with consistent `1px` borders, tight inner padding for dense data (tables, schema trees), and generous breathing room for reading (mission objectives, theory guides).
- **Real visual polish**:
  - Subtle dot-grid or top radial ambient glow (kept under 6% opacity so it never muddies readability).
  - Active-tab indicator bars instead of heavy colored pills.
  - `tabular-nums` on all counters, row indices, execution times, and XP bars.
  - Smooth `150ms` transitions and keyboard-shortcut hints (`⌘/Ctrl ↵`) styled as crisp keycaps.

## 4. Verification Checklist

Before finishing any UI pass:
1. Inspect the live rendered app in the browser.
2. Confirm zero card-in-card nesting, zero raw emoji clutter, and clear hierarchy (eye lands on the primary task immediately).
3. Verify contrast on all text, buttons, and data tables (especially light-on-dark and dark-on-accent buttons).
4. Confirm the production build (`tsc` + `vite build`) passes with zero errors.
