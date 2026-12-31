---
name: "CampusConnect Design System"
description: "A dark-first midnight-navy glassmorphic university event management design system with translucent frosted surfaces, luminous borders, and electric blue, violet, and cyan accents."
---

## Overview

CampusConnect is a centralized university event management platform serving students, campus organization leaders, and university administrators in one cohesive, dark-first glassmorphic SaaS portal. Translucent midnight-navy glass panels float above subtle radial gradient washes, pairing crisp white and soft slate typography with electric blue, violet, and cyan accents, smooth micro-interactions, and a unified sidebar + floating top-bar shell.

## Colors

The palette pairs deep midnight blue (`#060B19`) and dark navy (`#0A1128`, `#0F172A`) backgrounds with translucent frosted glass cards and crisp white (`#F8FAFC`) and soft grey (`#94A3B8`) typography. Electric blue (`#60A5FA` / `#2563EB`), violet (`#A78BFA` / `#7C3AED`), and cyan (`#22D3EE` / `#0891B2`) accents power category badges, interactive controls, and data visualizations while maintaining WCAG AA contrast across all three dashboards.

```yaml
colors:
  cyan-accent: "#22D3EE"
  on-cyan-accent: "#04242C"
  cyan-tint: "#083344"
  on-cyan-tint: "#67E8F9"
  purple-tint: "#2E1065"
  on-purple-tint: "#DDD6FE"
  rose-accent: "#FB7185"
  on-rose-accent: "#2D040E"
  rose-tint: "#4C0519"
  on-rose-tint: "#FDA4AF"
  emerald-accent: "#34D399"
  on-emerald-accent: "#022C22"
  amber-tint: "#451A03"
  on-amber-tint: "#FDE68A"
  indigo-tint: "#1E1B4B"
  on-indigo-tint: "#C7D2FE"
  success: "#22C55E"
  on-success: "#052E16"
  success-container: "#052E16"
  on-success-container: "#86EFAC"
  warning: "#F59E0B"
  on-warning: "#451A03"
  warning-container: "#451A03"
  on-warning-container: "#FDE68A"
  light:
    primary: "#0B1D48"
    on-primary: "#FFFFFF"
    primary-container: "#1A326B"
    on-primary-container: "#FFFFFF"
    secondary: "#5141DC"
    on-secondary: "#FFFFFF"
    secondary-container: "#EDE9FE"
    on-secondary-container: "#3B23C7"
    tertiary: "#004E61"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#DDF4FF"
    on-tertiary-container: "#003543"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FD"
    on-background: "#1B1B1F"
    surface: "#FAF8FD"
    surface-dim: "#DBD9DE"
    surface-bright: "#FAF8FD"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3F7"
    surface-container: "#EFEDF2"
    surface-container-high: "#E9E7EC"
    surface-container-highest: "#E3E2E6"
    on-surface: "#1B1B1F"
    surface-variant: "#E1E2EC"
    on-surface-variant: "#44464F"
    outline: "#757780"
    outline-variant: "#C5C6D0"
    inverse-surface: "#303034"
    inverse-on-surface: "#F2F0F5"
    inverse-primary: "#B1C6FD"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#60A5FA"
    on-primary: "#06132B"
    primary-container: "#1D4ED8"
    on-primary-container: "#EFF6FF"
    secondary: "#A78BFA"
    on-secondary: "#130938"
    secondary-container: "#4C1D95"
    on-secondary-container: "#EDE9FE"
    tertiary: "#22D3EE"
    on-tertiary: "#04242C"
    tertiary-container: "#0E7490"
    on-tertiary-container: "#ECFEFF"
    error: "#F87171"
    on-error: "#450A0A"
    error-container: "#7F1D1D"
    on-error-container: "#FEE2E2"
    background: "#060B19"
    on-background: "#F8FAFC"
    surface: "#060B19"
    surface-dim: "#040812"
    surface-bright: "#1E293B"
    surface-container-lowest: "#0A1128"
    surface-container-low: "#0F172A"
    surface-container: "#162038"
    surface-container-high: "#1E293B"
    surface-container-highest: "#283548"
    on-surface: "#F8FAFC"
    surface-variant: "#334155"
    on-surface-variant: "#9FACBF"
    outline: "#64748B"
    outline-variant: "#334155"
    inverse-surface: "#F8FAFC"
    inverse-on-surface: "#0F172A"
    inverse-primary: "#1D4ED8"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

CampusConnect pairs **Plus Jakarta Sans** for bold, modern SaaS headings and KPI figures with **Inter** for crisp, highly legible body copy, sidebar navigation, table rows, and form controls. **Source Code Pro** is reserved for student IDs and capacity ratios. All numerical KPIs, dates, and table counts use `tabular-nums` for vertical alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.6px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a modern SaaS shell featuring a sticky 64px translucent top header with the CampusConnect crest and prominent top-right role switcher, paired with a persistent 240px glassmorphic sidebar on desktop (`lg:`) that collapses into a sleek mobile navigation strip on smaller viewports. Main content sits inside a generous fluid container with 24px–32px padding, 2–4 column KPI grids, interactive data visualizations, and 3-column event card grids (`24px` gutters).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established through dark-mode frosted glassmorphism: translucent midnight-navy surface panels (`rgba(15, 23, 42, 0.65)` with `backdrop-filter: blur(18px) saturate(160%)`) floating over subtle electric-blue, violet, and cyan radial gradient washes. Each glass surface carries a crisp `1px` specular border (`rgba(255, 255, 255, 0.10)`) and soft ambient depth (`0 12px 36px rgba(2, 6, 23, 0.45)`), lifting smoothly on hover with a subtle electric-blue/cyan border glow. Sticky navigation and sidebar panels use stronger frost (`rgba(10, 17, 40, 0.78)` + `22px` blur) so scrolling content remains legible underneath.

## Shapes

Cards, modals, and form containers use generous rounded corners (`16px` / `lg`) to feel welcoming and modern, while inputs, buttons, and table wrappers use `8px` (`DEFAULT`) or `12px` (`md`). Category badges, role-switcher segments, and filter pills use full pill radii (`9999px` / `full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel crisp and immediate: button hovers, filter chip toggles, and role-switcher transitions complete within `150ms` using `ease-out`. Modals, drawers, and toast notifications enter over `220ms` with smooth deceleration (`cubic-bezier(0.2, 0, 0, 1)`). Only `transform`, `opacity`, and color properties are animated, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, encouraging, and campus-native — helpful without being bureaucratic. Avoid buzzwords like "seamlessly" or "reimagine".
- **Capitalisation:** Sentence case for headings, buttons, and form labels; title case for proper event names, campus venues, and category badges.
- **Button and action labels:** Action-oriented verbs (`Register Now`, `Create Event`, `View Roster`, `Manage Event`).
- **Empty & success states:** Empty states explain what is missing and offer one clear next action (e.g., "No events match your search. Clear filters to browse all campus events."). Success toasts confirm the specific outcome (e.g., "Registered for Quantum Computing Colloquium").
- **Numbers & dates:** Use `MMM D, YYYY · h:mm A` for event timestamps, `tabular-nums` for all counts, and explicit `registered / capacity` ratios.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
