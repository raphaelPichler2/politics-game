// Rough check of version 39 with half-random envelopes (no talking, no cleverness). node sim-39.js [games] [extra 0-6, default all of 0..6]
const G = require("./engine-39.js"), R = Math.random, pick = a => a[Math.floor(R() * a.length)], mix = a => [...a].sort(() => R() - .5);
function game({ clash = .15, stray = .1, coup = .4, help = .3, cover = .3 }, extra) {
  const cast = G.castOf({ extra }), F = cast.filter(i => !G.ROLES[i].team), k = G.promisesFor({ extra }), wants = new Set(cast.map(i => G.ROLES[i].wants).filter(Boolean).concat("hospital"));
  const env = {}, wrote = { p: [], s: [], g: [] }, free = new Set(G.PROMISES.filter(x => wants.has(x))), want = { p: k + 1, s: k, g: k };
  for (let i = 0; i < k + 1; i++) for (const c of mix(["p", "s", "g"])) if (wrote[c].length < want[c]) { // leaders mostly write different things, sometimes the same
    const own = G.MENUS[c].filter(x => wants.has(x) && !wrote[c].includes(x) && (x !== "hospital" || R() < cover) && (x !== "pardon" || R() < .7)), good = own.filter(x => free.has(x)), x = pick(good.length && R() > clash ? good : own); wrote[c].push(x); free.delete(x); }
  const loyal = i => { const o = "psg".split("").filter(c => wrote[c].includes(G.ROLES[i].wants)); return R() < stray || !o.length ? pick(["p", "s", "g", ...(o.length ? [] : ["n", "n", "n"])]) : pick(o); };
  for (const i of F) env[i] = { back: loyal(i) };
  if (R() < coup || env.doctor.back === "n") { env.doctor = { back: "r", act: "uprising" }; if (R() < help) env.mine = { back: "r", act: "arm" }; }
  const side = i => G.ROLES[i].team || env[i].back, foe = (c, i) => pick(cast.filter(x => side(x) !== c && x !== i)) || pick(cast.filter(x => x !== i));
  const S = G.secretsOf(cast);
  for (const i of cast) {
    const e = env[i] = env[i] || {}, c = side(i); e.act = e.act || pick(G.ACTIONS[i].filter(a => a !== "uprising")); e.gift = pick(["p", "s", "g"]);
    if (i === "partner") { if (R() < .85) e.act = "extra"; if (e.act === "extra") e.target = wrote.p[k]; }
    if (i === "president" && e.act === "extra") e.target = wrote.p[k];
    const friends = cast.filter(x => x !== i && (G.ROLES[x].team === c || c === "n" || c === "r"));
    if (["protect", "help", "double", "sermon", "release", "photo"].includes(e.act)) e.target = pick(friends.concat(i === "partner" ? ["president"] : [])) || "speaker";
    else if (e.act === "wine") e.target = pick(G.WINEABLE.filter(x => cast.includes(x)));
    else if (G.NEEDS_GUEST.includes(e.act)) e.target = foe(c, i);
    if (e.act === "publish") { const t = Object.values(S).filter(s => side(s.about) !== c && s.about !== i), s = R() < .7 && t.length ? pick(t) : { about: pick(cast), charge: pick(G.CHARGES) }; e.target = s.about; e.charge = s.charge; }
    if (e.act === "guard") e.group = pick([1, 2]);
    if (e.act === "bet") e.bet = 6 + Math.floor(R() * 10);
    if (G.ROLES[i].votes || i === "banker") e.vote = c === "p" ? "no" : c === "s" ? "yes" : pick(["yes", "no"]);
  }
  if (env.trader.act === "twoface") { const c = env.trader.back; if (!"psg".includes(c)) env.trader.act = "plus1"; else { const o = "psg".split("").filter(x => x !== c), w = o.filter(x => wrote[x].includes("arms")); env.trader.also = pick(w.length && R() < .8 ? w : o); } }
  env.president.promises = wrote.p.slice(0, k); env.speaker.promises = wrote.s; env.general.promises = wrote.g; return { env, extra };
}
function run(o, label, extra, n) {
  const cast = G.castOf({ extra }), F = cast.filter(i => !G.ROLES[i].team);
  const s = { n: 0, close: 0, left: 0, coup: 0, coupWon: 0, rule: {}, top: 0, circle: 0, bet: 0, betWon: 0 }, w = Object.fromEntries(cast.map(i => [i, 0]));
  while (s.n < n) { const g = game(o, extra); let r; try { r = G.resolve(g); } catch (e) { if (!s.err) s.err = e.message; s.bad = (s.bad || 0) + 1; if (s.bad > n) break; continue; }
    s.n++; s.top += r.total[r.rank[0]]; s.close += r.close; s.left += r.left.length; s.rule[r.ruler] = (s.rule[r.ruler] || 0) + 1; s.circle += r.circle;
    if (r.uprising) { s.coup++; s.coupWon += r.uprising.wins; } if (r.bet) { s.bet++; s.betWon += r.bet.won; }
    for (const i of cast) w[i] += r.win[i]; }
  const pc = x => Math.round(100 * x / s.n) + "%";
  console.log(`${18 + extra} players, ${label}: rules ${["p", "s", "g", "r", "k"].map(a => a + " " + pc(s.rule[a] || 0)).join(", ")} | first-third<=2 ${pc(s.close)} | without team ${(s.left / s.n).toFixed(1)} | uprising won ${s.coup ? Math.round(100 * s.coupWon / s.coup) : 0}% of ${pc(s.coup)} | bets won ${s.bet ? Math.round(100 * s.betWon / s.bet) : 0}% | circles ${s.circle} | top ${(s.top / s.n).toFixed(1)} | invalid ${s.bad || 0} ${s.err || ""}`);
  console.log("   wins " + cast.map(i => `${i} ${pc(w[i])}`).join(", "));
}
const n = +process.argv[2] || 20000, only = process.argv[3];
if (require.main === module) for (const extra of only !== undefined ? [+only] : [0, 1, 2, 3, 4, 5, 6]) run({}, "usual", extra, n);
if (require.main === module && only !== undefined) { run({ coup: 0, cover: 0 }, "no uprising", +only, n); run({ clash: .4, stray: .2 }, "messy", +only, n); }
module.exports = { game };
