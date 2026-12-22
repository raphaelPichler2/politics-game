// Coalition analyser for the v7 draft: where do the "price" supporters go, given the claimants' promises?
// Static model of the day (no night actions): each supporter with a want backs a claimant that promises it
// (split evenly if several do); followers (Director, Pim, Editor) join the biggest bloc.
// Then: which promise sets are best for each claimant (pure Nash over promise sets)?
// node coalition-v7.js [variant]   variants: base, I, I2, H, IH
const VARIANTS = {
  base: { pres: { fixed: ["treaty", "church"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] },
  I:    { pres: { pick: ["treaty", "church", "elections", "mine"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] },
  I2:   { pres: { pick: ["treaty", "church", "elections"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] },
  H:    { pres: { fixed: ["treaty", "church"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church", "treaty"] },
  X:    { follow: "X", pres: { fixed: ["treaty", "church"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] },
  IX:   { follow: "X", pres: { pick: ["treaty", "church", "elections", "mine"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] },
  IR:   { rivalEM: true, pres: { pick: ["treaty", "church", "elections", "mine"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] },
  IR3:  { rivalEM: true, base: { p: 2, s: 2, g: 3 }, pres: { pick: ["treaty", "church", "elections", "mine"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] },
  I3:   { base: { p: 2, s: 2, g: 3 }, pres: { pick: ["treaty", "church", "elections", "mine"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] },
  IH:   { pres: { pick: ["treaty", "church", "elections", "mine"] }, speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church", "treaty"] },
};
const BASE = { p: 2, s: 2, g: 4 }; // Guard, Speaker herself, the Army
const PRICE = [ // supporter, want, value (strength + their public action)
  ["ambassador", "treaty", 3], ["archbishop", "church", 2], ["kettle", "elections", 3], ["fane", "mine", 3], ["front", "amnesty", 3],
];
// followers join the biggest bloc they can win under: Director never under the Speaker, Pim never under the General
const FOLLOWERS = { base: [["director", 2, "s"], ["pim", 1, "g"], ["editor", 1, null]], X: [["director", 2, "s"], ["pim", 1, "g"], ["editor", 1, "p"]] };
const pairs = (m, V = {}) => { const o = []; for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const p = [m[i], m[j]]; if (!(p.includes("treaty") && p.includes("amnesty")) && !(V.rivalEM && p.includes("elections") && p.includes("mine"))) o.push(p); } return o; };

function analyse(name) {
  const V = VARIANTS[name];
  const opts = { p: V.pres.fixed ? [V.pres.fixed] : pairs(V.pres.pick, V), s: pairs(V.speaker, V), g: pairs(V.general, V) };
  // expected share of each claimant being top (contested supporters split at random, followers join the leader)
  const evalSets = (P, S, G) => {
    const sets = { p: P, s: S, g: G };
    const want = PRICE.map(([id, w, v]) => ({ id, v, c: ["p", "s", "g"].filter(k => sets[k].includes(w) && !(id === "ambassador" && sets[k].includes("amnesty"))) }));
    const contested = want.filter(x => x.c.length > 1);
    const win = { p: 0, s: 0, g: 0 }, tot = { p: 0, s: 0, g: 0 };
    const combos = contested.reduce((a, x) => a.flatMap(c => x.c.map(k => [...c, k])), [[]]);
    for (const combo of combos) {
      const t = { ...(V.base || BASE) };
      want.filter(x => x.c.length === 1).forEach(x => t[x.c[0]] += x.v);
      contested.forEach((x, i) => t[combo[i]] += x.v);
      const pre = { ...t };
      for (const [, v, ex] of FOLLOWERS[V.follow || "base"]) { const k = ["p", "s", "g"].filter(q => q !== ex).reduce((a, b) => pre[b] > pre[a] ? b : a); t[k] += v; }
      const lead = ["p", "s", "g"].reduce((a, b) => t[b] > t[a] ? b : a, "p"); // ties to the President
      for (const k in t) tot[k] += t[k] / combos.length;
      win[lead] += 1 / combos.length;
    }
    return { win, tot };
  };
  // pure Nash: no claimant can raise its win share by changing promises
  const eq = [];
  for (const P of opts.p) for (const S of opts.s) for (const G of opts.g) {
    const r = evalSets(P, S, G);
    const ok = opts.p.every(x => evalSets(x, S, G).win.p <= r.win.p + 1e-9)
      && opts.s.every(x => evalSets(P, x, G).win.s <= r.win.s + 1e-9)
      && opts.g.every(x => evalSets(P, S, x).win.g <= r.win.g + 1e-9);
    if (ok) eq.push({ P, S, G, ...r });
  }
  // average over all promise combinations (a "random table")
  let avg = { p: 0, s: 0, g: 0 }, n = 0;
  for (const P of opts.p) for (const S of opts.s) for (const G of opts.g) { const r = evalSets(P, S, G); for (const k in avg) avg[k] += r.win[k]; n++; }
  for (const k in avg) avg[k] = +(avg[k] / n).toFixed(2);
  return { name, avgWin: avg, equilibria: eq.length, sample: eq.slice(0, 6).map(e => `P[${e.P}] S[${e.S}] G[${e.G}] -> win p${e.win.p.toFixed(2)} s${e.win.s.toFixed(2)} g${e.win.g.toFixed(2)}`) };
}
const names = process.argv[2] ? [process.argv[2]] : Object.keys(VARIANTS);
for (const v of names) { const r = analyse(v); console.log(`\n== ${r.name}: random-table win share ${JSON.stringify(r.avgWin)}, ${r.equilibria} equilibria`); r.sample.forEach(s => console.log("  " + s)); }
module.exports = { analyse, VARIANTS };
