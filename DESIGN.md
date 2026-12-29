---
name: Arthur Henrique
description: Portfólio de desenvolvedor full stack em formação, desenhado como um grafo de commits impresso em papel claro.
colors:
  ground: "#f4f5f6"
  surface: "#ffffff"
  ink: "#15171c"
  ink-hover: "#2a2e36"
  ink-soft: "#2a2e35"
  muted: "#5a616b"
  placeholder: "#7b828c"
  line: "#dfe2e6"
  line-strong: "#c9ced5"
  lane-off: "#e3e6ea"
  lane-python: "#2f55d4"
  lane-sql: "#0b6e8c"
  lane-js: "#d99a00"
  lane-php: "#7b3fb8"
  lane-html: "#c24e17"
  lane-css: "#bb2f6c"
  lane-java: "#8a5a2b"
  lane-node: "#2f7a2d"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(4rem, 7.8vw, 7rem)"
    fontWeight: 760
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 4.4vw, 4rem)"
    fontWeight: 740
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Bricolage Grotesque, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.75rem, 2.4vw, 2.25rem)"
    fontWeight: 720
    lineHeight: 1
    letterSpacing: "-0.03em"
  title-sm:
    fontFamily: "Bricolage Grotesque, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  lede:
    fontFamily: "Bricolage Grotesque, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.125rem, 1.4vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Bricolage Grotesque, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Bricolage Grotesque, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  data:
    fontFamily: "JetBrains Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "0.78rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  stroke: "2px"
  focus: "4px"
  tag: "5px"
  refchip: "6px"
  control: "8px"
  button: "10px"
  shot: "12px"
  panel: "16px"
  pill: "999px"
spacing:
  trunk-x: "56px"
  gutter: "128px"
  edge: "96px"
  bar-h: "72px"
  section: "112px"
  row-gap: "28px"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.small}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "48px"
  button-ink-hover:
    backgroundColor: "{colors.ink-hover}"
    textColor: "{colors.surface}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "48px"
  button-line-hover:
    backgroundColor: "{colors.surface}"
  ref:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "5px 12px 5px 9px"
  ref-picked-python:
    backgroundColor: "{colors.lane-python}"
    textColor: "{colors.surface}"
  ref-picked-js:
    backgroundColor: "{colors.lane-js}"
    textColor: "{colors.ink}"
  tag-python:
    backgroundColor: "{colors.lane-python}"
    textColor: "{colors.surface}"
    typography: "{typography.data}"
    rounded: "{rounded.tag}"
    padding: "3px 7px"
  tag-js:
    backgroundColor: "{colors.lane-js}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.tag}"
    padding: "3px 7px"
  badge:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "5px 10px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "28px"
  input:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "11px 13px"
  input-focus:
    backgroundColor: "{colors.surface}"
---

# Design System: Arthur Henrique

## Overview

**Creative North Star: "Grafo de commits"**

The portfolio is a git history printed on light paper. A single main line (the trunk) runs down the whole page in the left gutter; every section is a node on it, courses are commits, and each language is a coloured branch that merges into the projects that shipped. Git is drawn as a clear printed diagram, never as a terminal costume: the ground is cool light grey, surfaces are white with hairline borders, and ink is near-black.

Colour is spent only on branches. Eight lane colours, one per language, appear in graph strokes, lane strips, `git checkout` ref buttons and language tags, and nowhere else. Everything else is ink, grey and white, so a branch colour always means "this language". Type is a heavy, tightly tracked grotesque for names and headings and a monospace reserved for data: refs, dates, hours, handles.

Density is editorial and calm: large display name, generous section spacing (112px), log-like rows separated by hairlines rather than a grid of equal cards. Motion tells the graph's story once (branches draw on load, the trunk fills as you scroll) and then gets out of the way.

