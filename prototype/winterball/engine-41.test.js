// node --test engine-40.test.js
const test = require("node:test"), assert = require("node:assert");
const G = require("./engine-41.js"), O = require("./engine-39.js"), { game } = require("./sim-40.js");

// a quiet game: everybody adds 1 or does nothing, every guest gets a seat if possible
function quiet(extra = 6) {
  const cast = G.castOf({ extra }), k = G.promisesFor({ extra }), env = {};
  for (const i of cast) env[i] = { act: "none", back: G.ROLES[i].team ? undefined : "n" };
  for (const i of ["archbishop", "senator", "mine"]) env[i].vote = "no";
  const pool = cast.filter(i => G.ROLES[i].wants).map(i => G.ROLES[i].wants);
  const give = (c, list) => { const m = G.MENUS[c].filter(x => pool.includes(x) || x === "hospital"); const out = list.filter(x => m.includes(x)); for (const x of m) if (out.length < k && !out.includes(x)) out.push(x); return out.slice(0, k); };
  env.doctor.camp = "p"; env.doctor.number = 99;
  env.president.promises = give("p", []); env.speaker.promises = give("s", []); env.general.promises = give("g", []);
  return { env, extra };
}

test("the counting is the same as in version 39 when nobody uses a changed ability", () => {
  let n = 0;
  for (let t = 0; t < 6000; t++) {
    const g = game({}, 6); g.num = { ...(g.num || {}), promises: g.env.speaker.promises.length, pressGift: 0 }; g.karstRule = "none"; g.doctorNames = true; g.rebelsAct = true; // the old count and the old Karst, to compare with version 39
    if (["doctor", "censor", "bookie", "mine"].some(i => !["plus1", "plus2", "knife", "arrest", "bet"].includes(g.env[i].act))) continue;
    if (g.env.bodyguard.act === "guard") continue; // the groups changed (user 2026-12-31)
    const old = JSON.parse(JSON.stringify(g)); if (old.env.doctor.back === "r") continue;
    let a; try { a = O.resolve(old); } catch { continue; }
    for (const e of Object.values(g.env)) if (e.act === "publish") e.charge = O.truth(e) ? Object.values(G.SECRETS).find(s => s.about === e.target).charge : "satanist"; // the list of charges is new (2027-01-01): a true one stays true, a wrong one wrong
    const b = G.resolve(g); n++;
    assert.deepStrictEqual(b.total, a.total);
  }
  assert.ok(n > 30, String(n));
});

test("promises per leader: at most 2 guests who want one stay without a team (16 to 24 players)", () => {
  assert.deepStrictEqual([-2, -1, 0, 1, 2, 3, 4, 5, 6].map(e => G.promisesFor({ extra: e })), [3, 3, 4, 4, 4, 5, 5, 5, 6]);
  assert.deepStrictEqual(G.castOf({ extra: 2 }).slice(-2), ["jailer", "cook"]);
});

test("a secret about a guest who isn't in the game doesn't exist", () => {
  assert.ok(!G.secretsOf(G.castOf({ extra: 2 })).fakephoto);
  assert.ok(G.secretsOf(G.castOf({ extra: 3 })).fakephoto);
  assert.deepStrictEqual(G.secretsOf(G.castOf({ extra: 4 })).bribe, undefined);
});

// The Censor can't silence any more (version 40), so no silencer has a secret that costs the action and the chain can't go round now.
// The chain is still worked out by the engine; these tests lend the Censor his old silence to check it.
const lend = fn => () => { const old = G.ACTIONS.censor; G.ACTIONS.censor = [...old, "silence"]; try { fn(); } finally { G.ACTIONS.censor = old; } };
test("chain: my friend silences whoever publishes my secret, but my friend's own secret comes out, so mine comes out too", lend(() => {
  const g = quiet();
  g.env.speaker = { ...g.env.speaker, act: "publish", target: "photographer", charge: "forgery" }; // publishes the Photographer
  g.env.censor = { ...g.env.censor, act: "silence", target: "speaker" }; // her friend silences the publisher
  g.env.docker = { ...g.env.docker, act: "publish", target: "censor", charge: "bribe" }; // but the Censor is exposed
  const r = G.resolve(g);
  assert.deepStrictEqual(r.voided, ["censor", "photographer"]);
  assert.ok(r.out.includes("fakephoto") && r.out.includes("bribe")); assert.ok(!r.circle);
  assert.strictEqual(r.detail.photographer.n, 0);
}));

