// The Winter Ball app server (draft, 2026-12-30). No packages needed: node app/server.js [port]
// Guests open /, the host opens /host. One game per server. The game is counted with engine-41.js, the same code the agents play.
// State lives in memory and in app/data/state.json after every change; the host page keeps a copy too and can put it back.
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const G = require("../engine-41.js"), { sheet } = require("../sheets-41.js"), room = require("../room-41.js"), DE = require("./de.js"), K = require("./karten.js");

const DATA = process.env.DATA_DIR || path.join(__dirname, "data"), FILE = path.join(DATA, "state.json"), PUB = path.join(__dirname, "public");
const MIN = 18, MAX = 18 + G.ORDER.length;
const fresh = () => ({ hostPin: process.env.HOST_PIN || String(crypto.randomInt(100000, 1000000)), phase: "lobby", guests: [], env: {}, sealed: {}, extra: null, reveal: 0, chapters: [], result: null, late: [], log: [] });
let S = fresh();
try { S = { ...S, ...JSON.parse(fs.readFileSync(FILE, "utf8")) }; } catch { }
const save = () => { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(FILE + ".tmp", JSON.stringify(S)); fs.renameSync(FILE + ".tmp", FILE); };
const note = t => { S.log.push(`${new Date().toLocaleTimeString("de-AT")} ${t}`); if (S.log.length > 200) S.log.shift(); };
const rnd = n => crypto.randomBytes(n).toString("hex"), code4 = () => Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[crypto.randomInt(32)]).join("");

const seated = () => S.guests.filter(g => g.status === "seated");
const castFor = extra => G.castOf({ extra }), cast = () => castFor(S.extra ?? Math.max(0, Math.min(G.ORDER.length, seated().length - MIN)));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const deal = () => { if (!S.deal) S.deal = [...shuffle(Object.keys(G.BASE)), ...G.ORDER]; return S.deal; };
const freeRole = () => deal().find(id => !S.guests.some(g => g.status === "seated" && g.role === id)) || null;
const byRole = id => S.guests.find(g => g.role === id && g.status === "seated");
const who = id => byRole(id)?.name || "?", labelOf = id => byRole(id) ? DE.label(id, who(id)) : `${DE.ROLE[id]} (noch nicht da)`;
const campName = c => c === "p" || c === "s" || c === "g" ? `${DE.CAMP[c]} (${who(G.LEADER[c])})` : DE.CAMP[c];

// The envelope form for one role: which fields, which choices, one question per step. The engine's problems() checks the result.
const ASK = { arrest: "Wen verhaftest du?", protect: "Wen schützt du?", double: "Wessen Stärke verdoppelst du?", publish: "Wen klagst du an?", help: "Wem hilfst du?",
  knife: "Wen triffst du mit dem Messer?", silence: "Wen bringst du zum Schweigen?", wine: "Wem schüttest du Wein über?", deliver: "Wem lieferst du Waffen?",
  release: "Wem öffnest du die Zelle?", photo: "Wem gibst du ein Alibi?", heal: "Wen behandelst du?", sermon: "Wen lobst du in der Predigt?", extra: "Welches Versprechen gibst du dazu?" };