**Key Characteristics:**
- A page-long trunk (3px) at a fixed gutter offset with round section nodes that fill when reached.
- Eight lane colours, one per language, used only for lanes, refs and tags.
- Bricolage Grotesque for all prose; JetBrains Mono only for data.
- Hairline-bordered white surfaces on a cool grey ground; one soft shadow pair.
- Round nodes, 3px lines, 10–16px corners on surfaces, full pills on refs and chips.
- A sticky `git checkout` filter bar that lights one branch and dims the rest.

## Colors

A neutral printed-diagram palette (cool grey ground, white surfaces, near-black ink) carrying eight saturated language lanes as its only colour.

### Primary
- **Commit Ink** (ink): the trunk, nodes, headings, body text, the primary button, the "no ar" badge, focus outlines and the toast. Hovered primary buttons step to **Ink Hover** (ink-hover).

### Secondary (language lanes)
- **Python Blue** (lane-python), **SQL Teal** (lane-sql), **JavaScript Amber** (lane-js), **PHP Violet** (lane-php), **HTML Rust** (lane-html), **CSS Raspberry** (lane-css), **Java Walnut** (lane-java), **Node Green** (lane-node): one per language, each mapped through a single `--c` custom property per `ref--*` / `lane--*` class. They draw graph branches and lane strokes, ring lane nodes, fill picked ref buttons and fill language tags. Text on every lane colour is white, except JavaScript Amber, which always carries ink text.

### Neutral
- **Cool Paper** (ground): page background, unreached node fill, input rest background, dialog preview wells.
- **White Sheet** (surface): panels, project rows, refs, chips, dialogs, row hover fill.
- **Soft Ink** (ink-soft): ledes and descriptive paragraphs inside panels.
- **Graphite Muted** (muted): section intros, meta/data text, unselected nav links, checkout labels.
- **Placeholder Grey** (placeholder): form placeholders only.
- **Hairline** (line): panel borders, row separators, bar bottom borders.
- **Strong Hairline** (line-strong): unfilled trunk, screenshot frames, ref and control borders, freelance step rail.
- **Lane Off** (lane-off): the seven unlit slots of every lane strip and lanes demoted by an active filter.

### Brand asset exception
The site icon and top-bar mark, `assets/brand/ah.svg` (AH monogram: steel #141414 tile with rx 9, glass #EFF1EC letters, #1D3FA8 pane), predates this world and ships unchanged. Its colours are a brand-asset exception and are not part of this palette; do not sample them into UI.

### Named Rules
**The Colour Is a Branch Rule.** A lane colour appears only on a branch stroke, a lane strip, a `git checkout` ref or a language tag, and always for the language it names. No lane colour on headings, buttons, links, backgrounds or decoration.

**The One Lane, One Language Rule.** Each language owns exactly one lane colour and one fixed slot in the 8-slot strip (Python, SQL, JavaScript, PHP, HTML, CSS, Java, Node.js). Adding a language means adding a lane, never reusing one.

**The Amber Carries Ink Rule.** Anything filled with JavaScript Amber uses ink text and an ink dot; white on amber fails contrast.

## Typography

**Display Font:** Bricolage Grotesque (with Helvetica Neue, Arial, sans-serif)
**Body Font:** Bricolage Grotesque (same family, variable weight 200–800)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, Menlo, Consolas, monospace)

**Character:** A chunky, slightly quirky grotesque set heavy and tight for names and headings, relaxed at regular weight for prose; the monospace is the diagram's annotation hand, used only where the content is data.

### Hierarchy
- **Display** (760, `--fs-display`, 0.92, -0.04em): the hero name only, broken onto two lines.
- **Headline** (740, `--fs-h2`, 0.95, -0.035em): section headings beside their trunk node.
- **Title** (720, `--fs-title`, 1, -0.03em): live-project names and the contact e-mail.
- **Title Small** (700, `--fs-h3`, 1.15–1.2, -0.02em): repository, path, step and panel headings.
- **Lede** (400, `--fs-lede`, 1.55): hero introduction, max 30em, Soft Ink.
- **Body** (400, `--fs-body`, 1.6): prose, max 34–46em per block.
- **Small** (600 for controls, 400 for notes; `--fs-small`): buttons, nav, refs, form labels, notes.
- **Data** (500–600, `--fs-meta`, mono): dates, hours, institutions, ref names, tags, checkout counts, handles. Month headers in the course log use mono at `--fs-small`.

