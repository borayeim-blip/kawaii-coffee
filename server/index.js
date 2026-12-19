import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import { DatabaseSync } from "node:sqlite"; // built into Node 22.13+, no native build needed
import { OAuth2Client } from "google-auth-library";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const DB_PATH = process.env.DB_PATH || path.join(__dirname, "kawaii.db");
const DAY = 24 * 60 * 60 * 1000;
const WAIT = DAY; // a user must stay logged in 24h (and wait 24h between spins)
const ONLINE_WINDOW = 90 * 1000; // "online" = seen in the last 90 seconds
const SESSION_TTL = 30 * DAY;

// Order must match WHEEL in src/KawaiiCoffee.tsx. [label, weight]
const WHEEL = [
  ["Diskon 10%", 25], ["Topping gratis", 20], ["Potongan Rp 5K", 18], ["Stiker kawaii", 12],
  ["Diskon 20%", 10], ["Poin +50", 8], ["Gratis 1 minuman", 3], ["Cup kucing eksklusif", 1],
];

/* ---------- database ---------- */
const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  picture TEXT,
  provider TEXT NOT NULL,
  pw_hash TEXT,
  last_spin_at INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions(
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  login_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_seen ON sessions(last_seen);
CREATE TABLE IF NOT EXISTS prizes(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);`);

const q = {
  userByEmail: db.prepare("SELECT * FROM users WHERE email = ?"),
  insertUser: db.prepare("INSERT INTO users(email,name,picture,provider,pw_hash,created_at) VALUES(?,?,?,?,?,?)"),
  updateGoogle: db.prepare("UPDATE users SET picture = COALESCE(?, picture) WHERE id = ?"),
  insertSession: db.prepare("INSERT INTO sessions(id,user_id,login_at,last_seen) VALUES(?,?,?,?)"),
  touch: db.prepare("UPDATE sessions SET last_seen = ? WHERE id = ?"),
  sessionRow: db.prepare("SELECT s.id AS sid, s.login_at, s.last_seen, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?"),
  delSession: db.prepare("DELETE FROM sessions WHERE id = ?"),
  prizes: db.prepare("SELECT label, code, created_at AS at FROM prizes WHERE user_id = ? ORDER BY id DESC LIMIT 50"),
  insertPrize: db.prepare("INSERT INTO prizes(user_id,label,code,created_at) VALUES(?,?,?,?)"),
  setSpin: db.prepare("UPDATE users SET last_spin_at = ? WHERE id = ?"),
  userById: db.prepare("SELECT * FROM users WHERE id = ?"),
  online: db.prepare("SELECT COUNT(DISTINCT user_id) AS c FROM sessions WHERE last_seen > ?"),
  registered: db.prepare("SELECT COUNT(*) AS c FROM users"),
  cleanup: db.prepare("DELETE FROM sessions WHERE last_seen < ?"),
};
setInterval(() => q.cleanup.run(Date.now() - SESSION_TTL), 60 * 60 * 1000).unref();

/* ---------- helpers ---------- */
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const normEmail = (e) => String(e ?? "").trim().toLowerCase();
const validEmail = (e) => e.length <= 254 && /^\S+@\S+\.\S+$/.test(e);
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

function startSession(req, res, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const t = Date.now();
  q.insertSession.run(sha(token), userId, t, t);
  res.cookie("kw_session", token, { httpOnly: true, sameSite: "lax", secure: req.secure, maxAge: SESSION_TTL, path: "/" });
  return t;
}
function snapshot(user, loginAt) {
  return {
    user: { id: user.id, name: user.name, email: user.email, picture: user.picture || undefined },
    nextSpinAt: Math.max(loginAt, user.last_spin_at) + WAIT,
    prizes: q.prizes.all(user.id),
    serverTime: Date.now(),
  };
}
function attach(req, _res, next) {
  const token = req.cookies.kw_session;
  if (token) {
    const row = q.sessionRow.get(sha(token));
    if (row && Date.now() - row.last_seen < SESSION_TTL) { q.touch.run(Date.now(), row.sid); req.auth = row; }
  }
  next();
}
const need = (req, res, next) => (req.auth ? next() : res.status(401).json({ error: "Silakan masuk dulu." }));

/* ---------- app ---------- */
const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use((_req, res, next) => { res.setHeader("X-Content-Type-Options", "nosniff"); next(); });
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());
app.use("/api", attach);

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: "Terlalu banyak percobaan. Coba lagi nanti." } });
const spinLimiter = rateLimit({ windowMs: 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: "Terlalu cepat. Coba lagi sebentar." } });

app.get("/api/config", (_req, res) => res.json({ googleClientId: GOOGLE_CLIENT_ID }));

app.get("/api/stats", (_req, res) => {
  res.json({ online: q.online.get(Date.now() - ONLINE_WINDOW).c, registered: q.registered.get().c });
});

app.get("/api/me", (req, res) => {
  if (!req.auth) return res.json({ user: null, serverTime: Date.now() });
  res.json(snapshot(req.auth, req.auth.login_at));
});

app.post("/api/heartbeat", need, (_req, res) => res.json({ ok: true }));

app.post("/api/register", authLimiter, async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  const email = normEmail(req.body?.email);
  const password = String(req.body?.password ?? "");
  if (!name || name.length > 60) return res.status(400).json({ error: "Nama wajib diisi (maks. 60 karakter)." });
  if (!validEmail(email)) return res.status(400).json({ error: "Email tidak valid." });
  if (password.length < 8 || password.length > 128) return res.status(400).json({ error: "Password 8–128 karakter." });
  if (q.userByEmail.get(email)) return res.status(409).json({ error: "Email sudah terdaftar. Silakan masuk." });
  const hash = await bcrypt.hash(password, 10);
  try { q.insertUser.run(email, name, null, "email", hash, Date.now()); }
  catch { return res.status(409).json({ error: "Email sudah terdaftar. Silakan masuk." }); }
  const user = q.userByEmail.get(email);
  res.json(snapshot(user, startSession(req, res, user.id)));
});

app.post("/api/login", authLimiter, async (req, res) => {
  const email = normEmail(req.body?.email);
  const password = String(req.body?.password ?? "");
  const user = q.userByEmail.get(email);
  const ok = await bcrypt.compare(password, user?.pw_hash || DUMMY_HASH);
  if (!user || !user.pw_hash || !ok) return res.status(401).json({ error: "Email atau password salah." });
  res.json(snapshot(user, startSession(req, res, user.id)));
});

const gclient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;
app.post("/api/google", authLimiter, async (req, res) => {
  if (!gclient) return res.status(503).json({ error: "Login Google belum diaktifkan di server." });
  try {
    const ticket = await gclient.verifyIdToken({ idToken: String(req.body?.credential ?? ""), audience: GOOGLE_CLIENT_ID });
    const p = ticket.getPayload();
    if (!p?.email || !p.email_verified) return res.status(401).json({ error: "Email Google belum terverifikasi." });
    const email = normEmail(p.email);
    let user = q.userByEmail.get(email);
    if (user) q.updateGoogle.run(p.picture ?? null, user.id);
    else { q.insertUser.run(email, (p.name || email.split("@")[0]).slice(0, 60), p.picture ?? null, "google", null, Date.now()); }
    user = q.userByEmail.get(email);
    res.json(snapshot(user, startSession(req, res, user.id)));
  } catch {
    res.status(401).json({ error: "Login Google gagal. Coba lagi." });
  }
});

app.post("/api/logout", (req, res) => {
  const token = req.cookies.kw_session;
  if (token) q.delSession.run(sha(token));
  res.clearCookie("kw_session", { path: "/" });
  res.json({ ok: true });
});

function spinTx(auth) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const user = q.userById.get(auth.id);
    const t = Date.now();
    const nextAt = Math.max(auth.login_at, user.last_spin_at) + WAIT;
    if (t < nextAt) { db.exec("ROLLBACK"); return { error: true, nextSpinAt: nextAt }; }
    let r = crypto.randomInt(WHEEL.reduce((a, w) => a + w[1], 0)), index = 0;
    for (; index < WHEEL.length - 1; index++) { r -= WHEEL[index][1]; if (r < 0) break; }
    const code = "KAWAII-" + Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[crypto.randomInt(32)]).join("");
    q.insertPrize.run(user.id, WHEEL[index][0], code, t);
    q.setSpin.run(t, user.id);
    db.exec("COMMIT");
    return { index, prize: { label: WHEEL[index][0], code, at: t }, nextSpinAt: t + WAIT };
  } catch (e) {
    try { db.exec("ROLLBACK"); } catch { /* already closed */ }
    throw e;
  }
}

app.post("/api/spin", need, spinLimiter, (req, res) => {
  const r = spinTx(req.auth);
  if (r.error) return res.status(403).json({ error: "Belum waktunya memutar. Tunggu 24 jam dulu ya.", nextSpinAt: r.nextSpinAt });
  res.json(r);
});

/* ---------- serve the built site (npm run build) ---------- */
const dist = path.join(__dirname, "..", "dist");
if (fs.existsSync(path.join(dist, "index.html"))) {
  app.use(express.static(dist));
  app.use((req, res, next) => (req.method === "GET" && !req.path.startsWith("/api") ? res.sendFile(path.join(dist, "index.html")) : next()));
}

app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: "Server error." }); });
const server = app.listen(PORT, () => console.log(`Kawaii Coffee server → http://localhost:${PORT}  (Google login: ${GOOGLE_CLIENT_ID ? "on" : "OFF – set GOOGLE_CLIENT_ID"})`));
server.on("error", (e) => {
  if (e.code === "EADDRINUSE") console.error(`\nPort ${PORT} is already in use. Close the other terminal running this app, or set a different PORT in .env.\n`);
  else console.error(e);
  process.exit(1);
});
