// The Winter Ball app server (draft, 2026-12-30). No packages needed: node app/server.js [port]
// Guests open /, the host opens /host. One game per server. The game is counted with engine-42.js, the same code the agents play.
// State lives in memory and in app/data/state.json after every change; the host page keeps a copy too and can put it back.
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const G = require("../engine-42.js"), DE = require("./de.js"), K = require("./karten.js"), { morgen } = require("./morgen-de.js");

const DATA = process.env.DATA_DIR || path.join(__dirname, "data"), FILE = path.join(DATA, "state.json"), PUB = path.join(__dirname, "public");
const BASE_N = 18, MIN = BASE_N - G.LATE.length, MAX = BASE_N + G.ORDER.length; // 16 to 24 guests (user 2026-12-31)
const fresh = () => ({ gameId: crypto.randomBytes(6).toString("hex"), hostPin: process.env.HOST_PIN || String(crypto.randomInt(100000, 1000000)), phase: "day", guests: [], env: {}, extra: null, reveal: 0, chapters: [], result: null, late: [], log: [] });
let S = fresh();
try { S = { ...S, ...JSON.parse(fs.readFileSync(FILE, "utf8")) }; } catch { }
const save = () => { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(FILE + ".tmp", JSON.stringify(S)); fs.renameSync(FILE + ".tmp", FILE); };
const note = t => { S.log.push(`${new Date().toLocaleTimeString("de-AT")} ${t}`); if (S.log.length > 200) S.log.shift(); };
const rnd = n => crypto.randomBytes(n).toString("hex"), code4 = () => Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[crypto.randomInt(32)]).join("");

const seated = () => S.guests.filter(g => g.status === "seated");
const liveExtra = () => S.extra ?? Math.max(-G.LATE.length, Math.min(G.ORDER.length, seated().length - BASE_N));
const castFor = extra => G.castOf({ extra }), cast = () => castFor(liveExtra());
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const deal = () => { if (!S.deal) S.deal = [...shuffle(Object.keys(G.BASE).filter(i => !G.LATE.includes(i))), ...G.LATE, ...G.ORDER]; return S.deal; }; // 16 core roles shuffled, then the trader, the Singer and the rest in order
const freeRole = () => deal().find(id => !S.guests.some(g => g.status === "seated" && g.role === id)) || null;
const byRole = id => S.guests.find(g => g.role === id && g.status === "seated");
const who = id => byRole(id)?.name || "?", labelOf = id => byRole(id) ? DE.label(id, who(id)) : DE.ROLE[id]; // nobody there yet: just the role, so the texts stay readable
const campName = c => c === "p" || c === "s" || c === "g" ? `${DE.CAMP[c]}${byRole(G.LEADER[c]) ? ` (${who(G.LEADER[c])})` : ""}` : DE.CAMP[c];

// The envelope form for one role: which fields, which choices, one question per step. The engine's problems() checks the result.
const ASK = { arrest: "Wen verhaftest du?", protect: "Wen schützt du?", double: "Wessen Stärke verdoppelst du?", publish: "Über wen veröffentlichst du etwas?", help: "Wem hilfst du?",
  knife: "Wen triffst du mit dem Messer?", silence: "Wen bringst du zum Schweigen?", wine: "Wem schüttest du Wein über?", deliver: "Wem lieferst du Waffen?",
  release: "Wem öffnest du die Zelle?", photo: "Wem gibst du ein Alibi?", heal: "Wen behandelst du?", sermon: "Wen lobst du in der Predigt?", extra: "Welches Versprechen gibst du dazu?",
  verdict: "Über wen sprichst du das Urteil?", pact: "Mit wem schließt du das Abkommen?", tap: "Wen hörst du ab?" };
