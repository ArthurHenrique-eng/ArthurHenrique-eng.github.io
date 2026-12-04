---
name: Arthur Henrique
description: Portfólio de desenvolvedor full stack em formação, construído como a elevação de uma divisória de vidro com caixilhos de aço.
colors:
  steel: "#141414"
  glass: "#e4e7e2"
  glass-seeded: "#eff1ec"
  glass-shade: "#d6dad4"
  ink: "#141414"
  ink-soft: "#3f4541"
  cobalt: "#1d3fa8"
  cobalt-deep: "#142d7a"
  cobalt-light: "#3a5fd0"
  amber: "#d4901b"
  amber-deep: "#a86c0d"
  amber-light: "#e5a330"
  oxblood: "#6c1b29"
  oxblood-deep: "#4c111c"
  oxblood-light: "#872435"
  on-color: "#f6f7f3"
  glass-lit: "#f4f6f1"
  glass-bright: "#fbfcf9"
  ink-faint: "#5b615d"
  glint: "rgb(255 255 255 / 0.16)"
  glass-on-color: "rgb(255 255 255 / 0.12)"
  edge-on-color: "rgb(255 255 255 / 0.55)"
typography:
  display:
    fontFamily: "Sofia Sans XC, Arial Narrow, sans-serif"
    fontSize: "clamp(5rem, 9.4vw, 9.75rem)"
    fontWeight: 820
    lineHeight: 0.84
    letterSpacing: "-0.005em"
  headline:
    fontFamily: "Sofia Sans XC, Arial Narrow, sans-serif"
    fontSize: "clamp(3.6rem, 6.6vw, 6.75rem)"
    fontWeight: 820
    lineHeight: 0.84
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Sofia Sans XC, Arial Narrow, sans-serif"
    fontSize: "clamp(2.2rem, 3vw, 3rem)"
    fontWeight: 820
    lineHeight: 0.9
  title-s:
    fontFamily: "Sofia Sans XC, Arial Narrow, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 820
    lineHeight: 0.92
  title-xs:
    fontFamily: "Sofia Sans XC, Arial Narrow, sans-serif"
    fontSize: "clamp(1.15rem, 1.5vw, 1.6rem)"
    fontWeight: 780
    lineHeight: 1
  figure:
    fontFamily: "Sofia Sans XC, Arial Narrow, sans-serif"
    fontSize: "clamp(3rem, 5vw, 4.6rem)"
    fontWeight: 760
    lineHeight: 0.9
    fontFeature: "tnum, lnum"
  lede:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.06rem, 1.3vw, 1.24rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.88rem"
    fontWeight: 600
    lineHeight: 1.4
  label:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 640
    letterSpacing: "0.01em"
rounded:
  none: "0px"
spacing:
  bar: "10px"
  bar-mobile: "8px"
  mullion: "18px"
  mullion-mobile: "14px"
  pad: "clamp(18px, 2vw, 32px)"
components:
  pane:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "clamp(18px, 2vw, 32px)"
  pane-seeded:
    backgroundColor: "{colors.glass-seeded}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  pane-hover:
    backgroundColor: "{colors.glass-lit}"
  pane-cobalt:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-color}"
  pane-cobalt-hover:
    backgroundColor: "{colors.cobalt-light}"
  pane-amber:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.ink}"
  pane-amber-hover:
    backgroundColor: "{colors.amber-light}"
  pane-oxblood:
    backgroundColor: "{colors.oxblood}"
    textColor: "{colors.on-color}"
  pane-oxblood-hover:
    backgroundColor: "{colors.oxblood-light}"
  button-glass:
    backgroundColor: "{colors.glass-seeded}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "54px"
  button-glass-hover:
    backgroundColor: "{colors.glass-bright}"
  button-glass-active:
    backgroundColor: "{colors.glass-shade}"
  button-cobalt:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "54px"
  button-cobalt-hover:
    backgroundColor: "{colors.cobalt-light}"
  button-cobalt-active:
    backgroundColor: "{colors.cobalt-deep}"
  button-oxblood:
    backgroundColor: "{colors.oxblood}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "54px"
  button-oxblood-hover:
    backgroundColor: "{colors.oxblood-light}"
  button-oxblood-active:
    backgroundColor: "{colors.oxblood-deep}"
  chip:
    backgroundColor: "{colors.glass-seeded}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "3px 9px 4px"
  chip-on-color:
    backgroundColor: "{colors.glass-on-color}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.none}"
  input:
    backgroundColor: "{colors.glass-seeded}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 14px"
  input-focus:
    backgroundColor: "{colors.glass-bright}"
  lang-selected:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-color}"
