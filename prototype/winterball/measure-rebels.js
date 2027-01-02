// Measures how often teams and rebels win under candidate rebel rules, on top of version 37. Changes no rules.
// node measure-rebels.js [games per row]
// Rough: envelopes are half random (like sim-37.js), so the numbers show tendencies, not real play.
// k = guests forced out of every leader's envelope (more rebels). Each guest without their promise either chooses r (active) or backs a camp anyway (unaware).
const G = require("./engine-37.js"), n = +process.argv[2] || 4000, R = Math.random, pick = a => a[Math.floor(R() * a.length)], mix = a => [...a].sort(() => R() - .5);
const F = G.IDS.filter(i => !G.ROLES[i].team), owner = Object.fromEntries(F.map(i => [G.ROLES[i].wants, i]));

function game(k, { active = .6, coup = .4, help = .3, stray = .05 } = {}) {
  const out = new Set(mix(F.filter(i => i !== "ambassador")).slice(0, k)), banned = new Set([...out].map(i => G.ROLES[i].wants).concat(out.has("doctor") ? ["hospital"] : []));
  const wrote = { p: [], s: [], g: [] }, free = new Set(G.PROMISES), want = { p: 4, s: 3, g: 3 };
  for (let i = 0; i < 4; i++) for (const c of mix(["p", "s", "g"])) if (wrote[c].length < want[c]) {
    const own = G.MENUS[c].filter(x => !wrote[c].includes(x) && !banned.has(x)), good = own.filter(x => free.has(x)), x = pick(good.length && R() > .15 ? good : own);
    wrote[c].push(x); free.delete(x);
  }
  const env = {};
  for (const i of F) { const o = "psg".split("").filter(c => wrote[c].includes(G.ROLES[i].wants));
    env[i] = { back: o.length && R() > stray ? pick(o) : R() < active ? "r" : pick(["p", "s", "g"]) }; }
  if (env.doctor.back === "r" && R() < (coup / .4) * .7) { env.doctor.act = "uprising"; if (env.mine.back === "r" && R() < help * 2) env.mine.act = "arm"; }
  const side = i => G.ROLES[i].team || env[i].back, foe = c => pick(G.IDS.filter(x => side(x) !== c));
  for (const i of G.IDS) {
    const e = env[i] = env[i] || {}, c = side(i); e.act = e.act || pick(G.ACTIONS[i].filter(a => a !== "uprising" && a !== "arm")); e.gift = pick(["p", "s", "g"]);
    if (i === "partner" && R() < .85) e.act = "extra";
    if (["president", "partner"].includes(i) && e.act === "extra") { e.target = wrote.p[3]; if (!e.target) e.act = "protect"; }
    if (["protect", "help", "double", "sermon"].includes(e.act)) e.target = pick(G.IDS.filter(x => x !== i && G.ROLES[x].team === (G.ROLES[i].team || c))) || "speaker";
    else if (e.act === "wine") e.target = pick(G.WINEABLE);
    else if (G.NEEDS_GUEST.includes(e.act)) { do e.target = foe(c); while (e.target === i); }
    if (e.act === "publish") { const t = Object.values(G.SECRETS).filter(s => side(s.about) !== c && s.about !== i), s = R() < .7 && t.length ? pick(t) : { about: pick(G.IDS), charge: pick(G.CHARGES) }; e.target = s.about; e.charge = s.charge; }
    if (G.ROLES[i].votes || i === "banker") e.vote = c === "p" ? "no" : c === "s" ? "yes" : pick(["yes", "no"]);
  }
  env.president.promises = wrote.p.slice(0, 3); env.speaker.promises = wrote.s; env.general.promises = wrote.g;
  return { env };
}

// The candidate rule: teams rule as usual (the uprising no longer topples them), each teamless guest has a personal distance.
// dist: "after" = after everything, "pre" = before revenge, "pure" = before revenge and before what teamless guests give to camps.
// base: [active, unaware]; promised: how much harder if another leader wrote your promise; rise / arm: what the doctor's uprising and the mine add.
function judge(g, r, { dist = "pre", base = [2, 1], promised = 1, rise = 1, arm = 1 } = {}) {
  let t = r.total;
  if (dist !== "after") { const q = structuredClone(g); q.num = { revenge: 0 };
    if (dist === "pure") for (const i of r.left) if (q.env[i].act !== "uprising" && q.env[i].act !== "arm") q.env[i].act = "none";
    t = G.resolve(q).total; }
  const s = Object.values(t).sort((a, b) => b - a), d = s[0] - s[2];
  const ruler = r.karst?.wins ? "k" : r.rank[0];
  const extra = (r.uprising ? rise : 0) + (r.uprising && (r.uprising.helpers.length || g.env.mine.act === "arm") ? arm : 0);
  const rebels = r.left.map(i => { const a = g.env[i].back === "r", p = r.noShow[i]?.length > 0;
    const lim = base[a ? 0 : 1] - (p ? promised : 0) + extra; return { i, a, p, win: ruler !== "k" && !(i === "doctor" && r.exposed) && d <= lim }; });
  return { ruler, rebels, d };
}

function row(label, k, opt, rule) {
  const s = { g: 0, rule: { p: 0, s: 0, g: 0, k: 0 }, reb: 0, rebWin: 0, act: 0, actWin: 0, una: 0, unaWin: 0, any: 0, all: 0, v37: 0, v37n: 0 };
  while (s.g < n) { const g = game(k, opt); let r; try { r = G.resolve(g); } catch (e) { continue; }
    s.g++; const j = judge(g, r, rule); s.rule[j.ruler]++;
    for (const x of j.rebels) { s.reb++; s.rebWin += x.win; if (x.a) { s.act++; s.actWin += x.win; } else { s.una++; s.unaWin += x.win; } }
    s.any += j.rebels.some(x => x.win); for (const i of r.left) { s.v37n++; s.v37 += r.win[i]; } }
  const pc = (a, b = s.g) => b ? (Math.round(1000 * a / b) / 10 + "%").padStart(6) : "    –";
  console.log(`${label.padEnd(26)} rebels/game ${(s.reb / s.g).toFixed(1).padStart(4)} | P ${pc(s.rule.p)} S ${pc(s.rule.s)} G ${pc(s.rule.g)} Karst ${pc(s.rule.k)} | per rebel ${pc(s.rebWin, s.reb)} (active ${pc(s.actWin, s.act)}, unaware ${pc(s.unaWin, s.una)}) | game with a rebel win ${pc(s.any)} | v37 per rebel ${pc(s.v37, s.v37n)}`);
}

const rules = {
  "simple: <=1, before revenge": { dist: "pre", base: [1, 1], promised: 99 },
  "simple: <=2, before revenge": { dist: "pre", base: [2, 2], promised: 99 },
  "simple: <=1, after revenge": { dist: "after", base: [1, 1], promised: 99 },
};
for (const [name, rule] of Object.entries(rules)) {
  console.log(`\n== ${name}`);
  for (const k of [0, 2, 4, 6]) row(`k=${k}`, k, {}, rule);
  row("k=2, no uprising", 2, { coup: 0 }, rule); row("k=2, uprising always", 2, { coup: 1, help: .5 }, rule);
}