function fields(id) {
  const R = G.ROLES[id], C = cast(), others = C.filter(i => i !== id).map(i => [i, labelOf(i)]); // everybody in the game, also roles nobody has taken yet
  const menu = c => G.MENUS[c].filter(x => x === "hospital" || C.some(i => G.ROLES[i].wants === x));
  const promiseOpt = x => [x, K.wantName(x), C.filter(i => (i === "doctor" ? "hospital" : G.ROLES[i].wants) === x).map(labelOf).join(", ") || (x === "pardon" ? "für die Rebellen" : "")];
  const camps = "psg".split("").map(c => [c, campName(c)]), F = [];
  if (!R.team) F.push({ key: "back", q: "Wen unterstützt du?", sum: "Du unterstützt", type: "choice", opts: [...camps, ...(id === "director" ? [["k", "Karst", "deine Stärke zählt für den Angriff; greift Karst nicht an, bist du ohne Team"]] : []), ["r", "Rebellen", id === "doctor" ? "kein Team: du behältst deine Aktion, aber jeder Rebell tippt allein auf das Lager, das regiert" : "kein Team: keine Aktion, deine Stärke verfällt, du tippst nur eine Zahl"]] });
  F.push({ key: "act", q: "Was tust du heute Nacht?", sum: "Aktion", type: "choice", ...(R.team || id === "doctor" ? {} : { unlessBack: ["r"] }), opts: [...G.ACTIONS[id].map(a => { const x = K.act(id, a); return [a, x.name, x.text]; }), ["none", "Nichts tun", ""]] });
  const adds = G.ACTIONS[id].filter(a => G.ADDS.includes(a) || (id === "journalist" && a === "publish"));
  if (false) F.push({ key: "gift", q: "Du stehst bei den Rebellen: Welches Lager bekommt, was du dir dazugibst?", sum: "Geht an", help: "Deine eigene Stärke zählt für niemanden, aber was deine Aktion dir dazugibt, schenkst du einem Lager.", type: "choice", whenAct: adds, whenBack: ["r"], opts: camps });
  const guestActs = G.ACTIONS[id].filter(a => G.ANY_GUEST.includes(a) || a === "publish");
  const byAct = {}; for (const a of guestActs) byAct[a] = a === "sermon" ? [[id, "Dich selbst"], ...others] : a === "wine" ? others.filter(([i]) => G.WINEABLE.includes(i)) : others;
  if (G.ACTIONS[id].includes("extra")) byAct.extra = menu("p").filter(x => !(S.env[id]?.promises || []).includes(x)).map(promiseOpt);
  if (Object.keys(byAct).length) F.push({ key: "target", q: Object.fromEntries(Object.keys(byAct).map(a => [a, ASK[a]])), sum: "Ziel", type: "guest", byAct });
  if (G.ACTIONS[id].includes("publish")) F.push({ key: "charge", q: "Welcher Vorwurf?", sum: "Vorwurf", type: "choice", whenAct: ["publish"], opts: G.CHARGES.map(c => [c, DE.CHARGE[c] || c, DE.CHARGE_TEXT[c] || ""]).sort((a, b) => a[1].localeCompare(b[1], "de")) });
  if (G.ACTIONS[id].includes("guard")) F.push({ key: "group", q: "Welche Gruppe bewachst du?", sum: "Gruppe", type: "choice", whenAct: ["guard"], opts: [1, 2].map(n => [n, `Gruppe ${n}`, G.GUARD[n].map(labelOf).join(", ")]) });
  if (G.ACTIONS[id].includes("twoface")) F.push({ key: "also", q: "Hinter welchem zweiten Lager stehst du?", sum: "Zweites Lager", type: "choice", whenAct: ["twoface"], opts: camps.filter(c => c[0] !== S.env[id]?.back) });
  if (G.ACTIONS[id].includes("bet")) F.push({ key: "bet", q: "Wie stark ist dein Team am Ende, ohne deine Wette?", sum: "Wette", type: "number", whenAct: ["bet"] });
  if (G.ACTIONS[id].includes("cross")) F.push({ key: "cross", q: "Welche Rebellenzahl streichst du?", sum: "Gestrichen", type: "number", whenAct: ["cross"] });
  if (R.votes) F.push({ key: "vote", q: "Soll der Präsident abgesetzt werden?", sum: "Deine Stimme", type: "choice", opts: [["yes", "Ja, absetzen"], ["no", "Nein"]] });
  if (id === "banker") F.push({ key: "vote", q: "Wie muss der Senator stimmen?", sum: "Senator stimmt", type: "choice", whenAct: ["blackmail"], opts: [["yes", "Ja, absetzen"], ["no", "Nein"]] });
  if (R.team) { const k = G.seatsOf(id, { extra: liveExtra() }), mate = G.LEADER[R.team] === id ? G.RIGHT[R.team] : G.LEADER[R.team]; F.push({ key: "promises", q: k === 1 ? "Welches Versprechen gibst du?" : `Vergib genau ${k} Plätze`, sum: "Versprechen", type: "multi", k,
    help: `Sprich dich mit ${DE.THEM[mate]} ab: Euer Lager hat zusammen ${G.promisesFor({ extra: liveExtra() })} Plätze. Schreibt ihr beide dasselbe, bleibt einer leer.`, opts: menu(R.team).map(promiseOpt) }); }
  if (!R.team) F.push({ key: "number", q: id === "doctor" ? "Die Zahl der Rebellen: Wie stark ist am Ende dein Team genau (ohne Team: das Lager, das regiert)?" : "Deine Rebellenzahl", sum: "Zahl", type: "number",
    help: id === "doctor" ? "Bist du in einem Team, tippen alle Rebellen auf dieses Team. Bist du in keinem Team, tippt jeder Rebell allein auf das Lager, das regiert." : "Die genaue Stärke des Lagers, das am Ende regiert.", ...(id === "doctor" ? {} : { whenBack: ["r"], ...(id === "mine" ? { orAct: ["arm"] } : {}) }) });
  return F;
}
const shown = (f, e) => (!f.whenAct || f.whenAct.includes(e.act)) && ((!f.whenBack || f.whenBack.includes(e.back || "")) || !!f.orAct?.includes(e.act)) && !f.unlessBack?.includes(e.back || "") && (!f.byAct || !!f.byAct[e.act]);
const optsOf = (f, e) => f.type === "guest" ? f.byAct[e.act] : f.opts;
const okVal = (f, e, v) => f.type === "number" ? Number.isInteger(v) && v >= 0 && v <= 99 : f.type === "multi" ? Array.isArray(v) && v.every(x => optsOf(f, e).some(o => String(o[0]) === String(x))) && new Set(v).size === v.length : optsOf(f, e).some(o => String(o[0]) === String(v));
const missing = (id, e) => fields(id).filter(f => shown(f, e)).map(f => { const v = e[f.key];
  if (v === undefined) return { key: f.key, msg: `${f.sum}: fehlt noch` };
  if (!okVal(f, e, v)) return { key: f.key, msg: f.type === "number" ? `${f.sum}: eine ganze Zahl von 0 bis 99` : `${f.sum}: ungültige Auswahl` };
  if (f.type === "multi" && v.length !== f.k && !(e.missed && v.length < f.k)) return { key: f.key, msg: v.length > f.k ? `${f.sum}: ${v.length - f.k} zu viel, genau ${f.k}` : `${f.sum}: noch ${f.k - v.length}` };
  return null; }).filter(Boolean);
