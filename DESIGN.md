---
name: "JejakTeks — Architectural Slate & Blue"
description: "Minimalist white-blue and black-blue editorial design system with crisp hairline grid rails for academic text comparison."
---

## Overview

JejakTeks is an academic text similarity review tool designed for clarity, neutrality, and precision. The interface pairs cool white-blue surfaces with deep black-blue ink and restrained cobalt accents, framed by thin architectural hairline borders on the left and right rails. Every element sits on a disciplined grid with generous negative space so reviewers can compare two texts side-by-side without visual clutter or decorative noise.

## Colors

The palette uses deep black-blue (`#131B2E`) for primary typography and high-contrast structural blocks, cool white-blue (`#FAF8FF` / `#F2F3FF` / `#FFFFFF`) for layered surfaces, and a restrained cobalt blue (`#0037B0`) for primary actions and active states. Hairline grid rails and section dividers use `outline-variant` (`#C4C5D7`) in light mode.

- **Primary:** Deep cobalt blue for primary action buttons, active links, and key interactive anchors.
- **On-Surface & Inverse-Surface:** Deep black-blue (`#131B2E` and `#283044`) for crisp editorial legibility and dark informational callout cards.
- **Surfaces:** Cool white-blue tonal steps (`#FFFFFF` → `#FAF8FF` → `#F2F3FF` → `#EAEDFF`) to separate workspace panels without heavy shadows.

```yaml
colors:
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#4D5B94"
    on-secondary: "#FFFFFF"
    secondary-container: "#B0BEFE"
    on-secondary-container: "#3D4C83"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#131B2E"
    surface: "#FAF8FF"
    surface-dim: "#D2D9F4"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F3FF"
    surface-container: "#EAEDFF"
    surface-container-high: "#E2E7FF"
    surface-container-highest: "#DAE2FD"
    on-surface: "#131B2E"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#283044"
    inverse-on-surface: "#EEF0FF"
    inverse-primary: "#B7C4FF"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#B7C4FF"
    on-secondary: "#1D2C63"
    secondary-container: "#35437B"
    on-secondary-container: "#A4B2F1"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1900"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0B1326"
    on-background: "#DAE2FD"
    surface: "#0B1326"
    surface-dim: "#0B1326"
    surface-bright: "#31394D"
    surface-container-lowest: "#060E20"
    surface-container-low: "#131B2E"
    surface-container: "#171F33"
    surface-container-high: "#222A3D"
    surface-container-highest: "#2D3449"
    on-surface: "#DAE2FD"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    inverse-surface: "#DAE2FD"
    inverse-on-surface: "#283044"
    inverse-primary: "#2151DA"
```

## Typography

A three-role technical-editorial pairing: **Alata** for geometric, authoritative display headlines; **Instrument Sans** for crisp, highly legible body copy and UI controls; and **Spline Sans Mono** for section indices, file-slot counters, and comparison metadata.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 56px
    fontWeight: 400
    lineHeight: 62px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: "Alata"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: "Alata"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.04em
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.06em
```

## Layout & Spacing

The desktop layout uses an architectural framed-rail grid (`max-w-[1360px]`): a centered main column flanked by continuous `64px` desktop (`48px` tablet, `16px` mobile) outer margin rails with a subtle `-45deg` diagonal hairline hatch and `1px solid outline-variant` vertical borders. Horizontal hairline dividers separate the sticky header, `Tentang Website` top band, Hero, `01 / Pemeriksaan Teks`, `Konteks Kajian (SI)`, `02 / Kesimpulan`, and Footer edge-to-edge. An 8px base spacing unit (with 4px half-steps) governs internal padding and grid gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Flat architectural hierarchy using **low-contrast hairline outlines** (`1px` borders in `outline-variant`) and **tonal surface steps** (`surface` → `surface-container-lowest` → `surface-container-low`). Shadows are omitted to preserve the crisp editorial blueprint feel.

## Shapes

Sharp, restrained corners: `4px` (`sm`) for badges and input controls, `6px` (`DEFAULT`) for buttons and small panels, and `8px` (`md`) for primary comparison cards and summary blocks.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and understated. Button hover and focus transitions complete in `120ms` (`ease-out`), while panel focus states ease over `180ms`. The side-rail hatch drifts vertically over `42s` to give the frame a quiet sense of movement; it pauses when the page is hidden and is removed for reduced-motion preferences. No other decorative loops are used.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  rail-pattern-drift:
    duration: 42s
    timingFunction: linear
    repeat: infinite
    reducedMotion: disabled
```

## Voice & Content Strategy

Copy is in clear, academic Indonesian matching the JejakTeks product domain. Tone is neutral, objective, and direct—emphasizing that similarity scores support human review rather than proving plagiarism. Action labels use clear verb phrases (`Pilih berkas`, `Periksa kemiripan`, `Mulai dengan dua teks`), and section indices use `01 /`, `02 /` monospace eyebrows.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
