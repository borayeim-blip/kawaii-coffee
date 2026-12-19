import { useEffect, useId, useRef, useState } from "react";

/* ---------- pages ---------- */
const PAGES = ["home", "products", "rewards", "about", "contact"] as const;
type Page = (typeof PAGES)[number];
const readPage = (): Page => {
  const h = window.location.hash.replace(/^#\/?/, "");
  return (PAGES as readonly string[]).includes(h) ? (h as Page) : "home";
};

/* ---------- data ---------- */
type Face = "dot" | "omega" | "caret" | "closed" | "squint";
type Topping = "love" | "star" | "mochi" | "fish";

const FACES: { k: Face; label: string }[] = [
  { k: "dot", label: "· ᴗ ·" },
  { k: "omega", label: "· ω ·" },
  { k: "caret", label: "^ ᴗ ^" },
  { k: "closed", label: "˘ ᴗ ˘" },
  { k: "squint", label: "> ᴗ <" },
];

const DRINKS = [
  { id: "latte", name: "Kawaii Latte", tag: "Best seller", word: "LATTE", bg: "#c6e4ef", liquid: "#c98a4b", face: "omega" as Face, price: 32, desc: "Espresso lembut, susu creamy, dan latte art kucing di atasnya." },
  { id: "strawberry", name: "Strawberry Milk", tag: "New", word: "STRAWBERRY", bg: "#fbd3e4", liquid: "#f29cc0", face: "dot" as Face, price: 30, desc: "Susu stroberi segar dengan topping foam manis yang lembut." },
  { id: "taro", name: "Taro Cloud", tag: "Fav", word: "TARO", bg: "#d9ccf7", liquid: "#9b7fe0", face: "closed" as Face, price: 34, desc: "Taro ungu lembut dengan foam susu yang fluffy seperti awan." },
  { id: "matcha", name: "Matcha Mochi", tag: "Fresh", word: "MATCHA", bg: "#c9f3cf", liquid: "#8fd18a", face: "caret" as Face, price: 36, desc: "Matcha pekat dipadu susu dan potongan mochi yang kenyal." },
];

const BODY_COLORS = ["#ffffff", "#ffc2dc", "#bfeccb", "#d4c8fa", "#fff0a0"];
const TOPPINGS: { k: Topping; label: string; extra: number }[] = [
  { k: "love", label: "♥ Love", extra: 0 },
  { k: "star", label: "★ Star", extra: 3 },
  { k: "mochi", label: "🍡 Mochi", extra: 5 },
  { k: "fish", label: "🐟 Fish", extra: 4 },
];

const STICKERS = [
  { t: "Unreal", c: "#fff", x: 25, y: 47, r: -35 }, { t: "(⌒ᴗ⌒)", c: "#ffe27a", x: 28, y: 62, r: -25 },
  { t: "Super!", c: "#ffc6dc", x: 16, y: 66, r: -15 }, { t: "Fantastic", c: "#ffd4b8", x: 11, y: 76, r: 35 },
  { t: "(ᵔᴗᵔ)", c: "#4a9cc9", x: 31, y: 77, r: -30 }, { t: "Perfect!", c: "#9c8cf2", x: 19, y: 91, r: 0 },
  { t: "Amazing!", c: "#ffd4b8", x: 74, y: 43, r: 35 }, { t: "(•ᴗ•)", c: "#8b7cf0", x: 85, y: 56, r: 35 },
  { t: "Awesome!", c: "#ffd4b8", x: 78, y: 70, r: 25 }, { t: "(·_·)", c: "#fff", x: 70, y: 82, r: -15 },
  { t: "Whoa", c: "#ffe27a", x: 85, y: 91, r: 0 },
];

const REVIEWS = [
  { n: "Nadia", c: "#ffffff", f: "(˘ᴗ˘)", t: "Cangkirnya imut banget, sayang diminum! Tapi tetap diminum sih 😆" },
  { n: "Rizky", c: "#ffd9bf", f: "('ᴗ')", t: "Taro Cloud-nya juara. Tempatnya adem, fotonya cakep semua." },
  { n: "Salsa", c: "#ffc9df", f: "(-ᴗ-)", t: "Cangkirnya lucu sampai aku beli satu buat dibawa pulang." },
  { n: "Dimas", c: "#c9f0cc", f: "(·_·)", t: "Matcha Mochi-nya kenyal, matchanya pekat. Wajib coba!" },
  { n: "Putri", c: "#d6cbfa", f: "(◕ᴗ◕)", t: "Tempat nugas favorit. Baristanya ramah banget, kopinya pas." },
  { n: "Fajar", c: "#fff0a8", f: "(-ᴗ-)", t: "Strawberry Milk-nya manisnya pas, bukan manis yang bikin eneg." },
];

/* ---------- cat cup (SVG) ---------- */
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 - amt))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export function CatCup({ body = "#fff", liquid = "#c98a4b", face = "dot", topping, art = false, shadow = true, style }: {
  body?: string; liquid?: string; face?: Face; topping?: Topping; art?: boolean; shadow?: boolean; style?: React.CSSProperties;
}) {
  const id = useId().replace(/:/g, "");
  const dark = shade(body, 0.1);
  const ink = "#2b2b31";
  const eye = (x: number) => {
    if (face === "caret") return <path d={`M${x - 14} 218 Q${x} 198 ${x + 14} 218`} stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" />;
    if (face === "closed") return <path d={`M${x - 14} 208 Q${x} 224 ${x + 14} 208`} stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" />;
    if (face === "squint") return <path d={x < 200 ? `M${x - 12} 200 L${x + 12} 212 L${x - 12} 224` : `M${x + 12} 200 L${x - 12} 212 L${x + 12} 224`} stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    return <g><ellipse cx={x} cy="212" rx="14" ry="15" fill={ink} /><ellipse cx={x - 4} cy="206" rx="4" ry="4.5" fill="#fff" opacity=".6" /></g>;
  };
  return (
    <svg viewBox="0 -50 400 400" style={style} role="img" aria-label="Cangkir kucing kawaii">
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={body} /><stop offset="1" stopColor={dark} /></linearGradient>
        <filter id={`s${id}`}><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      {shadow && <ellipse cx="200" cy="326" rx="135" ry="13" fill="#0a3550" opacity=".16" filter={`url(#s${id})`} />}
      <path d="M335 170 C405 150 410 260 336 264" stroke={dark} strokeWidth="24" fill="none" strokeLinecap="round" />
      {[[88, 95, 112, 18, 170, 62, 104, 78, 116, 44, 146, 66], [312, 95, 288, 18, 230, 62, 296, 78, 284, 44, 254, 66]].map((p, i) => (
        <g key={i}>
          <polygon points={`${p[0]},${p[1]} ${p[2]},${p[3]} ${p[4]},${p[5]}`} fill={body} stroke={body} strokeWidth="14" strokeLinejoin="round" />
          <polygon points={`${p[6]},${p[7]} ${p[8]},${p[9]} ${p[10]},${p[11]}`} fill="#f4b3a8" stroke="#f4b3a8" strokeWidth="6" strokeLinejoin="round" />
        </g>
      ))}
      <path d="M50 98 C50 250 80 316 200 316 C320 316 350 250 350 98Z" fill={`url(#b${id})`} />
      <ellipse cx="200" cy="98" rx="150" ry="42" fill={body} stroke={dark} strokeWidth="3" />
      <ellipse cx="200" cy="102" rx="132" ry="32" fill={shade(liquid, 0.25)} />
      <ellipse cx="200" cy="99" rx="132" ry="31" fill={liquid} />
      {art ? (
        <g stroke="#f6e8d0" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".85">
          <path d="M200 76 L200 122" /><path d="M150 96 Q200 82 250 96" /><path d="M140 106 Q200 90 260 106" /><path d="M158 114 Q200 102 242 114" />
        </g>
      ) : <ellipse cx="150" cy="92" rx="30" ry="6" fill="#fff" opacity=".35" />}
      <ellipse cx="112" cy="238" rx="24" ry="14" fill="#f7b3c6" opacity=".9" /><ellipse cx="288" cy="238" rx="24" ry="14" fill="#f7b3c6" opacity=".9" />
      {eye(140)}{eye(260)}
      <path d="M187 219 Q200 214 213 219 Q207 231 200 232 Q193 231 187 219Z" fill={ink} />
      <path d={face === "omega" ? "M186 241 Q193 251 200 243 Q207 251 214 241" : "M192 241 Q200 249 208 241"} stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      {topping && (
        <g transform="translate(200 -4)" className="kw-float">
          {topping === "love" && <path d="M0 16 C-28 -6 -12 -26 0 -10 C12 -26 28 -6 0 16Z" fill="#ff7fa8" />}
          {topping === "star" && <polygon points="0,-18 5,-6 18,-6 8,3 12,16 0,8 -12,16 -8,3 -18,-6 -5,-6" fill="#ffd54a" />}
          {topping === "mochi" && <g><line x1="0" y1="-14" x2="0" y2="18" stroke="#c99a6b" strokeWidth="3" /><circle cx="0" cy="-8" r="9" fill="#fff" stroke="#e6d5f0" /><circle cx="0" cy="8" r="9" fill="#ffc6dc" /></g>}
          {topping === "fish" && <g fill="#ffa86b"><ellipse cx="-3" cy="0" rx="14" ry="8" /><polygon points="9,0 20,-8 20,8" /><circle cx="-9" cy="-2" r="2" fill="#2b2b31" /></g>}
        </g>
      )}
    </svg>
  );
}

