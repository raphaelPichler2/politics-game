// Rough check of version 41 with half-random envelopes (no talking, no cleverness). node sim-39.js [games] [extra 0-6, default all of 0..6]
const G = require("./engine-41.js"), R = Math.random, pick = a => a[Math.floor(R() * a.length)], mix = a => [...a].sort(() => R() - .5);
function game({ clash = .15, stray = .1, coup = .4, help = .3, cover = .3, sight = .5, noise = 2.5, home = 1.5, cluster = 0, solo = 0 }, extra) {
  const cast = G.castOf({ extra }), F = cast.filter(i => !G.ROLES[i].team), k = G.promisesFor({ extra }), wants = new Set(cast.map(i => G.ROLES[i].wants).filter(Boolean).concat("hospital"));
  const env = {}, wrote = { p: [], s: [], g: [] }, free = new Set(G.PROMISES.filter(x => wants.has(x))), want = { p: k + 1, s: k, g: k };
  for (let i = 0; i < k + 1; i++) for (const c of mix(["p", "s", "g"])) if (wrote[c].length < want[c]) { // leaders mostly write different things, sometimes the same
    const own = G.MENUS[c].filter(x => wants.has(x) && !wrote[c].includes(x) && (x !== "hospital" || R() < cover) && (x !== "pardon" || R() < .7)), good = own.filter(x => free.has(x)), x = pick(good.length && R() > clash ? good : own); wrote[c].push(x); free.delete(x); }
  const loyal = i => { const o = "psg".split("").filter(c => wrote[c].includes(G.ROLES[i].wants)); return R() < stray || !o.length ? pick(["p", "s", "g", ...(o.length ? [] : ["n", "n", "n"])]) : pick(o); };
  for (const i of F) env[i] = { back: loyal(i) };
  if (R() < coup) env.doctor.back = "r";
  if (R() < help) env.mine.act = "arm";
  const side = i => G.ROLES[i].team || env[i].back, foe = (c, i) => pick(cast.filter(x => side(x) !== c && x !== i)) || pick(cast.filter(x => x !== i));
  const S = G.secretsOf(cast);
  for (const i of cast) {
    const e = env[i] = env[i] || {}, c = side(i); e.act = e.act || pick(G.ACTIONS[i]); e.gift = pick(["p", "s", "g"]);
    if (i === "partner") { if (R() < .85) e.act = "extra"; if (e.act === "extra") e.target = wrote.p[k]; }
    if (i === "president" && e.act === "extra") e.target = wrote.p[k];
    const friends = cast.filter(x => x !== i && (G.ROLES[x].team === c || c === "n" || c === "r"));
    if (["protect", "help", "double", "sermon", "release", "photo", "heal"].includes(e.act)) e.target = pick(friends.concat(i === "partner" ? ["president"] : [])) || "speaker";
    else if (e.act === "wine") e.target = pick(G.WINEABLE.filter(x => cast.includes(x)));
    else if (G.NEEDS_GUEST.includes(e.act)) e.target = foe(c, i);
    if (e.act === "publish") { const t = Object.values(S).filter(s => side(s.about) !== c && s.about !== i), s = R() < .7 && t.length ? pick(t) : { about: pick(cast), charge: pick(G.CHARGES) }; e.target = s.about; e.charge = s.charge; }
    if (e.act === "guard") e.group = pick([1, 2]);
    if (e.act === "bet") e.bet = 6 + Math.floor(R() * 10);
    if (e.act === "cross") e.cross = 8 + Math.floor(R() * 12);
    if (!G.ROLES[i].team) e.number = 0; // filled in below, once the totals are roughly known
    if (G.ROLES[i].votes || i === "banker") e.vote = c === "p" ? "no" : c === "s" ? "yes" : pick(["yes", "no"]);
  }
  if (env.trader.act === "twoface") { const c = env.trader.back; if (!"psg".includes(c)) env.trader.act = "plus1"; else { const o = "psg".split("").filter(x => x !== c), w = o.filter(x => wrote[x].includes("arms")); env.trader.also = pick(w.length && R() < .8 ? w : o); } }
  env.president.promises = wrote.p.slice(0, k); env.speaker.promises = wrote.s; env.general.promises = wrote.g; env.doctor.camp = "p";
  // the rebels: the Doctor sees the true winner with chance sight, the rebels guess around its total and (mostly) spread their numbers
  const g = { env, extra, num: { soloRuler: solo } }, r = G.resolve(g), inTeam = r.rebels.inTeam, camp = R() < sight ? r.rank[0] : pick(["p", "s", "g"]);
  const nz = camp === inTeam ? home : noise; // in a team she knows her own camp's total better
  env.doctor.camp = camp;
  const aim = solo && !inTeam ? r.rank[0] : camp, guess = (z = nz) => Math.round(r.total[aim] + (R() - .5) * 2 * z); // their shared estimate is rough; then they spread around it
  const centre = guess(), rebels = mix([...r.left.filter(i => i !== "doctor"), "doctor", ...(env.mine.act === "arm" && !r.left.includes("mine") ? ["mine"] : [])]);
  for (const i of F) env[i].number = guess();
  rebels.forEach((i, j) => { env[i].number = cluster ? centre + Math.round((R() - .5) * 2 * cluster) : centre + (j % 2 ? (j + 1) / 2 : -j / 2); });
  if (env.censor?.act === "cross") env.censor.cross = Math.round(r.total[camp] + (R() - .5) * 2 * noise);
  return g;
}
function run(o, label, extra, n) {
  const cast = G.castOf({ extra }), F = cast.filter(i => !G.ROLES[i].team);
  const s = { n: 0, left: 0, rebelWin: 0, inTeam: 0, takes: 0, pooledWin: 0, soloWin: 0, soloGames: 0, mem: 0, memWon: 0, doc: 0, winners: 0, soloMem: 0, soloMemWon: 0, poolMem: 0, poolMemWon: 0, struck: 0, rule: {}, top: 0, circle: 0, bet: 0, betWon: 0 }, w = Object.fromEntries(cast.map(i => [i, 0]));
  while (s.n < n) { const g = game(o, extra); let r; try { r = G.resolve(g); } catch (e) { if (!s.err) s.err = e.message; s.bad = (s.bad || 0) + 1; if (s.bad > n) break; continue; }
    s.n++; s.top += r.total[r.rank[0]]; s.left += r.left.length; s.rebelWin += r.rebels.wins; s.inTeam += !!r.rebels.inTeam; s.takes += r.rebels.takes; s.pooledWin += r.rebels.wins && r.rebels.pooled; s.soloWin += r.rebels.wins && !r.rebels.pooled; s.soloGames += !r.rebels.pooled;
    const mem = r.rebels.members.filter(i => i !== "doctor"); s.mem += mem.length; s.memWon += mem.filter(i => r.win[i]).length; s.doc += r.win.doctor; s.winners += Object.values(r.win).filter(Boolean).length;
    if (!r.rebels.pooled) { s.soloMem += mem.length; s.soloMemWon += mem.filter(i => r.win[i]).length; } else { s.poolMem += mem.length; s.poolMemWon += mem.filter(i => r.win[i]).length; } s.struck += r.rebels.tips.some(t => t.struck && t.n === r.total[r.rebels.camp]); s.rule[r.ruler] = (s.rule[r.ruler] || 0) + 1; s.circle += r.circle;
    if (r.bet) { s.bet++; s.betWon += r.bet.won; }
    for (const i of cast) w[i] += r.win[i]; }
  const pc = x => Math.round(100 * x / s.n) + "%";
  console.log(`${18 + extra} players, ${label}: rules ${["p", "s", "g", "r", "k"].map(a => a + " " + pc(s.rule[a] || 0)).join(", ")} | without team ${(s.left / s.n).toFixed(1)} | rebels win ${pc(s.rebelWin)} | a hit struck out ${pc(s.struck)} | bets won ${s.bet ? Math.round(100 * s.betWon / s.bet) : 0}% | circles ${s.circle} | top ${(s.top / s.n).toFixed(1)} | invalid ${s.bad || 0} ${s.err || ""}`);
  const q = (a, b) => b ? Math.round(100 * a / b) + "%" : "-";
  console.log(`   Doctor in a team ${pc(s.inTeam)} | rebels win: pooled ${q(s.pooledWin, s.n - s.soloGames)} of those games (takes the win ${pc(s.takes)} of all games), alone ${q(s.soloWin, s.soloGames)} (someone hits) | a rebel wins: in pooled games ${q(s.poolMemWon, s.poolMem)}, alone ${q(s.soloMemWon, s.soloMem)} | Doctor wins ${pc(s.doc)} | winners per game ${(s.winners / s.n).toFixed(1)}`);
  console.log("   wins " + cast.map(i => `${i} ${pc(w[i])}`).join(", "));
}
const n = +process.argv[2] || 20000, only = process.argv[3];
if (require.main === module) for (const extra of only !== undefined ? [+only] : [0, 1, 2, 3, 4, 5, 6]) run({}, "usual", extra, n);
if (require.main === module && only !== undefined) { run({ cluster: 1 }, "rebels write their best guess (no spread)", +only, n); run({ solo: 1 }, "alone: numbers count against the winner", +only, n); run({ solo: 1, cluster: 1 }, "alone vs winner, best guess", +only, n); run({ sight: .4, noise: 4, home: 2.5 }, "foggy", +only, n); run({ sight: .8, noise: 1.5 }, "sharp rebels", +only, n); run({ clash: .4, stray: .2 }, "messy", +only, n); }
module.exports = { game };