### Named Rules
**The Mono Is Data Rule.** JetBrains Mono is used only for machine-like data: refs (`HEAD → main`, `git checkout`), dates, hours, counts, language tags and handles. Prose, headings and buttons are never mono.

**The No Uppercase Rule.** No text is uppercased or letter-spaced for labelling; hierarchy comes from weight, size and the mono/sans switch.

## Layout

The page is a 1440px-max column with a left gutter that holds the trunk. The trunk sits at `--trunk-x` and content starts at `--gutter`; section nodes are positioned in the gutter on the trunk line, level with each heading. The right edge padding is `--edge`. A sticky 72px (`--bar-h`) top bar with a translucent ground veil carries the AH mark, nav and "Pedir orçamento".

The hero is two columns (copy, then a 610px git log with an SVG graph where python/sql/js branches merge into "ChurrasPlan está no ar" and php into "ENEM TRI está no ar"). Sections are separated by 112px. Project and course rows lead with a 96px column holding an 8-slot lane strip (12px per slot), then text; repository rows add a 360px thumbnail column (320px below 1180px, full width below 860px) and a trailing link. Rows are separated by hairlines rather than gaps. Directly under the top bar, the `git checkout` filter bar sticks (top: `--bar-h`) over projects and courses.

Breakpoints: at 1360px the checkout status wraps under the refs. At 1180px the hero stacks, `--edge` 48px, `--gutter` 104px, `--trunk-x` 44px, live rows drop the screenshot under the text. At 860px `--edge` 18px, `--gutter` 44px, `--trunk-x` 18px, `--bar-h` 64px; the nav becomes a toggled drop panel, the hero SVG graph is replaced by a narrow column of parallel coloured lines with one node per row, project lane strips turn into a horizontal ruler above the title, refs scroll horizontally with a fade mask, and the freelance step rail turns vertical.

## Elevation & Depth

The world is flat paper with hairlines; depth comes from one soft shadow pair, used for things that float (the hero screenshot, dialogs, the mobile nav panel) and as a hover lift on screenshots. Bars use a 0.92 ground veil with a 10px backdrop blur so content passes beneath them.

### Shadow Vocabulary
- **Rest** (`box-shadow: 0 18px 40px rgb(21 23 28 / 0.12), 0 2px 6px rgb(21 23 28 / 0.08)`): the hero screenshot at rest, screenshot and thumbnail hover, mobile nav panel.
- **Lift** (`box-shadow: 0 26px 50px rgb(21 23 28 / 0.16), 0 3px 8px rgb(21 23 28 / 0.08)`): hero screenshot hover, dialogs.

### Named Rules
**The Flat Panel Rule.** Content panels (live projects, about, offer, contact form) are white with a 1px Hairline border and no shadow. Shadow belongs to screenshots and floating layers only.

## Shapes

Round nodes and 3px strokes are the core geometry: trunk and branches are 3px with round caps; section nodes are 19px ink circles (23px for HEAD), month and path nodes 13px, lane nodes 11px rings; merge and current nodes add a double ring (ground gap, then ink ring). The trunk, its fill, lane lines and the freelance step rail round their ends at 2px; the focus outline rounds at 4px. Surfaces round softly: buttons and dialog controls 10px, inputs and copy buttons 8px, screenshot frames 10–12px, panels and dialogs 16px. Refs, chips and badges are full pills (999px); tags 5px; the hero ref chip 6px.

## Components

### Buttons
- **Shape:** gently rounded rectangle (10px), 48px tall, 1.5px ink border, 600 weight at small size, trailing SVG arrow icon.
- **Primary (ink):** ink fill, white text. Hover steps to Ink Hover and lifts 1px.
- **Secondary (line):** transparent with ink border; hover fills White Sheet and lifts 1px.
- **Text link:** underlined 600-weight link with trailing arrow; underline thickens to 2px on hover.

