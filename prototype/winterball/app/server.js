// The Winter Ball app server (draft, 2026-12-30). No packages needed: node app/server.js [port]
// Guests open /, the host opens /host. One game per server. The game is counted with engine-41.js, the same code the agents play.
// State lives in memory and in app/data/state.json after every change; the host page keeps a copy too and can put it back.
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const G = require("../engine-41.js"), { sheet } = require("../sheets-41.js"), room = require("../room-41.js"), DE = require("./de.js");

const DATA = process.env.DATA_DIR || path.join(__dirname, "data"), FILE = path.join(DATA, "state.json"), PUB = path.join(__dirname, "public");
const MIN = 18, MAX = 18 + G.ORDER.length;
const fresh = () => ({ hostPin: process.env.HOST_PIN || String(crypto.randomInt(100000, 1000000)), phase: "lobby", guests: [], env: {}, sealed: {}, extra: null, reveal: 0, chapters: [], result: null, late: [], log: [] });
let S = fresh();
try { S = { ...S, ...JSON.parse(fs.readFileSync(FILE, "utf8")) }; } catch { }
const save = () => { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(FILE + ".tmp", JSON.stringify(S)); fs.renameSync(FILE + ".tmp", FILE); };
const note = t => { S.log.push(`${new Date().toLocaleTimeString("de-AT")} ${t}`); if (S.log.length > 200) S.log.shift(); };
const rnd = n => crypto.randomBytes(n).toString("hex"), code4 = () => Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[crypto.randomInt(32)]).join("");

const seated = () => S.guests.filter(g => g.status === "seated");
const castFor = extra => G.castOf({ extra }), cast = () => castFor(S.extra);
const byRole = id => S.guests.find(g => g.role === id && g.status === "seated");
const who = id => byRole(id)?.name || "?", labelOf = id => DE.label(id, who(id));
const campName = c => c === "p" || c === "s" || c === "g" ? `${DE.CAMP[c]} (${who(G.LEADER[c])})` : DE.CAMP[c];

// The envelope form for one role: which fields, which choices. The engine's problems() checks the result.
function fields(id) {
  const R = G.ROLES[id], C = cast(), others = C.filter(i => i !== id).map(i => [i, labelOf(i)]), extra = S.extra;
  const menu = c => G.MENUS[c].filter(x => x === "hospital" || C.some(i => G.ROLES[i].wants === x));
  const acts = [["none", DE.ACT.none], ...G.ACTIONS[id].map(a => [a, DE.ACT[a] || a])], F = [];
  if (!R.team) F.push({ key: "back", label: "Du stehst hinter", type: "select", opts: [..."psg".split("").map(c => [c, campName(c)]), ...(id === "director" ? [["k", "Karst"]] : []), ["r", DE.CAMP.r]] });
  F.push({ key: "act", label: "Deine Aktion heute Nacht", type: "select", opts: acts });
  const adds = G.ACTIONS[id].filter(a => G.ADDS.includes(a));
  if (!R.team && adds.length) F.push({ key: "gift", label: "Ohne Team: wer bekommt, was du dir dazugibst?", type: "select", whenAct: adds, whenBack: ["r", "n"], opts: "psg".split("").map(c => [c, campName(c)]) });
  const guestActs = G.ACTIONS[id].filter(a => G.ANY_GUEST.includes(a) || a === "publish");
  const targetOpts = {}; for (const a of guestActs) targetOpts[a] = a === "sermon" ? [[id, "dich selbst"], ...others] : a === "wine" ? others.filter(([i]) => G.WINEABLE.includes(i)) : others;
  if (G.ACTIONS[id].includes("extra")) targetOpts.extra = menu("p").map(x => [x, x]);
  if (Object.keys(targetOpts).length) F.push({ key: "target", label: "Ziel", type: "select", byAct: targetOpts });
  if (G.ACTIONS[id].includes("publish")) F.push({ key: "charge", label: "Anklage", type: "select", whenAct: ["publish"], opts: G.CHARGES.map(c => [c, DE.CHARGE[c] || c]) });
  if (G.ACTIONS[id].includes("guard")) F.push({ key: "group", label: "Gruppe", type: "select", whenAct: ["guard"], opts: [1, 2].map(n => [n, `Gruppe ${n}: ${G.GUARD[n].map(labelOf).join(", ")}`]) });
  if (G.ACTIONS[id].includes("twoface")) F.push({ key: "also", label: "Dein zweites Lager", type: "select", whenAct: ["twoface"], opts: "psg".split("").map(c => [c, campName(c)]) });
  if (G.ACTIONS[id].includes("bet")) F.push({ key: "bet", label: "Genaue Stärke deines Teams ohne deine Wette", type: "number", whenAct: ["bet"] });
  if (G.ACTIONS[id].includes("cross")) F.push({ key: "cross", label: "Diese Rebellenzahl streichen", type: "number", whenAct: ["cross"] });
  if (R.votes) F.push({ key: "vote", label: "Soll der Präsident abgesetzt werden?", type: "select", opts: [["yes", "ja"], ["no", "nein"]] });
  if (id === "banker") F.push({ key: "vote", label: "So muss der Senator stimmen", type: "select", whenAct: ["blackmail"], opts: [["yes", "ja"], ["no", "nein"]] });
  if (R.team && G.LEADER[R.team] === id) F.push({ key: "promises", label: `Deine Versprechen (genau ${G.promisesFor({ extra })})`, type: "multi", k: G.promisesFor({ extra }), opts: menu(R.team).map(x => [x, x]) });
  if (id === "doctor") F.push({ key: "camp", label: "Auf welches Lager tippen die Rebellen?", type: "select", opts: "psg".split("").map(c => [c, campName(c)]) });
  if (!R.team) F.push({ key: "number", label: id === "doctor" ? "Deine Zahl: die genaue Stärke dieses Lagers" : "Deine Rebellenzahl (zählt nur, wenn du am Ende ohne Team bist)", type: "number" });
  return F;
}
const clean = (id, e) => {
  const o = {}; for (const f of fields(id)) { let v = e[f.key]; if (v === undefined || v === "" || v === null) continue;
    if (f.type === "number" || f.key === "group") v = Number.isInteger(+v) ? +v : v; if (f.type === "multi") v = [].concat(v).map(String); o[f.key] = v; }
  return o;
};
const fallback = id => { const R = G.ROLES[id], k = G.promisesFor({ extra: S.extra }), C = cast();
  return { act: "none", ...(R.team ? {} : { back: "p", number: 0 }), ...(id === "doctor" ? { camp: "p" } : {}), ...(R.votes ? { vote: "no" } : {}),
    ...(G.LEADER[R.team] === id ? { promises: G.MENUS[R.team].filter(x => x === "hospital" || C.some(i => G.ROLES[i].wants === x)).slice(0, k) } : {}) }; };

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