const clean = (id, e) => {
  const o = {}; for (const f of fields(id)) { let v = e[f.key]; if (v === undefined || v === "" || v === null || !shown(f, e)) continue;
    if (f.type === "number" || f.key === "group") v = Number.isInteger(+v) ? +v : v; if (f.type === "multi") v = [].concat(v).map(String); o[f.key] = v; }
  for (const f of fields(id)) if (o[f.key] !== undefined && (!shown(f, o) || !okVal(f, o, o[f.key]))) delete o[f.key]; // invalid values are not kept (app playtest 2)
  for (const f of fields(id)) if (o[f.key] !== undefined && !shown(f, o)) delete o[f.key];
  return o;
};
// No envelope (user 2026-12-31): nothing done, backs nobody; a leader or right hand without an envelope has no promises.
const fallback = id => { const R = G.ROLES[id];
  return { act: "none", ...(R.team ? {} : { back: "n" }), ...(id === "doctor" ? { number: -1 } : {}), ...(R.votes ? { vote: "no" } : {}),
    ...(R.team ? { promises: [], missed: true } : {}) }; };

const valid = (id, e, extra = liveExtra()) => !missing(id, e).length && !G.problems(id, { env: { ...S.env, [id]: e }, extra }).length;
const done = () => Object.fromEntries(cast().filter(i => byRole(i) && S.env[i] && valid(i, S.env[i])).map(i => [i, true]));
function close() {
  const n = seated().length; if (n < MIN || n > MAX) throw new Error(`Zum Auswerten braucht es ${MIN} bis ${MAX} Gäste, gerade sind es ${n}.`);
  const gap = cast().filter(i => !byRole(i)); if (gap.length) throw new Error(`Noch ohne Gast: ${gap.map(i => DE.ROLE[i]).join(", ")}. Gib die Rolle einem Gast.`);
  S.extra = n - BASE_N;
  const env = {}, late = [];
  // a leader or right hand with too few promises (a late guest brought one more) keeps the ones written; too many: the first ones count
  const seats = (id, e) => { const k = G.seatsOf(id, { extra: S.extra }), x = e.promises || []; return k && x.length !== k ? { ...e, promises: x.slice(0, k), ...(x.length < k ? { missed: true } : {}) } : e; };
  for (const id of cast()) { const given = S.env[id] || {}, e = S.env[id] ? seats(id, given) : given, plain = { ...e, act: "none" }, tidy = x => ({ ...clean(id, x), ...(e.missed ? { missed: true } : {}) }); // an incomplete action is dropped; what else is there still counts
    if (valid(id, e, S.extra)) { env[id] = e; if (e !== given) late.push(id); } else if (valid(id, tidy(plain), S.extra)) { env[id] = tidy(plain); late.push(id); } else { env[id] = fallback(id); late.push(id); } }
  const r = G.resolve({ env, extra: S.extra }), names = Object.fromEntries(cast().map(i => [i, who(i)]));
  S.result = { ruler: r.ruler, total: r.total, win: r.win }; S.late = late.map(i => `${who(i)} (${DE.ROLE[i]})`); S.final = env;
  S.chapters = morgen(env, r, names, S.extra);
  S.phase = "closed"; S.reveal = 0; note(`Umschläge geschlossen${late.length ? `, ohne gültigen Umschlag: ${S.late.join(", ")}` : ""}`);
}