/* ---------- api + rewards ---------- */
const WAIT = 24 * 60 * 60 * 1000;

type User = { id: number; name: string; email: string; picture?: string };
type Prize = { label: string; code: string; at: number };
type MeRes = { user: User | null; nextSpinAt?: number; prizes?: Prize[]; serverTime: number };
type SpinRes = { index: number; prize: Prize; nextSpinAt: number };

async function api<T>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(url, {
    method: init?.method ?? "GET",
    credentials: "same-origin",
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    body: init?.body ? JSON.stringify(init.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error((data as { error?: string }).error || "Terjadi kesalahan, coba lagi."), { status: res.status });
  return data as T;
}
const fmt = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
};

// Same order as WHEEL in server/index.js (the server picks the winner).
const WHEEL = [
  { short: "10%", icon: "🎟️", c: "#ffd4b8" },
  { short: "Topping", icon: "🍡", c: "#c9f0cc" },
  { short: "Rp 5K", icon: "💸", c: "#d6cbfa" },
  { short: "Stiker", icon: "⭐", c: "#ffc9df" },
  { short: "20%", icon: "🎁", c: "#fff0a8" },
  { short: "+50", icon: "✨", c: "#bfe3f2" },
  { short: "Gratis", icon: "🥤", c: "#c9f3cf" },
  { short: "Cup", icon: "🐱", c: "#ffffff" },
];

