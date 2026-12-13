/**
 * Zero-dependency Node.js server for KCH website.
 * - Serves public read-only hospital pages & assets
 * - Public GET endpoints: /api/slides, /api/content
 * - Admin authentication: POST /api/auth/login, POST /api/auth/logout, GET /api/auth/session
 * - Protected Admin endpoints (require HttpOnly signed session cookie):
 *     POST/PUT/DELETE /api/slides, PUT /api/content
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const SLIDES_FILE = path.join(ROOT_DIR, "data", "hero-slides.json");
const CONTENT_FILE = path.join(ROOT_DIR, "data", "site-content.json");
const SLIDES_UPLOAD_DIR = path.join(ROOT_DIR, "assets", "images", "slides");
const MAX_BODY_BYTES = 6 * 1024 * 1024; // 6 MB payload limit

const ADMIN_USER = process.env.KCH_ADMIN_USER || "admin";
const ADMIN_PASS = process.env.KCH_ADMIN_PASS || "Kch@1972";
const ADMIN_SALT = crypto.randomBytes(16).toString("hex");
const ADMIN_PASS_HASH = crypto.scryptSync(ADMIN_PASS, ADMIN_SALT, 64);
const SESSION_SECRET = process.env.KCH_SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const SESSION_COOKIE = "kch_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
};

const ALLOWED_IMAGE_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function readJsonFile(filePath, fallback) {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error("Payload exceeds 6 MB limit"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf-8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

/* --------------------------------------------------------------------------
   Authentication Helpers (HMAC-SHA256 Signed HttpOnly Cookies)
   -------------------------------------------------------------------------- */
function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return out;
}

function signSession(username) {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ u: username, exp })).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifySession(req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (!parsed.u || !parsed.exp || Date.now() > parsed.exp) return null;
    return { username: parsed.u };
  } catch {
    return null;
  }
}

function verifyCredentials(username, password) {
  if (typeof username !== "string" || typeof password !== "string") return false;
  const userBuf = Buffer.from(username);
  const expectedUserBuf = Buffer.from(ADMIN_USER);
  const userMatch =
    userBuf.length === expectedUserBuf.length && crypto.timingSafeEqual(userBuf, expectedUserBuf);
  const passHash = crypto.scryptSync(password, ADMIN_SALT, 64);
  const passMatch = crypto.timingSafeEqual(passHash, ADMIN_PASS_HASH);
  return userMatch && passMatch;
}

function requireAuth(req, res) {
  const session = verifySession(req);
  if (!session) {
    sendJson(res, 401, { error: "Authentication required. Please log in as Admin." });
    return null;
  }
  return session;
}

/* --------------------------------------------------------------------------
   Slide Upload & Validation Helpers
   -------------------------------------------------------------------------- */
function saveUploadedDataUrl(dataUrl, rawName, folder = "slides") {
  const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || "");
  if (!match) {
    throw new Error("Unsupported image format. Please upload JPG, PNG, WebP, or GIF.");
  }

  const safeFolder = folder === "events" ? "events" : "slides";
  const targetDir = path.join(ROOT_DIR, "assets", "images", safeFolder);
  const ext = ALLOWED_IMAGE_EXT[match[1]];
  const buffer = Buffer.from(match[2], "base64");
  const baseSlug =
    path
      .basename(rawName || safeFolder, path.extname(rawName || ""))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || safeFolder;

  const filename = `${Date.now()}-${baseSlug}${ext}`;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, filename), buffer);
  return `assets/images/${safeFolder}/${filename}`;
}

function isSafeImagePath(imagePath) {
  if (typeof imagePath !== "string" || !imagePath.trim()) return false;
  const trimmed = imagePath.trim();
  return /^https?:\/\//i.test(trimmed) || /^assets\/images\/[a-zA-Z0-9._/-]+$/.test(trimmed);
}

/* --------------------------------------------------------------------------
   API Router
   -------------------------------------------------------------------------- */