// what counted, without the fillers for guests who handed in nothing
const handed = id => { const e = { ...(S.final?.[id] || {}) }; if (e.back === "n") delete e.back; if (e.number < 0) delete e.number; return e; };

function me(g) {
  const o = { phase: S.phase, name: g.name, status: g.status, code: g.code, lobby: seated().map(x => x.name), expected: S.expected || null };
  if (g.status !== "seated" || !g.role) return o;
  const id = g.role;
  Object.assign(o, { role: id, roleName: DE.ROLE[id], label: labelOf(id), card: K.own(id, cast(), labelOf, !!S.noon), others: cast().filter(i => i !== id).map(i => ({ ...K.view(id, i, cast(), labelOf, !!S.noon), name: byRole(i)?.name || null, lead: !!G.ROLES[i].team })), noon: !!S.noon, closeAt: S.closeAt || null,
    guests: cast().filter(i => i !== id).map(i => ({ id: i, label: labelOf(i), role: DE.ROLE[i] })), envelope: S.phase === "closed" ? handed(id) : S.env[id] || null, done: !!done()[id], missing: missing(id, S.env[id] || {}) });
  o.fields = fields(id); // also after closing, so the envelope can still show what counted
  o.card.seats = G.seatsOf(id, { extra: liveExtra() });
  o.promises = G.promisesFor({ extra: liveExtra() });
  if (S.phase === "closed") { o.chapters = S.chapters.slice(0, S.reveal); if (S.reveal >= S.chapters.length) o.result = { won: S.result.win[id], ruler: S.result.ruler, total: S.result.total, rulerName: DE.CAMP[S.result.ruler] || S.result.ruler }; }
  return o;
}
function hostView() {
  const n = seated().length, C = cast();
  return { ...S, hostPin: undefined, invite: process.env.INVITE || "", count: n, min: MIN, max: MAX, sealed: done(), castPreview: C.map(i => ({ id: i, role: DE.ROLE[i], name: byRole(i) ? who(i) : null })), promises: G.promisesFor({ extra: liveExtra() }),
    guests: S.guests.map(g => ({ ...g, key: undefined, roleName: g.role ? DE.ROLE[g.role] : null, label: g.role ? labelOf(g.role) : null, pinName: g.pin ? DE.ROLE[g.pin] : null })),
    roles: Object.entries(DE.ROLE).map(([id, r]) => ({ id, r })) };
}