---

# Design System: Arthur Henrique

## Overview

**Creative North Star: "The Glazier's Partition"**

The whole site is the elevation of one glazed partition wall. Matte black steel glazing bars are the only line in the system; every piece of content, every link and every control lives behind its own pane of glass. There are no cards floating on a background, no dividers, no rules drawn between things: the gap between two panes *is* the steel, because the page background is the steel and the panes sit on it with a fixed gap. Composition is irregular, the way a real partition is glazed: big panes for what matters, narrow strips and small lights for what supports it, and the grid areas change shape from bay to bay.

Color behaves like stained glass in a clear wall. Most panes are clear or seeded (bubbled) glass. Three saturated glasses carry fixed meanings and appear only where there is something to do or somewhere to go: cobalt for projects and the primary action, amber for courses and certificates, oxblood for contact and freelance. The motion grammar follows from the material: glass only ever brightens. Panes light from behind as they enter the view, sweeping left to right across the wall; hover lights a pane; choosing a language floods the matching panes with color and frosts the rest. Nothing slides, scales, or flies in.

Display type is an extra-condensed, heavy, uppercase face that fills its pane like lettering applied to glass; reading text is a plain, sturdy grotesk. The density is high but the reading is calm, because every unit of content has exactly one frame.

**Key Characteristics:**
- Steel bars (10px, 8px on mobile) between every pane; 18px mullions between bays.
- Clear and seeded glass carry a rolled-glass SVG noise texture; no flat fills.
- Three saturated glasses with fixed roles: cobalt = projects/primary, amber = courses/certificates, oxblood = contact/freelance.
- Square corners everywhere; no shadows; depth is light, not elevation.
- Type is a ten-step --fs-* scale; every font-size in the CSS uses it.
- Motion is only brightening: backlight sweep on entry, hover lights, language selection floods and dims.
- prefers-reduced-motion renders every pane already lit, with no transitions.

## Colors

A wall of pale greenish-grey glass framed in near-black steel, with three deep stained glasses used as signage.

### Primary
- **Cobalt Glass** (cobalt): projects and the primary action. The main call to action ("Ver projetos no ar", "Abrir o site"), the "Todos os repositórios" pane, the current navigation item, a selected language pane, and the body of every project pane that matches the selected language. Hover lightens to Cobalt Light (cobalt-light); press darkens to Cobalt Deep (cobalt-deep). Also the focus-ring color on clear glass.

### Secondary
- **Amber Glass** (amber): courses and certificates. The "Cursos" bay header, course panes that match a selected language, the skip link, the toast, and text selection. Text on amber is Ink, never On-Color. Hover lightens to Amber Light (amber-light). Also the focus-ring color on cobalt and oxblood panes.

### Tertiary
- **Oxblood Glass** (oxblood): contact and freelance. The rail's "Pedir orçamento" pane, the availability pane, the contact bay's main pane, the freelance call to action. Hover lightens to Oxblood Light (oxblood-light); press darkens to Oxblood Deep (oxblood-deep).