function start(pins) {
  const list = seated(), n = list.length;
  if (n < MIN || n > MAX) throw new Error(`Es braucht ${MIN} bis ${MAX} Gäste, gerade sind es ${n}.`);
  const extra = n - MIN, C = castFor(extra), pinned = list.filter(g => g.pin);
  for (const g of pinned) if (!C.includes(g.pin)) throw new Error(`Die Rolle ${DE.ROLE[g.pin]} gibt es bei ${n} Gästen nicht (${g.name}).`);
  if (new Set(pinned.map(g => g.pin)).size !== pinned.length) throw new Error("Eine Rolle ist zweimal fest vergeben.");
  const free = C.filter(i => !pinned.some(g => g.pin === i)); for (let i = free.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [free[i], free[j]] = [free[j], free[i]]; }
  for (const g of list) g.role = g.pin || free.pop();
  S.extra = extra; S.phase = "day"; note(`Spiel gestartet mit ${n} Gästen`);
}

function me(g) {
  const o = { phase: S.phase, name: g.name, status: g.status, code: g.code };
  if (g.status !== "seated" || !g.role) return o;
  const id = g.role;
  Object.assign(o, { role: id, roleName: DE.ROLE[id], label: labelOf(id), sheet: sheet(id, cast()),
    guests: cast().filter(i => i !== id).map(i => ({ id: i, label: labelOf(i), role: DE.ROLE[i] })), sealed: !!S.sealed[id], envelope: S.env[id] || null });
  if (S.phase === "night") o.fields = fields(id);
  if (S.phase === "closed") { o.chapters = S.chapters.slice(0, S.reveal); if (S.reveal >= S.chapters.length) o.won = S.result.win[id]; }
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
    const g = { gid: rnd(4), name, key: rnd(16), code: code4(), role: null, status: S.phase === "lobby" ? "seated" : "waiting", pin: null };
    S.guests.push(g); note(`${name} ist ${g.status === "seated" ? "da" : "nach dem Start gekommen und wartet"}`); return { key: g.key, ...me(g) };
  },
  "POST /api/recover": b => {
    const g = S.guests.find(x => x.status !== "removed" && x.name.toLowerCase() === String(b.name || "").trim().toLowerCase() && x.code === String(b.code || "").trim().toUpperCase());
    if (!g) throw new Error("Name oder Code stimmt nicht. Frag den Host."); g.key = rnd(16); note(`${g.name} hat sich auf einem neuen Gerät angemeldet`); return { key: g.key, ...me(g) };
  },
  "POST /api/me": (b, g) => me(g),
  "POST /api/envelope": (b, g) => {
    if (S.phase !== "night") throw new Error("Die Umschläge sind gerade nicht offen."); const id = g.role, e = clean(id, b.envelope || {});
    const p = G.problems(id, { env: { [id]: e }, extra: S.extra }); if (p.length) return { ok: false, problems: p };
    S.env[id] = e; S.sealed[id] = true; note(`${labelOf(id)} hat versiegelt`); return { ok: true, ...me(g) };
  },
  "POST /api/unseal": (b, g) => { if (S.phase !== "night") throw new Error("Zu spät."); delete S.sealed[g.role]; return me(g); },
  // host
  "POST /api/host": () => hostView(),
  "POST /api/host/rename": b => { const g = S.guests.find(x => x.gid === b.gid); g.name = String(b.name).trim().slice(0, 30) || g.name; return hostView(); },
  "POST /api/host/remove": b => { const g = S.guests.find(x => x.gid === b.gid); if (S.phase !== "lobby" && g.status === "seated") throw new Error("Nach dem Start: den Platz einem anderen Gast geben statt entfernen."); g.status = "removed"; g.key = rnd(16); note(`${g.name} entfernt`); return hostView(); },
  "POST /api/host/pin": b => { if (S.phase !== "lobby") throw new Error("Nur vor dem Start."); const g = S.guests.find(x => x.gid === b.gid); g.pin = b.role || null; return hostView(); },
  "POST /api/host/newcode": b => { const g = S.guests.find(x => x.gid === b.gid); g.key = rnd(16); g.code = code4(); note(`${g.name}: neuer Code, altes Gerät abgemeldet`); return hostView(); },
  "POST /api/host/give": b => { // a waiting guest takes over the seat (and role) of another
    const from = S.guests.find(x => x.gid === b.from), to = S.guests.find(x => x.gid === b.to);
    if (from.status !== "seated" || to.status !== "waiting") throw new Error("Nur von einem Platz an einen wartenden Gast.");
    Object.assign(to, { role: from.role, status: "seated" }); Object.assign(from, { role: null, status: "removed", key: rnd(16) }); note(`${to.name} übernimmt den Platz von ${from.name}`); return hostView();
  },
  "POST /api/host/start": () => { start(); return hostView(); },
  "POST /api/host/open": () => { if (S.phase !== "day") throw new Error("Erst nach dem Start."); S.phase = "night"; note("Umschläge geöffnet"); return hostView(); },
  "POST /api/host/close": () => { if (S.phase !== "night") throw new Error("Die Umschläge sind nicht offen."); close(); return hostView(); },
  "POST /api/host/reveal": b => { if (S.phase !== "closed") throw new Error("Erst die Umschläge schließen."); S.reveal = Math.max(0, Math.min(S.chapters.length, S.reveal + (b.step || 1))); return hostView(); },
  "POST /api/host/backup": () => S,
  "POST /api/host/restore": b => { if (!b.state || !Array.isArray(b.state.guests)) throw new Error("Keine gültige Sicherung."); S = { ...b.state, hostPin: S.hostPin }; note("Sicherung wiederhergestellt"); return hostView(); },
  "POST /api/host/reset": b => { if (b.sure !== "NEU") throw new Error("Zum Bestätigen NEU eintippen."); const pin = S.hostPin; S = fresh(); S.hostPin = pin; note("Neues Spiel"); return hostView(); },
};

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x"), send = (code, obj, type = "application/json; charset=utf-8") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store" }); res.end(typeof obj === "string" ? obj : JSON.stringify(obj)); };
  if (req.method === "GET" && url.pathname === "/rules.md") return send(200, fs.readFileSync(path.join(__dirname, "../../../design/44-winter-ball-41-public-rules.md"), "utf8"), "text/plain; charset=utf-8");
  if (req.method === "GET" && url.pathname === "/api/screen") return send(200, { phase: S.phase, count: seated().length, sealed: Object.keys(S.sealed).length, of: S.extra !== null ? cast().length : null, chapters: S.phase === "closed" ? S.chapters.slice(0, S.reveal) : [], total: S.chapters.length });
  if (req.method === "GET") {
    const f = { "/": "player.html", "/host": "host.html", "/screen": "screen.html" }[url.pathname] || url.pathname.slice(1);
    const p = path.join(PUB, path.basename(f)); return fs.existsSync(p) ? send(200, fs.readFileSync(p, "utf8"), TYPES[path.extname(p)] || "text/plain") : send(404, "not found", "text/plain");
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