const api = {
  "POST /api/join": b => {
    if (process.env.INVITE && String(b.invite || "") !== process.env.INVITE) throw new Error("Dafür brauchst du den Einladungslink vom Host.");
    const name = String(b.name || "").trim().slice(0, 30); if (!name) throw new Error("Bitte gib deinen Namen ein.");
    const k0 = G.promisesFor({ extra: liveExtra() }), open = S.phase === "day" && seated().length < MAX;
    const g = { gid: rnd(4), name, key: rnd(16), code: code4(), role: null, status: open ? "seated" : "waiting", pin: null };
    if (g.status === "seated") g.role = freeRole();
    S.guests.push(g);
    if (G.promisesFor({ extra: liveExtra() }) !== k0) note(`Jetzt ${G.promisesFor({ extra: liveExtra() })} Versprechen pro Lager`); note(`${name} ist ${g.status === "seated" ? `da (${DE.ROLE[g.role]})` : "gekommen und wartet"}`); return { key: g.key, ...me(g) };
  },
  "POST /api/recover": b => {
    const g = S.guests.find(x => x.status !== "removed" && x.name.toLowerCase() === String(b.name || "").trim().toLowerCase() && x.code === String(b.code || "").trim().toUpperCase());
    if (!g) throw Object.assign(new Error("Name oder Code stimmt nicht. Frag den Host."), { failed: true }); g.key = rnd(16); note(`${g.name} hat sich auf einem neuen Gerät angemeldet`); return { key: g.key, ...me(g) };
  },
  "POST /api/me": (b, g) => me(g),
  "POST /api/envelope": (b, g) => {
    if (S.phase !== "day") throw new Error("Die Zeit ist um, der Umschlag ist zu."); const id = g.role; if (!id) throw new Error("Du hast noch keine Rolle.");
    if (b.role && b.role !== id) return me(g); // a late save from before the host swapped the roles
    S.env[id] = clean(id, b.envelope || {}); return me(g);
  },
  // host
  "POST /api/host": () => hostView(),
  "POST /api/host/rename": b => { const g = S.guests.find(x => x.gid === b.gid); g.name = String(b.name).trim().slice(0, 30) || g.name; return hostView(); },
  "POST /api/host/remove": b => { const g = S.guests.find(x => x.gid === b.gid); if (S.phase === "closed" && g.status === "seated") throw new Error("Nach dem Schließen nicht mehr."); if (S.phase !== "closed") delete S.env[g.role]; g.status = "removed"; g.role = null; g.key = rnd(16); note(`${g.name} entfernt`); return hostView(); },
  "POST /api/host/pin": b => { if (S.phase === "closed") throw new Error("Nach dem Schließen nicht mehr."); const g = S.guests.find(x => x.gid === b.gid), o = S.guests.find(x => x.status === "seated" && x.role === b.role);
    if (!b.role || !G.ROLES[b.role]) throw new Error("Welche Rolle?"); if (o !== g) { delete S.env[g.role]; delete S.env[b.role]; } /* nobody sees the envelope of the guest before */ if (o) o.role = g.role; g.role = b.role; note(`${g.name} ist jetzt ${DE.ROLE[b.role]}${o ? `, ${o.name} ${DE.ROLE[o.role] || "ohne Rolle"}` : ""}`); return hostView(); },
  "POST /api/host/newcode": b => { const g = S.guests.find(x => x.gid === b.gid); g.key = rnd(16); g.code = code4(); note(`${g.name}: neuer Code, altes Gerät abgemeldet`); return hostView(); },
  "POST /api/host/give": b => { // a waiting guest takes over the seat (and role) of another
    const from = S.guests.find(x => x.gid === b.from), to = S.guests.find(x => x.gid === b.to);
    if (from.status !== "seated" || to.status !== "waiting") throw new Error("Nur von einem Platz an einen wartenden Gast.");
    Object.assign(to, { role: from.role, status: "seated" }); Object.assign(from, { role: null, status: "removed", key: rnd(16) }); note(`${to.name} übernimmt den Platz von ${from.name}`); return hostView();
  },
  "POST /api/host/settings": b => { if (b.closeAt !== undefined) S.closeAt = String(b.closeAt).slice(0, 10); if (b.expected !== undefined) S.expected = +b.expected || null; return hostView(); },
  "POST /api/host/noon": () => { S.noon = true; note("Mittag: alle sehen jetzt Stärken und Fähigkeiten, die sie kennen"); return hostView(); },
      "POST /api/host/close": () => { if (S.phase !== "night" && S.phase !== "day") throw new Error("Die Umschläge sind nicht offen."); close(); return hostView(); },
  "POST /api/host/reveal": b => { if (S.phase !== "closed") throw new Error("Erst die Umschläge schließen."); S.reveal = Math.max(0, Math.min(S.chapters.length, S.reveal + (b.step || 1))); return hostView(); },
  "POST /api/host/backup": () => S,
  "POST /api/host/restore": b => { if (!b.state || !Array.isArray(b.state.guests)) throw new Error("Keine gültige Sicherung."); S = { ...b.state, hostPin: S.hostPin }; note("Sicherung wiederhergestellt"); return hostView(); },
  "POST /api/host/reset": b => { if (b.sure !== "NEU") throw new Error("Zum Bestätigen NEU eintippen."); const pin = S.hostPin; S = fresh(); S.hostPin = pin; note("Neues Spiel"); return hostView(); },
};

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
// on the internet: at most 10 wrong host codes or recover attempts per address in 10 minutes
const fails = new Map(), ipOf = req => String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
const blocked = ip => { const f = (fails.get(ip) || []).filter(t => Date.now() - t < 600000); fails.set(ip, f); return f.length >= 10; };
const fail = ip => fails.set(ip, [...(fails.get(ip) || []), Date.now()]);
const server = http.createServer((req, res) => {
  const url = { pathname: req.url.split("?")[0] }, send = (code, obj, type = "application/json; charset=utf-8") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store" }); res.end(typeof obj === "string" ? obj : JSON.stringify(obj)); };
  if (req.method === "GET" && url.pathname === "/rules.md") return send(200, fs.readFileSync(path.join(__dirname, "regeln-de.md"), "utf8"), "text/plain; charset=utf-8");
  if (req.method === "GET" && url.pathname === "/api/screen") return send(200, { phase: S.phase, count: seated().length, sealed: Object.keys(done()).length, of: cast().filter(i => byRole(i)).length, chapters: S.phase === "closed" ? S.chapters.slice(0, S.reveal) : [], total: S.chapters.length, noon: !!S.noon, result: S.phase === "closed" && S.reveal >= S.chapters.length ? { ruler: S.result.ruler, total: S.result.total } : null });
  if (req.method === "GET") {
    const f = { "/": "player.html", "/host": "host.html", "/screen": "screen.html" }[url.pathname] || url.pathname.slice(1);
    const p = path.join(PUB, f.startsWith("fonts/") ? "fonts" : "", path.basename(f)); if (!fs.statSync(p, { throwIfNoEntry: false })?.isFile()) return send(404, "not found", "text/plain");
    res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "text/plain", "cache-control": f.startsWith("fonts/") ? "max-age=86400" : "no-store" }); return res.end(fs.readFileSync(p));
  }
  let body = ""; req.on("data", d => { body += d; if (body.length > 1e6) req.destroy(); });
  req.on("end", () => {
    const h = api[`${req.method} ${url.pathname}`]; if (!h) return send(404, { error: "unbekannt" });
    let b; try { b = JSON.parse(body || "{}"); } catch { return send(400, { error: "kein JSON" }); }
    try {
      let g = null;
      const ip = ipOf(req), guarded = url.pathname.startsWith("/api/host") || url.pathname === "/api/recover";
      if (guarded && blocked(ip)) return send(429, { error: "Zu viele Fehlversuche. Warte 10 Minuten." });
      if (url.pathname.startsWith("/api/host")) { if (String(b.pin) !== S.hostPin) { fail(ip); return send(403, { error: "Falscher Host-Code." }); } }
      else if (!["/api/join", "/api/recover"].includes(url.pathname)) { g = S.guests.find(x => x.key === b.key && x.status !== "removed"); if (!g) return send(401, { error: "Dieses Gerät ist nicht (mehr) angemeldet." }); }
      const out = h(b, g); if (!/\/api\/(me|host)$/.test(url.pathname)) save(); send(200, out);
    } catch (e) { if (e.failed) fail(ipOf(req)); send(400, { error: e.message }); }
  });
});
if (require.main === module) {
  const port = +process.argv[2] || +process.env.PORT || 8080; save();
  server.listen(port, () => console.log(`Winter Ball: http://localhost:${port}  (Host: /host, Host-Code ${S.hostPin})`));
  // a free Render service sleeps after 15 minutes without visitors (and loses the game): it calls itself through its public address every 10 minutes
  const self = process.env.KEEP_AWAKE_URL || process.env.RENDER_EXTERNAL_URL;
  if (self) setInterval(() => fetch(self + "/api/screen").catch(() => { }), 600000).unref();
}
module.exports = { server, api, state: () => S, reset: () => { S = fresh(); } };