test("chain: a publisher who loses the action exposes nobody", () => {
  const g = quiet();
  g.env.photographer = { ...g.env.photographer, act: "publish", target: "censor", charge: "bribe" };
  g.env.speaker = { ...g.env.speaker, act: "publish", target: "photographer", charge: "forgery" };
  const r = G.resolve(g);
  assert.deepStrictEqual(r.voided, ["photographer"]); assert.ok(!r.out.includes("bribe")); assert.ok(!r.circle);
});

test("silencing whoever knows your secret works", lend(() => {
  const g = quiet();
  g.env.speaker = { ...g.env.speaker, act: "publish", target: "censor", charge: "bribe" };
  g.env.censor = { ...g.env.censor, act: "silence", target: "speaker" };
  const r = G.resolve(g);
  assert.deepStrictEqual(r.voided, []); assert.ok(!r.out.includes("bribe"));
}));

test("circle: everybody exposed in the circle stays exposed", lend(() => {
  const g = quiet();
  g.env.censor = { ...g.env.censor, act: "silence", target: "speaker" };
  g.env.speaker = { ...g.env.speaker, act: "publish", target: "photographer", charge: "forgery" };
  g.env.photographer = { ...g.env.photographer, act: "publish", target: "censor", charge: "bribe" };
  const r = G.resolve(g);
  assert.ok(r.circle); assert.deepStrictEqual(r.voided, ["censor", "photographer"]);
  assert.ok(r.out.includes("fakephoto") && r.out.includes("bribe"));
  assert.strictEqual(r.detail.censor.n, 0); assert.strictEqual(r.detail.photographer.n, 0);
}));

test("the Jailer counts 1 more for every guest arrested tonight", () => {
  const g = quiet();
  g.env.jailer = { ...g.env.jailer, act: "warden", back: "p", gift: "p" };
  g.env.president.promises = [...g.env.president.promises.slice(0, G.promisesFor(g) - 1), "prison"];
  g.env.general = { ...g.env.general, act: "arrest", target: "lawyer" };
  g.env.director = { ...g.env.director, act: "arrest", target: "waiter" };
  const r = G.resolve(g);
  assert.strictEqual(r.jailed, 2); assert.strictEqual(r.detail.jailer.n, 4);
});

test("the Cook spits: four guests count 1 less; the feast gives the Waiter 2", () => {
  const g = quiet(); g.env.cook.act = "spit";
  const r = G.resolve(g);
  for (const i of G.SPIT) assert.ok(r.detail[i].why.includes("spat"));
  g.env.cook.act = "feast"; assert.strictEqual(G.resolve(g).detail.waiter.n, 3);
});

test("rebels, Doctor without a team: every rebel guesses the winner's total alone, only who hits wins (with the ruling team); the Censor can strike it", () => {
  const g = quiet();
  g.env.singer = { ...g.env.singer, back: "r", number: 0 }; g.env.jailer = { ...g.env.jailer, back: "r", number: 0 };
  const t = G.resolve(g), ruler = t.ruler, total = t.total[ruler];
  g.env.doctor.camp = ruler; g.env.singer.number = total;
  let r = G.resolve(g);
  assert.ok(!r.rebels.pooled && r.rebels.wins); assert.ok(r.win.singer && !r.win.doctor && !r.win.jailer); assert.deepStrictEqual(r.rebels.hit, ["singer"]);
  assert.ok(r.win[G.LEADER[ruler]], "the ruling team still wins");
  g.env.doctor.number = total; r = G.resolve(g); assert.ok(r.win.doctor && r.win.singer && !r.win.jailer);
  g.env.censor = { ...g.env.censor, act: "cross", cross: total }; r = G.resolve(g);
  assert.ok(!r.rebels.wins && !r.win.singer && !r.win.doctor);
  g.env.censor.act = "none"; g.env.doctor.camp = G.CAMPS.find(c => c !== ruler); r = G.resolve(g);
  assert.ok(r.rebels.wins && r.win.singer, "alone, the camp she names doesn't matter: numbers count against the winner");
  r = G.resolve({ ...g, num: { soloRuler: 0 } }); assert.ok(!r.rebels.wins, "old variant A: wrong camp");
});
test("rebels, Doctor in a team: numbers are pooled on her own team; if it rules and a number hits, the rebels win instead of it; exposure ends it", () => {
  const g = quiet();
  g.env.singer = { ...g.env.singer, back: "r", number: 0 };
  let tested = 0;
  for (const home of G.CAMPS) {
    const P = g.env[G.LEADER[home]].promises; if (!P.includes("hospital")) P[P.length - 1] = "hospital";
    g.env.doctor.back = home; let t = G.resolve(g); assert.strictEqual(t.rebels.inTeam, home); assert.strictEqual(t.rebels.camp, home);
    g.env.singer.number = t.total[t.ruler]; const r = G.resolve(g); g.env.singer.number = 0;
    if (t.ruler === home) { tested++; assert.ok(r.rebels.wins && r.rebels.takes && r.win.singer && r.win.doctor && !r.win[G.LEADER[home]], "takes the win from her team"); }
    else assert.ok(!r.rebels.wins && !r.win.doctor, "her team doesn't rule: the rebels lose");
  }
  assert.ok(tested > 0);
  const home = G.resolve(g).ruler; g.env.doctor.back = home;
  g.env.mine = { ...g.env.mine, act: "arm", number: 0 };
  let t = G.resolve(g); if (t.ruler === home) { g.env.mine.number = t.total[home]; const r = G.resolve(g); assert.ok(r.rebels.wins && r.win.mine && r.win.doctor && r.win.singer); }
  g.env.docker = { ...g.env.docker, act: "publish", target: "doctor", charge: "rebel" };
  const r = G.resolve(g); assert.ok(!r.rebels.wins && !r.win.doctor && r.win.second);
});
test("the Bookmaker's race: +3 if all three camps are at most 2 apart", () => {
  const g = quiet();
  g.env.bookie = { ...g.env.bookie, back: "s", act: "race" };
  g.env.speaker.promises = [...g.env.speaker.promises.slice(0, G.promisesFor(g) - 1), "casino"];
  const r = G.resolve(g); assert.strictEqual(r.bet.kind, "race"); assert.strictEqual(r.bet.won, r.bet.gap <= 2);
});

