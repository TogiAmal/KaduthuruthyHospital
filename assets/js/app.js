/**
 * Kaduthuruthy Co-operative Hospital (KCH) — UI & Authenticated Admin Controller
 * - Public pages are strictly read-only (zero user inputs/forms, zero doctor booking).
 * - Loads live content from /api/content & /api/slides (fallback to window.KCH_DATA).
 * - Authenticated Admin Portal (admin.html) manages slides, doctors, events, and hospital details.
 */

(function () {
  "use strict";

  let DATA = window.KCH_DATA;
  if (!DATA) return;

  const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const TODAY_INDEX = new Date().getDay();

  const ICONS = {
    cross: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/></svg>`,
    phone: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    clock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    calendar: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    mapPin: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    arrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    heart: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    stethoscope: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>`,
  };

  function icon(name) {
    return ICONS[name] || ICONS.stethoscope;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function currentPageName() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    return path === "" ? "index.html" : path;
  }

  function ensureToast() {
    if (document.getElementById("kch-toast")) return;
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div class="toast" id="kch-toast" role="status" aria-live="polite"></div>`
    );
  }

  function showToast(message) {
    ensureToast();
    const toast = document.getElementById("kch-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(window.__kchToastTimer);
    window.__kchToastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 4500);
  }

  async function hydrateLiveContent() {
    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      if (res.ok) {
        const payload = await res.json();
        if (payload && payload.content && payload.content.hospital) {
          DATA = {
            ...DATA,
            ...payload.content,
            heroSlides: DATA.heroSlides,
          };
        }
      }
    } catch {
      // Fallback to static window.KCH_DATA
    }
  }

  /* ------------------------------------------------------------------------
     Shared Read-Only Header, Hotline Strip & Footer
     ------------------------------------------------------------------------ */
  function renderShell() {
    const page = currentPageName();
    const navItems = [
      { label: "Home", href: "index.html" },
      { label: "About Us", href: "about.html" },
      { label: "Our Doctors", href: "doctors.html" },
      { label: "Contact Us", href: "contact.html" },
      { label: "Admin", href: "admin.html" },
    ];

    const headerMount = document.getElementById("site-header-mount");
    if (headerMount) {
      const navHtml = navItems
        .map(
          (item) =>
            `<li><a href="${item.href}" class="${page === item.href ? "is-active" : ""}">${item.label}</a></li>`
        )
        .join("");

      headerMount.innerHTML = `
        <div class="utility-bar">
          <div class="container utility-bar__inner">
            <div class="utility-bar__group">
              <span class="utility-pill">
                <span class="pulse-dot" aria-hidden="true"></span>
                24 Hours Casualty &amp; Traumacare
              </span>
              <span class="utility-link">${icon("mapPin")} ${escapeHtml(DATA.hospital.address)}</span>
            </div>
            <div class="utility-bar__group">
              <a class="utility-link" href="${DATA.hospital.phones.mobileHref}">${icon("phone")} ${escapeHtml(DATA.hospital.phones.mobile)}</a>
              <a class="utility-link" href="${DATA.hospital.phones.landline1Href}">${escapeHtml(DATA.hospital.phones.landline1)}</a>
              <a class="utility-link" href="${DATA.hospital.phones.landline2Href}">${escapeHtml(DATA.hospital.phones.landline2)}</a>
            </div>
          </div>
        </div>
        <header class="site-header">
          <div class="container navbar">
            <a href="index.html" class="brand" aria-label="Kaduthuruthy Co-operative Hospital Home">
              <span class="brand__mark">
                <img src="assets/images/kch-logo.jpg" alt="" class="brand__logo" />
              </span>
              <span class="brand__text">
                <span class="brand__name">Kaduthuruthy Co-operative Hospital</span>
                <span class="brand__sub">Ltd. No. K379 • Est. 1972</span>
              </span>
            </a>

            <nav aria-label="Primary Navigation">
              <ul class="nav-links">${navHtml}</ul>
            </nav>

            <div class="nav-actions">
              <a href="${DATA.hospital.phones.mobileHref}" class="btn btn--emergency btn--sm">
                ${icon("phone")} ${escapeHtml(DATA.hospital.phones.mobile)}
              </a>
              <button type="button" class="menu-toggle" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Toggle Menu">
                ${icon("menu")}
              </button>
            </div>
          </div>
          <div class="mobile-drawer" id="mobile-drawer">
            <ul>${navHtml}</ul>
            <a href="${DATA.hospital.phones.mobileHref}" class="btn btn--emergency">${icon("phone")} 24 Hours Casualty: ${escapeHtml(DATA.hospital.phones.mobile)}</a>
          </div>
        </header>
      `;

      const menuBtn = document.getElementById("mobile-menu-btn");
      const drawer = document.getElementById("mobile-drawer");
      if (menuBtn && drawer) {
        menuBtn.addEventListener("click", () => {
          const open = drawer.classList.toggle("is-open");
          menuBtn.setAttribute("aria-expanded", String(open));
        });
      }
    }

    const footerMount = document.getElementById("site-footer-mount");
    if (footerMount) {
      const primaryEmail = DATA.hospital.emails[0] || "";
      footerMount.innerHTML = `
        <section class="hotline-strip" aria-label="Hospital Contact Lines">
          <div class="container hotline-strip__grid">
            <a class="hotline-item" href="${DATA.hospital.phones.mobileHref}">
              <span class="hotline-item__label">24 Hours Casualty</span>
              <span class="hotline-item__value">${escapeHtml(DATA.hospital.phones.mobile)}</span>
            </a>
            <a class="hotline-item" href="${DATA.hospital.phones.landline1Href}">
              <span class="hotline-item__label">Hospital Reception</span>
              <span class="hotline-item__value">${escapeHtml(DATA.hospital.phones.landline1)}</span>
            </a>
            <a class="hotline-item" href="${DATA.hospital.phones.landline2Href}">
              <span class="hotline-item__label">Enquiry Line</span>
              <span class="hotline-item__value">${escapeHtml(DATA.hospital.phones.landline2)}</span>
            </a>
            <a class="hotline-item" href="mailto:${escapeHtml(primaryEmail)}">
              <span class="hotline-item__label">Email</span>
              <span class="hotline-item__value">${escapeHtml(primaryEmail)}</span>
            </a>
          </div>
        </section>
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <div class="brand" style="margin-bottom:14px;">
                  <span class="brand__mark">
                    <img src="assets/images/kch-logo.jpg" alt="Kaduthuruthy Co-operative Hospital logo" class="brand__logo" />
                  </span>
                  <span class="brand__text">
                    <span class="brand__name" style="color:#fff;">Kaduthuruthy Co-operative Hospital</span>
                    <span class="brand__sub" style="color:#d6d3d1;">Ltd. No. K379 • Est. 1972</span>
                  </span>
                </div>
                <p style="font-size:14px; line-height:1.65; margin:0;">
                  The Kaduthuruthy Co-operative Hospital Ltd. No. K379, established in 1972 under the Kerala Co-operative Societies Act 1969, serves Kottayam District with a motto of "${escapeHtml(DATA.hospital.motto)}"
                </p>
              </div>
              <div>
                <div class="footer-title">Navigation</div>
                <ul class="footer-links">
                  <li><a href="index.html">Home</a></li>
                  <li><a href="about.html">About Us</a></li>
                  <li><a href="doctors.html">Our Doctors</a></li>
                  <li><a href="contact.html">Contact Us</a></li>
                  <li><a href="admin.html">Admin Login</a></li>
                </ul>
              </div>
              <div>
                <div class="footer-title">Centres of Excellence</div>
                <ul class="footer-links">
                  <li><a href="doctors.html?dept=medical">Medical</a></li>
                  <li><a href="doctors.html?dept=paediatric">Paediatric</a></li>
                  <li><a href="doctors.html?dept=surgical">Surgical</a></li>
                  <li><a href="doctors.html?dept=orthopaedic">Orthopaedic</a></li>
                  <li><a href="doctors.html?dept=cardiology">Cardiology</a></li>
                </ul>
              </div>
              <div>
                <div class="footer-title">Contact Us</div>
                <ul class="footer-links">
                  <li>${escapeHtml(DATA.hospital.address)}</li>
                  <li><a href="${DATA.hospital.phones.mobileHref}">${escapeHtml(DATA.hospital.phones.mobile)}</a></li>
                  <li><a href="${DATA.hospital.phones.landline1Href}">${escapeHtml(DATA.hospital.phones.landline1)}</a> / <a href="${DATA.hospital.phones.landline2Href}">${escapeHtml(DATA.hospital.phones.landline2)}</a></li>
                  ${DATA.hospital.emails.map((em) => `<li><a href="mailto:${escapeHtml(em)}">${escapeHtml(em)}</a></li>`).join("")}
                </ul>
              </div>
            </div>
            <div class="footer-bottom">
              <span>&copy; ${new Date().getFullYear()} Kaduthuruthy Co-operative Hospital Ltd. No. K379. All rights reserved.</span>
              <span>Motto: "${escapeHtml(DATA.hospital.motto)}"</span>
            </div>
          </div>
        </footer>
      `;
    }

    ensureToast();
  }

  /* ------------------------------------------------------------------------
     Hydrate Public Sections From Official Data
     ------------------------------------------------------------------------ */
  function hydratePublicContent() {
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el && value) el.textContent = value;
    };

    setText("home-welcome-heading", DATA.hospital.welcomeHeading);
    setText("home-overview-text", DATA.hospital.overview);
    setText("home-motto-text", DATA.hospital.motto);
    setText("home-mission-text", DATA.hospital.mission);
    setText("home-vision-text", DATA.hospital.vision);

    setText("about-overview-text", DATA.hospital.overview);
    setText("about-mission-text", DATA.hospital.mission);
    setText("about-vision-text", DATA.hospital.vision);

    const homeStats = document.getElementById("home-stats-grid");
    if (homeStats) {
      homeStats.innerHTML = DATA.hospital.stats
        .slice(0, 4)
        .map(
          (s) => `
          <div class="caritas-stat-box">
            <div class="caritas-stat-box__num">${escapeHtml(s.value)}</div>
            <div class="caritas-stat-box__label">${escapeHtml(s.label)}</div>
            <div class="caritas-stat-box__sub">${escapeHtml(s.detail)}</div>
          </div>
        `
        )
        .join("");
    }

    const dockShortcuts = document.getElementById("dock-dept-shortcuts");
    if (dockShortcuts) {
      const featuredIds = ["medical", "paediatric", "surgical", "orthopaedic", "cardiology", "neurospine", "ent", "ophthalmology", "dental"];
      const items = DATA.departments.filter((d) => featuredIds.includes(d.id));
      dockShortcuts.innerHTML =
        items
          .map((d) => `<a class="day-pill" href="doctors.html?dept=${encodeURIComponent(d.id)}">${escapeHtml(d.name)}</a>`)
          .join("") + `<a class="day-pill is-active" href="doctors.html">All ${DATA.departments.length} Departments →</a>`;
    }

    const metricsEl = document.getElementById("metrics-strip");
    if (metricsEl) {
      metricsEl.innerHTML = DATA.hospital.stats
        .map(
          (s) => `
          <div class="metric-card">
            <div class="metric-card__value">${escapeHtml(s.value)}</div>
            <div class="metric-card__label">${escapeHtml(s.label)}</div>
            <div class="metric-card__detail">${escapeHtml(s.detail)}</div>
          </div>
        `
        )
        .join("");
    }

    const facilitiesEl = document.getElementById("facilities-grid");
    if (facilitiesEl) {
      facilitiesEl.innerHTML = DATA.facilities
        .map((f) => {
          const isEmerg = f.badge.includes("24/7") || f.title.toLowerCase().includes("trauma");
          return `
            <article class="facility-card">
              <span class="facility-badge ${isEmerg ? "facility-badge--emergency" : ""}">${escapeHtml(f.badge)}</span>
              <h3 style="margin:4px 0 0;">${escapeHtml(f.title)}</h3>
              <p>${escapeHtml(f.description)}</p>
            </article>
          `;
        })
        .join("");
    }

    const collabsEl = document.getElementById("collaborations-grid");
    if (collabsEl) {
      collabsEl.innerHTML = DATA.hospital.collaborations
        .map(
          (c) => `
          <article class="collab-card">
            <div class="collab-card__role">${escapeHtml(c.role)}</div>
            <h3 style="margin-bottom:8px;">${escapeHtml(c.name)}</h3>
            <p>${escapeHtml(c.description)}</p>
          </article>
        `
        )
        .join("");
    }

    const communityEl = document.getElementById("community-grid");
    if (communityEl) {
      communityEl.innerHTML = DATA.communityPrograms
        .map(
          (p) => `
          <article class="dept-card">
            <div class="icon-box" aria-hidden="true">${icon("heart")}</div>
            <h3 style="margin:0;">${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.description)}</p>
          </article>
        `
        )
        .join("");
    }

    const eventsEl = document.getElementById("recent-events-grid");
    if (eventsEl && Array.isArray(DATA.recentEvents)) {
      eventsEl.innerHTML = DATA.recentEvents
        .map(
          (ev) => `
          <article class="facility-card" style="overflow:hidden;">
            ${
              ev.image
                ? `<img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" style="width:100%; aspect-ratio:16/10; object-fit:cover; border-radius:var(--radius-sm); margin-bottom:6px;" />`
                : ""
            }
            <span class="facility-badge">${escapeHtml(ev.date || "Recent Event")}</span>
            <h3 style="margin:4px 0 0;">${escapeHtml(ev.title)}</h3>
            <p>${escapeHtml(ev.description)}</p>
          </article>
        `
        )
        .join("");
    }

    const contactListEl = document.getElementById("contact-details-list");
    if (contactListEl) {
      contactListEl.innerHTML = `
        <div class="contact-item">
          <div>
            <span class="contact-item__label">24 Hours Mobile Helpline</span>
            <a class="contact-item__value" href="${DATA.hospital.phones.mobileHref}">${escapeHtml(DATA.hospital.phones.mobile)}</a>
          </div>
        </div>
        <div class="contact-item">
          <div>
            <span class="contact-item__label">Hospital Landlines</span>
            <a class="contact-item__value" href="${DATA.hospital.phones.landline1Href}">${escapeHtml(DATA.hospital.phones.landline1)}</a>
            <a class="contact-item__value" href="${DATA.hospital.phones.landline2Href}">${escapeHtml(DATA.hospital.phones.landline2)}</a>
          </div>
        </div>
        <div class="contact-item">
          <div>
            <span class="contact-item__label">Email Addresses</span>
            ${DATA.hospital.emails
              .map((em) => `<a class="contact-item__value" href="mailto:${escapeHtml(em)}">${escapeHtml(em)}</a>`)
              .join("")}
          </div>
        </div>
        <div class="contact-item">
          <div>
            <span class="contact-item__label">Address</span>
            <span class="contact-item__value">${escapeHtml(DATA.hospital.address)}</span>
          </div>
        </div>
      `;
    }
  }

  /* ------------------------------------------------------------------------
     Read-Only Doctor & OPD Finder (Clickable Department & Day Pills, Zero Inputs)
     ------------------------------------------------------------------------ */
  function initDoctorFinder() {
    const root = document.getElementById("doctor-finder");
    if (!root) return;

    const deptContainer = document.getElementById("doc-dept-pills");
    const dayContainer = document.getElementById("doc-day-pills");
    const grid = document.getElementById("doctors-grid");
    const countLabel = document.getElementById("doctors-count");
    const maxItemsAttr = root.getAttribute("data-limit");
    const maxItems = maxItemsAttr ? parseInt(maxItemsAttr, 10) : null;

    const params = new URLSearchParams(window.location.search);
    let state = {
      dept: params.get("dept") || "all",
      day: params.get("day") === "today" ? String(TODAY_INDEX) : "all",
    };

    if (deptContainer) {
      const deptChoices = [{ id: "all", name: "All Departments" }, ...DATA.departments];
      deptContainer.innerHTML = deptChoices
        .map(
          (d) =>
            `<button type="button" class="day-pill ${state.dept === d.id ? "is-active" : ""}" data-dept-pill="${escapeHtml(d.id)}">${escapeHtml(d.name)}</button>`
        )
        .join("");

      deptContainer.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-dept-pill]");
        if (!btn) return;
        state.dept = btn.getAttribute("data-dept-pill");
        deptContainer.querySelectorAll(".day-pill").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        render();
      });
    }

    const dayChoices = [
      { key: "all", label: "All Days" },
      { key: String(TODAY_INDEX), label: `Today (${DAY_NAMES[TODAY_INDEX].slice(0, 3)})` },
      { key: "1", label: "Mon" },
      { key: "2", label: "Tue" },
      { key: "3", label: "Wed" },
      { key: "4", label: "Thu" },
      { key: "5", label: "Fri" },
      { key: "6", label: "Sat" },
    ];

    if (dayContainer) {
      dayContainer.innerHTML = dayChoices
        .map(
          (d) =>
            `<button type="button" class="day-pill ${state.day === d.key ? "is-active" : ""}" data-day="${d.key}">${d.label}</button>`
        )
        .join("");

      dayContainer.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-day]");
        if (!btn) return;
        state.day = btn.getAttribute("data-day");
        dayContainer.querySelectorAll(".day-pill").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        render();
      });
    }

    const resetBtn = document.getElementById("doc-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state = { dept: "all", day: "all" };
        if (deptContainer) {
          deptContainer.querySelectorAll(".day-pill").forEach((b) => {
            b.classList.toggle("is-active", b.getAttribute("data-dept-pill") === "all");
          });
        }
        if (dayContainer) {
          dayContainer.querySelectorAll(".day-pill").forEach((b) => {
            b.classList.toggle("is-active", b.getAttribute("data-day") === "all");
          });
        }
        render();
      });
    }

    function render() {
      const filtered = DATA.doctors.filter((doc) => {
        const matchDept = state.dept === "all" || doc.departmentId === state.dept;
        const matchDay = state.day === "all" || doc.days.includes(Number(state.day));
        return matchDept && matchDay;
      });

      const hasActiveFilter = state.dept !== "all" || state.day !== "all";
      const visible = maxItems && !hasActiveFilter ? filtered.slice(0, maxItems) : filtered;

      if (countLabel) {
        countLabel.textContent = `Showing ${visible.length} of ${filtered.length} doctors`;
      }

      if (visible.length === 0) {
        grid.innerHTML = `
          <div class="empty-state">
            <h3 style="margin-bottom:8px;">No doctors scheduled for this filter</h3>
            <p class="lead" style="font-size:15px;">Select "All Days" or another department above, or call ${escapeHtml(DATA.hospital.phones.landline1)}.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = visible
        .map((doc) => {
          const isToday = doc.days.includes(TODAY_INDEX);
          const todayBadge = isToday
            ? `<span class="today-badge">${doc.onCall ? "On Call" : "Available Today"}</span>`
            : "";
          const dayBadges = (doc.dayLabels || [])
            .map((d) => `<span class="mini-day">${escapeHtml(d)}</span>`)
            .join("");

          return `
            <article class="doctor-card">
              <div>
                <div class="doctor-card__top">
                  <span class="dept-tag">${escapeHtml(doc.department)}</span>
                  ${todayBadge}
                </div>
                <h3 class="doctor-card__name">${escapeHtml(doc.name)}</h3>
                <div class="doctor-card__qual">${escapeHtml(doc.qualification)}</div>
                <div class="doctor-card__affil">${escapeHtml(doc.affiliation)}</div>
              </div>
              <div>
                <div class="doctor-card__schedule">
                  ${icon("clock")}
                  <span>${escapeHtml(doc.scheduleText)}</span>
                </div>
                <div class="doctor-card__days">${dayBadges}</div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    render();
  }

  /* ------------------------------------------------------------------------
     Centres of Excellence Tabs
     ------------------------------------------------------------------------ */
  function initDepartmentsShowcase() {
    const grid = document.getElementById("departments-grid");
    const tabs = document.getElementById("department-tabs");
    if (!grid || !tabs) return;

    let activeCat = "all";

    function render() {
      const items =
        activeCat === "all"
          ? DATA.departments
          : DATA.departments.filter((d) => d.category === activeCat);

      grid.innerHTML = items
        .map(
          (dept) => `
          <article class="dept-card">
            <div class="icon-box" aria-hidden="true">${icon("stethoscope")}</div>
            <h3 style="font-size:1.05rem; margin:0;">${escapeHtml(dept.name)}</h3>
            <p>${escapeHtml(dept.summary)}</p>
            <a class="dept-card__link" href="doctors.html?dept=${encodeURIComponent(dept.id)}">
              View Doctors &amp; Timings ${icon("arrowRight")}
            </a>
          </article>
        `
        )
        .join("");
    }

    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      activeCat = btn.getAttribute("data-cat");
      tabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      render();
    });

    render();
  }

  /* ------------------------------------------------------------------------
     Hero Slider (Public Carousel)
     ------------------------------------------------------------------------ */
  function getDefaultSlides() {
    return Array.isArray(DATA.heroSlides) ? DATA.heroSlides.map((s) => ({ ...s })) : [];
  }

  async function loadHeroSlides() {
    try {
      const res = await fetch("/api/slides", { cache: "no-store" });
      if (res.ok) {
        const payload = await res.json();
        if (Array.isArray(payload.slides)) {
          return payload.slides;
        }
      }
    } catch {
      // Static fallback
    }
    return getDefaultSlides();
  }

  function renderHeroSlider(allSlides) {
    const container = document.getElementById("hero-slider");
    if (!container) return;

    clearInterval(window.__kchSliderTimer);

    const activeSlides = (allSlides || []).filter((s) => s.active !== false);
    const slides = activeSlides.length ? activeSlides : getDefaultSlides();
    if (!slides.length) return;

    let currentIndex = 0;
    const isBanner = container.classList.contains("hero-slider--banner");

    const slidesHtml = slides
      .map(
        (s, idx) => `
        <div class="hero-slider__slide">
          <img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.title)}" />
          <div class="hero-slider__scrim" aria-hidden="true"></div>
          <div class="hero-slider__content">
            <div class="${isBanner ? "hero-slider__inner" : ""}">
              ${s.badge ? `<span class="hero-slider__badge">${escapeHtml(s.badge)}</span>` : ""}
              ${
                isBanner && idx === 0
                  ? `<h1 class="hero-slider__title">${escapeHtml(s.title)}</h1>`
                  : `<h2 class="hero-slider__title">${escapeHtml(s.title)}</h2>`
              }
              ${s.caption ? `<p class="hero-slider__caption">${escapeHtml(s.caption)}</p>` : ""}
              ${
                isBanner
                  ? `<div class="hero-slider__cta-row">
                      <a href="doctors.html" class="btn btn--primary">View Doctors &amp; Timings</a>
                      <a href="about.html" class="btn btn--ghost-light">About KCH</a>
                    </div>`
                  : ""
              }
            </div>
          </div>
        </div>
      `
      )
      .join("");

    const dotsHtml =
      slides.length > 1
        ? `<div class="hero-slider__dots" role="tablist" aria-label="Slide selector">
            ${slides
              .map(
                (s, i) =>
                  `<button type="button" class="hero-slider__dot ${i === 0 ? "is-active" : ""}" data-slide-to="${i}" aria-label="Go to slide ${i + 1}: ${escapeHtml(s.title)}"></button>`
              )
              .join("")}
          </div>`
        : "";

    const arrowsHtml =
      slides.length > 1
        ? `<button type="button" class="hero-slider__arrow hero-slider__arrow--prev" data-slide-dir="-1" aria-label="Previous slide">&#10094;</button>
           <button type="button" class="hero-slider__arrow hero-slider__arrow--next" data-slide-dir="1" aria-label="Next slide">&#10095;</button>`
        : "";

    container.innerHTML = `
      <div class="hero-slider__viewport">
        <div class="hero-slider__track">${slidesHtml}</div>
        ${arrowsHtml}
        ${dotsHtml}
      </div>
    `;

    const track = container.querySelector(".hero-slider__track");
    const dots = container.querySelectorAll(".hero-slider__dot");

    function goTo(index) {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      dots.forEach((dot, idx) => dot.classList.toggle("is-active", idx === currentIndex));
    }

    container.onclick = (e) => {
      const arrow = e.target.closest("[data-slide-dir]");
      if (arrow) {
        goTo(currentIndex + Number(arrow.getAttribute("data-slide-dir")));
        return;
      }
      const dot = e.target.closest("[data-slide-to]");
      if (dot) {
        goTo(Number(dot.getAttribute("data-slide-to")));
      }
    };

    container.onkeydown = (e) => {
      if (e.key === "ArrowLeft") goTo(currentIndex - 1);
      if (e.key === "ArrowRight") goTo(currentIndex + 1);
    };

    let touchStartX = 0;
    container.ontouchstart = (e) => {
      touchStartX = e.changedTouches[0].clientX;
    };
    container.ontouchend = (e) => {
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 40) {
        goTo(currentIndex + (delta < 0 ? 1 : -1));
      }
    };

    function startAutoplay() {
      if (slides.length <= 1) return;
      clearInterval(window.__kchSliderTimer);
      window.__kchSliderTimer = setInterval(() => goTo(currentIndex + 1), 4500);
    }

    container.onmouseenter = () => clearInterval(window.__kchSliderTimer);
    container.onmouseleave = startAutoplay;
    startAutoplay();
  }

  /* ------------------------------------------------------------------------
     Credential-Authenticated Admin Portal (admin.html)
     ------------------------------------------------------------------------ */
  async function initAdminPortal() {
    const loginSection = document.getElementById("admin-login-section");
    const dashboardSection = document.getElementById("admin-dashboard-section");
    if (!loginSection || !dashboardSection) return;

    const loginForm = document.getElementById("admin-login-form");
    const loginError = document.getElementById("admin-login-error");
    const userLabel = document.getElementById("admin-user-label");
    const logoutBtn = document.getElementById("admin-logout-btn");

    async function checkSession() {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (!res.ok) return null;
        const data = await res.json();
        return data.authenticated ? data.username : null;
      } catch {
        return null;
      }
    }

    function showAuthState(username) {
      if (username) {
        loginSection.hidden = true;
        dashboardSection.hidden = false;
        if (userLabel) userLabel.textContent = username;
        bootDashboardControls();
      } else {
        loginSection.hidden = false;
        dashboardSection.hidden = true;
      }
    }

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      loginError.style.display = "none";
      const username = document.getElementById("admin-username").value.trim();
      const password = document.getElementById("admin-password").value;

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const payload = await res.json();
      if (!res.ok) {
        loginError.textContent = payload.error || "Invalid credentials.";
        loginError.style.display = "block";
        return;
      }
      loginForm.reset();
      showToast(`Welcome, ${payload.username}. Admin session active.`);
      showAuthState(payload.username);
    });

    logoutBtn.addEventListener("click", async () => {
      await fetch("/api/auth/logout", { method: "POST" });
      showToast("Signed out of Admin Portal.");
      showAuthState(null);
    });

    function bindImageDropzone({ dropzone, fileInput, previewWrap, previewImg, onReady }) {
      if (!dropzone || !fileInput) return;
      function handleFile(file) {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
          showToast("Please select a valid image file (JPG, PNG, WebP, or GIF).");
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          showToast("Image file must be under 5 MB.");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || "");
          previewImg.src = dataUrl;
          previewWrap.hidden = false;
          onReady(dataUrl, file.name);
        };
        reader.readAsDataURL(file);
      }

      dropzone.addEventListener("click", () => fileInput.click());
      dropzone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fileInput.click();
        }
      });
      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("is-dragover");
      });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("is-dragover");
        handleFile(e.dataTransfer.files[0]);
      });
      fileInput.addEventListener("change", () => handleFile(fileInput.files[0]));
    }

    async function saveContentPatch(patch) {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const payload = await res.json();
      if (!res.ok) {
        showToast(payload.error || "Update failed.");
        return null;
      }
      DATA = { ...DATA, ...payload.content, heroSlides: DATA.heroSlides };
      return payload.content;
    }

    let dashboardBooted = false;
    async function bootDashboardControls() {
      if (dashboardBooted) return;
      dashboardBooted = true;

      // Tab switching
      const adminTabs = document.getElementById("admin-tabs");
      const panes = {
        slides: document.getElementById("admin-pane-slides"),
        doctors: document.getElementById("admin-pane-doctors"),
        events: document.getElementById("admin-pane-events"),
        hospital: document.getElementById("admin-pane-hospital"),
      };
      adminTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-admin-tab]");
        if (!btn) return;
        const target = btn.getAttribute("data-admin-tab");
        adminTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        Object.keys(panes).forEach((k) => {
          if (panes[k]) panes[k].hidden = k !== target;
        });
      });

      // ---- 1. Hero Slides Manager (Add, Edit, Reorder, Toggle, Delete) ----
      let slides = await loadHeroSlides();
      const slidesList = document.getElementById("admin-slides-list");
      const slideForm = document.getElementById("admin-slide-form");
      const slideEditId = document.getElementById("slide-edit-id");
      const slideModeBadge = document.getElementById("slide-form-mode");
      const slideHeading = document.getElementById("slide-form-heading");
      const slideSubmitBtn = document.getElementById("slide-submit-btn");
      const slideCancelBtn = document.getElementById("slide-cancel-edit");
      const previewWrap = document.getElementById("upload-preview");
      const previewImg = document.getElementById("upload-preview-img");
      const urlInput = document.getElementById("slide-url-input");
      let pendingSlideDataUrl = "";
      let pendingSlideFileName = "";

      bindImageDropzone({
        dropzone: document.getElementById("upload-dropzone"),
        fileInput: document.getElementById("slide-file-input"),
        previewWrap,
        previewImg,
        onReady: (dataUrl, name) => {
          pendingSlideDataUrl = dataUrl;
          pendingSlideFileName = name;
        },
      });

      function resetSlideForm() {
        slideForm.reset();
        slideEditId.value = "";
        pendingSlideDataUrl = "";
        pendingSlideFileName = "";
        previewWrap.hidden = true;
        slideModeBadge.textContent = "Add New Slide";
        slideHeading.textContent = "Upload Hero Slide Image";
        slideSubmitBtn.textContent = "Add Slide to Hero";
        slideCancelBtn.hidden = true;
      }

      slideCancelBtn.addEventListener("click", resetSlideForm);

      function renderSlidesList() {
        if (!slides.length) {
          slidesList.innerHTML = `<div class="empty-state" style="padding:24px;">No slides configured. Upload one on the left.</div>`;
          renderHeroSlider(slides);
          return;
        }
        slidesList.innerHTML = slides
          .map(
            (s, idx) => `
            <div class="slide-admin-row">
              <img class="slide-admin-thumb" src="${escapeHtml(s.image)}" alt="${escapeHtml(s.title)}" />
              <div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                  <span class="dept-tag">${escapeHtml(s.badge || "Highlight")}</span>
                  <span class="mini-day">${s.active !== false ? "Visible" : "Hidden"}</span>
                </div>
                <div style="font-weight:800; font-size:15px;">${escapeHtml(s.title)}</div>
                ${s.caption ? `<div style="font-size:13px; color:var(--ink-secondary); margin-top:2px;">${escapeHtml(s.caption)}</div>` : ""}
                <div class="slide-admin-actions">
                  <button type="button" class="btn btn--secondary btn--sm" data-edit-slide="${idx}">Edit</button>
                  <button type="button" class="btn btn--secondary btn--sm" data-move="-1" data-idx="${idx}" ${idx === 0 ? "disabled" : ""}>Up</button>
                  <button type="button" class="btn btn--secondary btn--sm" data-move="1" data-idx="${idx}" ${idx === slides.length - 1 ? "disabled" : ""}>Down</button>
                  <button type="button" class="btn btn--secondary btn--sm" data-toggle="${idx}">${s.active !== false ? "Hide" : "Show"}</button>
                  <button type="button" class="btn btn--emergency btn--sm" data-delete-slide="${escapeHtml(s.id)}">Delete</button>
                </div>
              </div>
            </div>
          `
          )
          .join("");
        renderHeroSlider(slides);
      }

      slideForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("slide-title-input").value.trim();
        const badge = document.getElementById("slide-badge-input").value.trim();
        const caption = document.getElementById("slide-caption-input").value.trim();
        const imageUrl = urlInput.value.trim();
        const editingId = slideEditId.value;

        if (editingId) {
          let resolvedImage = imageUrl;
          if (pendingSlideDataUrl) {
            const upRes = await fetch("/api/upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ imageData: pendingSlideDataUrl, fileName: pendingSlideFileName, folder: "slides" }),
            });
            const upData = await upRes.json();
            if (!upRes.ok) {
              showToast(upData.error || "Image upload failed.");
              return;
            }
            resolvedImage = upData.path;
          }
          const copy = slides.map((s) =>
            s.id === editingId
              ? { ...s, image: resolvedImage || s.image, badge: badge || "Hospital Highlight", title, caption }
              : s
          );
          const res = await fetch("/api/slides", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slides: copy }),
          });
          if (res.ok) {
            slides = (await res.json()).slides;
            resetSlideForm();
            renderSlidesList();
            showToast(`Slide "${title}" updated.`);
          }
          return;
        }

        if (!pendingSlideDataUrl && !imageUrl) {
          showToast("Please upload an image file or enter an image URL.");
          return;
        }
        const res = await fetch("/api/slides", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageData: pendingSlideDataUrl || undefined,
            fileName: pendingSlideFileName || undefined,
            imageUrl: pendingSlideDataUrl ? undefined : imageUrl,
            badge: badge || "Hospital Highlight",
            title,
            caption,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not save slide.");
          return;
        }
        slides = data.slides;
        resetSlideForm();
        renderSlidesList();
        showToast(`Slide "${title}" added.`);
      });

      slidesList.addEventListener("click", async (e) => {
        const editBtn = e.target.closest("[data-edit-slide]");
        if (editBtn) {
          const s = slides[Number(editBtn.getAttribute("data-edit-slide"))];
          if (!s) return;
          slideEditId.value = s.id;
          urlInput.value = s.image || "";
          document.getElementById("slide-badge-input").value = s.badge || "";
          document.getElementById("slide-title-input").value = s.title || "";
          document.getElementById("slide-caption-input").value = s.caption || "";
          pendingSlideDataUrl = "";
          previewImg.src = s.image;
          previewWrap.hidden = false;
          slideModeBadge.textContent = "Edit Existing Slide";
          slideHeading.textContent = `Editing: ${s.title}`;
          slideSubmitBtn.textContent = "Update Slide";
          slideCancelBtn.hidden = false;
          slideForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
        const moveBtn = e.target.closest("[data-move]");
        if (moveBtn) {
          const idx = Number(moveBtn.getAttribute("data-idx"));
          const target = idx + Number(moveBtn.getAttribute("data-move"));
          if (target < 0 || target >= slides.length) return;
          const copy = slides.slice();
          [copy[idx], copy[target]] = [copy[target], copy[idx]];
          const res = await fetch("/api/slides", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slides: copy }),
          });
          if (res.ok) slides = (await res.json()).slides;
          renderSlidesList();
          showToast("Slide order updated.");
          return;
        }
        const toggleBtn = e.target.closest("[data-toggle]");
        if (toggleBtn) {
          const idx = Number(toggleBtn.getAttribute("data-toggle"));
          const copy = slides.map((s, i) => (i === idx ? { ...s, active: s.active === false } : s));
          const res = await fetch("/api/slides", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slides: copy }),
          });
          if (res.ok) slides = (await res.json()).slides;
          renderSlidesList();
          showToast("Slide visibility updated.");
          return;
        }
        const delBtn = e.target.closest("[data-delete-slide]");
        if (delBtn) {
          const id = delBtn.getAttribute("data-delete-slide");
          const res = await fetch(`/api/slides/${encodeURIComponent(id)}`, { method: "DELETE" });
          if (res.ok) {
            slides = (await res.json()).slides;
            if (slideEditId.value === id) resetSlideForm();
            renderSlidesList();
            showToast("Slide deleted.");
          }
        }
      });

      renderSlidesList();

      // ---- 2. Doctors Manager (Add, Edit, Delete) ----
      const docDeptSel = document.getElementById("ad-doc-dept");
      DATA.departments.forEach((d) => {
        const opt = document.createElement("option");
        opt.value = d.id;
        opt.textContent = d.name;
        docDeptSel.appendChild(opt);
      });

      const docListEl = document.getElementById("admin-doctors-list");
      const docCountEl = document.getElementById("admin-doctors-count");
      const docForm = document.getElementById("admin-doctor-form");
      const docEditIndex = document.getElementById("ad-doc-edit-index");
      const docModeBadge = document.getElementById("doc-form-mode");
      const docHeading = document.getElementById("doc-form-heading");
      const docSubmitBtn = document.getElementById("doc-submit-btn");
      const docCancelBtn = document.getElementById("doc-cancel-edit");

      function resetDoctorForm() {
        docForm.reset();
        docEditIndex.value = "";
        docModeBadge.textContent = "Add Doctor";
        docHeading.textContent = "Add or Update Doctor & OPD Timing";
        docSubmitBtn.textContent = "Save Doctor";
        docCancelBtn.hidden = true;
      }

      docCancelBtn.addEventListener("click", resetDoctorForm);

      function renderAdminDoctors() {
        docCountEl.textContent = String(DATA.doctors.length);
        docListEl.innerHTML = DATA.doctors
          .map(
            (d, idx) => `
            <div class="contact-item" style="justify-content:space-between; align-items:center; flex-wrap:wrap;">
              <div>
                <span class="dept-tag" style="margin-bottom:4px;">${escapeHtml(d.department)}</span>
                <div style="font-weight:800; font-size:14.5px;">${escapeHtml(d.name)} <span style="font-weight:600; color:var(--ink-secondary);">(${escapeHtml(d.qualification)})</span></div>
                <div style="font-size:13px; color:var(--ink-secondary);">${escapeHtml(d.scheduleText)}</div>
              </div>
              <div style="display:flex; gap:6px; flex-shrink:0;">
                <button type="button" class="btn btn--secondary btn--sm" data-edit-doc="${idx}">Edit</button>
                <button type="button" class="btn btn--emergency btn--sm" data-del-doc="${idx}">Remove</button>
              </div>
            </div>
          `
          )
          .join("");
      }

      docForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const deptId = docDeptSel.value;
        const deptObj = DATA.departments.find((d) => d.id === deptId);
        const days = Array.from(document.querySelectorAll("#ad-doc-days input:checked")).map((c) => Number(c.value));
        const dayLabels = days.includes(0) && days.length === 1 ? ["On Call"] : days.map((d) => SHORT_DAYS[d]);
        const editIdx = docEditIndex.value;
        const existing = editIdx !== "" ? DATA.doctors[Number(editIdx)] : null;

        const docRecord = {
          id: existing ? existing.id : `doc-${Date.now()}`,
          name: document.getElementById("ad-doc-name").value.trim(),
          qualification: document.getElementById("ad-doc-qual").value.trim(),
          departmentId: deptId,
          department: deptObj ? deptObj.name : deptId,
          scheduleText: document.getElementById("ad-doc-schedule").value.trim(),
          days: days.length ? days : [1, 2, 3, 4, 5, 6],
          dayLabels: dayLabels.length ? dayLabels : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
          affiliation: document.getElementById("ad-doc-affil").value.trim() || "KCH Consultant",
          onCall: days.includes(0) && days.length === 7,
        };

        const updatedDoctors =
          editIdx !== ""
            ? DATA.doctors.map((d, i) => (i === Number(editIdx) ? docRecord : d))
            : [...DATA.doctors, docRecord];

        const saved = await saveContentPatch({ doctors: updatedDoctors });
        if (saved) {
          resetDoctorForm();
          renderAdminDoctors();
          showToast(`${docRecord.name} ${editIdx !== "" ? "updated" : "added"}.`);
        }
      });

      docListEl.addEventListener("click", async (e) => {
        const editBtn = e.target.closest("[data-edit-doc]");
        if (editBtn) {
          const idx = Number(editBtn.getAttribute("data-edit-doc"));
          const d = DATA.doctors[idx];
          if (!d) return;
          docEditIndex.value = String(idx);
          document.getElementById("ad-doc-name").value = d.name || "";
          document.getElementById("ad-doc-qual").value = d.qualification || "";
          docDeptSel.value = d.departmentId || "medical";
          document.getElementById("ad-doc-schedule").value = d.scheduleText || "";
          document.getElementById("ad-doc-affil").value = d.affiliation || "";
          document.querySelectorAll("#ad-doc-days input").forEach((cb) => {
            cb.checked = Array.isArray(d.days) && d.days.includes(Number(cb.value));
          });
          docModeBadge.textContent = "Edit Doctor";
          docHeading.textContent = `Editing: ${d.name}`;
          docSubmitBtn.textContent = "Update Doctor";
          docCancelBtn.hidden = false;
          docForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
        const delBtn = e.target.closest("[data-del-doc]");
        if (!delBtn) return;
        const idx = Number(delBtn.getAttribute("data-del-doc"));
        const updatedDoctors = DATA.doctors.filter((_, i) => i !== idx);
        const saved = await saveContentPatch({ doctors: updatedDoctors });
        if (saved) {
          resetDoctorForm();
          renderAdminDoctors();
          showToast("Doctor removed.");
        }
      });

      renderAdminDoctors();

      // ---- 3. Recent Events & Photos Manager (Upload Photo, Add, Edit, Delete) ----
      const evtListEl = document.getElementById("admin-events-list");
      const evtForm = document.getElementById("admin-event-form");
      const evtEditIndex = document.getElementById("ad-evt-edit-index");
      const evtModeBadge = document.getElementById("evt-form-mode");
      const evtHeading = document.getElementById("evt-form-heading");
      const evtSubmitBtn = document.getElementById("evt-submit-btn");
      const evtCancelBtn = document.getElementById("evt-cancel-edit");
      const evtPreviewWrap = document.getElementById("evt-preview");
      const evtPreviewImg = document.getElementById("evt-preview-img");
      const evtImageUrlInput = document.getElementById("ad-evt-image-url");
      let pendingEvtDataUrl = "";
      let pendingEvtFileName = "";

      bindImageDropzone({
        dropzone: document.getElementById("evt-dropzone"),
        fileInput: document.getElementById("evt-file-input"),
        previewWrap: evtPreviewWrap,
        previewImg: evtPreviewImg,
        onReady: (dataUrl, name) => {
          pendingEvtDataUrl = dataUrl;
          pendingEvtFileName = name;
        },
      });

      function resetEventForm() {
        evtForm.reset();
        evtEditIndex.value = "";
        pendingEvtDataUrl = "";
        pendingEvtFileName = "";
        evtPreviewWrap.hidden = true;
        evtModeBadge.textContent = "Add Event";
        evtHeading.textContent = "Add or Update Event & Photo";
        evtSubmitBtn.textContent = "Save Event";
        evtCancelBtn.hidden = true;
      }

      evtCancelBtn.addEventListener("click", resetEventForm);

      function renderAdminEvents() {
        const list = DATA.recentEvents || [];
        evtListEl.innerHTML = list.length
          ? list
              .map(
                (ev, idx) => `
              <div class="slide-admin-row">
                ${
                  ev.image
                    ? `<img class="slide-admin-thumb" src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" />`
                    : `<div class="slide-admin-thumb" style="display:grid; place-items:center; background:var(--bg-subtle); color:var(--ink-muted); font-size:12px;">No Photo</div>`
                }
                <div>
                  <div style="font-size:12px; font-weight:700; color:var(--brand-primary);">${escapeHtml(ev.date)}</div>
                  <div style="font-weight:800; font-size:14.5px;">${escapeHtml(ev.title)}</div>
                  <div style="font-size:13px; color:var(--ink-secondary);">${escapeHtml(ev.description)}</div>
                  <div class="slide-admin-actions">
                    <button type="button" class="btn btn--secondary btn--sm" data-edit-evt="${idx}">Edit</button>
                    <button type="button" class="btn btn--emergency btn--sm" data-del-evt="${idx}">Remove</button>
                  </div>
                </div>
              </div>
            `
              )
              .join("")
          : `<div style="font-size:13.5px; color:var(--ink-muted);">No recent events listed.</div>`;
      }

      evtForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        let resolvedImage = evtImageUrlInput.value.trim();
        if (pendingEvtDataUrl) {
          const upRes = await fetch("/api/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageData: pendingEvtDataUrl, fileName: pendingEvtFileName, folder: "events" }),
          });
          const upData = await upRes.json();
          if (!upRes.ok) {
            showToast(upData.error || "Event image upload failed.");
            return;
          }
          resolvedImage = upData.path;
        }

        const editIdx = evtEditIndex.value;
        const existing = editIdx !== "" ? (DATA.recentEvents || [])[Number(editIdx)] : null;
        const evtRecord = {
          id: existing ? existing.id : `evt-${Date.now()}`,
          title: document.getElementById("ad-evt-title").value.trim(),
          date: document.getElementById("ad-evt-date").value.trim() || "Community Event",
          description: document.getElementById("ad-evt-desc").value.trim(),
          image: resolvedImage,
        };

        const updatedEvents =
          editIdx !== ""
            ? (DATA.recentEvents || []).map((ev, i) => (i === Number(editIdx) ? evtRecord : ev))
            : [...(DATA.recentEvents || []), evtRecord];

        const saved = await saveContentPatch({ recentEvents: updatedEvents });
        if (saved) {
          resetEventForm();
          renderAdminEvents();
          showToast("Event saved.");
        }
      });

      evtListEl.addEventListener("click", async (e) => {
        const editBtn = e.target.closest("[data-edit-evt]");
        if (editBtn) {
          const idx = Number(editBtn.getAttribute("data-edit-evt"));
          const ev = (DATA.recentEvents || [])[idx];
          if (!ev) return;
          evtEditIndex.value = String(idx);
          evtImageUrlInput.value = ev.image || "";
          document.getElementById("ad-evt-title").value = ev.title || "";
          document.getElementById("ad-evt-date").value = ev.date || "";
          document.getElementById("ad-evt-desc").value = ev.description || "";
          pendingEvtDataUrl = "";
          if (ev.image) {
            evtPreviewImg.src = ev.image;
            evtPreviewWrap.hidden = false;
          } else {
            evtPreviewWrap.hidden = true;
          }
          evtModeBadge.textContent = "Edit Event";
          evtHeading.textContent = `Editing: ${ev.title}`;
          evtSubmitBtn.textContent = "Update Event";
          evtCancelBtn.hidden = false;
          return;
        }
        const delBtn = e.target.closest("[data-del-evt]");
        if (!delBtn) return;
        const idx = Number(delBtn.getAttribute("data-del-evt"));
        const updatedEvents = (DATA.recentEvents || []).filter((_, i) => i !== idx);
        const saved = await saveContentPatch({ recentEvents: updatedEvents });
        if (saved) {
          resetEventForm();
          renderAdminEvents();
          showToast("Event removed.");
        }
      });

      renderAdminEvents();

      // ---- 4. Facilities & Official Hospital Info Manager ----
      const facForm = document.getElementById("admin-facility-form");
      const facListEl = document.getElementById("admin-facilities-list");
      const facEditIndex = document.getElementById("ad-fac-edit-index");
      const facSubmitBtn = document.getElementById("fac-submit-btn");
      const facCancelBtn = document.getElementById("fac-cancel-edit");

      function resetFacilityForm() {
        facForm.reset();
        facEditIndex.value = "";
        facSubmitBtn.textContent = "Save Facility";
        facCancelBtn.hidden = true;
      }
      facCancelBtn.addEventListener("click", resetFacilityForm);

      function renderAdminFacilities() {
        const list = DATA.facilities || [];
        facListEl.innerHTML = list
          .map(
            (f, idx) => `
            <div class="contact-item" style="justify-content:space-between; align-items:center; flex-wrap:wrap;">
              <div>
                <span class="dept-tag" style="margin-bottom:4px;">${escapeHtml(f.badge)}</span>
                <div style="font-weight:800; font-size:14.5px;">${escapeHtml(f.title)}</div>
                <div style="font-size:13px; color:var(--ink-secondary);">${escapeHtml(f.description)}</div>
              </div>
              <div style="display:flex; gap:6px; flex-shrink:0;">
                <button type="button" class="btn btn--secondary btn--sm" data-edit-fac="${idx}">Edit</button>
                <button type="button" class="btn btn--emergency btn--sm" data-del-fac="${idx}">Remove</button>
              </div>
            </div>
          `
          )
          .join("");
      }

      facForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const editIdx = facEditIndex.value;
        const facRecord = {
          title: document.getElementById("ad-fac-title").value.trim(),
          badge: document.getElementById("ad-fac-badge").value.trim(),
          description: document.getElementById("ad-fac-desc").value.trim(),
        };
        const updatedFacilities =
          editIdx !== ""
            ? (DATA.facilities || []).map((f, i) => (i === Number(editIdx) ? facRecord : f))
            : [...(DATA.facilities || []), facRecord];
        const saved = await saveContentPatch({ facilities: updatedFacilities });
        if (saved) {
          resetFacilityForm();
          renderAdminFacilities();
          showToast("Facilities updated.");
        }
      });

      facListEl.addEventListener("click", async (e) => {
        const editBtn = e.target.closest("[data-edit-fac]");
        if (editBtn) {
          const idx = Number(editBtn.getAttribute("data-edit-fac"));
          const f = (DATA.facilities || [])[idx];
          if (!f) return;
          facEditIndex.value = String(idx);
          document.getElementById("ad-fac-title").value = f.title || "";
          document.getElementById("ad-fac-badge").value = f.badge || "";
          document.getElementById("ad-fac-desc").value = f.description || "";
          facSubmitBtn.textContent = "Update Facility";
          facCancelBtn.hidden = false;
          return;
        }
        const delBtn = e.target.closest("[data-del-fac]");
        if (!delBtn) return;
        const idx = Number(delBtn.getAttribute("data-del-fac"));
        const updatedFacilities = (DATA.facilities || []).filter((_, i) => i !== idx);
        const saved = await saveContentPatch({ facilities: updatedFacilities });
        if (saved) {
          resetFacilityForm();
          renderAdminFacilities();
          showToast("Facility removed.");
        }
      });

      renderAdminFacilities();

      const infoForm = document.getElementById("admin-info-form");
      document.getElementById("ad-welcome").value = DATA.hospital.welcomeHeading || "";
      document.getElementById("ad-overview").value = DATA.hospital.overview || "";
      document.getElementById("ad-motto").value = DATA.hospital.motto || "";
      document.getElementById("ad-mission").value = DATA.hospital.mission || "";
      document.getElementById("ad-vision").value = DATA.hospital.vision || "";
      document.getElementById("ad-address").value = DATA.hospital.address || "";
      document.getElementById("ad-mobile").value = DATA.hospital.phones.mobile || "";
      document.getElementById("ad-landline1").value = DATA.hospital.phones.landline1 || "";
      document.getElementById("ad-landline2").value = DATA.hospital.phones.landline2 || "";
      document.getElementById("ad-emails").value = (DATA.hospital.emails || []).join(", ");

      infoForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const emails = document
          .getElementById("ad-emails")
          .value.split(",")
          .map((x) => x.trim())
          .filter(Boolean);
        const saved = await saveContentPatch({
          hospital: {
            welcomeHeading: document.getElementById("ad-welcome").value.trim(),
            overview: document.getElementById("ad-overview").value.trim(),
            motto: document.getElementById("ad-motto").value.trim(),
            mission: document.getElementById("ad-mission").value.trim(),
            vision: document.getElementById("ad-vision").value.trim(),
            address: document.getElementById("ad-address").value.trim(),
            phones: {
              mobile: document.getElementById("ad-mobile").value.trim(),
              landline1: document.getElementById("ad-landline1").value.trim(),
              landline2: document.getElementById("ad-landline2").value.trim(),
            },
            emails,
          },
        });
        if (saved) {
          renderShell();
          showToast("Hospital details updated across all pages.");
        }
      });
    }

    const activeUser = await checkSession();
    showAuthState(activeUser);
  }

  document.addEventListener("DOMContentLoaded", async () => {
    await hydrateLiveContent();
    renderShell();
    hydratePublicContent();
    initDepartmentsShowcase();
    initDoctorFinder();

    const slides = await loadHeroSlides();
    if (!document.getElementById("admin-login-section")) {
      renderHeroSlider(slides);
    }
    await initAdminPortal();
  });
})();
