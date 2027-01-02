// How much is each guest worth to their team? node measure-roles.js <engine 41|42> <guests 16-24> [nights] [seed]
// Half-random nights: what guests do follows how often they did it in 46 played test games (versions 30 to 40), secrets come out about as often
// as there (General 65%, President 37%, Director 30% of the nights). For every guest who sits in a team, the night is counted again with and
// without them. Unit: points of distance between the own camp and the strongest other one. A rough model: no talking, no bluffing.
const V = process.argv[2] || "42", N = +process.argv[3] || 16, NIGHTS = +process.argv[4] || 1000, G = require(`./engine-${V}.js`);
let seed = +process.argv[5] || 1; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(R() * a.length)], mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// try other values: TRY="ambassador=2,banker=1,mine:plus1>plus2"
for (const t of (process.env.TRY || "").split(",").filter(Boolean)) { const m = /^(\w+)=(\d)$/.exec(t), q = /^(\w+):(\w+)>(\w+)$/.exec(t); if (m) G.ROLES[m[1]].str = +m[2]; else if (q) G.ACTIONS[q[1]] = G.ACTIONS[q[1]].map(x => x === q[2] ? q[3] : x); else throw new Error("TRY: " + t); }
const extra = N - 18, cast = G.castOf({ extra }), k = G.promisesFor({ extra }), S = G.secretsOf(cast), F = cast.filter(i => !G.ROLES[i].team);
const PRIOR = { speaker: { publish: 9, plus1: 1 }, docker: { publish: 7, tax: 2, strike: .3 }, partner: { double: 6, extra: 3, protect: 1 }, president: { extra: 6, arrest: 2, convince: 2 }, general: { silence: 6, arrest: 2, defend: 1 }, second: { protect: 5, silence: 2, publish: 1 } };
const OUT = { massacre: .85, dying: .6, payroll: .5, debt: .1, identity: .08, embezzled: .35, fakephoto: .25, spy: .25, bribe: .25, affair: .1 }; // chance that somebody able to publish knows it
const KIND = { friend: ["protect", "help", "double", "sermon", "release", "photo", "heal", "deliver"], foe: ["arrest", "knife", "silence", "wine", "steal", "pact"], any: ["tap"], secret: ["verdict"] };
const kind = a => Object.keys(KIND).find(x => KIND[x].includes(a));
function night() {
  const env = {}, wrote = { p: [], s: [], g: [] }, free = new Set(F.map(i => i === "doctor" ? "hospital" : G.ROLES[i].wants));
  const menu = c => G.MENUS[c].filter(x => free.has(x) || F.some(i => (i === "doctor" ? "hospital" : G.ROLES[i].wants) === x));
  for (let i = 0; i < k; i++) for (const c of mix(["p", "s", "g"])) { const ok = x => !G.RIVALS?.includes(x) || !wrote[c].some(y => G.RIVALS.includes(y)), m = menu(c).filter(x => !wrote[c].includes(x) && ok(x)), good = m.filter(x => free.has(x)), x = pick(good.length && R() > .12 ? good : m); wrote[c].push(x); free.delete(x); }
  for (const i of cast) { const w = i === "doctor" ? "hospital" : G.ROLES[i].wants, o = ["p", "s", "g"].filter(c => wrote[c].includes(w)); env[i] = G.ROLES[i].team ? {} : { back: o.length ? pick(o) : "n", number: 99 }; }
  const camp = i => G.ROLES[i].team || env[i].back, known = Object.keys(S).filter(x => R() < (OUT[x] ?? .2));
  const pool = (i, a) => { const c = camp(i), o = cast.filter(x => x !== i), t = kind(a); return t === "friend" ? o.filter(x => camp(x) === c) : t === "foe" ? o.filter(x => camp(x) !== c && camp(x) !== "n" && (a !== "wine" || G.WINEABLE.includes(x))) : t === "secret" ? o.filter(x => Object.values(S).some(s => s.about === x && !s.fake)) : o; };
  const fill = (i, a) => { const e = { act: a }, c = camp(i), p = pool(i, a); if (kind(a)) { if (!p.length) return null; e.target = pick(p); }
    if (a === "publish") { const t = known.filter(x => camp(S[x].about) !== c && S[x].about !== i); if (!t.length) return null; const s = S[pick(t)]; e.target = s.about; e.charge = s.charge; }
    if (a === "extra") { const m = menu("p").filter(x => !wrote.p.includes(x) && (!G.RIVALS?.includes(x) || !wrote.p.some(y => G.RIVALS.includes(y)))); if (!m.length) return null; e.target = pick(m); }
    if (a === "blackmail") e.vote = c === "s" ? "yes" : c === "p" ? "no" : pick(["yes", "no"]); if (a === "guard") e.group = pick([1, 2]); if (a === "bet") e.bet = 6 + Math.floor(R() * 9); if (a === "cross") e.cross = 10; if (a === "arm") e.number = 99;
    if (a === "twoface") return null; return e; };
  for (const [c, l] of Object.entries(G.LEADER)) { env[l].promises = G.RIGHT ? wrote[c].slice(0, -1) : wrote[c]; if (G.RIGHT) env[G.RIGHT[c]].promises = wrote[c].slice(-1); }
  for (const i of cast) { if (G.ROLES[i].votes) env[i].vote = camp(i) === "p" ? "no" : camp(i) === "s" ? "yes" : pick(["yes", "no"]);
    if (camp(i) === "n") { env[i].act = "none"; continue; }
    const w = PRIOR[i] && Object.fromEntries(Object.entries(PRIOR[i]).filter(([a]) => G.ACTIONS[i].includes(a))), acts = w ? Object.entries(w).flatMap(([a, x]) => Array(Math.ceil(x * 10)).fill(a)) : G.ACTIONS[i];
    let e = null; for (let t = 0; t < 6 && !e; t++) e = fill(i, pick(acts)); Object.assign(env[i], e || { act: "none" }); }
  return { g: { env, extra }, camp, pool, fill };
}
const C = ["p", "s", "g"], lead = (r, c) => r.total[c] - Math.max(...C.filter(x => x !== c).map(x => r.total[x]));
const A = {}, outs = {}, rule = {}; let n = 0, skipped = 0;
while (n < NIGHTS) {
  const { g, camp, pool, fill } = night(); let r; try { r = G.resolve(g); } catch (e) { if (++skipped > NIGHTS) throw e; continue; } n++;
  for (const o of r.out) outs[o] = (outs[o] || 0) + 1; rule[r.ruler] = (rule[r.ruler] || 0) + 1;
  const run = (i, e, str) => G.resolve({ ...g, env: { ...g.env, [i]: e }, ...(str === undefined ? {} : { str: { [i]: str } }) });
  for (const i of F) { const c = camp(i); if (c === "n") continue; const a = A[i] ??= { n: 0, str: 0, vote: 0, sit: 0, acts: {} }, own = g.env[i], keep = { back: own.back, number: own.number, ...(own.vote ? { vote: own.vote } : {}) };
    const idle = run(i, { ...keep, act: "none" }), base = lead(idle, c), gone = run(i, { ...keep, act: "none" }, 0); a.n++; a.str += base - lead(gone, c); // not clean for the General's massacre etc.: only guests are measured
    if (own.vote) { const other = run(i, { ...keep, act: "none", vote: own.vote === "yes" ? "no" : "yes" }); a.vote += (c === "g" ? Math.abs(base - lead(other, c)) : base - lead(other, c)) / 2; }
    let top = 0; for (const x of G.ACTIONS[i]) { if (["arm", "cross", "bet"].includes(x)) continue; const e1 = fill(i, x), q = a.acts[x] ??= { n: 0, plain: 0, good: 0 }; q.n++; if (!e1) continue;
      const val = e => lead(run(i, { ...keep, ...e }), c) - base, v1 = val(e1); q.plain += v1;
      let best = v1; if (kind(x) || x === "publish") for (let t = 0; t < 2; t++) { const e2 = fill(i, x); if (e2) best = Math.max(best, val(e2)); } q.good += best; top = Math.max(top, best); } a.sit += top; } // good: the best of three guesses; sit: the action that fits tonight
}
const out = Object.fromEntries(Object.entries(A).map(([i, a]) => { const acts = Object.fromEntries(Object.entries(a.acts).map(([x, q]) => [x, [q.plain / q.n, q.good / q.n]])), b = j => Math.max(0, ...Object.values(acts).map(v => v[j])); return [i, { base: G.ROLES[i].str, n: a.n, str: a.str / a.n, vote: a.vote / a.n, acts, plain: (a.str + a.vote) / a.n + b(0), good: (a.str + a.vote) / a.n + a.sit / a.n }]; }));
console.log(JSON.stringify({ V, N, nights: n, skipped, outs: Object.fromEntries(Object.entries(outs).map(([o, x]) => [o, +(x / n).toFixed(2)])), rule, out }));