### Neutral
- **Steel** (steel): the glazing bars. It is the page background, so every gap between panes reads as a bar; also the 2-4px frames on buttons, chips, inputs, and the image well behind screenshots.
- **Clear Glass** (glass): the default pane.
- **Seeded Glass** (glass-seeded): a brighter, bubbled glass for headline panes, the brand pane, buttons, chips and inputs.
- **Lit Glass** (glass-lit): a clear pane under hover or focus-within.
- **Bright Glass** (glass-bright): the brightest glass, for a hovered glass button and a focused input.
- **Shaded Glass** (glass-shade): a pressed glass button; the scrollbar track.
- **Ink** (ink) and **Ink Soft** (ink-soft): text on glass; Ink Soft for counts, meta lines and secondary captions.
- **On-Color** (on-color): text on cobalt and oxblood glass.
- **Ink Faint** (ink-faint): input placeholder text only.

### Light on Coloured Glass
Three translucent whites are the only light that sits on saturated glass, so a cobalt, amber or oxblood pane never gets a second opaque color inside it.
- **Glint** (glint): the soft-light backlight gradient on every saturated pane.
- **Glass on Color** (glass-on-color): chip fill on saturated panes and the copy button's hover.
- **Edge on Color** (edge-on-color): the chip frame on saturated panes, where a steel frame would vanish.

### Named Rules
**The Signage Rule.** A saturated glass means something. Cobalt only marks projects or the primary action, amber only courses and certificates, oxblood only contact and freelance. Never use one of them as decoration or to add variety to a bay.

**The Steel Is the Line Rule.** Steel is the only line color and the only dark surface. Separation comes from the gap between panes over the steel background (or a steel border of bar width inside a flush pane), never from grey hairlines, tinted borders, or shadows.

## Typography

**Display Font:** Sofia Sans Extra Condensed, self-hosted as "Sofia Sans XC" (fallback Arial Narrow)
**Body Font:** Schibsted Grotesk (fallback Helvetica Neue, Arial)

**Character:** The display face is tall, tight and heavy, like vinyl lettering cut for a shopfront window; the grotesk underneath is plain, legible and slightly firm, so the wall reads as signage first and documentation second.