function fields(id) {
  const R = G.ROLES[id], C = cast(), others = C.filter(i => i !== id).map(i => [i, labelOf(i)]), extra = S.extra;
  const menu = c => G.MENUS[c].filter(x => x === "hospital" || C.some(i => G.ROLES[i].wants === x));
  const promiseOpt = x => [x, K.wantName(x), C.filter(i => (i === "doctor" ? "hospital" : G.ROLES[i].wants) === x).map(labelOf).join(", ") || (x === "pardon" ? "für die Rebellen" : "")];
  const camps = "psg".split("").map(c => [c, campName(c)]), F = [];
  if (!R.team) F.push({ key: "back", q: "Wen unterstützt du?", sum: "Du unterstützt", type: "choice", opts: [...camps, ...(id === "director" ? [["k", "Karst"]] : []), ["r", "Rebellen", "kein Team: deine Stärke zählt für niemanden"]] });
  F.push({ key: "act", q: "Was tust du heute Nacht?", sum: "Aktion", type: "choice", opts: [...G.ACTIONS[id].map(a => { const x = K.act(id, a); return [a, x.name, x.text]; }), ["none", "Nichts tun", ""]] });
  const adds = G.ACTIONS[id].filter(a => G.ADDS.includes(a));
  if (!R.team && adds.length) F.push({ key: "gift", q: "Ohne Team: Wer bekommt, was du dir dazugibst?", sum: "Geht an", help: "Nur wenn du hinter den Rebellen stehst.", type: "choice", whenAct: adds, whenBack: ["r", "n"], opts: camps });
  const guestActs = G.ACTIONS[id].filter(a => G.ANY_GUEST.includes(a) || a === "publish");
  const byAct = {}; for (const a of guestActs) byAct[a] = a === "sermon" ? [[id, "Dich selbst"], ...others] : a === "wine" ? others.filter(([i]) => G.WINEABLE.includes(i)) : others;
  if (G.ACTIONS[id].includes("extra")) byAct.extra = menu("p").map(promiseOpt);
  if (Object.keys(byAct).length) F.push({ key: "target", q: ASK, sum: "Ziel", type: "guest", byAct });
  if (G.ACTIONS[id].includes("publish")) F.push({ key: "charge", q: "Welcher Vorwurf?", sum: "Vorwurf", type: "choice", whenAct: ["publish"], opts: G.CHARGES.map(c => [c, DE.CHARGE[c] || c]) });
  if (G.ACTIONS[id].includes("guard")) F.push({ key: "group", q: "Welche Gruppe bewachst du?", sum: "Gruppe", type: "choice", whenAct: ["guard"], opts: [1, 2].map(n => [n, `Gruppe ${n}`, G.GUARD[n].map(labelOf).join(", ")]) });
  if (G.ACTIONS[id].includes("twoface")) F.push({ key: "also", q: "Hinter welchem zweiten Lager stehst du?", sum: "Zweites Lager", type: "choice", whenAct: ["twoface"], opts: camps });
  if (G.ACTIONS[id].includes("bet")) F.push({ key: "bet", q: "Wie stark ist dein Team am Ende, ohne deine Wette?", sum: "Wette", type: "number", whenAct: ["bet"] });
  if (G.ACTIONS[id].includes("cross")) F.push({ key: "cross", q: "Welche Rebellenzahl streichst du?", sum: "Gestrichen", type: "number", whenAct: ["cross"] });
  if (R.votes) F.push({ key: "vote", q: "Soll der Präsident abgesetzt werden?", sum: "Deine Stimme", type: "choice", opts: [["yes", "Ja, absetzen"], ["no", "Nein"]] });
  if (id === "banker") F.push({ key: "vote", q: "Wie muss der Senator stimmen?", sum: "Senator stimmt", type: "choice", whenAct: ["blackmail"], opts: [["yes", "Ja, absetzen"], ["no", "Nein"]] });
  if (R.team && G.LEADER[R.team] === id) { const k = G.promisesFor({ extra }); F.push({ key: "promises", q: `Vergib genau ${k} Plätze`, sum: "Versprechen", type: "multi", k, opts: menu(R.team).map(promiseOpt) }); }
  if (id === "doctor") F.push({ key: "camp", q: "Auf welches Lager tippen die Rebellen?", sum: "Lager der Rebellen", type: "choice", opts: camps });
  if (!R.team) F.push({ key: "number", q: id === "doctor" ? "Wie stark ist dieses Lager am Ende genau?" : "Deine Rebellenzahl", sum: "Zahl", type: "number",
    help: id === "doctor" ? "Deine Zahl für die Wette der Rebellen." : "Zählt nur, wenn du am Ende ohne Team bist (oder die Rebellen bewaffnest): die genaue Stärke des Lagers, auf das ihr tippt." });
  return F;
}
const shown = (f, e) => (!f.whenAct || f.whenAct.includes(e.act)) && (!f.whenBack || f.whenBack.includes(e.back || "")) && (!f.byAct || !!f.byAct[e.act]);
const missing = (id, e) => fields(id).filter(f => shown(f, e) && (f.type === "multi" ? (e[f.key] || []).length !== f.k : e[f.key] === undefined)).map(f => ({ key: f.key, msg: `${f.sum}: fehlt noch` }));
const clean = (id, e) => {
  const o = {}; for (const f of fields(id)) { let v = e[f.key]; if (v === undefined || v === "" || v === null || !shown(f, e)) continue;
    if (f.type === "number" || f.key === "group") v = Number.isInteger(+v) ? +v : v; if (f.type === "multi") v = [].concat(v).map(String); o[f.key] = v; }
  return o;
};
// No envelope (user 2026-12-31): nothing done, backs nobody; a leader without an envelope has no promises.
const fallback = id => { const R = G.ROLES[id];
  return { act: "none", ...(R.team ? {} : { back: "n" }), ...(id === "doctor" ? { camp: "p", number: -1 } : {}), ...(R.votes ? { vote: "no" } : {}),
    ...(G.LEADER[R.team] === id ? { promises: [], missed: true } : {}) }; };

