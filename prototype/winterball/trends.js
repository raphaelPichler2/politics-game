// Trends over all archived live games of one version. node trends.js 22
const fs = require("fs"), path = require("path"), V = process.argv[2] || "22", G = require(`./engine-${V}.js`), D = path.join(__dirname, "../../playtest");
const games = fs.readdirSync(D).filter(f => new RegExp(`^live${V}-\\d+$`).test(f) && fs.existsSync(path.join(D, f, "game.json"))).sort((a, b) => +a.split("-")[1] - +b.split("-")[1]).map(f => ({ k: f.split("-")[1], g: JSON.parse(fs.readFileSync(path.join(D, f, "game.json"))) }));
const n = games.length, win = Object.fromEntries(G.IDS.map(i => [i, 0])), rule = {}, acts = {}, backs = {}, wrote = { p: {}, s: {}, g: {} }, inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
// how many single changes to one envelope would give another ruler, and by whom
function flips(g, ruler) {
  const by = {}; let all = 0;
  for (const id of G.IDS) {
    const e = g.env[id], seen = new Set([JSON.stringify(e)]), alt = [];
    for (const act of [...G.ACTIONS[id], "none"]) {
      if (act === "publish" || (act === "bless" && V === "21")) { for (const s of Object.values(G.SECRETS)) alt.push({ ...e, act, target: s.about, charge: s.charge }); continue; }
      for (const target of act === "extra" ? G.MENUS.p : (G.ANY_GUEST || G.NEEDS_GUEST).includes(act) ? G.IDS : [e.target]) alt.push({ ...e, act, target });
    }
    if (!G.ROLES[id].team) for (const back of "psg") alt.push({ ...e, back });
    if (G.ROLES[id].votes) alt.push({ ...e, vote: e.vote === "yes" ? "no" : "yes" });
    for (const x of alt) { const k = JSON.stringify(x); if (seen.has(k)) continue; seen.add(k); try { const r = G.resolve({ env: { ...g.env, [id]: x } }); all++; if (r.ruler !== ruler) inc(by, id); } catch {} }
  }
  return { all, by };
}
for (const { k, g } of games) {
  const r = G.resolve(g), f = flips(g, r.ruler); inc(rule, r.ruler);
  for (const i of G.IDS) { if (r.win[i]) win[i]++; inc(acts[i] = acts[i] || {}, g.env[i].act || "none"); if (g.env[i].back) inc(backs[i] = backs[i] || {}, g.env[i].back); }
  for (const c of G.CAMPS) for (const p of r.promises[c]) inc(wrote[c], p);
  console.log(`game ${k}: P ${r.total.p} S ${r.total.s} G ${r.total.g}${r.coup ? " R " + r.total.r : ""} -> ${r.ruler} | removed ${r.removed} | out: ${r.out.join(",") || "-"} | wrong: ${r.wrong.map(i => `${i}(${g.env[i].target} ${g.env[i].charge})`).join(",") || "-"} | winners ${G.IDS.filter(i => r.win[i]).length} | flips ${Object.values(f.by).reduce((a, b) => a + b, 0)}/${f.all} by ${Object.keys(f.by).join(",") || "nobody"}`);
}
const list = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a} ${b}`).join(", ");
console.log(`\n${n} games. rules: ${list(rule)}\nwins: ${list(win)}\npromises: ${G.CAMPS.map(c => `${c}: ${list(wrote[c])}`).join(" | ")}`);
for (const i of G.IDS) console.log(`${i}: ${list(acts[i])}${backs[i] ? " | backs " + list(backs[i]) : ""}`);
