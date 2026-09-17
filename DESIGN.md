---
name: Workout Tracker
description: Weight-tracking PWA where the bumper-plate color code IS the data language — color tells you the gym before you read the number.
colors:
  rubber-black: "#0B0A09"
  surface: "#151412"
  elevated: "#1F1D1A"
  border: "#2A2824"
  plate-red: "#E5484D"
  plate-blue: "#3B82C4"
  plate-yellow: "#E8B93B"
  plate-green: "#3FA66B"
  plate-white: "#EDE9E3"
  text-primary: "#F5F3EF"
  text-secondary: "#A8A29A"
  text-tertiary: "#6B665F"
typography:
  display:
    fontFamily: "Barlow Condensed, Oswald, sans-serif"
    fontSize: "clamp(1.5rem, 6vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "normal"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "10px"
  md: "14px"
  lg: "18px"
  full: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.plate-red}"
    textColor: "{colors.rubber-black}"
    rounded: "{rounded.sm}"
    padding: "14px 20px"
  button-primary-hover:
    backgroundColor: "#F16468"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "16px"
---

# Design System: Workout Tracker

## Overview

**Creative North Star: "The Loaded Bar"**

The product's one real differentiator is that a kilo at one gym isn't the same as a kilo at another — machines, plates, and increments differ gym to gym. Bumper plates solve exactly this problem in the physical world: color tells a lifter the weight before they read a single digit. This system borrows that code wholesale. Every gym in the app owns one of five plate colors (red/blue/yellow/green/white), and that color is the gym's identity everywhere its data appears — never decoration, never a rotating accent applied for variety.

The app is built for a phone, mid-set, on a rubber gym floor, glanced at for a second between reps. It rejects the AI-app defaults it could have fallen into: no soft pastel cards, no gradient hero numbers, no blue-accent iOS carryover, no light mode (the scene has no daylight use case). Chrome stays a near-black, slightly warm graphite — flat, quiet, machined — so that the five plate colors read as data the instant they appear, not as one accent lost in a sea of tinted UI.

Numerals — every weight, rep count, set count, and timer — are set in Barlow Condensed, a heavy condensed grotesk chosen because it reads like a number stamped into the face of a plate. Body copy and UI chrome stay in Inter, a deliberately quiet workhorse face: the personality lives in the numeral face and the color system, not in the sentence-level type.

**Key Characteristics:**
- Color is never decorative — it always names a gym, a weight, or an urgency state.
- Rings, not filled discs, mark data (`PlateRing`) — a filled circle reads as a generic dot; an open ring reads as a plate.
- Numerals are condensed and heavy (Barlow Condensed); everything else is quiet (Inter).
- Dark-only. The rubber-floor scene has no light-mode use case.
- Real shadows (offset + blur, sometimes a color-matched glow) — never a flat colored halo.

## Colors

Chrome (backgrounds, borders, body text) stays a desaturated near-black graphite family. The five plate hues are reserved entirely for data — a gym's identity, a weight band, a status.

### Primary
- **Plate Red** (`#E5484D`): the default single accent — primary CTAs, active nav state, the 25kg plate, "urgent" states (low rest-timer, danger/destructive actions).

### Secondary
- **Plate Blue** (`#3B82C4`), **Plate Yellow** (`#E8B93B`), **Plate Green** (`#3FA66B`), **Plate White** (`#EDE9E3`): the remaining four bumper-plate weights (20/15/10/5kg). Assigned deterministically to gyms in registration order via `getPlateColorKey`/`getPlateHex` (`src/utils/plateColors.js`) — the same gym always renders the same color everywhere in the app. Plate Green additionally carries the "success/complete" semantic; Plate Yellow carries "PR / record" and "caution."

### Neutral
- **Rubber Black** (`#0B0A09`): page background — a warm-tinted near-black, not OLED pure black, evoking rubber gym flooring.
- **Surface** (`#151412`): card and row backgrounds.
- **Elevated** (`#1F1D1A`): inputs, chips, steppers, anything sitting a level above a card.
- **Border** (`#2A2824`): hairline separators and card borders.
- **Text Primary** (`#F5F3EF`), **Text Secondary** (`#A8A29A`), **Text Tertiary** (`#6B665F`): off-white body text stepping down to muted graphite for de-emphasized labels.