### Refs (`git checkout`)
- **Style:** White Sheet pill, 1.5px Strong Hairline border, a 9px dot in the language's lane colour, small 600 label.
- **State:** hover turns the border to the lane colour; picked (`aria-pressed="true"`) fills with the lane colour, white text and white dot (ink text and dot on JavaScript). A mono result line reports count and hours; "limpar" is an underlined text button.

### Language Tags
- **Style:** 5px-radius mono tag filled with the lane colour, white text (ink on JavaScript), set after a log title.

### Lane Strip
The signature row marker: an 8-slot grid of 2px Lane Off lines; the item's languages light as 3px lines in their lane colour with an 11px ringed node near the top. When a filter is active, non-picked lit lanes return to Lane Off and their rings to Strong Hairline; on mobile the strip becomes a horizontal ruler above the title.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** White Sheet on Cool Paper.
- **Shadow Strategy:** none (see The Flat Panel Rule).
- **Border:** 1px Hairline.
- **Internal Padding:** 28–32px desktop, 18–20px mobile.

### Inputs / Fields
- **Style:** Cool Paper fill, 1.5px Strong Hairline border, 8px radius, body type.
- **Focus:** border turns ink and fill turns White Sheet; no glow.

### Navigation
- **Style:** small-size links in Graphite Muted, ink on hover; current link ink with a 2px underline offset 8px; "Pedir orçamento" is a 40px ink button. Below 860px a 44px bordered toggle opens a full-width ground panel of hairline-separated links with the CTA button at the bottom.

### Trunk and Section Nodes
A 3px Strong Hairline line with an ink fill that scales down from the top to the reader's position; section nodes in the gutter fill with ink when they pass 55% of the viewport.

### Motion
- On load, the hero main and branches draw once via stroke-dashoffset (1.4s, staggered 0.25–0.55s), commit dots appear, and log rows rise 10px in sequence. Easing for everything is `cubic-bezier(0.16, 1, 0.3, 1)`.
- On scroll, the trunk fills to mid-viewport and section nodes fill when reached; rows fade up 12px over 0.7s.
- Filtering dims non-matching items to 0.28 opacity with full grayscale over 0.45s.
- Reduced motion: everything is shown fully drawn and filled, with no animations or transitions.

## Do's and Don'ts

### Do:
- **Do** keep colour on branches: lane colours only on graph strokes, lane strips, refs and tags, each for its own language.
- **Do** put ink text on JavaScript Amber (#d99a00) and white text on every other lane colour.
- **Do** hang every new section off the trunk with a gutter node level with its heading.
- **Do** use JetBrains Mono only for data (refs, dates, hours, counts, handles) and Bricolage Grotesque for everything else.
- **Do** separate log rows with 1px Hairline rules instead of gaps between equal cards.
- **Do** keep panels flat (white, 1px Hairline, 16px corners) and reserve the shadow pair for screenshots and floating layers.
- **Do** ship reduced motion as the finished, fully drawn state.
- **Do** capture project screenshots for the size they are shown at: a 960–1120px wide 16:10 window at 3x, lossless WebP, with a `-card` file (1100px) for the row and a `-zoom` file for the lightbox. A 1440px window shrunk into a thumbnail is unreadable whatever the format.

### Don't:
- **Don't** turn git into a dark terminal costume: no dark mode with neon, no green-on-black, no blinking cursors.
- **Don't** lay projects or courses out as a grid of identical cards.
- **Don't** use a lane colour for anything that is not that language (buttons, links, headings, backgrounds, accents).
- **Don't** sample the AH monogram's steel, glass or blue pane into the UI palette; the mark is a brand-asset exception.
- **Don't** uppercase or letter-space labels, or set prose and headings in mono.
- **Don't** animate the graph more than once per load or loop any motion.
