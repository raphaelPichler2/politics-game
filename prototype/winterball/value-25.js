// Estimated worth of every role and night action in version 25. node value-25.js [tables]
// Yardstick (user, 2026-12-26): own camp +1 counts 1, one rival camp -1 counts 0.5. Everybody sits in a team. The others choose any of their actions with equal chance and a random sensible target, NOT what happened in earlier games (user). Wine reaches everybody (planned).
const G = require("./engine-25.js"), n = +process.argv[2] || 1500, R = Math.random, pick = a => a[Math.floor(R() * a.length)];
const F = G.IDS.filter(i => !G.ROLES[i].team);
G.WINEABLE.splice(0, 9, ...G.IDS.filter(i => i !== "waiter"));
const SEC = G.SECRETS;
const can = { p: x => x !== "hospital", s: x => !["debts", "service", "hospital"].includes(x), g: x => !["pardon", "hospital"].includes(x) };
function table(id) { // teams of 4, 3 and 3
  for (;;) {
    const t = { p: [], s: [], g: [] }, max = { p: 4, s: 3, g: 3 }; let ok = true;
    for (const i of [...F].sort(() => R() - .5).sort((a, b) => ["banker", "director", "doctor"].includes(b) - ["banker", "director", "doctor"].includes(a))) { const o = ["p", "s", "g"].filter(c => t[c].length < max[c] && can[c](G.ROLES[i].wants)); if (!o.length) { ok = false; break; } t[pick(o)].push(i); }
    if (!ok) continue; const env = {}, side = i => G.ROLES[i].team || env[i].back;
    for (const c of "psg") for (const i of t[c]) env[i] = { back: c };
    for (const i of G.IDS) {
      const e = env[i] = { act: pick(G.ACTIONS[i]), ...env[i] }, c = side(i), foes = G.IDS.filter(x => x !== i && (env[x] || G.ROLES[x].team) && side(x) !== c), mates = G.IDS.filter(x => x !== i && side(x) === c);
      if (["protect", "help"].includes(e.act)) e.target = pick(mates); else if (G.NEEDS_GUEST.includes(e.act)) e.target = pick(foes);
      if (e.act === "publish") { const t = Object.values(SEC).filter(x => foes.includes(x.about)); const x = pick(t); if (!x || R() < .5) e.act = "none"; else { e.target = x.about; e.charge = x.charge; } } // knows something true half of the time
      e.vote = c === "p" ? "no" : c === "s" ? "yes" : pick(["yes", "no"]); }
    const w = c => t[c].map(i => G.ROLES[i].wants), pad = (c, a, k) => { for (const x of G.MENUS[c]) if (a.length < k && !a.includes(x)) a.push(x); return a; };
    const pp = w("p"); env.president.promises = pp.slice(0, 3); env.partner = { act: "extra", target: pp[3] }; env.speaker.promises = pad("s", w("s"), 3); env.general.promises = pad("g", w("g"), 3);
    if (!env.president.promises.includes("treaty") && !env.speaker.promises.includes("treaty") && !env.general.promises.includes("treaty")) continue; // the 4th seat may be the treaty
    return { env };
  }
}
const score = (r, c) => { const o = G.CAMPS.filter(x => x !== c); return r.total[c] - .5 * (r.total[o[0]] + r.total[o[1]]); };
const alone = {}, acts = {}, vote = {}, guests = G.IDS;
for (const id of G.IDS) {
  const base = [], by = {}, v = [];
  for (let k = 0; k < n; k++) {
    let g; try { g = table(id); G.resolve(g); } catch { continue; } const c = G.ROLES[id].team || g.env[id].back, S = o => { try { return score(G.resolve({ env: { ...g.env, [id]: { ...g.env[id], ...o } } }), c); } catch { return null; } };
    const none = S({ act: "none" }); if (none === null) continue; const off = structuredClone(g); off.env[id].act = "none"; base.push(none - score(G.resolve({ ...off, str: { [id]: 0 } }), c));
    if (G.ROLES[id].votes) v.push((S({ act: "none", vote: "yes" }) - S({ act: "none", vote: "no" })) * (c === "p" ? -.5 : c === "s" ? .5 : 0));
    const side = i => G.ROLES[i].team || g.env[i].back;
    for (const act of G.ACTIONS[id]) {
      const list = act === "publish" ? Object.entries(SEC).filter(([, s]) => s.about !== id).map(([, s]) => ({ target: s.about, charge: s.charge })) : act === "extra" ? [{ target: g.env.partner.target }] : act === "wine" ? G.WINEABLE.map(target => ({ target })) : G.NEEDS_GUEST.includes(act) ? guests.filter(x => x !== id).map(target => ({ target })) : act === "blackmail" ? [{ vote: c === "p" ? "no" : "yes" }] : [{}];
      for (const o of list) { const good = ["protect", "help"].includes(act); if (o.target && act !== "extra" && (side(o.target) === c) !== good) continue; const x = S({ ...o, act }); if (x === null) continue; const key = act + (o.target && act !== "extra" ? ":" + o.target : ""); (by[key] = by[key] || []).push(x - none); }
    }
  }
  const m = a => a.reduce((x, y) => x + y, 0) / (a.length || 1); alone[id] = m(base); vote[id] = m(v);
  acts[id] = Object.entries(by).filter(([, a]) => a.length > n / 20).map(([k, a]) => [k, m(a)]).sort((a, b) => b[1] - a[1]);
}
const one = {}; for (const id of G.IDS) { const seen = new Set(); one[id] = acts[id].filter(([k]) => !seen.has(k.split(":")[0]) && seen.add(k.split(":")[0])); }
const best = id => alone[id] + one[id][0][1] + vote[id], show = id => `${id.padEnd(11)} total ${best(id).toFixed(1)} = strength ${alone[id].toFixed(1)} + action ${one[id][0][1].toFixed(1)}${vote[id] ? ` + vote ${vote[id].toFixed(1)}` : ""} | ${one[id].map(([k, x]) => `${k} ${x.toFixed(1)}`).join(", ")}`;
console.log("GUESTS"); for (const id of [...F].sort((a, b) => best(b) - best(a))) console.log(show(id));
console.log("\nTEAMS"); for (const [a, b] of [["president", "partner"], ["speaker", "docker"], ["general", "second"]]) console.log(`${a} + ${b}: ${(best(a) + best(b)).toFixed(1)}\n  ${show(a)}\n  ${show(b)}`);
let guard = 0, k0 = 0; for (let k = 0; k < n; k++) { try { const r = G.resolve(table()); guard += r.removed; k0++; } catch {} } console.log(`President removed in ${Math.round(100 * guard / k0)}% (random)`);
console.log("wine:", acts.waiter.filter(([k]) => k.startsWith("wine")).map(([k, x]) => k.slice(5) + " " + x.toFixed(1)).join(", "));
// what each secret does to the camps when it comes out (somebody outside publishes it)
const eff = {}; for (let k = 0; k < n; k++) { let g; try { g = table(); G.resolve(g); } catch { continue; } for (const i of G.IDS) if (g.env[i].act === "publish" || (g.env[i].act === "silence")) g.env[i].act = "none"; const a = G.resolve(g), side = i => G.ROLES[i].team || g.env[i].back;
  for (const [s, x] of Object.entries(SEC)) { const h = side(x.about), pub = ["speaker", "docker", "second", "president"].find(i => side(i) !== h && i !== x.about); const b = G.resolve({ env: { ...g.env, [pub]: { ...g.env[pub], act: "publish", target: x.about, charge: x.charge } } }), c = side(pub), a0 = G.resolve({ env: { ...g.env, [pub]: { ...g.env[pub], act: "none" } } }), e = eff[s] = eff[s] || { n: 0, victim: 0, publisher: 0 }; e.n++; e.victim += b.total[h] - a0.total[h]; e.publisher += score(b, c) - score(a0, c); } }
console.log("\nsecret out: change for the victim's camp | worth for the publisher"); for (const s in eff) console.log(`${s.padEnd(9)} ${(eff[s].victim / eff[s].n).toFixed(1)} | ${(eff[s].publisher / eff[s].n).toFixed(1)}`);
