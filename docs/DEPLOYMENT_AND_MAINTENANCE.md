# Deployment & Maintenance Guide

This guide covers running the site locally, deploying to production static hosting, and verifying quality before release.

---

## 1. Local Preview

### Node.js Server
```bash
npm start
# Serving at http://localhost:3000
```

### Custom Port
```powershell
$env:PORT=4000; node server.js
```

### Python Fallback
```bash
python -m http.server 3000
```

---

## 2. Production Deployment

Because the website is pure static HTML, CSS, JavaScript, and images, it requires **no server-side runtime or database** in production. Deploy the following files and folders to your web root (`public_html`, `/var/www/html`, Netlify, Vercel, or Cloudflare Pages):

- `index.html`
- `doctors.html`
- `about.html`
- `contact.html`
- `assets/`
- `data/`

> Do **not** deploy `server.js` or `docs/` if your production host is a public Apache/cPanel `public_html` directory—they are only needed in the repository for local preview and developer documentation.

### Example Nginx Configuration
```nginx
server {
    listen 80;
    server_name cooperativehospitalkdy.com www.cooperativehospitalkdy.com;
    root /var/www/kch-website;
    index index.html;

    location / {
        try_files $uri $uri.html $uri/ =404;
    }

    location ~* \.(css|js|jpg|jpeg|png|webp|svg)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 3. Pre-Launch Verification Checklist

1. **Production Admin Credentials**: Always set custom `KCH_ADMIN_USER`, `KCH_ADMIN_PASS`, and `KCH_SESSION_SECRET` environment variables before starting `server.js` in production.
2. **Read-Only Public Pages**: Confirm `/`, `/doctors.html`, `/about.html`, and `/contact.html` load cleanly with zero `<form>`/`<input>` elements and zero booking buttons.
3. **OPD Pill Filtering**:
   - Click department pills (e.g., `Cardiology`) → shows Dr. Johny Joseph (Caritas Hospital) and exact OPD timing.
   - Click **Today** pill → shows consultants scheduled on the current weekday + on-call anaesthesia.
   - Test deep link `doctors.html?dept=neurospine` → pre-selects Neurospine.
4. **Admin Authentication & Content Management**:
   - Verify unauthenticated `POST /api/slides` and `PUT /api/content` return `401 Unauthorized`.
   - Sign in on `/admin.html`, test uploading/reordering a slide, adding a doctor or event, and signing out.
5. **Responsive Layout & Print**:
   - Verify desktop (`1280px`), tablet (`768px`), and mobile (`375px`) viewports have zero horizontal scrolling.
   - Open `doctors.html` and press `Ctrl+P` → confirm header, filters, and footer are hidden and doctor cards paginate cleanly.