function Modal({ onClose, label, children }: { onClose: () => void; label: string; children: React.ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="kw-ov" onMouseDown={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label={label}>
      <div className="kw-box"><button className="kw-x" onClick={onClose} aria-label="Tutup">×</button>{children}</div>
    </div>
  );
}

function Wheel({ canSpin, idleLabel, onSpin, onDone }: { canSpin: boolean; idleLabel: string; onSpin: () => Promise<SpinRes>; onDone: (r: SpinRes) => void }) {
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [res, setRes] = useState<Prize | null>(null);
  const [err, setErr] = useState("");
  const R = 140, pt = (deg: number, r: number) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
  const spin = async () => {
    if (!canSpin || spinning) return;
    setErr(""); setRes(null); setSpinning(true);
    try {
      const r = await onSpin(); // the server decides the prize and records the spin
      setRot((v) => v + 360 * 6 + ((360 - r.index * 45 - (v % 360)) + 360) % 360);
      window.setTimeout(() => { setSpinning(false); setRes(r.prize); onDone(r); }, 4700);
    } catch (e) { setSpinning(false); setErr((e as Error).message); }
  };
  return (
    <div className="kw-wheelw">
      <div className="kw-wheel">
        <svg className="kw-ptr" viewBox="-12 0 24 30" aria-hidden><path d="M-11 2 H11 L0 28Z" fill="#111" /></svg>
        <svg viewBox="-150 -150 300 300" className="kw-disc" style={{ transform: `rotate(${rot}deg)` }} role="img" aria-label="Roda hadiah">
          <circle r="148" fill="#fff" />
          {WHEEL.map((p, i) => {
            const [x0, y0] = pt(i * 45 - 22.5, R), [x1, y1] = pt(i * 45 + 22.5, R);
            return (
              <g key={i}>
                <path d={`M0 0 L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}Z`} fill={p.c} stroke="#fff" strokeWidth="3" />
                <g transform={`rotate(${i * 45})`} textAnchor="middle" fill="#10202b" fontFamily="Montserrat,sans-serif">
                  <text y="-96" fontSize="20">{p.icon}</text>
                  <text y="-72" fontSize="11" fontWeight="800">{p.short}</text>
                </g>
              </g>
            );
          })}
          <circle r="22" fill="#fff" stroke="#3b8fb7" strokeWidth="5" />
          <text y="5" textAnchor="middle" fontSize="14">♥</text>
        </svg>
      </div>
      <button className="kw-spin" disabled={!canSpin || spinning} onClick={spin}>
        {spinning ? "Memutar…" : canSpin ? "Putar sekarang 🎡" : idleLabel}
      </button>
      {err && <p className="kw-err" role="alert">{err}</p>}
      {res && !spinning && (
        <div className="kw-win" role="status"><b>Selamat! Kamu dapat {res.label} 🎉</b><span>Kode: <code>{res.code}</code></span></div>
      )}
    </div>
  );
}

function AuthModal({ googleClientId, onClose, onAuth }: { googleClientId: string; onClose: () => void; onAuth: (r: MeRes) => void }) {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [f, setF] = useState({ name: "", email: "", pw: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const gbtn = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!googleClientId) return;
    const init = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const g = (window as any).google?.accounts?.id;
      if (!g || !gbtn.current) return;
      g.initialize({
        client_id: googleClientId,
        callback: async (r: { credential: string }) => {
          try { setBusy(true); setErr(""); onAuth(await api<MeRes>("/api/google", { method: "POST", body: { credential: r.credential } })); }
          catch (e) { setErr((e as Error).message); setBusy(false); }
        },
      });
      g.renderButton(gbtn.current, { theme: "outline", size: "large", shape: "pill", width: 300, text: tab === "login" ? "signin_with" : "signup_with" });
    };
    let sc = document.getElementById("gsi") as HTMLScriptElement | null;
    if (!sc) { sc = document.createElement("script"); sc.id = "gsi"; sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; document.head.appendChild(sc); }
    sc.addEventListener("load", init);
    init();
    return () => sc?.removeEventListener("load", init);
  }, [tab, googleClientId]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const email = f.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Email tidak valid.");
    if (f.pw.length < 8) return setErr("Password minimal 8 karakter.");
    if (tab === "register" && !f.name.trim()) return setErr("Isi nama kamu dulu ya.");
    setBusy(true);
    try {
      onAuth(await api<MeRes>(tab === "register" ? "/api/register" : "/api/login", { method: "POST", body: { name: f.name.trim(), email, password: f.pw } }));
    } catch (e2) { setErr((e2 as Error).message); setBusy(false); }
  };

  return (
    <Modal onClose={onClose} label="Masuk atau daftar">
      <h3 className="kw-mt">{tab === "login" ? "Masuk ke Kawaii ♥" : "Buat akun baru"}</h3>
      <div className="kw-tabs" role="tablist">
        {(["login", "register"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => { setTab(t); setErr(""); }}>{t === "login" ? "Masuk" : "Daftar"}</button>
        ))}
      </div>
      {googleClientId ? <div ref={gbtn} className="kw-gwrap" /> : <p className="kw-note">Login Google belum diaktifkan di server (GOOGLE_CLIENT_ID kosong).</p>}
      <div className="kw-or"><span>atau pakai email</span></div>
      <form className="kw-af" onSubmit={submit}>
        {tab === "register" && <input placeholder="Nama kamu" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Nama" autoComplete="name" maxLength={60} />}
        <input type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-label="Email" autoComplete="email" />
        <input type="password" placeholder="Password (min. 8 karakter)" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} aria-label="Password" autoComplete={tab === "login" ? "current-password" : "new-password"} />
        {err && <p className="kw-err" role="alert">{err}</p>}
        <button className="kw-submit" disabled={busy}>{busy ? "Tunggu sebentar…" : tab === "login" ? "Masuk" : "Daftar sekarang"}</button>
      </form>
    </Modal>
  );
}

