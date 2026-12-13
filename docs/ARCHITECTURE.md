# Application Architecture — KCH Web Platform

This document explains how the read-only public pages, centralized content store, credential-authenticated Admin Portal, and Node.js server interact.

---

## 1. Read-Only Public Architecture & Live Content Hydration

Public pages (`index.html`, `doctors.html`, `about.html`, `contact.html`) contain **no user-editable forms or booking inputs**. Instead, `assets/js/app.js` hydrates live content on `DOMContentLoaded`:

```text
data/site-content.json   ──► GET /api/content ──┐
data/hero-slides.json    ──► GET /api/slides  ──┼──► assets/js/app.js (Public Read-Only UI)
data/hospital-data.js    ──► Fallback Store   ──┘
```

- **Server Mode (`node server.js`)**: Public pages fetch `/api/content` and `/api/slides` so any updates saved by the Admin immediately reflect across the site.
- **Static Fallback**: If opened without `server.js`, `app.js` falls back cleanly to `window.KCH_DATA` (`data/hospital-data.js`).

---

## 2. Authentication & Security (`server.js`)

Admin write operations require an authenticated session cookie managed entirely on the server:

1. **Credentials**: Configured via `process.env.KCH_ADMIN_USER` (default `admin`) and `process.env.KCH_ADMIN_PASS` (default `Kch@1972`). At startup, `server.js` derives a salted `scrypt` hash (`crypto.scryptSync`) and validates login attempts using `crypto.timingSafeEqual`.
2. **Signed `HttpOnly` Session Cookies**: Upon successful `POST /api/auth/login`, the server issues an HMAC-SHA256 signed token in the `kch_admin_session` cookie (`HttpOnly; SameSite=Lax; Path=/`, 12-hour TTL).
3. **Route Protection**: `POST /api/slides`, `PUT /api/slides`, `DELETE /api/slides/:id`, and `PUT /api/content` enforce `requireAuth()` and return `401 Unauthorized` without a valid session.

---

## 3. API Endpoints

| Method | Endpoint | Auth Required | Purpose |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/auth/session` | No | Checks whether the current browser holds a valid admin session |
| `POST` | `/api/auth/login` | No | Verifies `{ username, password }` and sets `HttpOnly` session cookie |
| `POST` | `/api/auth/logout` | No | Clears the session cookie |
| `GET` | `/api/slides` | No | Returns slides from `data/hero-slides.json` |
| `POST` | `/api/slides` | **Yes** | Saves uploaded base64 image (JPG/PNG/WebP/GIF, max 6 MB) to `assets/images/slides/` or URL and appends slide |
| `PUT` | `/api/slides` | **Yes** | Reorders slides or toggles `active` visibility |
| `DELETE` | `/api/slides/:id` | **Yes** | Deletes a slide and removes its uploaded file in `assets/images/slides/` |
| `GET` | `/api/content` | No | Returns `data/site-content.json` |
| `PUT` | `/api/content` | **Yes** | Updates `doctors`, `recentEvents`, or `hospital` fields in `data/site-content.json` |

---

## 4. URL Query Parameter Deep-Linking (`doctors.html`)

- `doctors.html?dept=cardiology` — Pre-selects the `Cardiology` department pill.
- `doctors.html?day=today` — Activates the day pill matching `new Date().getDay()`.
