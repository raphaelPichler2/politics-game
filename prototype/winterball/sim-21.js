// Random but plausible games for engine-21.js. node sim-21.js [games]
// The probabilities below are guesses about how people play, not measurements.
const G = require("./engine-21.js"), n = +process.argv[2] || 40000;
let FAKE = .15; // how often a publisher without a secret accuses somebody wrongly
const R = Math.random, chance = p => R() < p, pick = a => a[Math.floor(R() * a.length)], shuffle = a => a.map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const sets = c => { const o = [], m = G.MENUS[c]; for (let i = 0; i < 1 << m.length; i++) { const s = m.filter((_, j) => i >> j & 1); if (s.length === 3) o.push(s); } return o; };
const ALL = Object.fromEntries(G.CAMPS.map(c => [c, sets(c)]));
const str = w => { const id = G.IDS.find(i => G.ROLES[i].wants === w); return id ? G.ROLES[id].str : 0; };
const promises = c => { const a = ALL[c]; let best = pick(a); const other = pick(a), v = s => s.reduce((t, x) => t + str(x), 0); return v(other) > v(best) ? other : best; };
const PUBLISHERS = G.IDS.filter(i => G.ACTIONS[i].includes("publish"));

function randomGame() {
  const env = Object.fromEntries(G.IDS.map(i => [i, { act: "none" }])), apps = Object.fromEntries(G.IDS.map(i => [i, Object.keys(G.SECRETS).filter(s => [G.SECRETS[s].about, G.SECRETS[s].knows].includes(i))]));
  const give = (s, to) => { (apps[to] = apps[to] || []).includes(s) || apps[to].push(s); };
  const pr = {}; for (const c of G.CAMPS) env[G.LEADER[c]].promises = pr[c] = promises(c);
  // tokens
  if (chance(.4)) give("massacre", pick(["speaker", "journalist", "docker", "president"]));
  if (chance(.4)) give("dying", pick(["speaker", "journalist", "docker"]));
  if (chance(.35)) give("payroll", pick(["speaker", "journalist", "docker"]));
  if (chance(.3)) give("throws", pick(["speaker", "president", "docker"]));
  if (chance(.05)) give("debt", pick(["president", "journalist"]));
  // camps
  const serves = (c, w) => pr[c].includes(w);
  for (const id of G.IDS) { const w = G.ROLES[id].wants; if (!w) continue; const ok = G.CAMPS.filter(c => serves(c, w)); env[id].back = ok.length && chance(.85) ? pick(ok) : pick(G.CAMPS.filter(c => G.MENUS[c].includes(w))); }
  env.director.back = chance(.1) ? "k" : pick(["p", "g"]);
  env.journalist.back = pick(G.CAMPS.filter(c => c !== env.director.back)); { const no = G.CAMPS.filter(c => !pr[c].includes("mine")); env.waiter.back = no.length && chance(.85) ? pick(no) : pick(G.CAMPS); }
  // actions
  const accuse = (e, s) => Object.assign(e, { act: "publish", target: G.SECRETS[s].about, charge: G.SECRETS[s].charge });
  const guests = id => G.IDS.filter(i => i !== id);
  for (const id of G.IDS) {
    const e = env[id], acts = G.ACTIONS[id].filter(a => !["publish", "coup", "extra"].includes(a));
    if (acts.length) e.act = pick(acts);
    const useful = (apps[id] || []).filter(s => G.SECRETS[s].about !== id && !(s === "throws" && (G.ROLES[id].team || env[id].back) !== env.lawyer.back));
    if (PUBLISHERS.includes(id) && useful.length && chance(.75)) { accuse(e, pick(useful)); continue; }
    if (e.act === "publish") e.act = "none";
    if (PUBLISHERS.includes(id) && id !== "second" && chance(FAKE)) { Object.assign(e, { act: "publish", target: pick(guests(id)), charge: pick(G.CHARGES.slice(0, 7)) }); continue; }
    if (id === "partner" && chance(.5)) { const x = G.MENUS.p.filter(w => !pr.p.includes(w)); if (x.length) { e.act = "extra"; e.target = pick(x); } }
    if (id === "second" && chance(.35)) { e.act = "publish"; e.charge = "rebel"; e.target = chance(.25) ? "doctor" : pick(["journalist", "waiter", "mine", "lawyer", "senator"]); }
    if (e.act === "blackmail") e.vote = chance(.85) ? "no" : "yes";
    if (e.act === "bless") { const s = G.SECRETS[pick(apps.archbishop)]; e.target = s.about; e.charge = s.charge; }
    if (e.act === "wine") e.target = pick(G.WINEABLE);
    if (e.act === "protect") e.target = id === "partner" ? pick(["president", "ambassador"]) : id === "second" ? "general" : pick(["speaker", "ambassador"]);
    if (e.act === "help") e.target = pick(guests(id).filter(i => (G.ROLES[i].team || env[i].back) === e.back).concat("speaker").filter(i => i !== id));
    if (["arrest", "slander", "knife"].includes(e.act)) e.target = pick(["president", "speaker", "docker", "general", "second", "ambassador", "banker"].filter(i => (G.ROLES[i].team || env[i].back) !== e.back).concat("ambassador"));
    if (e.act === "silence") e.target = pick(PUBLISHERS);
  }
  const vote = (id, g) => ({ s: "yes", p: "no" })[env[id].back] || (chance(g) ? "yes" : "no");
  env.senator.vote = vote("senator", .5); env.mine.vote = vote("mine", .5); env.archbishop.vote = vote("archbishop", .5);
  // coup
  let helpers = 0;
  if (chance(.35)) { env.doctor = { back: "r", act: "coup" };
    for (const [id, p] of [["mine", .6], ["waiter", .4], ["journalist", .4]]) if (chance(p)) { helpers++; env[id] = { ...env[id], back: "r", act: id === "mine" ? "plus2" : env[id].act }; } }
  return { env, helpers };
}
function run(label, num, str, fake = .15) {
  FAKE = fake; const gaps = [];
  const win = Object.fromEntries(G.IDS.map(i => [i, 0])), rule = { p: 0, s: 0, g: 0, r: 0, k: 0 }, out = {}, c = { removed: 0, attack: 0, hero: 0, coup: 0, caught: 0, winners: 0 }, byHelp = {};
  for (let i = 0; i < n; i++) {
    const g = randomGame(), r = G.resolve({ ...g, num, str });
    { const t = Object.values(r.total).sort((a, b) => b - a); gaps.push(t[0] - t[1]); }
    rule[r.ruler]++;
    for (const id of G.IDS) if (r.win[id]) { win[id]++; c.winners++; }
    for (const s of r.out) out[s] = (out[s] || 0) + 1;
    if (r.removed) c.removed++; if (r.karst) c.attack++; if (r.hero) c.hero++; if (r.exposed) c.caught++;
    if (g.env.doctor.act === "coup") { c.coup++; const h = byHelp[g.helpers] = byHelp[g.helpers] || [0, 0]; h[0]++; if (r.ruler === "r") h[1]++; }
  }
  const pc = x => (100 * x / n).toFixed(0) + "%", list = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pc(v)}`).join(", ");
  console.log(`\n== ${label} (${n} games)\nrules: ${list(rule)}\nremoved ${pc(c.removed)}, Karst attacks ${pc(c.attack)}, hero ${pc(c.hero)}, coup tried ${pc(c.coup)}, rebel caught ${pc(c.caught)}, winners per game ${(c.winners / n).toFixed(1)}`);
  const q = k => pc(gaps.filter(x => x <= k).length); console.log(`lead of the strongest: 0: ${q(0)}, up to 1: ${q(1)}, up to 2: ${q(2)}, up to 3: ${q(3)}, up to 4: ${q(4)}`);
  console.log(`secrets out: ${list(out)}\ncoup works with helpers: ${Object.entries(byHelp).map(([h, [a, b]]) => `${h}: ${(100 * b / a).toFixed(0)}%`).join(", ")}\nwins: ${list(win)}`);
}
module.exports = { randomGame };
if (require.main === module) { run("rules as written", {}); run("nobody accuses wrongly", {}, {}, 0); run("General 4", {}, { general: 4 }); }