async function handleApi(req, res, pathname) {
  // Authentication endpoints
  if (pathname === "/api/auth/session" && req.method === "GET") {
    const session = verifySession(req);
    return sendJson(res, 200, session ? { authenticated: true, username: session.username } : { authenticated: false });
  }

  if (pathname === "/api/auth/login" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      if (!verifyCredentials(String(body.username || "").trim(), String(body.password || ""))) {
        return sendJson(res, 401, { error: "Invalid admin username or password." });
      }
      const token = signSession(ADMIN_USER);
      return sendJson(
        res,
        200,
        { authenticated: true, username: ADMIN_USER },
        {
          "Set-Cookie": `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
        }
      );
    } catch (err) {
      return sendJson(res, 400, { error: err.message || "Login request failed." });
    }
  }

  if (pathname === "/api/auth/logout" && req.method === "POST") {
    return sendJson(
      res,
      200,
      { authenticated: false },
      { "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` }
    );
  }

  // Public Read Endpoints
  if (pathname === "/api/slides" && req.method === "GET") {
    const slides = readJsonFile(SLIDES_FILE, []);
    return sendJson(res, 200, { slides: Array.isArray(slides) ? slides : [] });
  }

  if (pathname === "/api/content" && req.method === "GET") {
    const content = readJsonFile(CONTENT_FILE, null);
    return sendJson(res, 200, { content });
  }

  // Protected Admin Image Upload Endpoint (for Events / Gallery / General use)
  if (pathname === "/api/upload" && req.method === "POST") {
    if (!requireAuth(req, res)) return;
    try {
      const body = await readJsonBody(req);
      const imagePath = saveUploadedDataUrl(body.imageData, body.fileName, body.folder === "events" ? "events" : "slides");
      return sendJson(res, 201, { path: imagePath });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || "Image upload failed." });
    }
  }

  // Protected Admin Endpoints (Slides)
  if (pathname === "/api/slides" && req.method === "POST") {
    if (!requireAuth(req, res)) return;
    try {
      const body = await readJsonBody(req);
      let imagePath = "";

      if (body.imageData) {
        imagePath = saveUploadedDataUrl(body.imageData, body.fileName);
      } else if (isSafeImagePath(body.imageUrl)) {
        imagePath = body.imageUrl.trim();
      } else {
        return sendJson(res, 400, { error: "Provide an uploaded image file or a valid image URL." });
      }

      const title = String(body.title || "").trim();
      if (!title) {
        return sendJson(res, 400, { error: "Slide title is required." });
      }

      const slides = readJsonFile(SLIDES_FILE, []);
      const newSlide = {
        id: `slide-${Date.now()}`,
        image: imagePath,
        badge: String(body.badge || "Hospital Highlight").trim().slice(0, 60),
        title: title.slice(0, 120),
        caption: String(body.caption || "").trim().slice(0, 220),
        active: body.active !== false,
      };
      slides.push(newSlide);
      writeJsonFile(SLIDES_FILE, slides);
      return sendJson(res, 201, { slide: newSlide, slides });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || "Failed to save slide." });
    }
  }

  if (pathname === "/api/slides" && req.method === "PUT") {
    if (!requireAuth(req, res)) return;
    try {
      const body = await readJsonBody(req);
      if (!Array.isArray(body.slides)) {
        return sendJson(res, 400, { error: "Expected a slides array." });
      }
      const sanitized = body.slides
        .filter((s) => s && s.id && s.title && isSafeImagePath(s.image))
        .map((s) => ({
          id: String(s.id),
          image: String(s.image).trim(),
          badge: String(s.badge || "Hospital Highlight").trim().slice(0, 60),
          title: String(s.title).trim().slice(0, 120),
          caption: String(s.caption || "").trim().slice(0, 220),
          active: Boolean(s.active),
        }));
      writeJsonFile(SLIDES_FILE, sanitized);
      return sendJson(res, 200, { slides: sanitized });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || "Failed to update slides." });
    }
  }

  if (pathname.startsWith("/api/slides/") && req.method === "DELETE") {
    if (!requireAuth(req, res)) return;
    const id = decodeURIComponent(pathname.slice("/api/slides/".length));
    const slides = readJsonFile(SLIDES_FILE, []);
    const target = slides.find((s) => s.id === id);
    if (!target) {
      return sendJson(res, 404, { error: "Slide not found." });
    }

    const updated = slides.filter((s) => s.id !== id);
    writeJsonFile(SLIDES_FILE, updated);

    if (target.image && target.image.startsWith("assets/images/slides/")) {
      const uploadedFile = path.join(ROOT_DIR, target.image);
      if (uploadedFile.startsWith(SLIDES_UPLOAD_DIR) && fs.existsSync(uploadedFile)) {
        fs.unlink(uploadedFile, () => {});
      }
    }

    return sendJson(res, 200, { slides: updated });
  }

  // Protected Admin Endpoint (Site Content: Doctors, Recent Events, Hospital Info)
  if (pathname === "/api/content" && req.method === "PUT") {
    if (!requireAuth(req, res)) return;
    try {
      const body = await readJsonBody(req);
      const current = readJsonFile(CONTENT_FILE, {});
      if (!current || typeof current !== "object") {
        return sendJson(res, 500, { error: "Site content store unavailable." });
      }

      if (Array.isArray(body.doctors)) {
        current.doctors = body.doctors
          .filter((d) => d && d.name && d.departmentId && d.scheduleText)
          .map((d, idx) => ({
            id: String(d.id || `doc-${Date.now()}-${idx}`),
            name: String(d.name).trim(),
            qualification: String(d.qualification || "").trim(),
            departmentId: String(d.departmentId).trim(),
            department: String(d.department || d.departmentId).trim(),
            scheduleText: String(d.scheduleText).trim(),
            days: Array.isArray(d.days) ? d.days.map(Number).filter((n) => n >= 0 && n <= 6) : [1, 2, 3, 4, 5, 6],
            dayLabels: Array.isArray(d.dayLabels) ? d.dayLabels.map(String) : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
            affiliation: String(d.affiliation || "KCH Consultant").trim(),
            onCall: Boolean(d.onCall),
          }));
      }

      if (Array.isArray(body.recentEvents)) {
        current.recentEvents = body.recentEvents
          .filter((e) => e && e.title)
          .map((e, idx) => ({
            id: String(e.id || `evt-${Date.now()}-${idx}`),
            title: String(e.title).trim(),
            date: String(e.date || "Recent Event").trim(),
            description: String(e.description || "").trim(),
            image: e.image && isSafeImagePath(e.image) ? String(e.image).trim() : "",
          }));
      }

      if (Array.isArray(body.facilities)) {
        current.facilities = body.facilities
          .filter((f) => f && f.title)
          .map((f) => ({
            title: String(f.title).trim(),
            badge: String(f.badge || "Facility").trim(),
            description: String(f.description || "").trim(),
          }));
      }

      if (body.hospital && typeof body.hospital === "object" && current.hospital) {
        const h = body.hospital;
        if (h.welcomeHeading) current.hospital.welcomeHeading = String(h.welcomeHeading).trim();
        if (h.welcomeSub) current.hospital.welcomeSub = String(h.welcomeSub).trim();
        if (h.overview) current.hospital.overview = String(h.overview).trim();
        if (h.motto) current.hospital.motto = String(h.motto).trim();
        if (h.mission) current.hospital.mission = String(h.mission).trim();
        if (h.vision) current.hospital.vision = String(h.vision).trim();
        if (h.address) current.hospital.address = String(h.address).trim();
        if (h.phones && typeof h.phones === "object") {
          if (h.phones.mobile) {
            current.hospital.phones.mobile = String(h.phones.mobile).trim();
            current.hospital.phones.mobileHref = `tel:${current.hospital.phones.mobile.replace(/[^+\d]/g, "")}`;
          }
          if (h.phones.landline1) {
            current.hospital.phones.landline1 = String(h.phones.landline1).trim();
            current.hospital.phones.landline1Href = `tel:${current.hospital.phones.landline1.replace(/[^\d]/g, "")}`;
          }
          if (h.phones.landline2) {
            current.hospital.phones.landline2 = String(h.phones.landline2).trim();
            current.hospital.phones.landline2Href = `tel:${current.hospital.phones.landline2.replace(/[^\d]/g, "")}`;
          }
        }
        if (Array.isArray(h.emails) && h.emails.length) {
          current.hospital.emails = h.emails.map((x) => String(x).trim()).filter(Boolean);
        }
      }

      writeJsonFile(CONTENT_FILE, current);
      return sendJson(res, 200, { content: current });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || "Failed to update site content." });
    }
  }

  return sendJson(res, 404, { error: "API route not found." });
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  let pathname = decodeURIComponent(reqUrl.pathname);

  if (pathname.startsWith("/api/")) {
    handleApi(req, res, pathname);
    return;
  }

  if (pathname === "/") {
    pathname = "/index.html";
  }

  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT_DIR, safePath);

  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("403 Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) && !path.extname(filePath)) {
    const htmlCandidate = `${filePath}.html`;
    if (fs.existsSync(htmlCandidate)) {
      filePath = htmlCandidate;
    }
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h1>404 Not Found</h1><p>Return to <a href='/index.html'>KCH Home</a>.</p>");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
    });

    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`KCH local server running at http://localhost:${PORT}`);
});
