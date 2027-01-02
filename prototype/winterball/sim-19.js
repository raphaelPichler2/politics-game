// Random checks for engine-19.js. FORGE=0 switches forgeries off, LOANS=0 bans Loans.
// node sim-19.js full [n]      : full table (18), 17 (no Vey), 16 (no flex)
// node sim-19.js pairs [n]     : every pair of empty chairs from 18 (153 pairs), n random games each
const G = require("./engine-19.js");
const mode = process.argv[2] || "full", n = +process.argv[3] || 5000;
const pick = a => a[Math.floor(Math.random() * a.length)];

function randomPromises(pw, k) {
  for (;;) {
    const p = [];
    while (p.length < 3) { const x = pick(G.MENUS[pw]); if (!p.includes(x)) p.push(x); }
    if (k === 4) { let x; do { x = pick(G.PLEDGES); } while (p.includes(x)); p.push(x); }
    if (G.okPromises(pw, p, k === 4)) return p;
  }
}
function randomGame(present, W) {
  const C = G.claimants(present), env = {}, apps = JSON.parse(JSON.stringify(G.START_FILES));
  // The Archivist gets up to 3 forgeries into random apps; every holder passes one on half the time.
  const forgeries = {};
  if (present.includes("archivist") && process.env.FORGE !== "0") for (const x of ["x1", "x2", "x3"]) {
    const eff = pick(["nobody", "nobody", "vote"]), about = pick(eff === "vote" ? G.IDS.filter(i => G.ROLES[i].senate) : G.IDS);
    forgeries[x] = { t: "forged " + x, about, eff }; apps.archivist.push(x);
    let to = pick(present.filter(i => i !== "archivist"));
    do { if (!apps[to].includes(x)) apps[to].push(x); to = pick(present); } while (Math.random() < 0.5);
  }
  for (const id of present) {
    const acts = G.ACTIONS[id].concat(id === W ? G.ACTIONS.wren : []).filter(a => !(a === "authenticate" && !Object.keys(forgeries).length) && !(a === "loans" && process.env.LOANS === "0"));
    // plausible play (pure random made claimants back rivals 2/3 of the time): claimants back themselves,
    // seconds their camp 60%, price supporters a claimant who promised their pledge (decided after promises, below)
    const camp = Object.keys(C).find(k => C[k] === id) || G.ROLES[id].second;
    const e = { back: camp && (C[camp] === id || Math.random() < 0.6) ? camp : pick(["p", "s", "g"]), act: pick(acts) };
    const tt = G.TARGET[e.act];
    if (tt === "guest") e.target = pick(present.filter(x => x !== id));
    if (tt === "senator") e.target = pick(G.IDS.filter(x => G.ROLES[x].senate && x !== id));
    if (tt === "claimant") e.target = pick(["p", "s", "g"]);
    if (tt === "three") e.targets = present.filter(x => x !== id).sort(() => Math.random() - 0.5).slice(0, 3);
    if (e.act === "authenticate") e.target = pick(Object.keys(forgeries));
    else if (tt === "secret") e.target = G.PUBLISH.includes(e.act) ? pick(apps[id]) : pick(Object.keys(G.SECRETS));
    if (G.ROLES[id].senate) e.vote = pick(["yes", "no"]);
    const pw = Object.keys(C).find(k => C[k] === id) || (id === "colonel" && e.act === "baton" ? "g" : null);
    if (pw) e.promises = randomPromises(pw, id === "president" && e.act === "generosity" ? 4 : 3);
    if (id === W) e.wrenBack = pick(["p", "s", "g", "f"]);
    env[id] = e;
  }
  for (const id of present) {
    const w = G.WANTS[id]; if (!w || Object.values(C).includes(id)) continue;
    const ok = ["p", "s", "g"].filter(pw => C[pw] && (env[C[pw]].promises || []).includes(w));
    if (ok.length && Math.random() < 0.8) env[id].back = pick(ok);
  }
  return { wren: W, present, env, apps, forgeries };
}
function run(present, games) {
  const wins = Object.fromEntries(present.map(id => [id, 0])), rulers = { p: 0, s: 0, g: 0, f: 0, none: 0 };
  let winners = 0, imp = 0, disg = 0;
  for (let i = 0; i < games; i++) {
    const covers = G.COVERS.filter(c => present.includes(c));
    const r = G.resolve(randomGame(present, pick(covers.length ? covers : G.COVERS)));
    rulers[r.ruler || "none"]++; if (r.impeached) imp++; if (r.disgraced.length) disg++;
    for (const id of present) if (r.win[id]) { wins[id]++; winners++; }
  }
  return { wins, rulers, winners: winners / games, imp: imp / games, disg: disg / games };
}
const pct = (x, t) => (100 * x / t).toFixed(1) + "%";

if (mode === "full") {
  for (const [label, present] of [["18", G.IDS], ["17 (no Vey)", G.IDS.filter(x => x !== "vey")], ["16 (no flex)", G.IDS.filter(x => G.ROLES[x].tier !== "flex")]]) {
    const r = run(present, n);
    console.log(`\n${label}: rulers`, Object.fromEntries(Object.entries(r.rulers).map(([k, v]) => [k, pct(v, n)])), `impeached ${pct(r.imp, 1)}, avg winners ${r.winners.toFixed(2)}, someone disgraced ${pct(r.disg, 1)}`);
    console.log("  win rates:", Object.entries(r.wins).map(([k, v]) => `${k} ${pct(v, n)}`).join(", "));
  }
} else {
  // Every pair of cancellations: flag roles whose win rate collapses, and claim shares that swing.
  const base = run(G.IDS, n * 4);
  const baseRate = Object.fromEntries(G.IDS.map(id => [id, base.wins[id] / (n * 4)]));
  const shareBase = Object.fromEntries(Object.entries(base.rulers).map(([k, v]) => [k, v / (n * 4)]));
  const flags = [], worst = {};
  let pairs = 0;
  for (let a = 0; a < G.IDS.length; a++) for (let b = a + 1; b < G.IDS.length; b++) {
    pairs++;
    const gone = [G.IDS[a], G.IDS[b]], present = G.IDS.filter(x => !gone.includes(x));
    const r = run(present, n);
    for (const id of present) {
      const rate = r.wins[id] / n, drop = rate - baseRate[id];
      if (!worst[id] || drop < worst[id].drop) worst[id] = { drop, rate, gone: gone.join("+") };
      if (rate === 0) flags.push(`${gone.join("+")}: ${id} can never win`);
    }
    for (const pw of ["p", "s", "g"]) { const sh = r.rulers[pw] / n; if (Math.abs(sh - shareBase[pw]) > 0.12) flags.push(`${gone.join("+")}: ${pw} rules ${pct(sh, 1)} (base ${pct(shareBase[pw], 1)})`); }
  }
  console.log(`${pairs} pairs x ${n} games. Base rulers:`, Object.fromEntries(Object.entries(shareBase).map(([k, v]) => [k, pct(v, 1)])));
  console.log("Base win rates:", G.IDS.map(id => `${id} ${pct(baseRate[id], 1)}`).join(", "));
  console.log("\nWorst pair per role (win rate then):");
  for (const id of G.IDS) console.log(`  ${id.padEnd(11)} ${pct(baseRate[id], 1).padStart(6)} -> ${pct(worst[id].rate, 1).padStart(6)} when ${worst[id].gone} cancel`);
  console.log(`\nFlags (${flags.length}):\n  ` + (flags.slice(0, 60).join("\n  ") || "none"));
}