/* ---------- page ---------- */
export default function KawaiiCoffee() {
  const [cart, setCart] = useState(0);
  const [toast, setToast] = useState("");
  const [p, setP] = useState(0);
  const parade = useRef<HTMLDivElement>(null);
  const [cfg, setCfg] = useState({ body: BODY_COLORS[0], drink: 0, face: "dot" as Face, top: "love" as Topping });
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [page, setPage] = useState<Page>("home");
  const [user, setUser] = useState<User | null>(null);
  const [nextAt, setNextAt] = useState(0);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [offset, setOffset] = useState(0); // server clock minus browser clock
  const [googleId, setGoogleId] = useState("");
  const [stats, setStats] = useState({ online: 0, registered: 0 });
  const [authOpen, setAuthOpen] = useState(false);
  const [spinOpen, setSpinOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [tick, setTick] = useState(0);
  const dismissed = useRef(false);

  const applyMe = (r: MeRes) => {
    setOffset(r.serverTime - Date.now());
    setUser(r.user); setNextAt(r.nextSpinAt ?? 0); setPrizes(r.prizes ?? []);
  };
  const refreshStats = () => { api<{ online: number; registered: number }>("/api/stats").then(setStats).catch(() => {}); };

  useEffect(() => {
    api<MeRes>("/api/me").then(applyMe).catch(() => {});
    api<{ googleClientId: string }>("/api/config").then((c) => setGoogleId(c.googleClientId)).catch(() => {});
    setTick(Date.now()); refreshStats();
    const t = window.setInterval(refreshStats, 15000);
    return () => window.clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user) return;
    const t = window.setInterval(() => setTick(Date.now()), 1000);
    const hb = window.setInterval(() => {
      api("/api/heartbeat", { method: "POST" }).catch((e) => { if ((e as { status?: number }).status === 401) setUser(null); });
    }, 30000);
    return () => { window.clearInterval(t); window.clearInterval(hb); };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const srvNow = tick + offset;
  const ready = !!user && tick > 0 && srvNow >= nextAt;
  useEffect(() => { if (ready && !dismissed.current) setSpinOpen(true); }, [ready]);

  const onAuth = (r: MeRes) => {
    applyMe(r); setAuthOpen(false); dismissed.current = false; setTick(Date.now()); refreshStats();
    say(`Halo ${r.user?.name.split(" ")[0] ?? ""}! Selamat datang ♥`);
  };
  const logout = async () => {
    try { await api("/api/logout", { method: "POST" }); } catch { /* ignore */ }
    setUser(null); setNextAt(0); setPrizes([]); setMenu(false); setSpinOpen(false); refreshStats(); say("Sampai jumpa lagi ♥");
  };
  const spin = () => api<SpinRes>("/api/spin", { method: "POST" });
  const onDone = (r: SpinRes) => { setNextAt(r.nextSpinAt); setPrizes((p) => [r.prize, ...p]); dismissed.current = false; };
  const closeSpin = () => { dismissed.current = true; setSpinOpen(false); };
  const idle = user ? `Bisa diputar dalam ${fmt(nextAt - srvNow)}` : "Masuk dulu untuk memutar";
  const pct = user ? Math.min(100, Math.max(0, ((srvNow - (nextAt - WAIT)) / WAIT) * 100)) : 0;

  useEffect(() => {
    const sync = () => { setPage(readPage()); window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); };
    setPage(readPage());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => setNow(new Date()), []);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = parade.current; if (!el) return;
        const r = el.getBoundingClientRect();
        setP(Math.max(0, Math.min(1, -r.top / (r.height - window.innerHeight))));
      });
    };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    on();
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [page]);

  const say = (m: string) => { setToast(m); window.setTimeout(() => setToast(""), 2200); };
  const add = (n: string) => { setCart((c) => c + 1); say(`${n} masuk keranjang ♥`); };
  const idx = Math.round(p * (DRINKS.length - 1));
  const drink = DRINKS[cfg.drink];
  const topping = TOPPINGS.find((t) => t.k === cfg.top)!;
  const price = drink.price + topping.extra;
  const faceLabel = FACES.find((f) => f.k === cfg.face)!.label;

  const day = now?.getDay() ?? 1, hr = now?.getHours() ?? 12;
  const weekend = day === 0 || day === 6;
  const open = weekend ? 9 : 8, close = weekend ? 23 : 22;
  const isOpen = hr >= open && hr < close;

  const live = (
    <span className="kw-live" aria-live="polite" title="User yang sedang login · total member">
      <i />{stats.online} online · {stats.registered} member
    </span>
  );
  const authControl = user ? (
    <>
      {ready && <button className="kw-gift" onClick={() => setSpinOpen(true)} aria-label="Ambil hadiah 24 jam">🎁</button>}
      <div className="kw-umenu">
        <button className="kw-user" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
          {user.picture ? <img src={user.picture} alt="" referrerPolicy="no-referrer" /> : <b>{user.name[0]?.toUpperCase()}</b>}
          <span>{user.name.split(" ")[0]}</span>
        </button>
        {menu && (
          <div className="kw-drop">
            <p><strong>{user.name}</strong><br />{user.email}</p>
            <a href="#/rewards" onClick={() => setMenu(false)}>Hadiah saya 🎁</a>
            <button onClick={logout}>Keluar</button>
          </div>
        )}
      </div>
    </>
  ) : <button className="kw-login" onClick={() => setAuthOpen(true)}>Masuk</button>;

  return (
    <div className="kw">
      <style>{CSS}</style>

      <nav className={`kw-nav ${page !== "home" ? "solid" : ""}`}>
        <a href="#/home" className="kw-logo">kawaii<b>coffee.</b></a>
        <div className="kw-links">
          {PAGES.map((n) => <a key={n} href={`#/${n}`} className={page === n ? "on" : ""} aria-current={page === n ? "page" : undefined}>{n}</a>)}
        </div>
        <div className="kw-navr">
          {live}
          {authControl}
          <label className="kw-search">
            <svg width="11" height="11" viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="2.5"><circle cx="8" cy="8" r="6" /><path d="M13 13l5 5" /></svg>
            <input placeholder="Search" aria-label="Search" />
          </label>
          <button className="kw-cartbtn" aria-label={`Keranjang, ${cart} item`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M3 8h15v5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8zm15 1h2a2 2 0 0 1 0 5h-2V9z" /></svg>
            {cart > 0 && <i>{cart}</i>}
          </button>
        </div>
      </nav>

      {/* HERO */}
      {page === "home" && (
      <header className="kw-hero kw-page" id="home">
        <div className="kw-cloud" style={{ left: "-6%", top: "22%", width: 380, height: 130 }} />
        <div className="kw-cloud" style={{ right: "-4%", top: "6%", width: 460, height: 170 }} />
        <div className="kw-cloud" style={{ right: "12%", top: "52%", width: 240, height: 90 }} />
        <div className="kw-herotxt">
          <small>IT'S TIME FOR</small>
          <h1><span className="hl">Kawaii</span> Coffee<br />Experience</h1>
          <a className="kw-cta" href="#/products">Lihat menu</a>
        </div>
        {STICKERS.map((s, i) => (
          <span key={i} className="kw-sticker" style={{ left: `${s.x}%`, top: `${s.y}%`, background: s.c, color: s.c === "#4a9cc9" || s.c === "#8b7cf0" || s.c === "#9c8cf2" ? "#10233a" : "#222", ["--r" as string]: `${s.r}deg`, animationDelay: `${i * -0.5}s` }}>{s.t}</span>
        ))}
        <CatCup art shadow={false} style={{ position: "absolute", left: "50%", bottom: "-24%", width: "min(780px,92vw)", transform: "translateX(-50%)" }} liquid="#c98a4b" />
      </header>
      )}

      {page === "products" && (<div className="kw-page">
      {/* DRINK PARADE */}
      <section id="products" ref={parade} className="kw-parade" style={{ height: `${DRINKS.length * 100}vh` }}>
        <div className="kw-sticky" style={{ background: DRINKS[idx].bg }}>
          <div className="kw-phead"><small>OUR FAVORITES</small><h2>Drink <span className="hl">parade</span></h2></div>
          <div className="kw-track" style={{ width: `${DRINKS.length * 100}%`, transform: `translateX(${(-p * (DRINKS.length - 1) * 100) / DRINKS.length}%)` }}>
            {DRINKS.map((d) => (
              <div key={d.id} className="kw-slide" style={{ width: `${100 / DRINKS.length}%` }}>
                <div className="kw-word" aria-hidden>{d.word}</div>
                <div className="kw-info">
                  <em>{d.tag}</em><h3>{d.name}</h3><p>{d.desc}</p>
                  <div className="kw-buy"><strong>Rp {d.price}K</strong><button onClick={() => add(d.name)}>+ Add</button></div>
                </div>
                <CatCup liquid={d.liquid} face={d.face} style={{ width: "min(400px,70vw)", animation: "kw-bob 4s ease-in-out infinite" }} />
              </div>
            ))}
          </div>
          <div className="kw-prog">
            <span>{String(idx + 1).padStart(2, "0")} / {String(DRINKS.length).padStart(2, "0")}</span>
            <div><i style={{ width: `${Math.max(4, p * 100)}%` }} /></div>
            <span>scroll +</span>
          </div>
        </div>
      </section>

      {/* BUILDER */}
      <section id="about" className="kw-build">
        <h2>Build your <span className="hl">own</span> cutie cup</h2>
        <div className="kw-bgrid">
          <div className="kw-circle">
            <div className="kw-cloud sm" style={{ left: -26, top: "18%", width: 90, height: 34 }} />
            <div className="kw-cloud sm" style={{ right: -22, top: "56%", width: 80, height: 30 }} />
            <CatCup body={cfg.body} liquid={drink.liquid} face={cfg.face} topping={cfg.top} art={drink.id === "latte"} style={{ width: "82%" }} />
          </div>
          <div className="kw-opts">
            <Group label="1. Warna cangkir">
              {BODY_COLORS.map((c) => <button key={c} aria-label={`Warna ${c}`} className={`kw-sw ${cfg.body === c ? "on" : ""}`} style={{ background: c }} onClick={() => setCfg({ ...cfg, body: c })} />)}
            </Group>
            <Group label="2. Minuman">
              {DRINKS.map((d, i) => <Pill key={d.id} on={cfg.drink === i} onClick={() => setCfg({ ...cfg, drink: i })}>{d.name.split(" ")[0] === "Kawaii" ? "Latte" : d.name.split(" ")[0]}</Pill>)}
            </Group>
            <Group label="3. Ekspresi">
              {FACES.map((f) => <Pill key={f.k} on={cfg.face === f.k} onClick={() => setCfg({ ...cfg, face: f.k })}>{f.label}</Pill>)}
            </Group>
            <Group label="4. Topping">
              {TOPPINGS.map((t) => <Pill key={t.k} on={cfg.top === t.k} onClick={() => setCfg({ ...cfg, top: t.k })}>{t.label}{t.extra ? ` +${t.extra}K` : ""}</Pill>)}
            </Group>
            <div className="kw-total">
              <div><small>{drink.name.split(" ")[0] === "Kawaii" ? "Latte" : drink.name.split(" ")[0]} · {faceLabel}</small><strong>Rp {price}K</strong></div>
              <button onClick={() => add("Cup kamu")}>Order cup ini 👆</button>
            </div>
          </div>
        </div>
      </section>

      </div>)}

      {page === "rewards" && (
        <section className="kw-rw kw-page">
          <small>DAILY GIFT</small>
          <h2>Putar <span className="hl">hadiah</span> kamu</h2>
          <p className="kw-sub">Tetap login selama 24 jam, lalu roda hadiah terbuka. Setelah diputar, 24 jam lagi untuk putaran berikutnya.</p>
          {user && <div className="kw-bar" aria-label="Progress menuju hadiah"><i style={{ width: `${pct}%` }} /><span>{ready ? "Hadiah siap! 🎉" : `${Math.floor(pct)}% menuju hadiah`}</span></div>}
          <Wheel canSpin={ready} idleLabel={idle} onSpin={spin} onDone={onDone} />
          {!user && <button className="kw-cta" onClick={() => setAuthOpen(true)}>Masuk / Daftar</button>}
          {user && (
            <div className="kw-hist">
              <h3>Hadiah saya</h3>
              {prizes.length === 0 ? <p>Belum ada hadiah. Putar rodanya dulu ya!</p> : prizes.map((p) => (
                <div key={p.code} className="kw-pz">
                  <div><b>{p.label}</b><small>{new Date(p.at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</small></div>
                  <code>{p.code}</code>
                  <button onClick={() => { navigator.clipboard?.writeText(p.code); say("Kode disalin ♥"); }}>Salin</button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* REVIEWS */}
      {page === "about" && (
      <section className="kw-rev kw-page">
        <small>MEOW-VIEWS</small>
        <h2>Kata <span className="hl">mereka</span> tentang kami</h2>
        {[0, 1].map((row) => {
          const list = row ? [...REVIEWS].reverse() : REVIEWS;
          return (
            <div key={row} className="kw-marq">
              <div className={`kw-mrow ${row ? "rev" : ""}`}>
                {[...list, ...list].map((r, i) => (
                  <article key={i} className="kw-rcard" style={{ background: r.c, transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}>
                    <span className="kw-stars" aria-label="5 bintang">★★★★★</span>
                    <p>{r.t}</p>
                    <div className="kw-who"><b>{r.f}</b>{r.n}</div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      )}

      {/* VISIT */}
      {page === "contact" && (
      <footer id="contact" className="kw-visit kw-page">
        <div className="kw-cloud" style={{ left: "6%", top: "10%", width: 200, height: 70 }} />
        <div className="kw-cloud" style={{ right: "6%", top: "18%", width: 220, height: 80 }} />
        <small>VISIT US</small>
        <h2>See you at the <span className="hl">café</span> ♥</h2>
        <div className="kw-status"><i className={isOpen ? "" : "off"} />{isOpen ? `Buka sekarang · tutup ${close}.00` : `Tutup · buka ${open}.00`}</div>
        <div className="kw-cards">
          <div className="kw-card"><h4>📍 Lokasi</h4><p>Jl. Kawai No. 7<br />Jakarta Selatan, 12345</p><a href="https://maps.google.com" target="_blank" rel="noreferrer">Buka di Maps →</a></div>
          <div className="kw-card"><h4>🕒 Jam buka</h4>
            <div className={`kw-hrs ${!weekend ? "now" : ""}`}><span>Senin – Jumat</span><b>08.00 – 22.00</b></div>
            <div className={`kw-hrs ${weekend ? "now" : ""}`}><span>Sabtu – Minggu</span><b>09.00 – 23.00</b></div>
          </div>
          <div className="kw-card"><h4>💌 Kabar manis</h4><p>Dapat promo &amp; menu baru langsung ke inbox.</p>
            {joined ? <p className="kw-ok">Terima kasih! Cek inbox kamu ♥</p> : (
              <form className="kw-form" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setJoined(true); }}>
                <input type="email" required placeholder="email kamu" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
                <button>Join</button>
              </form>
            )}
          </div>
        </div>
        <div className="kw-social">{["instagram", "tiktok", "whatsapp", "gofood"].map((s) => <a key={s} href="#contact">{s}</a>)}</div>
        <CatCup shadow={false} style={{ width: 150, margin: "-6px auto -34px", position: "relative", zIndex: 1 }} liquid="#c98a4b" />
        <div className="kw-giant" aria-hidden>kawaii coffee.</div>
        <div className="kw-copy">© 2026 Kawaii Coffee. Made with ♥ and a lot of foam.</div>
      </footer>
      )}

      {page !== "contact" && <div className="kw-foot">© 2026 Kawaii Coffee. Made with ♥ and a lot of foam.</div>}

      {authOpen && <AuthModal googleClientId={googleId} onClose={() => setAuthOpen(false)} onAuth={onAuth} />}
      {spinOpen && user && (
        <Modal onClose={closeSpin} label="Hadiah 24 jam">
          <h3 className="kw-mt">🎁 Hadiah 24 jam kamu siap!</h3>
          <p className="kw-sub sm">Makasih sudah setia login. Putar rodanya dan ambil hadiahmu.</p>
          <Wheel canSpin={ready} idleLabel={idle} onSpin={spin} onDone={onDone} />
        </Modal>
      )}
      <div className={`kw-toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </div>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="kw-grp"><span>{label}</span><div>{children}</div></div>;
}
function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button className={`kw-pill ${on ? "on" : ""}`} onClick={onClick} aria-pressed={on}>{children}</button>;
}

/* ---------- styles ---------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap');
.kw{--blue:#3b8fb7;--ink:#10202b;--teal:#123a4e;font-family:'Montserrat',system-ui,sans-serif;color:var(--ink);overflow-x:clip}
.kw *{box-sizing:border-box}.kw a{color:inherit;text-decoration:none}.kw button{font:inherit;cursor:pointer}
.kw h1,.kw h2,.kw h3,.kw h4,.kw p{margin:0}
.kw small{font-size:10px;font-weight:700;letter-spacing:.12em;display:block}
.hl{background:var(--blue);color:#fff;padding:0 .2em;border-radius:.16em;display:inline-block}
.kw-cloud{position:absolute;background:#fff;border-radius:50%;filter:blur(22px);opacity:.75;pointer-events:none}
.kw-cloud.sm{filter:blur(3px);opacity:1;z-index:2}
/* hero */
.kw-hero{position:relative;height:100vh;min-height:680px;overflow:hidden;background:linear-gradient(#9dcfe3,#c6e3ee)}
.kw-nav{position:fixed;inset:0 0 auto;z-index:30;display:flex;align-items:center;justify-content:space-between;padding:20px 3vw;transition:background .4s,padding .4s,box-shadow .4s}
.kw-nav.solid{background:#ffffffe0;backdrop-filter:blur(12px);padding:12px 3vw;box-shadow:0 4px 18px #0a40601a}
.kw-logo{font-weight:800;font-size:13px;line-height:.95;letter-spacing:-.03em}.kw-logo b{display:block;color:var(--blue)}
.kw-links{display:flex;gap:34px;font-size:12px;font-weight:500}
.kw-links a{padding:4px 0;border-bottom:2px solid transparent;transition:color .25s,border-color .25s}
.kw-links a:hover,.kw-links a.on{color:var(--blue);border-color:var(--blue);font-weight:700}
.kw-navr{display:flex;gap:6px;align-items:center}
.kw-search{display:flex;align-items:center;gap:8px;background:#000;border-radius:99px;padding:8px 14px;width:140px}
.kw-search input{background:none;border:0;outline:0;color:#fff;font:600 11px Montserrat;width:100%}.kw-search input::placeholder{color:#fff}
.kw-cartbtn{position:relative;width:30px;height:30px;border-radius:50%;background:#000;border:0;display:grid;place-items:center}
.kw-cartbtn i{position:absolute;top:-4px;right:-4px;background:var(--blue);color:#fff;font:700 9px Montserrat;min-width:14px;height:14px;border-radius:99px;display:grid;place-items:center}
.kw-herotxt{position:relative;z-index:3;text-align:center;padding-top:15vh}
.kw-herotxt h1{font-size:clamp(34px,5vw,58px);font-weight:800;line-height:1.1;letter-spacing:-.02em;margin-top:8px}
.kw-sticker{position:absolute;z-index:4;padding:7px 16px;border-radius:99px;font-size:12px;font-weight:600;box-shadow:0 6px 14px #0a40601f;animation:kw-sway 5s ease-in-out infinite;transform:rotate(var(--r))}
@keyframes kw-sway{50%{transform:rotate(var(--r)) translateY(-9px)}}
@keyframes kw-bob{50%{transform:translateY(-12px) rotate(2deg)}}
.kw-float{animation:kw-hop 2.4s ease-in-out infinite;transform-box:fill-box}
@keyframes kw-hop{50%{transform:translate(200px,-14px)}0%,100%{transform:translate(200px,-4px)}}
/* parade */
.kw-parade{position:relative}
.kw-sticky{position:sticky;top:0;height:100vh;overflow:hidden;transition:background .6s}
.kw-phead{position:absolute;top:84px;left:3vw;z-index:3}.kw-phead h2{font-size:22px;font-weight:800;margin-top:4px}
.kw-track{display:flex;height:100%;will-change:transform}
.kw-slide{position:relative;height:100%;display:flex;align-items:center;justify-content:space-around;padding:0 6vw}
.kw-word{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-weight:900;font-size:clamp(110px,22vw,330px);color:#ffffff66;white-space:nowrap;letter-spacing:-.04em}
.kw-info{position:relative;max-width:340px}
.kw-info em{font:600 9px Montserrat;background:#fff;padding:3px 9px;border-radius:99px;display:inline-block}
.kw-info h3{font-size:clamp(30px,3.6vw,44px);font-weight:800;margin:10px 0}
.kw-info p{font-size:13px;line-height:1.6;color:#10202bb3}
.kw-buy{display:flex;align-items:center;gap:14px;margin-top:18px}.kw-buy strong{font-size:18px}
.kw-buy button{background:#111;color:#fff;border:0;border-radius:99px;padding:6px 14px;font-size:11px;font-weight:700}
.kw-prog{position:absolute;bottom:28px;left:3vw;right:3vw;display:flex;align-items:center;gap:20px;font-size:10px;font-weight:700}
.kw-prog div{flex:1;height:4px;background:#00000020;border-radius:9px}.kw-prog i{display:block;height:100%;background:#000;border-radius:9px}
/* builder */
.kw-build{background:var(--teal);color:#fff;padding:110px 5vw 120px;text-align:center}
.kw-build h2{font-size:clamp(30px,4.4vw,54px);font-weight:800;margin-bottom:56px}
.kw-bgrid{max-width:960px;margin:auto;display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center;text-align:left}
.kw-circle{position:relative;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 30%,#d5ecf6,#7fbcd8);display:grid;place-items:center;max-width:430px;width:100%;justify-self:center}
.kw-grp{margin-bottom:18px}.kw-grp>span{display:block;font-size:11px;font-weight:600;color:#fff9;margin-bottom:8px}
.kw-grp>div{display:flex;flex-wrap:wrap;gap:8px}
.kw-sw{width:28px;height:28px;border-radius:50%;border:2px solid transparent;outline:2px solid transparent;outline-offset:2px}
.kw-sw.on{outline-color:#fff}
.kw-pill{background:none;color:#fff;border:1px solid #ffffff40;border-radius:99px;padding:7px 14px;font-size:11px;font-weight:600;transition:background .2s,color .2s}
.kw-pill.on{background:#fff;color:var(--ink)}
.kw-total{display:flex;justify-content:space-between;align-items:center;margin-top:26px;padding-top:20px;border-top:1px dashed #ffffff55}
.kw-total small{font-weight:500;letter-spacing:0;color:#fffa;font-size:10px}.kw-total strong{font-size:24px}
.kw-total button{background:#ffe27a;color:var(--ink);border:0;border-radius:99px;padding:11px 22px;font-size:12px;font-weight:800}
/* reviews */
.kw-rev{background:#e7f4fa;padding:140px 0 100px;min-height:100vh;text-align:center;overflow:hidden}
.kw-rev h2{font-size:clamp(28px,3.6vw,42px);font-weight:800;margin:10px 0 44px}
.kw-marq{overflow:hidden;padding:12px 0}
.kw-mrow{display:flex;gap:16px;width:max-content;animation:kw-run 50s linear infinite}.kw-mrow.rev{animation-direction:reverse}
@keyframes kw-run{to{transform:translateX(-50%)}}
.kw-rcard{width:270px;flex:none;border-radius:20px;padding:18px;text-align:left;box-shadow:0 10px 22px #0a40601a}
.kw-stars{color:#f5a623;font-size:10px;letter-spacing:2px}
.kw-rcard p{font-size:12px;line-height:1.55;margin:8px 0 14px;min-height:56px}
.kw-who{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:700}
.kw-who b{background:#000;color:#fff;border-radius:99px;padding:5px 10px;font-size:9px}
/* visit */
.kw-visit{position:relative;text-align:center;padding:140px 5vw 0;min-height:100vh;background:linear-gradient(#a9d4e6,#d2e9f3);overflow:hidden}
.kw-visit h2{font-size:clamp(30px,4.4vw,52px);font-weight:800;margin:10px 0 18px;position:relative}
.kw-status{display:inline-flex;align-items:center;gap:8px;background:#fff;border-radius:99px;padding:6px 14px;font-size:10px;font-weight:700;position:relative}
.kw-status i{width:7px;height:7px;border-radius:50%;background:#2fc46b}.kw-status i.off{background:#e55}
.kw-cards{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;max-width:780px;margin:32px auto 26px;text-align:left}
.kw-card{background:#ffffffc7;backdrop-filter:blur(8px);border-radius:22px;padding:18px;box-shadow:0 12px 28px #0a40601a}
.kw-card h4{font-size:12px;margin-bottom:10px}.kw-card p{font-size:10px;line-height:1.6;color:#10202bb3}
.kw-card a{display:inline-block;margin-top:10px;font-size:10px;font-weight:700;color:var(--blue)}
.kw-hrs{display:flex;justify-content:space-between;padding:5px 8px;border-radius:6px;font-size:10px;margin-bottom:4px}.kw-hrs.now{background:#ffe27a;font-weight:700}
.kw-form{display:flex;gap:6px;margin-top:12px}.kw-form input{flex:1;min-width:0;border:1px solid #0001;border-radius:99px;padding:8px 12px;font:500 10px Montserrat}
.kw-form button{background:#000;color:#fff;border:0;border-radius:99px;padding:8px 14px;font-size:10px;font-weight:700}
.kw-ok{margin-top:12px;font-weight:700;color:var(--blue)!important}
.kw-social{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;position:relative}
.kw-social a{background:#000;color:#fff;border-radius:99px;padding:6px 14px;font-size:10px;font-weight:700}
.kw-giant{font-weight:900;font-size:clamp(70px,20vw,300px);line-height:.78;letter-spacing:-.05em;color:var(--blue);white-space:nowrap;margin-bottom:-.12em;position:relative;z-index:2}
.kw-copy{background:var(--teal);color:#fff;font-size:10px;padding:14px;margin:0 -5vw;position:relative;z-index:3}
html{scroll-behavior:smooth}
.kw-page{animation:kw-in .6s cubic-bezier(.2,.7,.2,1) both}
@keyframes kw-in{from{opacity:0}to{opacity:1}}
.kw-cta{display:inline-block;margin-top:18px;background:#000;color:#fff!important;border-radius:99px;padding:10px 24px;font-size:12px;font-weight:700;transition:transform .25s,background .25s}
.kw-cta:hover{transform:translateY(-2px);background:var(--blue)}
.kw-foot{background:var(--teal);color:#fff;font-size:10px;text-align:center;padding:16px}
.kw-login{background:#fff;color:var(--ink);border:0;border-radius:99px;padding:8px 18px;font-size:11px;font-weight:700;box-shadow:0 4px 12px #0a40601a}
.kw-user{display:flex;align-items:center;gap:7px;background:#fff;border:0;border-radius:99px;padding:3px 12px 3px 3px;font-size:11px;font-weight:700;box-shadow:0 4px 12px #0a40601a}
.kw-user img,.kw-user b{width:24px;height:24px;border-radius:50%;object-fit:cover;background:var(--blue);color:#fff;display:grid;place-items:center;font-size:11px}
.kw-umenu{position:relative}.kw-drop{position:absolute;right:0;top:40px;background:#fff;border-radius:16px;padding:14px;min-width:200px;box-shadow:0 14px 34px #0a406033;font-size:11px;animation:kw-in .2s both}
.kw-drop p{margin-bottom:10px;line-height:1.5;word-break:break-all}.kw-drop a,.kw-drop button{display:block;width:100%;text-align:left;background:none;border:0;padding:8px 0;font-size:11px;font-weight:700;border-top:1px solid #0001}
.kw-gift{background:#ffe27a;border:0;border-radius:50%;width:30px;height:30px;font-size:14px;animation:kw-pulse 1.6s infinite}
@keyframes kw-pulse{0%{box-shadow:0 0 0 0 #ffd54acc}100%{box-shadow:0 0 0 14px #ffd54a00}}
.kw-ov{position:fixed;inset:0;z-index:50;background:#0a2230a6;backdrop-filter:blur(4px);display:grid;place-items:center;padding:16px;animation:kw-in .25s both;overflow-y:auto}
.kw-box{position:relative;background:#fff;border-radius:28px;padding:30px 26px;width:min(420px,100%);text-align:center;box-shadow:0 30px 70px #0006;animation:kw-pop .55s cubic-bezier(.2,1.4,.4,1) both}
@keyframes kw-pop{from{opacity:0;transform:scale(.7) translateY(30px)}}
.kw-x{position:absolute;top:12px;right:14px;border:0;background:#eef5f9;border-radius:50%;width:30px;height:30px;font-size:18px;line-height:1}
.kw-mt{font-size:20px;font-weight:800;margin-bottom:14px}
.kw-tabs{display:flex;background:#eef5f9;border-radius:99px;padding:4px;margin-bottom:16px}.kw-tabs button{flex:1;border:0;background:none;border-radius:99px;padding:8px;font-size:12px;font-weight:700}.kw-tabs .on{background:#fff;box-shadow:0 2px 8px #0a406022}
.kw-google{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;background:#fff;border:1px solid #0003;border-radius:99px;padding:11px;font-size:12px;font-weight:700}
.kw-gwrap{display:flex;justify-content:center;min-height:44px}.kw-note{font-size:10px;color:#10202b99;margin-top:8px}
.kw-or{display:flex;align-items:center;gap:10px;margin:16px 0;font-size:10px;color:#10202b88}.kw-or:before,.kw-or:after{content:"";flex:1;height:1px;background:#0002}
.kw-af{display:grid;gap:10px;text-align:left}.kw-af input{border:1px solid #0002;border-radius:14px;padding:12px 14px;font:500 12px Montserrat;outline:0}.kw-af input:focus{border-color:var(--blue)}
.kw-submit{background:#000;color:#fff;border:0;border-radius:99px;padding:12px;font-size:12px;font-weight:800}.kw-err{color:#d33;font-size:11px;font-weight:600}
.kw-rw{background:linear-gradient(#cfe8f3,#e7f4fa);min-height:100vh;padding:140px 5vw 80px;text-align:center}
.kw-rw h2{font-size:clamp(30px,4.4vw,52px);font-weight:800;margin:10px 0 12px}
.kw-sub{max-width:480px;margin:0 auto 22px;font-size:13px;line-height:1.6;color:#10202bb3}.kw-sub.sm{font-size:12px;margin-bottom:10px}
.kw-bar{position:relative;max-width:340px;height:22px;margin:0 auto 10px;background:#fff;border-radius:99px;overflow:hidden;box-shadow:inset 0 0 0 1px #0001}
.kw-bar i{position:absolute;inset:0 auto 0 0;background:#ffe27a;transition:width 1s linear}.kw-bar span{position:relative;font-size:10px;font-weight:700;line-height:22px}
.kw-wheelw{display:flex;flex-direction:column;align-items:center;gap:16px;margin:10px auto}
.kw-wheel{position:relative;width:min(320px,78vw);padding:14px;background:var(--blue);border-radius:50%;box-shadow:0 18px 40px #0a406040}
.kw-disc{display:block;width:100%;transition:transform 4.6s cubic-bezier(.12,.7,.1,1)}
.kw-ptr{position:absolute;top:-6px;left:50%;width:26px;transform:translateX(-50%);z-index:3;filter:drop-shadow(0 2px 2px #0004)}
.kw-spin{background:#000;color:#fff;border:0;border-radius:99px;padding:13px 28px;font-size:13px;font-weight:800;transition:transform .2s,opacity .2s}.kw-spin:not(:disabled):hover{transform:scale(1.05)}.kw-spin:disabled{opacity:.55;cursor:not-allowed}
.kw-win{background:#fff0a8;border-radius:18px;padding:12px 18px;display:grid;gap:4px;font-size:12px;animation:kw-pop .5s both}.kw-win code,.kw-pz code{background:#0001;border-radius:6px;padding:2px 7px;font-weight:700}
.kw-skip{display:block;margin:16px auto 0;background:none;border:1px dashed #0006;border-radius:99px;padding:6px 14px;font-size:10px}
.kw-hist{max-width:460px;margin:40px auto 0;text-align:left}.kw-hist h3{font-size:16px;margin-bottom:12px}.kw-hist>p{font-size:12px;color:#10202b99}
.kw-pz{display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:12px 14px;margin-bottom:8px;font-size:12px;box-shadow:0 6px 16px #0a40601a}.kw-pz>div{flex:1}.kw-pz small{display:block;letter-spacing:0;font-weight:500;color:#10202b99}
.kw-pz button{background:#000;color:#fff;border:0;border-radius:99px;padding:5px 12px;font-size:10px;font-weight:700}
.kw-live{display:inline-flex;align-items:center;gap:6px;background:#ffffffd9;border-radius:99px;padding:6px 12px;font-size:10px;font-weight:700;white-space:nowrap}
.kw-live i{width:7px;height:7px;border-radius:50%;background:#2fc46b;animation:kw-live 2s infinite}
@keyframes kw-live{0%{box-shadow:0 0 0 0 #2fc46b99}70%{box-shadow:0 0 0 7px #2fc46b00}}
.kw-submit:disabled{opacity:.6}
.kw-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,30px);background:#000;color:#fff;padding:10px 20px;border-radius:99px;font-size:12px;font-weight:600;opacity:0;transition:.3s;z-index:20;pointer-events:none}
.kw-toast.show{opacity:1;transform:translate(-50%,0)}
@media(max-width:800px){
 .kw-search{display:none}
 .kw-links{position:fixed;left:0;right:0;bottom:0;gap:0;justify-content:space-around;background:#fffffff2;padding:10px 4px;box-shadow:0 -4px 18px #0a40601a;z-index:30}
 .kw-nav.solid{backdrop-filter:none}.kw{padding-bottom:46px}.kw-live{display:inline-flex;align-items:center;gap:6px;background:#ffffffd9;border-radius:99px;padding:6px 12px;font-size:10px;font-weight:700;white-space:nowrap}
.kw-live i{width:7px;height:7px;border-radius:50%;background:#2fc46b;animation:kw-live 2s infinite}
@keyframes kw-live{0%{box-shadow:0 0 0 0 #2fc46b99}70%{box-shadow:0 0 0 7px #2fc46b00}}
.kw-submit:disabled{opacity:.6}
.kw-toast{bottom:70px}
 .kw-bgrid{grid-template-columns:1fr;gap:32px}.kw-cards{grid-template-columns:1fr}
 .kw-slide{flex-direction:column-reverse;justify-content:center;gap:14px;text-align:center}.kw-buy{justify-content:center}
 .kw-sticker{font-size:10px;padding:5px 11px}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.kw-page{animation:none}.kw-sticker,.kw-mrow,.kw-float{animation:none}.kw-sticky{transition:none}}
`;
