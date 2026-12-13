# Backend & Database Architecture Guide

This guide explains what backend and database are currently running in this project, and what stack you should use when deploying to production for **Kaduthuruthy Co-operative Hospital (KCH)**.

---

## 1. Current Local Setup (Prototype / Single-Server Mode)

- **Backend**: Zero-dependency **Node.js (`server.js`)** using built-in `http`, `fs`, `path`, and `crypto`.
  - Handles credential authentication (`scrypt` + `timingSafeEqual` + HMAC-SHA256 `HttpOnly` cookies).
  - Handles image uploads (`POST /api/upload`, `POST /api/slides`) saved directly to `assets/images/slides/` and `assets/images/events/`.
  - Serves read-only APIs (`GET /api/slides`, `GET /api/content`) and admin-protected write APIs (`PUT /api/slides`, `DELETE /api/slides/:id`, `PUT /api/content`).
- **Storage**: Structured JSON files (`data/site-content.json` and `data/hero-slides.json`).
  - **Best for**: Local previews, single-machine hosting, and rapid demos with zero database installation.
  - **Limitation**: Flat JSON files do not support concurrent multi-admin writes safely under heavy load, and local disk uploads reset on ephemeral cloud containers (like Heroku/Render free tiers).

---

## 2. Recommended Production Backend & Database Stack

### Option A: Best Overall (Recommended for Hospital Production)
- **Backend**: **Node.js (Express or Fastify)** — Keeps your existing JavaScript codebase (`server.js` translates 1:1 into Express/Fastify routes with middleware for `helmet`, `express-rate-limit`, and `multer`).
- **Database**: **PostgreSQL** (hosted on Supabase, Neon, RDS, or your hospital VPS).
  - Ideal for relational hospital entities (`doctors` linked to `departments`, ordered `hero_slides`, `recent_events`, `facilities`, and `admins`).
  - Provides ACID transactions, backups, and safe concurrent edits.
- **Image Storage**: **Cloudflare R2** or **AWS S3** (or a persistent disk volume behind Nginx if self-hosted on a VPS).

### Option B: Lightweight Single-VPS Setup (Lowest Maintenance)
- **Backend**: **Node.js (Express)** or **Python (FastAPI)**.
- **Database**: **SQLite** (via `better-sqlite3` or Prisma + SQLite) stored on a persistent VPS disk.
  - Zero separate database server to manage; handles single-hospital admin traffic effortlessly.

### Option C: Document-Oriented Alternative
- **Backend**: **Node.js (Express)**
- **Database**: **MongoDB (MongoDB Atlas)** — Maps directly to the existing JSON document structure in `data/site-content.json` and `data/hero-slides.json` with minimal schema migration.

---

## 3. Recommended Relational Database Schema (PostgreSQL / SQLite)

```sql
-- 1. Authenticated Administrators
CREATE TABLE admins (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(60) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,          -- bcrypt or argon2id hash
  created_at    TIMESTAMP DEFAULT NOW()
);

-- 2. Hero Slider Images (Admin-Managed)
CREATE TABLE hero_slides (
  id            SERIAL PRIMARY KEY,
  image_url     TEXT NOT NULL,
  badge         VARCHAR(60),
  title         VARCHAR(120) NOT NULL,
  caption       VARCHAR(240),
  sort_order    INT NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- 3. Clinical Departments
CREATE TABLE departments (
  id            VARCHAR(40) PRIMARY KEY, -- e.g. 'cardiology', 'medical'
  name          VARCHAR(80) NOT NULL,
  category      VARCHAR(30) NOT NULL,    -- 'primary' | 'super' | 'specialty' | 'allied'
  summary       TEXT
);

-- 4. Doctors & OPD Timings
CREATE TABLE doctors (
  id            SERIAL PRIMARY KEY,
  department_id VARCHAR(40) REFERENCES departments(id),
  name          VARCHAR(120) NOT NULL,
  qualification VARCHAR(120) NOT NULL,
  affiliation   VARCHAR(120) DEFAULT 'KCH Consultant',
  schedule_text VARCHAR(200) NOT NULL,
  days_json     JSONB NOT NULL,          -- e.g. [1,2,3,4,5,6]
  is_on_call    BOOLEAN DEFAULT FALSE
);

-- 5. Recent Events & Gallery Photos
CREATE TABLE recent_events (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(160) NOT NULL,
  event_date    VARCHAR(60),
  description   TEXT,
  image_url     TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- 6. Hospital Facilities
CREATE TABLE facilities (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(100) NOT NULL,
  badge         VARCHAR(60) NOT NULL,
  description   TEXT NOT NULL
);

-- 7. Official Hospital Metadata (Single-Row Settings)
CREATE TABLE hospital_settings (
  id              INT PRIMARY KEY DEFAULT 1,
  welcome_heading TEXT NOT NULL,
  overview        TEXT NOT NULL,
  motto           TEXT NOT NULL,
  mission         TEXT NOT NULL,
  vision          TEXT NOT NULL,
  address         TEXT NOT NULL,
  mobile          VARCHAR(30) NOT NULL,
  landline1       VARCHAR(30) NOT NULL,
  landline2       VARCHAR(30),
  emails_json     JSONB NOT NULL
);
```

---

## 4. Production Security Hardening Checklist

1. **Password Hashing**: Use **Argon2id** or **bcrypt** stored in the `admins` table instead of a single environment-variable password.
2. **HTTPS & Cookies**: Serve over TLS (`https://`) and add the `Secure` flag on `Set-Cookie` (`HttpOnly; Secure; SameSite=Lax`).
3. **Brute-Force Protection**: Add rate limiting on `POST /api/auth/login` (e.g., max 5 failed attempts per 15 minutes per IP).
4. **Audit Logs**: Record `admin_id`, `action`, `target_table`, and `timestamp` whenever slides, doctor schedules, or hospital phone numbers are updated.
5. **Backups**: Schedule automated daily PostgreSQL/SQLite backups plus image bucket versioning.