test("protection: release, photo and the Bodyguard keep a guest safe from arrest", () => {
  for (const [who, act] of [["jailer", "release"], ["photographer", "photo"], ["bodyguard", "protect"]]) {
    const g = quiet();
    g.env.general = { ...g.env.general, act: "arrest", target: "lawyer" };
    g.env[who] = { ...g.env[who], act, target: "lawyer" };
    const r = G.resolve(g);
    assert.ok(!r.arrested.includes("lawyer"), act);
  }
});
test("the Bodyguard guards a group of three", () => {
  for (const group of [1, 2]) {
    const g = quiet();
    g.env.general = { ...g.env.general, act: "arrest", target: G.GUARD[group][2] };
    g.env.censor = { ...g.env.censor, act: "arrest", target: G.GUARD[group][1] };
    g.env.bodyguard = { ...g.env.bodyguard, act: "guard", group };
    const r = G.resolve(g);
    assert.ok(!r.arrested.includes(G.GUARD[group][2]) && !r.arrested.includes(G.GUARD[group][1]), "group " + group);
  }
});

test("the Bookmaker's bet: his team's total without the bet decides", () => {
  const g = quiet();
  g.env.bookie = { ...g.env.bookie, back: "s", act: "bet", bet: 0 };
  g.env.speaker.promises = [...g.env.speaker.promises.slice(0, G.promisesFor(g) - 1), "casino"];
  const had = G.resolve({ ...g, env: { ...g.env, bookie: { ...g.env.bookie, act: "none" } } }).total.s;
  g.env.bookie.bet = had;
  let r = G.resolve(g); assert.ok(r.bet.won); assert.strictEqual(r.total.s, had + 2);
  g.env.bookie.bet = had + 1; r = G.resolve(g); assert.ok(!r.bet.won); assert.strictEqual(r.total.s, had);
});

test("random games are always valid, with 18 to 24 players", () => {
  const { game: game41 } = require("./sim-41.js");
  for (let e = 0; e <= 6; e++) for (let t = 0; t < 300; t++) G.resolve(game41({}, e));
});

test("Karst attacks only if no leader wrote the treaty, with half as many as there are guests plus 4", () => {
  const { game: g41 } = require("./sim-41.js");
  let seen = 0;
  for (let t = 0; t < 4000; t++) for (const x of [-2, 0, 6]) {
    const g = g41({}, x), r = G.resolve(g), none = !G.CAMPS.some(c => r.promises[c].includes("treaty"));
    assert.strictEqual(!!r.karst, none);
    if (r.karst) { seen++; const dir = g.env.director.back === "k" ? r.detail.director.n : 0; assert.strictEqual(r.karst.strength, Math.floor((18 + x) / 2) + 4 + dir); }
  }
  assert.ok(seen > 10, String(seen));
});
