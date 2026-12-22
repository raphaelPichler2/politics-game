// Random-envelope check for engine-v7.js: no crashes, and rough win rates per role.
// node sim-v7.js [games]
const G = require("./engine-v7.js");
const n = +process.argv[2] || 20000;
const pick = a => a[Math.floor(Math.random() * a.length)];
const wins = Object.fromEntries(G.IDS.map(id => [id, 0])), rulers = { p: 0, s: 0, g: 0, f: 0, none: 0 };
let imp = 0, war = 0, winners = 0;
for (let i = 0; i < n; i++) {
  const W = pick(G.COVERS), env = {}, apps = JSON.parse(JSON.stringify(G.START_FILES));
  for (const id of G.IDS) {
    const acts = G.ACTIONS[id].concat(id === W ? G.ACTIONS.wren : []);
    const e = { back: pick(["p", "s", "g"]), act: pick(acts) };
    const tt = G.TARGET[e.act];
    if (tt === "guest") e.target = pick(G.IDS.filter(x => x !== id));
    if (tt === "secret") { const own = apps[id].filter(s => G.SECRETS[s]); if (!own.length || e.act === "burn") e.target = pick(Object.keys(G.SECRETS)); else e.target = pick(own); if (G.PUBLISH.includes(e.act) && !own.length) { e.act = acts.find(a => !G.PUBLISH.includes(a)); delete e.target; if (G.TARGET[e.act] === "guest") e.target = pick(G.IDS.filter(x => x !== id)); } }
    if (G.ROLES[id].senate) e.vote = pick(["yes", "no"]);
    if (id === "president") { let p; do { p = [pick(G.MENUS.president), pick(G.MENUS.president)]; } while (p[0] === p[1] || (p.includes("elections") && p.includes("mine")) || (p.includes("treaty") && p.includes("church"))); if (e.act === "generosity") { let x; do { x = pick(G.PLEDGES); } while (p.includes(x) || (x === "elections" && p.includes("mine")) || (x === "mine" && p.includes("elections")) || (x === "treaty" && p.includes("church")) || (x === "church" && p.includes("treaty"))); p.push(x); } e.promises = p; }
    if (id === "speaker" || id === "general") { let p; do { p = [pick(G.MENUS[id]), pick(G.MENUS[id])]; } while (p[0] === p[1] || (p.includes("treaty") && p.includes("amnesty")) || (p.includes("elections") && p.includes("mine")) || (p.includes("treaty") && p.includes("church"))); e.promises = p; }
    if (id === W) e.wrenBack = pick(["p", "s", "g", "f"]);
    env[id] = e;
  }
  const r = G.resolve({ wren: W, env, apps });
  rulers[r.ruler || "none"]++; if (r.impeached) imp++; if (r.civilWar) war++;
  for (const id of G.IDS) if (r.win[id]) { wins[id]++; winners++; }
}
const pct = x => (100 * x / n).toFixed(1) + "%";
console.log(`${n} random games. Rulers:`, Object.fromEntries(Object.entries(rulers).map(([k, v]) => [k, pct(v)])), `impeached ${pct(imp)}, civil war ${pct(war)}, avg winners ${(winners / n).toFixed(2)}`);
console.log("Win rates:", Object.fromEntries(Object.entries(wins).map(([k, v]) => [k, pct(v)])));
