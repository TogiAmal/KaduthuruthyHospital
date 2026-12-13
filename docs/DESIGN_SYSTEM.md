# Design System — Kaduthuruthy Co-operative Hospital (KCH)

This document defines the visual tokens, typography, layout grids, interactive components, and accessibility rules implemented in [`assets/css/styles.css`](../assets/css/styles.css).

---

## 1. Design Philosophy

Healthcare interfaces must inspire immediate **trust, calm, and clarity**, especially for patients seeking urgent care or elderly family members checking outpatient (OPD) timings on mobile phones.

1. **Warm Clinical Clarity**: Pure white (`#ffffff`) and soft apricot (`#fff7ed` / `#ffedd5`) surfaces keep schedules crisp and approachable while warm espresso-charcoal ink (`#1c1917`) maintains strong readability.
2. **Strict Emergency Hierarchy**: Red (`--emergency`) is reserved exclusively for 24/7 Casualty, Trauma Care, and Emergency Call triggers so urgent actions stand out cleanly from primary orange (`--brand-primary`) CTAs.
3. **Zero Decorative Clutter**: Every card displays actionable data (department, qualification, days available, timings, and booking trigger).

---

## 2. Color Tokens

All colors are defined in `:root` inside `assets/css/styles.css`:

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-canvas` | `#ffffff` | Pure white primary page background |
| `--bg-surface` | `#ffffff` | Cards, filter toolbars, modal surfaces |
| `--bg-subtle` | `#fff7ed` | Warm orange-50 subtle surface & day pills |
| `--bg-mint` | `#ffedd5` | Soft apricot eyebrow badges, department tags, hover tints |
| `--bg-navy` | `#1f1712` | Warm charcoal-espresso utility bar, dark showcase, footer |
| `--ink-primary` | `#1c1917` | Headings and primary body copy |
| `--ink-secondary` | `#57534e` | Supporting descriptions and secondary labels |
| `--ink-muted` | `#78716c` | Affiliations and metadata subtitles |
| `--brand-primary` | `#ea580c` | Primary orange CTAs, active navigation, brand accent |
| `--brand-primary-hover` | `#c2410c` | Primary button hover state |
| `--emergency` | `#dc2626` | 24/7 Casualty / Trauma Care badges and emergency CTA |
| `--success` | `#059669` | "Available Today" live OPD indicator |
| `--border-subtle` | `#f1e4d8` | Warm border and section dividers |

---

## 3. Typography

- **Primary Sans**: `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`, `800`) — clean geometric readability for schedules, tables, and mobile UI.
- **Editorial Serif Accent**: `Instrument Serif` (italic) — used sparingly in hero display headings (`.serif-accent`) to convey warmth and heritage.
- **Responsive Type Scale**:
  - `h1`: `clamp(2.15rem, 4.2vw, 3.35rem)`
  - `h2`: `clamp(1.75rem, 3vw, 2.45rem)`
  - `h3`: `1.25rem`
  - Body: `16px`, line-height `1.65`

---

## 4. Layout & Responsive Breakpoints

- **Max Container Width**: `1240px` (`--container-max`) with `24px` horizontal gutter.
- **Grid Systems**:
  - `.hero__grid`: `1.12fr / 0.88fr` split on desktop, collapsing to single column below `1080px`.
  - `.metrics-strip`: `5` columns on desktop, `3` columns below `1080px`, `1` column below `640px`.
  - `.doctors-grid` & `.cards-grid-3`: `3` columns on desktop, `2` columns below `1080px`, `1` column below `640px`.
  - `.cards-grid-4`: `4` columns on desktop, `2` columns below `1080px`, `1` column below `640px`.

---

## 5. Core UI Components

- **Emergency Utility Bar (`.utility-bar`)**: High-contrast dark charcoal strip displaying 24 Hours Casualty status (`.pulse-dot`), address, and phone numbers.
- **Sticky Glass Header (`.site-header`)**: Uses `backdrop-filter: blur(12px)` with active route indicators (`Home`, `About Us`, `Our Doctors`, `Contact Us`, `Admin`) and mobile drawer toggle (`.mobile-drawer`) below `820px`.
- **Full-Width Hero Banner Slider (`.hero-slider--banner`)**: Edge-to-edge hospital showcase carousel with auto-play (`4.5s`), left/right navigation, indicator dots, keyboard/swipe controls, and admin-managed slides (`admin.html`).
- **Overlapping Quick-Action Dock (`.hero-dock`)**: Floating white card bridging the hero slider and page content with 5 read-only navigation tiles (`Our Doctors`, `Today's OPD Schedule`, `24 Hours Casualty`, `Facilities & MEDISEP`, `About KCH`) and quick department shortcut pills.
- **Heritage, Stats & Mission/Vision Split (`.stats-appointment-split`)**: Pairs KCH's official history & clinical metrics (`1972`, `22`, `30`, `49`) with the **Our Motto / Our Mission / Our Vision** card.
- **Read-Only Doctor Card (`.doctor-card`)**: Displays department badge, live **"Available Today"** / **"On Call"** status, doctor name, qualification, hospital affiliation, schedule box, and day chips—without booking inputs.
- **Hotline Strip (`.hotline-strip`)**: 4-column orange gradient strip above the footer surfacing 24 Hours Casualty, Hospital Reception, Enquiry Line, and official email.
- **Print Stylesheet (`@media print`)**: Automatically hides navigation chrome, buttons, and filters on `doctors.html` so patients or staff can print a clean OPD schedule sheet.

---

## 6. Accessibility Standards

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`).
- Keyboard focus outline (`:focus-visible`) with `3px solid var(--brand-primary)` and `2px` offset.
- Carousel accessibility (`role="region"`, `aria-roledescription="carousel"`, keyboard ArrowLeft/ArrowRight navigation).
- Status feedback region (`role="status"`, `aria-live="polite"`) on admin toast notifications.