function close() {
  const env = {}, late = [];
  for (const id of cast()) if (S.sealed[id]) env[id] = S.env[id]; else { env[id] = fallback(id); late.push(id); }
  if (env.partner?.act === "extra" && (env.president.promises || []).includes(env.partner.target)) { env.partner = { ...env.partner, act: "none" }; late.push("partner"); }
  room.setCast(Object.fromEntries(G.ORDER.slice(0, S.extra).map(i => [i, {}])));
  const r = G.resolve({ env, extra: S.extra }), text = room.dawn(new Proxy(env, { get: (t, k) => t[k] || { act: "none" } }), r); // the dawn text was written for 24: absent roles do nothing
  S.result = { ruler: r.ruler, total: r.total, win: r.win }; S.late = late; S.final = env;
  S.chapters = text.split(/\n(?=## )/).slice(1).map(c => { const [h, ...rest] = c.split("\n"); return { title: h.replace(/^## /, ""), text: rest.join("\n").trim() }; });
  S.phase = "closed"; S.reveal = 0; note(`Umschläge geschlossen${late.length ? `, ohne gültigen Umschlag: ${late.join(", ")}` : ""}`);
}

function start() {
  const list = seated(), n = list.length;
  if (n < MIN || n > MAX) throw new Error(`Es braucht ${MIN} bis ${MAX} Gäste, gerade sind es ${n}.`);
  const extra = n - MIN, C = castFor(extra), gap = C.filter(i => !list.some(g => g.role === i));
  if (gap.length) throw new Error(`Noch ohne Gast: ${gap.map(i => DE.ROLE[i]).join(", ")}. Gib die Rolle einem Gast (Rolle tauschen).`);
  S.extra = extra; S.phase = "day"; note(`Spiel gestartet mit ${n} Gästen`);
}

function me(g) {
  const o = { phase: S.phase, name: g.name, status: g.status, code: g.code, lobby: seated().map(x => x.name), expected: S.expected || null };
  if (g.status !== "seated" || !g.role) return o;
  const id = g.role;
  Object.assign(o, { role: id, roleName: DE.ROLE[id], label: labelOf(id), card: K.own(id, cast(), labelOf, !!S.noon), others: cast().filter(i => i !== id).map(i => K.view(id, i, cast(), labelOf, !!S.noon)), noon: !!S.noon, closeAt: S.closeAt || null,
    guests: cast().filter(i => i !== id).map(i => ({ id: i, label: labelOf(i), role: DE.ROLE[i] })), sealed: !!S.sealed[id], envelope: S.env[id] || null });
  if (S.phase === "day" || S.phase === "night") o.fields = fields(id);
  if (S.phase === "closed") { o.chapters = S.chapters.slice(0, S.reveal); if (S.reveal >= S.chapters.length) o.result = { won: S.result.win[id], ruler: S.result.ruler, total: S.result.total, rulerName: DE.CAMP[S.result.ruler] || S.result.ruler }; }
  return o;
}
function hostView() {
  const n = seated().length, C = n >= MIN && n <= MAX ? castFor(n - MIN) : null;
  return { ...S, hostPin: undefined, count: n, min: MIN, max: MAX, castPreview: (S.extra !== null ? cast() : C)?.map(i => ({ id: i, role: DE.ROLE[i], name: S.extra !== null ? who(i) : null, sealed: !!S.sealed[i] })) || null,
    guests: S.guests.map(g => ({ ...g, key: undefined, roleName: g.role ? DE.ROLE[g.role] : null, label: g.role ? labelOf(g.role) : null, pinName: g.pin ? DE.ROLE[g.pin] : null })),
    roles: Object.entries(DE.ROLE).map(([id, r]) => ({ id, r })) };
}

const api = {
  "POST /api/join": b => {
    const name = String(b.name || "").trim().slice(0, 30); if (!name) throw new Error("Bitte gib deinen Namen ein.");
    if (S.phase === "lobby" && seated().length >= MAX) throw new Error("Alle Plätze sind vergeben. Frag den Host.");
    const g = { gid: rnd(4), name, key: rnd(16), code: code4(), role: null, status: S.phase === "lobby" ? "seated" : "waiting", pin: null };
    if (g.status === "seated") g.role = freeRole();
    S.guests.push(g); note(`${name} ist ${g.status === "seated" ? "da" : "nach dem Start gekommen und wartet"}`); return { key: g.key, ...me(g) };
  },
  "POST /api/recover": b => {
    const g = S.guests.find(x => x.status !== "removed" && x.name.toLowerCase() === String(b.name || "").trim().toLowerCase() && x.code === String(b.code || "").trim().toUpperCase());
    if (!g) throw new Error("Name oder Code stimmt nicht. Frag den Host."); g.key = rnd(16); note(`${g.name} hat sich auf einem neuen Gerät angemeldet`); return { key: g.key, ...me(g) };
  },
  "POST /api/me": (b, g) => me(g),
  "POST /api/envelope": (b, g) => {
    if (S.phase !== "night" && S.phase !== "day") throw new Error("Die Umschläge sind gerade nicht offen."); const id = g.role, e = clean(id, b.envelope || {}), m = missing(id, e); if (m.length) return { ok: false, problems: m };
    const p = G.problems(id, { env: { [id]: e }, extra: S.extra }); if (p.length) return { ok: false, problems: p.map(x => ({ key: null, msg: "Da stimmt etwas nicht: " + x.replace(/^\w+: /, "") })) };
    S.env[id] = e; S.sealed[id] = true; note(`${labelOf(id)} hat versiegelt`); return { ok: true, ...me(g) };
  },
  "POST /api/unseal": (b, g) => { if (S.phase !== "night" && S.phase !== "day") throw new Error("Zu spät."); delete S.sealed[g.role]; return me(g); },
  // host
  "POST /api/host": () => hostView(),
  "POST /api/host/rename": b => { const g = S.guests.find(x => x.gid === b.gid); g.name = String(b.name).trim().slice(0, 30) || g.name; return hostView(); },
  "POST /api/host/remove": b => { const g = S.guests.find(x => x.gid === b.gid); if (S.phase !== "lobby" && g.status === "seated") throw new Error("Nach dem Start: den Platz einem anderen Gast geben statt entfernen."); g.status = "removed"; g.role = null; g.key = rnd(16); note(`${g.name} entfernt`); return hostView(); },
  "POST /api/host/pin": b => { if (S.phase !== "lobby") throw new Error("Nur vor dem Start."); const g = S.guests.find(x => x.gid === b.gid), o = S.guests.find(x => x.status === "seated" && x.role === b.role);
    if (!b.role || !G.ROLES[b.role]) throw new Error("Welche Rolle?"); if (o) o.role = g.role; g.role = b.role; note(`${g.name} ist jetzt ${DE.ROLE[b.role]}${o ? `, ${o.name} ${DE.ROLE[o.role] || "ohne Rolle"}` : ""}`); return hostView(); },
  "POST /api/host/newcode": b => { const g = S.guests.find(x => x.gid === b.gid); g.key = rnd(16); g.code = code4(); note(`${g.name}: neuer Code, altes Gerät abgemeldet`); return hostView(); },
  "POST /api/host/give": b => { // a waiting guest takes over the seat (and role) of another
    const from = S.guests.find(x => x.gid === b.from), to = S.guests.find(x => x.gid === b.to);
    if (from.status !== "seated" || to.status !== "waiting") throw new Error("Nur von einem Platz an einen wartenden Gast.");
    Object.assign(to, { role: from.role, status: "seated" }); Object.assign(from, { role: null, status: "removed", key: rnd(16) }); note(`${to.name} übernimmt den Platz von ${from.name}`); return hostView();
  },
  "POST /api/host/settings": b => { if (b.closeAt !== undefined) S.closeAt = String(b.closeAt).slice(0, 10); if (b.expected !== undefined) S.expected = +b.expected || null; return hostView(); },
  "POST /api/host/noon": () => { if (S.phase === "lobby") throw new Error("Erst das Spiel starten."); S.noon = true; note("Mittag: alle sehen jetzt Stärken und Fähigkeiten, die sie kennen"); return hostView(); },
  "POST /api/host/start": () => { start(); return hostView(); },
  "POST /api/host/open": () => { if (S.phase !== "day") throw new Error("Erst nach dem Start."); S.phase = "night"; note("Umschläge geöffnet"); return hostView(); },
  "POST /api/host/close": () => { if (S.phase !== "night" && S.phase !== "day") throw new Error("Die Umschläge sind nicht offen."); close(); return hostView(); },
  "POST /api/host/reveal": b => { if (S.phase !== "closed") throw new Error("Erst die Umschläge schließen."); S.reveal = Math.max(0, Math.min(S.chapters.length, S.reveal + (b.step || 1))); return hostView(); },
  "POST /api/host/backup": () => S,
  "POST /api/host/restore": b => { if (!b.state || !Array.isArray(b.state.guests)) throw new Error("Keine gültige Sicherung."); S = { ...b.state, hostPin: S.hostPin }; note("Sicherung wiederhergestellt"); return hostView(); },
  "POST /api/host/reset": b => { if (b.sure !== "NEU") throw new Error("Zum Bestätigen NEU eintippen."); const pin = S.hostPin; S = fresh(); S.hostPin = pin; note("Neues Spiel"); return hostView(); },
};

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x"), send = (code, obj, type = "application/json; charset=utf-8") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store" }); res.end(typeof obj === "string" ? obj : JSON.stringify(obj)); };
  if (req.method === "GET" && url.pathname === "/rules.md") return send(200, fs.readFileSync(path.join(__dirname, "regeln-de.md"), "utf8"), "text/plain; charset=utf-8");
  if (req.method === "GET" && url.pathname === "/api/screen") return send(200, { phase: S.phase, count: seated().length, sealed: Object.keys(S.sealed).length, of: S.extra !== null ? cast().length : null, chapters: S.phase === "closed" ? S.chapters.slice(0, S.reveal) : [], total: S.chapters.length });
  if (req.method === "GET") {
    const f = { "/": "player.html", "/host": "host.html", "/screen": "screen.html" }[url.pathname] || url.pathname.slice(1);
    const p = path.join(PUB, f.startsWith("fonts/") ? "fonts" : "", path.basename(f)); if (!fs.existsSync(p)) return send(404, "not found", "text/plain");
    res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "text/plain", "cache-control": f.startsWith("fonts/") ? "max-age=86400" : "no-store" }); return res.end(fs.readFileSync(p));
  }
  let body = ""; req.on("data", d => { body += d; if (body.length > 1e6) req.destroy(); });
  req.on("end", () => {
    const h = api[`${req.method} ${url.pathname}`]; if (!h) return send(404, { error: "unbekannt" });
    let b; try { b = JSON.parse(body || "{}"); } catch { return send(400, { error: "kein JSON" }); }
    try {
      let g = null;
      if (url.pathname.startsWith("/api/host")) { if (String(b.pin) !== S.hostPin) return send(403, { error: "Falscher Host-Code." }); }
      else if (!["/api/join", "/api/recover"].includes(url.pathname)) { g = S.guests.find(x => x.key === b.key && x.status !== "removed"); if (!g) return send(401, { error: "Dieses Gerät ist nicht (mehr) angemeldet." }); }
      const out = h(b, g); if (!/\/api\/(me|host)$/.test(url.pathname)) save(); send(200, out);
    } catch (e) { send(400, { error: e.message }); }
  });
});
if (require.main === module) {
  const port = +process.argv[2] || +process.env.PORT || 8080; save();
  server.listen(port, () => console.log(`Winter Ball: http://localhost:${port}  (Host: /host, Host-Code ${S.hostPin}, Leinwand: /screen)`));
}
module.exports = { server, api, state: () => S, reset: () => { S = fresh(); } };