### Named Rules
**The Color-Is-Data Rule.** A plate color may only ever appear because it names something real — a specific gym, a specific weight, or a specific status (success/warning/danger). It never appears as a rotating decorative accent, a random category tint, or a "just for visual interest" choice.

**The Ghost Rule.** When the same value exists across multiple gyms (see GymComparison), exactly one — the active gym — renders at full plate-color opacity with a snap-in motion (`.animate-strike-in`). Every other gym's value renders through `.ghost-value` (opacity 0.42, saturation 0.35) in its own plate hue, never a flat gray. The active value is struck forward; everything else stays a ghost behind it.

## Typography

**Display Font:** Barlow Condensed (fallback: Oswald, sans-serif)
**Body Font:** Inter (fallback: -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif)

**Character:** Barlow Condensed is heavy, condensed, and slightly industrial — it exists specifically to render numbers the way a stamped plate renders its kg figure. Inter is the deliberately unremarkable workhorse underneath it, chosen so the numeral face is the only place the type system asserts personality (an Operate-mode app doesn't need a display face fighting for attention in body copy).

### Hierarchy
- **Display / Plate Weight** (700, `clamp(1.5rem, 6vw, 4.5rem)`, line-height 1, Barlow Condensed, tabular-nums): every standalone weight, rep count, set count, or timer value. Colored by whichever plate color the value belongs to.
- **Headline** (700, 1.25–1.875rem, Inter): screen titles ("Exercices", exercise names).
- **Body** (400–500, 1rem, Inter, line-height 1.5): descriptions, list rows, form labels.
- **Label** (500–600, 0.75–0.875rem, Inter, `text-text-secondary`): section eyebrows, muted metadata (e.g. "Machine · Chest").

### Named Rules
**The Stamped-Numeral Rule.** Any number a lifter needs to read at a glance mid-set (weight, reps, timer, set count) is Barlow Condensed with `font-variant-numeric: tabular-nums`. A number in body-weight Inter reads as prose, not as a value to act on.

## Layout

Mobile-first, single-column, bottom-tab navigation (Exercices / Séances / Réglages) fixed to the safe-area bottom. Screens scroll vertically under a fixed header; sheets and modals rise from the bottom (`.animate-slide-up`) rather than center-fading, matching the one-handed, thumb-reachable use scene described in PRODUCT.md. Touch targets are a minimum 44px (`min-h-touch`/`min-w-touch`). Desktop is a secondary, unstyled-width viewport — the product's real scene is a phone at the gym, so wide breakpoints are not art-directed beyond not breaking.

## Elevation & Depth

Depth is real, not decorative: every elevated surface (buttons, sheets, banners) carries an authored offset + blur shadow, never a flat colored halo. Primary actions additionally carry a color-matched glow shadow (`shadow-plate-glow-{red,blue,yellow,green}`) so a plate-colored CTA reads as lit from within its own color, not just dropped onto the page.

### Shadow Vocabulary
- **`shadow-plate`** (`0 3px 10px rgba(0,0,0,.35), 0 1px 2px rgba(0,0,0,.4)`): default card/row elevation.
- **`shadow-plate-lg`** (`0 12px 32px rgba(0,0,0,.45), 0 2px 6px rgba(0,0,0,.35)`): sheets, modals, banners.
- **`shadow-plate-glow-{red,blue,yellow,green}`**: primary action buttons in that plate color.

### Named Rules
**The Lit-From-Within Rule.** A primary action button's shadow is always tinted from its own fill color, never a generic black drop shadow — the glow is what makes a plate-colored CTA read as active rather than merely colored.

## Shapes

Corners are small and "machined" (`rounded-plate` 10px / `rounded-plate-lg` 14px / `rounded-plate-xl` 18px for sheet tops) — deliberately not the large soft pill-radius of a generic consumer-app template. Circular forms are reserved for the plate-ring language: `PlateRing` draws an open stroked circle (never a filled disc) around icons, gym badges, and the rest-timer face, so a ring always reads as "this is a plate," distinct from an ordinary icon tile.

## Components

### Buttons
- **Shape:** `rounded-plate` (10px).
- **Primary (`PlateButton`, `src/components/ui/Plate.jsx`):** solid plate-color fill, `rubber-black` text, color-matched glow shadow, `.animate-tap` (scale 0.97 + opacity 0.92 on press).
- **Disabled:** `bg-dark-elevated`, `text-text-tertiary`, no shadow.
- **Secondary/ghost:** `bg-dark-elevated` with `border-dark-border`, same radius and tap feedback, no glow.

### Plate Primitives (signature components)
- **`PlateRing`**: an open colored SVG ring (2.5–4px stroke depending on size) wrapping an icon or short content — never a filled circle. Used for gym badges, muscle-group icons, exercise-row numbers, the rest-timer face.
- **`GymBadge`**: a pill combining a small filled plate-color dot with the gym's name; the active gym additionally gets a plate-color border and a soft halo ring.
- **`PlateWeight`**: a large Barlow Condensed numeral in a given plate color, with the unit set at 0.4em opacity-70 beside it.
- **`GhostValue`** / `.ghost-value`: wraps a value to render at 0.42 opacity, 0.35 saturation — the "other gyms" treatment in any comparison view.

### Cards / Containers
- **Corner style:** `rounded-plate-lg` (14px).
- **Background:** `bg-dark-surface`, `border border-dark-border`.
- **Shadow:** `shadow-plate`.
- Cards are not the default page structure — muscle-group tiles, exercise rows, and stat rows each have their own composition; a card is used when content genuinely groups, not as a universal wrapper.

### Inputs / Fields
- **Style:** `bg-dark-elevated`, `border border-dark-border`, `rounded-plate`.
- **Focus:** `focus:ring-2 focus:ring-plate-red` (or `focus:border-plate-red`), never the old iOS blue.
- Numeric fields (weight/reps) are large, centered, Barlow Condensed, with flanking ±steppers rather than bare `<input type=number>` spinners; steppers and the input share a flex row with `min-w-0` on the input to prevent overflow.

### Navigation
- Fixed bottom tab bar, translucent-blurred rubber-black (`rgba(11,10,9,.92)` + `backdrop-filter: blur(20px)`), three tabs. Active tab: a plate-red open ring (not a filled pill) around the icon plus plate-red label text. An in-progress workout shows a small plate-green dot indicator on the Séances tab.

### GymComparison (signature pattern)
The "struck vs. ghost" comparison: for a value tracked at 2+ gyms, the active gym's number renders full-color with `.animate-strike-in` (a 0.4s scale+blur snap into focus); every other gym's number renders through `GhostValue` in that gym's own plate hue, dimmed and desaturated, stacked behind. This is the direct visual expression of the product's core claim — the same exercise, a different number, at a different color, per gym.

## Do's and Don'ts

### Do:
- **Do** assign color only where it names a gym, a weight, or a status — audit any new color usage against the Color-Is-Data Rule before shipping it.
- **Do** set every standalone number (weight/reps/timer/sets) in Barlow Condensed with tabular numerals.
- **Do** use `PlateRing` for any new icon badge that represents a gym, exercise, or timer — never a filled circle or a plain square icon tile.
- **Do** give primary actions a color-matched glow shadow, not a flat black drop shadow.
- **Do** keep chrome (nav, cards, borders) in the graphite/rubber-black neutral family so the plate colors keep their signal value.

### Don't:
- **Don't** reintroduce a light theme — the committed scene (gym floor, phone, quick glances) has no daylight/light-mode use case; it was removed deliberately, not by omission.
- **Don't** use a colored `border-left` accent bar on cards or list rows.
- **Don't** use gradient text or gradient-filled hero numbers.
- **Don't** add glassmorphism/blur as decoration beyond the one functional use (the translucent bottom nav and modal backdrops).
- **Don't** build a screen as a grid of same-size icon+heading+text cards by default — vary composition per screen; let the plate-ring/plate-weight language carry visual interest instead.
- **Don't** use flat gray for "other gyms" data in a comparison — always the ghost treatment in that gym's own plate hue.
