# Kaduthuruthy Co-operative Hospital (KCH) — Website Redesign & Documentation

A modern, White & Orange web platform inspired by the Caritas Hospital layout for **The Kaduthuruthy Co-operative Hospital Ltd. No. K379** (established October 20, 1972 under the Kerala Co-operative Societies Act 1969, Pala Road, Kaduthuruthy P.O., Kottayam, Kerala - 686604).

All public pages present strictly official information from `cooperativehospitalkdy.com` in a **read-only** format (no visitor forms, no user inputs, and no online doctor booking). All content updates—hero slider images, doctor OPD timings, recent events, and hospital details—are managed exclusively through the **credential-authenticated Admin Portal**.

---

## Key Features

| Area | Implementation |
| :--- | :--- |
| **Strict Read-Only Public UI** | Zero `<form>`, `<input>`, `<select>`, or booking modals on `index.html`, `doctors.html`, `about.html`, and `contact.html`. Visitors browse using clickable department/day pills and links. |
| **Hero Banner Slider** | Full-width auto-playing carousel showcasing admin-managed slides with left/right arrows, indicator dots, keyboard navigation, and touch swipe. |
| **Overlapping Quick-Action Dock** | Caritas-inspired floating dock bridging the hero slider with quick tiles (`Our Doctors`, `Today's OPD`, `24 Hours Casualty`, `Facilities & MEDISEP`, `About KCH`) and department shortcuts. |
| **Official KCH Content Only** | Welcome/Motto, Mission & Vision, 20 Centres of Excellence, 23 Doctors & OPD Timings, Facilities (Rehab, Lab, Canteen, Ambulance, Casualty, Dental, Digital X-Ray, MEDISEP Insurance, Ultrasound, Traumacare), Caritas & Lakeshore Collaborations, Community Initiatives, and Recent Events (*St. Michael's HSS Kaduthuruthy Doctor's Day Celebration*). |
| **Authenticated Admin Portal** | `admin.html` protected by server-side credential verification (`POST /api/auth/login`) and `HttpOnly` HMAC-signed session cookies to manage Hero Slides, Doctors, Events, and Hospital Info. |
| **White & Orange Design System** | Crisp white canvas (`#ffffff`), warm orange primary accents (`#ea580c`), soft apricot tints (`#fff7ed`, `#ffedd5`), and warm charcoal contrast bands (`#1f1712`). |

---

## Quick Start & Admin Credentials

Prerequisites: **Node.js 18+**

```bash
npm start
```

- **Public Site:** `http://localhost:3000`
- **Admin Portal:** `http://localhost:3000/admin.html`
- **Default Local Admin Credentials** (override via environment variables `KCH_ADMIN_USER` and `KCH_ADMIN_PASS`):
  - **Username:** `admin`
  - **Password:** `Kch@1972`

Example with custom credentials and port:

```powershell
$env:KCH_ADMIN_USER="kchadmin"; $env:KCH_ADMIN_PASS="StrongPass!2026"; $env:PORT=3000; node server.js
```

---

## Project Structure

```text
e:\Kaduthuruthy hospital\
├── index.html                        # Read-only Homepage: Hero Slider, Quick-Action Dock, Mission/Vision, Doctors, Departments, Facilities, Events
├── doctors.html                      # Read-only Doctors & OPD Directory with clickable department/day pills & print timetable
├── about.html                        # About KCH (Est. 1972), Vision/Mission, Caritas & Lakeshore collaborations, Facilities, Community
├── contact.html                      # Official Campus Address, 24 Hours Casualty & Landline numbers, Emails, Google Maps link
├── admin.html                        # Credential-protected Admin Portal (Hero Slides, Doctors & OPD, Events & Photos, Facilities & Info)
├── server.js                         # Zero-dependency Node.js server with scrypt+HMAC auth, /api/upload, /api/slides & /api/content
├── package.json                      # Project manifest and npm start/dev scripts
├── data/
│   ├── hospital-data.js              # Static fallback data matching official cooperativehospitalkdy.com content
│   ├── site-content.json             # Server-persisted hospital info, departments, doctors, facilities, community, recent events
│   └── hero-slides.json              # Server-persisted hero slider configuration
├── assets/
│   ├── css/
│   │   └── styles.css                # White & Orange design tokens, Caritas-inspired Hero Slider & Dock, Admin UI, Print styles
│   ├── js/
│   │   └── app.js                    # Live data hydration, read-only filters, Hero Slider, and Admin Portal controller
│   └── images/
│       ├── hero-hospital.jpg         # Default hero slide visual
│       ├── care-team.jpg             # Clinical care team visual
│       ├── slides/                   # Admin-uploaded hero slide images (created automatically on upload)
│       └── events/                   # Admin-uploaded event/gallery photos (created automatically on upload)
└── docs/
    ├── DESIGN_SYSTEM.md              # White & Orange tokens, typography, Caritas-inspired layout components, accessibility
    ├── ARCHITECTURE.md               # Auth architecture, API endpoints, read-only hydration, and server behavior
    ├── BACKEND_AND_DATABASE_GUIDE.md # Production backend & database stack recommendations and SQL schema
    ├── CONTENT_AND_DATA_GUIDE.md     # Admin Portal walkthrough & content editing guide
    └── DEPLOYMENT_AND_MAINTENANCE.md # Production deployment, credential hardening, and verification checklist
```
