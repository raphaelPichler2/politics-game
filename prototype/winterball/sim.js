// v4 random-play sanity checks: win rates, winners per game, and how often each action is the ONLY winning choice.
const G = require("./engine.js");
const pick = a => a[Math.floor(Math.random() * a.length)];
function promises(n, id) {
  for (;;) { const p = [...G.MENUS[id]].sort(() => Math.random() - .5).slice(0, n);
    if (!G.RIVALS.some(([a, b]) => p.includes(a) && p.includes(b))) return p; }
}
function target(id, act) {
  const t = G.TARGET[act];
  if (t === "guest") return pick(G.IDS.filter(x => x !== id));
  if (t === "senator") return pick(G.SENATORS.filter(x => x !== id));
  if (t === "power") return pick(G.ORDER);
  if (t === "secret") return pick(G.START_SECRETS[id]);
}
function env(id, W, act, keep) {
  const r = G.ROLES[id], e = keep ? { back: keep.back, vote: keep.vote, wrenBack: keep.wrenBack } : { back: r.claim && Math.random() < .75 ? r.claim : pick(G.ORDER) };
  e.act = act || pick(G.ACTIONS[id].concat(id === W ? G.ACTIONS.wren : [])); e.target = target(id, e.act);
  if (r.senate && !keep) e.vote = pick(["yes", "no"]);
  if (["p", "s", "g"].includes(r.claim)) { const n = G.promiseCount(id, e); e.promises = keep && keep.promises.length === n ? keep.promises : promises(n, id); }
  if (id === W && !keep) e.wrenBack = Math.random() < .5 ? "f" : pick(G.ORDER);
  return e;
}
const N = +process.argv[2] || 20000, wins = {}, rulers = {}, uniq = {}; let winners = 0;
for (let i = 0; i < N; i++) {
  const W = pick(G.COVERS), g = { wren: W, env: {} };
  for (const id of G.IDS) g.env[id] = env(id, W);
  const r = G.resolve(g); rulers[r.ruler] = (rulers[r.ruler] || 0) + 1;
  for (const id of G.IDS) if (r.win[id]) { const k = id === W ? "wren" : id; wins[k] = (wins[k] || 0) + 1; winners++; }
  const id = pick(G.IDS), opts = G.ACTIONS[id];
  const res = opts.map(a => { const g2 = JSON.parse(JSON.stringify(g)); g2.env[id] = env(id, W, a, g.env[id]); return G.resolve(g2).win[id]; });
  if (res.filter(Boolean).length === 1) { const a = opts[res.indexOf(true)]; (uniq[id] = uniq[id] || {})[a] = (uniq[id][a] || 0) + 1; }
}
console.log("rulers:", rulers);
console.log("win rate:", Object.fromEntries(Object.entries(wins).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, (100 * v / N).toFixed(0) + "%"])));
console.log("avg winners:", (winners / N).toFixed(2));
for (const id of G.IDS) console.log("  only-winning action", id.padEnd(11), JSON.stringify(uniq[id] || {}));
