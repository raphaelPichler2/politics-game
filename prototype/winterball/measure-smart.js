// What happens if everybody plays well? node measure-smart.js <guests 16-24> [seatings] [seed]
// For each random seating, every guest keeps choosing the best answer to what the others did in the last rounds (fictitious play).
// They know who sits where, all abilities and roughly what the others tend to do: more than real guests do. No lying about seats.
// A secret can be published by a camp if one of its members knows it from the start, or else with chance TALK (somebody told them).
const G = require("./engine-42.js"), N = +process.argv[2] || 16, GAMES = +process.argv[3] || 40, TALK = +(process.env.TALK || .35), ROUNDS = 14, LAST = 7, SAMPLES = 8;
let seed = +process.argv[4] || 1; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(R() * a.length)], mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
if (process.env.DOCTOR) G.ROLES.doctor.str = +process.env.DOCTOR; // try another strength
const extra = N - 18, cast = G.castOf({ extra }), S = G.secretsOf(cast), C = G.CAMPS, k = G.promisesFor({ extra }), F = cast.filter(i => !G.ROLES[i].team), want = i => i === "doctor" ? "hospital" : G.ROLES[i].wants;
const FRIEND = ["protect", "help", "double", "release", "photo", "heal", "deliver"], FOE = ["arrest", "knife", "silence", "wine", "pact"];
function seating() { for (;;) { const seat = {}, wrote = { p: [], s: [], g: [] }; for (const i of mix(F)) { const o = C.filter(c => wrote[c].length < k && G.MENUS[c].includes(want(i)) && !(i === "ambassador" && seat.banker === c) && !(i === "banker" && seat.ambassador === c)); if (o.length) { seat[i] = pick(o); wrote[seat[i]].push(want(i)); } }
  for (const c of C) for (const x of mix(G.MENUS[c].filter(x => cast.some(i => want(i) === x || (i === "doctor" && x === "pardon"))))) if (wrote[c].length < k && !wrote[c].includes(x)) wrote[c].push(x); return { seat, wrote }; } }
function options(i, camp, knows) { const c = camp(i), others = cast.filter(x => x !== i), o = [{ act: "none" }]; if (c === "r") return o;
  for (const a of G.ACTIONS[i]) { if (["twoface", "scandal", "extra", "arm", "cross"].includes(a)) continue;
    if (FRIEND.includes(a)) for (const t of others.filter(x => camp(x) === c)) o.push({ act: a, target: t });
    else if (FOE.includes(a)) for (const t of others.filter(x => camp(x) !== c && camp(x) !== "r" && (a !== "wine" || G.WINEABLE.includes(x)))) o.push({ act: a, target: t });
    else if (a === "tap" || a === "verdict") for (const t of others) o.push({ act: a, target: t });
    else if (a === "sermon") for (const t of cast.filter(x => camp(x) === c)) o.push({ act: a, target: t });
    else if (a === "publish") { for (const s of knows[c]) if (camp(S[s].about) !== c) o.push({ act: a, target: S[s].about, charge: S[s].charge }); o.push({ act: a, target: "?", charge: "rebel" }); }
    else if (a === "blackmail") for (const v of ["yes", "no"]) o.push({ act: a, vote: v }); else if (a === "guard") for (const g of [1, 2]) o.push({ act: a, group: g }); else if (a === "bet") for (let n = 6; n < 20; n++) o.push({ act: a, bet: n }); else o.push({ act: a }); }
  return G.ROLES[i].votes ? o.flatMap(x => x.act === "none" ? [] : ["yes", "no"].map(v => ({ ...x, vote: v }))) : o; }