### Hierarchy
Every font-size in the stylesheet is one of ten `--fs-*` custom properties; there are no literal sizes outside the scale (the only exception is the relative 0.5em unit after a course's hours).
- **Display** (`--fs-display`, 820, clamp(5rem, 9.4vw, 9.75rem); clamp(4.4rem, 25vw, 7rem) under 820px; line-height 0.84; uppercase): the name in the opening pane only.
- **Headline** (`--fs-headline`, 820, clamp(3.6rem, 6.6vw, 6.75rem); clamp(3.4rem, 17vw, 5rem) under 820px; 0.84, uppercase): bay titles ("Projetos", "Linguagens", "Cursos"), always alone in a header pane pinned to its bottom edge.
- **Figure** (`--fs-figure`, 760, clamp(3rem, 5vw, 4.6rem), tabular lining numerals, 0.9): the total hours in the language result. Smaller figures (course hours, step numbers) take the Title size.
- **Title** (`--fs-title`, 820, clamp(2.2rem, 3vw, 3rem), 0.9, uppercase): live project names, channel names, language names, the repositories pane, course and step figures.
- **Title S** (`--fs-title-s`, 800-820, 1.9rem, 0.88-0.92): GitHub project names and the rail's quote pane.
- **Title XS** (`--fs-title-xs`, 760-800, clamp(1.15rem, 1.5vw, 1.6rem), 0.88-1, uppercase): rail navigation, the brand name, the opening's language shortcuts and its small panes (availability, ENEM).
- **Lede** (`--fs-lede`, 400, clamp(1.06rem, 1.3vw, 1.24rem), 1.55, max 34em): the opening intro, bay introductions, the contact email.
- **Body** (`--fs-body`, 400, 1.0625rem / 17px, 1.6, max 36-40em): descriptions inside panes, form fields, course titles at 650.
- **Small** (`--fs-small`, 600-640, 0.88rem): form labels, meta lines, dates, the footer, dialog captions.
- **Label** (`--fs-label`, 600-640, 0.82rem, letter-spacing 0.01em, sentence case): pane labels, project kind, chips, counts, list headings in the language result. Buttons and links sit at 640-650.

### Named Rules
**The Lettering-on-Glass Rule.** Display type is always uppercase and always sits inside a pane, filling it; it is never set loose on the steel and never used for running text.

**The Sentence-Case Label Rule.** Labels are small, weighted, sentence-case grotesk. There is no tracked uppercase label style in this system.

## Layout

The page is one wall: a two-column grid (a 272px left rail, 228px under 1180px, and the bays) with the steel background showing through a gap and padding of one bar (10px). The rail is sticky and full height: brand pane, stacked navigation panes that share the height equally, an oxblood quote pane, and a small row of colored note lights. Bays stack with an 18px mullion between them; inside a bay, panes are separated by one bar.

Each bay opens with a two-pane header (title pane 1.25fr, intro pane 1fr, title pinned to the bottom of a 210px-min pane), then an irregular pane grid built for that content: the opening's five-column arrangement with a narrow vertical color strip, a 1.45fr/1fr live-projects row, a 12-column repositories grid with 7/5, 4/4/4, 8/4 spans, a four-up language selector, flex-wrapped course panes whose width grows with course hours (`--hours`), named-area grids for path and contact. In the opening, the feature is a flush pane holding a screenshot of ChurrasPlan cropped so no text is cut at the pane edge, and availability is its own oxblood pane linking to contact. Pane padding is `clamp(18px, 2vw, 32px)`.

Under 1180px the opening collapses to three columns and four-up grids become two-up. Under 820px the bar thins to 8px and the mullion to 14px, everything stacks to one column, the rail becomes a sticky steel top bar with a menu toggle pane, the vertical strip and the ENEM pane are hidden, glass buttons go full width, and bay title panes gain 56px of top padding. Bar thickness never drops below 8px.

## Elevation & Depth

The system is flat and uses no shadows. Depth is the read of glass in front of a dark frame: tonal glass over steel, a rolled-glass texture (two low-opacity SVG fractal-noise layers, 260px tile) on every pane, a seeded-glass bubble layer (turbulence, 180px tile) on seeded panes, and a soft-light radial highlight on saturated panes. The one layered material is frosting: screenshots sit under a frosted glass layer (seeded glass at 40% with a 5px backdrop blur) that clears when their pane lights. Dialogs keep the same logic: a bar-thick steel frame over an 82% steel backdrop with a 3px blur.

### Named Rules
**The Backlight Rule.** Depth and state are light, not height. A pane responds by getting brighter (hover, focus-within, entering the view, matching a selection) or by frosting and dimming (unselected, not yet lit). Nothing lifts, drops a shadow, scales, or translates.

## Shapes

Every shape is a rectangle with square corners (0px). Panes have no border of their own: their edge is the steel gap. Interactive glass inside a pane carries an explicit steel frame: 4px on glass buttons and the toast, 3px on inputs, dialog controls and the screenshot zoom tag, 2px on chips, navigation color keys and path-list rules. Inside flush panes, the division between an image and its text is a steel border of bar width.

The one rounded shape is outside the page: the brand icon (assets/brand/ah.svg) is a steel tile with a 9-unit corner radius so it sits correctly among operating-system icon tiles. Its fills are the system's own steel, seeded glass and cobalt. It is a brand-asset exception, not a corner style for the interface.

## Components

### Buttons
Framed panes: a small pane of glass held in a steel frame.
- **Shape:** square (0px), 4px steel frame, min height 54px, padding 0 18px, label and trailing icon spaced apart.
- **Primary:** cobalt glass with on-color text.
- **Secondary:** seeded glass with ink text.
- **Contact:** oxblood glass with on-color text.
- **Hover / Active:** hover lightens the glass (seeded to glass-bright, cobalt to cobalt-light, oxblood to oxblood-light), 0.4s ease-out; active darkens it (glass-shade, cobalt-deep, oxblood-deep). Focus is a 3px cobalt outline offset 3px (amber on cobalt and oxblood).
- **Whole-pane links:** most navigation is a pane that is itself the link or button: it lights on hover (glass-lit or the lighter saturated glass) and dims with brightness 0.9 when pressed.

### Chips
- **Style:** technology tags as small seeded-glass lights with a 2px steel frame, Label size (0.82rem) at 600, padding 3px 9px 4px, 6px gap.
- **On saturated glass:** glass-on-color fill with an edge-on-color frame and on-color text.

### Cards / Containers
- **Corner Style:** square (0px).
- **Background:** clear glass by default, seeded for header and emphasis panes, saturated only per the Signage Rule.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** none; the steel gap is the edge.
- **Internal Padding:** `clamp(18px, 2vw, 32px)`; flush panes (images) have 0 and hide overflow.

### Inputs / Fields
- **Style:** seeded glass, 3px steel frame, square, padding 12px 14px, Body size text; labels sit above at Small (0.88rem) 640; placeholder in ink-faint.
- **Focus:** the frame turns cobalt and the glass brightens to glass-bright; no outline glow.

### Navigation
- **Desktop:** the rail's stack of panes, each a Title XS display-face label with a 14px color key square (cobalt, amber or oxblood) framed in 2px steel. The current section becomes a cobalt pane with on-color text.
- **Mobile:** the rail becomes a sticky steel top bar with the brand pane and a 64px toggle pane; the menu drops as a stack of panes on steel below it.

### Project Pane (signature)
A flush pane: screenshot on top (16:10 for live projects, 16:9 for repositories) under a frost layer that clears when the pane lights, then a bar-thick steel rule, then the body: display-face name with a label-weight kind on the same baseline, a short description, chips, and underlined text links (2px underline, cobalt on hover). When a language is selected and the project matches, the body floods with cobalt.

### Language Selector (signature)
A row of button panes, each a language name in the display face over a count line. Pressing one turns it cobalt (`aria-pressed`), floods matching project bodies with cobalt and matching course panes with amber, and dims every non-matching pane to 42% opacity with full desaturation and a 0.4px blur, all over 0.7s ease-out. A result row on steel lists the matching projects and courses and the total hours as a figure; a secondary glass button ("Acender tudo") clears the selection.

### Course Pane
A button pane whose flex width is proportional to the course's hours; hours set at Title size in the figure style, title at Body size 650, a meta row in ink-soft. Opens the certificate dialog.

## Do's and Don'ts

### Do:
- **Do** put every piece of content in its own pane on the steel background, separated by one bar (10px; 8px under 820px), with an 18px mullion (14px on mobile) between bays.
- **Do** give every clear and seeded pane the rolled-glass texture; flat untextured fills break the material.
- **Do** use cobalt only for projects and primary actions, amber only for courses and certificates, oxblood only for contact and freelance.
- **Do** set display type uppercase in Sofia Sans Extra Condensed at 760-820, inside a pane, at line-height 0.84-0.92.
- **Do** size type only from the --fs-* scale (display, headline, figure, title, title-s, title-xs, lede, body, small, label).
- **Do** make buttons framed panes: glass inside a 4px steel frame, square, at least 54px tall.
- **Do** express state by brightening glass: hover and focus light a pane, selection floods matching panes and frosts the rest, press darkens.
- **Do** render everything lit with no transitions under prefers-reduced-motion.

### Don't:
- **Don't** round corners, add box shadows, or draw grey hairline dividers; the steel gap is the only line.
- **Don't** animate position, scale or rotation; nothing slides, lifts or flies in.
- **Don't** use a saturated glass for decoration or variety, or swap the roles of cobalt, amber and oxblood.
- **Don't** set display type outside a pane or in lowercase, and don't use it for running text.
- **Don't** add tracked uppercase eyebrow labels above titles; labels are sentence-case grotesk at 0.82rem 640.
- **Don't** put On-Color text on amber; amber glass takes Ink.
