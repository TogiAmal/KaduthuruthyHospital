# Content & Admin Management Guide

All site updates—images and details—are controlled exclusively by authenticated administrators via **`admin.html`** (no public user input forms exist on the website).

---

## 1. Signing In to the Admin Portal

1. Navigate to **`http://localhost:3000/admin.html`**.
2. Enter your credentials (local defaults: username `admin`, password `Kch@1972`; configurable via `KCH_ADMIN_USER` and `KCH_ADMIN_PASS`).
3. Use **Sign Out** when finished to clear the `HttpOnly` session cookie.

---

## 2. Managing Hero Slider Images (`Hero Slider Images` Tab)

1. Drag & drop or click to upload an image (`JPG`, `PNG`, `WebP`, `GIF` up to `5 MB`), or enter an image URL.
2. Enter a **Badge Label**, **Slide Title**, and optional **Caption**, then click **Add Slide to Hero**.
3. Click **Edit** on any existing slide to change its image, badge, title, or caption, or use **Up**, **Down**, **Hide / Show**, and **Delete**.
4. Uploaded files are stored under `assets/images/slides/` and tracked in `data/hero-slides.json`.

---

## 3. Managing Doctors & OPD Schedules (`Doctors & OPD Schedules` Tab)

- **Add Doctor**: Fill in **Doctor Name**, **Qualification**, **Department**, **OPD Timing Text**, **Affiliation**, and check the applicable **Consultation Days**, then click **Save Doctor**.
- **Edit Doctor**: Click **Edit** next to any doctor in the list, update their timings, days, or qualification, and click **Update Doctor**.
- **Remove Doctor**: Click **Remove** to delete a doctor from `data/site-content.json`.

---

## 4. Managing Recent Events & Event Photos (`Recent Events & Photos` Tab)

- Upload an **Event / Gallery Photo** (`JPG`, `PNG`, `WebP`, `GIF` up to `5 MB`, stored in `assets/images/events/`) or enter an image path/URL.
- Add or **Edit** the **Event Title**, **Date / Event Tag**, and **Description** (e.g., *St. Michael's HSS Kaduthuruthy Doctor's Day Celebration*).
- Published event photos appear automatically inside the **Recent Events** section on `index.html`.

---

## 5. Managing Facilities & Hospital Info (`Facilities & Hospital Info` Tab)

- **Facilities**: Add new facilities or click **Edit** / **Remove** on existing ones (e.g., `24 Hours Casualty`, `MEDISEP Insurance`, `Digital X-Ray`).
- **Official Details**: Update the **Welcome Heading**, **About KCH Overview**, **Hospital Motto**, **Mission**, **Vision**, **Campus Address**, **Phones**, and **Emails** across all pages simultaneously.