const st = { acts: {}, win: {}, sat: {}, out: {}, rule: {}, removed: 0, apart: 0, n: 0, secrets: {}, zero: {}, rebels: 0, docIn: 0, solo: 0, hitPool: 0 };
for (let g = 0; g < GAMES; g++) {
  const { seat, wrote } = seating(), camp = i => G.ROLES[i].team || seat[i] || "r", knows = { p: [], s: [], g: [] };
  for (const [s, x] of Object.entries(S)) if (!x.fake && s !== "identity") for (const c of C) if (x.knows.some(i => camp(i) === c) || R() < TALK) knows[c].push(s);
  const base = {}, opt = {}, hist = {}; for (const i of cast) { base[i] = { ...(G.ROLES[i].team ? { promises: G.LEADER[camp(i)] === i ? wrote[camp(i)].slice(0, -1) : wrote[camp(i)].slice(-1) } : { back: camp(i), number: 99 }), ...(G.ROLES[i].votes ? { vote: camp(i) === "s" ? "yes" : "no" } : {}) }; opt[i] = options(i, camp, knows); hist[i] = [pick(opt[i])]; }
  let totals = [10];
  const real = (i, e) => { const x = { ...base[i], ...e }; if (x.target === "?") x.target = pick(F.filter(f => f !== i)); if (camp(i) === "r" || i === "doctor") x.number = pick(totals); return x; };
  const draw = () => Object.fromEntries(cast.map(i => [i, real(i, pick(hist[i].slice(-LAST)))])), play = env => G.resolve({ env, extra });
  const lead = (r, c) => C.includes(c) ? r.total[c] - Math.max(...C.filter(x => x !== c).map(x => r.total[x])) : 0;
  const tot = {}; for (const c of C) tot[c] = [];
  for (let t = 0; t < ROUNDS; t++) { const envs = Array.from({ length: SAMPLES }, draw), now = {};
    for (const i of cast) { let best = null, bv = -1e9; for (const o of opt[i]) { let v = 0; for (const e of envs) { const r = play({ ...e, [i]: real(i, o) }); v += (r.win[i] ? 1 : 0) + .04 * Math.max(-8, Math.min(8, lead(r, camp(i)))); } if (v > bv + 1e-9 || (Math.abs(v - bv) < 1e-9 && R() < .5)) { bv = v; best = o; } } now[i] = best; }
    for (const i of cast) hist[i].push(now[i]);
    const dc = camp("doctor"); totals = Array.from({ length: 10 }, () => { const r = play(draw()); return r.total[dc !== "r" ? dc : C.includes(r.ruler) ? r.ruler : r.rank[0]]; }); }
  // how well could the rebels guess? "team": the Doctor knows exactly what her own team does, not the others; "solo": a guest outside knows only habits
  const top = (list, into) => { const m = {}; for (const [n, ok] of list) if (ok) m[n] = (m[n] || 0) + 1; const v = Object.values(m).sort((x, y) => y - x); for (let j = 1; j <= 4; j++) into[j] = (into[j] || 0) + v.slice(0, j).reduce((x, y) => x + y, 0) / list.length; into.near = (into.near || 0) + Math.max(0, ...Object.keys(m).map(n => (m[+n - 1] || 0) + (m[n] || 0) + (m[+n + 1] || 0))) / list.length; into.rule = (into.rule || 0) + list.filter(x => x[1]).length / list.length; into.n = (into.n || 0) + 1; };
  const cs = {}; for (let t = 0; t < 4; t++) { const mine = draw(), res = Array.from({ length: 30 }, () => { const e = draw(); for (const i of cast) if (camp(i) === camp("doctor")) e[i] = mine[i]; return play(e); }); if (camp("doctor") !== "r") top(res.map(r => [r.total[camp("doctor")], r.ruler === camp("doctor")]), st.team ??= {}); }
  { const res = Array.from({ length: 60 }, () => play(draw())); top(res.map(r => [C.includes(r.ruler) ? r.total[r.ruler] : -1, C.includes(r.ruler)]), st.soloBest ??= {}); for (const r of res) cs[r.ruler] = (cs[r.ruler] || 0) + 1 / 60; const m = Math.max(...Object.values(cs)); st.sure ??= {}; const b = m > .9 ? "over90" : m > .75 ? "75to90" : m > .5 ? "50to75" : "open"; st.sure[b] = (st.sure[b] || 0) + 1; }
  const rec = { seat: { ...seat }, win: { p: 0, s: 0, g: 0 }, lead: { p: 0, s: 0, g: 0 } }; (st.games ??= []).push(rec); // who sat where and how it went: who is worth having, and together with whom
  for (let t = 0; t < 30; t++) { const env = draw(), r = play(env); st.n++; for (const c of C) { rec.win[c] += r.win[G.LEADER[c]] / 30; rec.lead[c] += lead(r, c) / 30; }
    for (const i of cast) if (env[i].target && camp(i) !== "r") { const q = (st.aim ??= {})[i + " " + env[i].act] ??= {}; q[env[i].target] = (q[env[i].target] || 0) + 1; } st.rule[r.rebels.takes ? "rebels" : r.ruler] = (st.rule[r.rebels.takes ? "rebels" : r.ruler] || 0) + 1; st.removed += r.removed; st.apart += r.total[r.rank[0]] - r.total[r.rank[1]];
    if (r.rebels.inTeam) { const c = r.rebels.inTeam, w = st.withDoc ??= { n: 0, top: 0, win: 0, other: 0 }; w.n++; w.top += r.ruler === c; w.win += r.win[G.LEADER[c]]; w.other += C.filter(x => x !== c && r.win[G.LEADER[x]]).length / 2; st.docIn++; } // her camp: strongest, really wins; the average other camp if (r.rebels.takes) st.hitPool++; for (const s of r.out) st.secrets[s] = (st.secrets[s] || 0) + 1;
    for (const i of cast) { const q = st.acts[i] ??= {}, a = env[i].act === "publish" && env[i].charge === "rebel" ? "raten" : env[i].act; if (camp(i) !== "r") q[a] = (q[a] || 0) + 1; const b = camp(i) === "r" ? st.out : st.sat; (b[i] ??= [0, 0])[0]++; if (r.win[i]) b[i][1]++; if (camp(i) !== "r" && r.detail[i].n <= 0) st.zero[i] = (st.zero[i] || 0) + 1; } } }
console.log(JSON.stringify(st));
