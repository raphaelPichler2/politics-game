// Rough check of version 38 with half-random envelopes (no talking, no cleverness). node sim-33.js [games]
const G = require("./engine-38.js"), n = +process.argv[2] || 20000, R = Math.random, pick = a => a[Math.floor(R() * a.length)], F = G.IDS.filter(i => !G.ROLES[i].team), mix = a => [...a].sort(() => R() - .5);
const owner = Object.fromEntries(F.map(i => [G.ROLES[i].wants, i])), teamOf = { p: ["president", "partner"], s: ["speaker", "docker"], g: ["general", "second"] };
function game({ clash = .15, stray = .1, coup = .4, help = .3, cover = .3 }) {
  const env = {}, wrote = { p: [], s: [], g: [] }, free = new Set(G.PROMISES), want = { p: 4, s: 3, g: 3 };
  for (let i = 0; i < 4; i++) for (const c of mix(["p", "s", "g"])) if (wrote[c].length < want[c]) { // leaders mostly write different things, sometimes the same
    const own = G.MENUS[c].filter(x => !wrote[c].includes(x) && (x !== "hospital" || R() < cover) && (x !== "pardon" || R() < .7)), good = own.filter(x => free.has(x)), x = pick(good.length && R() > clash ? good : own); wrote[c].push(x); free.delete(x); }
  const loyal = i => { const o = "psg".split("").filter(c => wrote[c].includes(G.ROLES[i].wants)); return R() < stray || !o.length ? pick(["p", "s", "g", ...(o.length ? [] : ["n", "n", "n"])]) : pick(o); };
  for (const i of F) env[i] = { back: loyal(i) };
  if (R() < coup || env.doctor.back === "n") { env.doctor = { back: "r", act: "uprising" }; if (R() < help) env.mine = { back: "r", act: "arm" }; }
  const foe = c => pick(G.IDS.filter(x => (env[x]?.back || G.ROLES[x].team) !== c && x !== undefined)), side = i => G.ROLES[i].team || env[i].back;
  for (const i of G.IDS) {
    const e = env[i] = env[i] || {}, c = side(i); e.act = e.act || pick(G.ACTIONS[i].filter(a => a !== "uprising")); e.gift = pick(["p", "s", "g"]);
    if (i === "partner") { if (R() < .85) e.act = "extra"; if (e.act === "extra") e.target = wrote.p[3]; }
    if (i === "president" && e.act === "extra") e.target = wrote.p[3];
    if (["protect", "help", "double", "sermon"].includes(e.act)) e.target = pick(G.IDS.filter(x => x !== i && (G.ROLES[x].team === c || c === "n" || c === "r")).concat(i === "partner" ? ["president"] : [])) || "speaker"; else if (e.act === "wine") e.target = pick(G.WINEABLE); else if (G.NEEDS_GUEST.includes(e.act)) { do e.target = foe(c); while (e.target === i); }
    if (e.act === "publish") { const t = Object.values(G.SECRETS).filter(s => side(s.about) !== c && s.about !== i), s = R() < .7 && t.length ? pick(t) : { about: pick(G.IDS), charge: pick(G.CHARGES) }; e.target = s.about; e.charge = s.charge; }
    if (G.ROLES[i].votes || i === "banker") e.vote = c === "p" ? "no" : c === "s" ? "yes" : pick(["yes", "no"]);
  }
  if (env.trader.act === "twoface") { const c = env.trader.back; if (!"psg".includes(c)) env.trader.act = "plus1"; else { const o = "psg".split("").filter(x => x !== c), w = o.filter(x => wrote[x].includes("arms")); env.trader.also = pick(w.length && R() < .8 ? w : o); } }
  env.president.promises = wrote.p.slice(0, 3); env.speaker.promises = wrote.s; env.general.promises = wrote.g; return { env };
}
function run(o, label) {
  const s = { n: 0, close: 0, one: 0, big: 0, same: 0, left: 0, coup: 0, coupWon: 0, rule: {}, top: 0 }, w = Object.fromEntries(G.IDS.map(i => [i, 0]));
  while (s.n < n) { const g = game(o); let r; try { r = G.resolve(g); } catch (e) { if (!s.err) s.err = e.message; s.bad = (s.bad || 0) + 1; if (s.bad > n) break; continue; }
    s.n++; const t = r.rank.map(c => r.total[c]), size = c => F.filter(i => r.detail[i].counts && r.detail[i].camp === c).length; s.top += t[0];
    s.close += r.close; s.one += t[0] - t[1] <= 1; s.left += r.left.length; s.rule[r.ruler] = (s.rule[r.ruler] || 0) + 1; if (r.uprising) { s.coup++; s.coupWon += r.uprising.wins; }
    s.big += "psg".includes(r.ruler) && size(r.ruler) === Math.max(...G.CAMPS.map(size)); const q = structuredClone(g); for (const i of G.IDS) if (!["extra", "uprising"].includes(q.env[i].act)) q.env[i].act = "none"; s.same += G.resolve(q).ruler === r.ruler; for (const i of G.IDS) w[i] += r.win[i]; }
  const pc = x => Math.round(100 * x / s.n) + "%"; console.log(`${label}: rules ${Object.entries(s.rule).map(([a, b]) => a + " " + pc(b)).join(", ")} | first-third<=2 ${pc(s.close)} | first-second<=1 ${pc(s.one)} | biggest team rules ${pc(s.big)} | same ruler without actions ${pc(s.same)} | without team ${(s.left / s.n).toFixed(1)} | uprising won ${s.coup ? Math.round(100 * s.coupWon / s.coup) : 0}% of ${pc(s.coup)} | top ${(s.top / s.n).toFixed(1)} | invalid ${s.bad || 0} ${s.err || ""}`);
  console.log("   wins " + G.IDS.map(i => `${i} ${pc(w[i])}`).join(", "));
}
run({}, "usual"); run({ coup: 0, cover: 0 }, "no uprising"); run({ coup: 1, help: 0 }, "doctor rises alone"); run({ coup: 1, help: 1 }, "doctor rises with help"); run({ clash: .4, stray: .2 }, "messy");
