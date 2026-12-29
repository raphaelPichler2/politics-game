// node --test engine-39.test.js
const test = require("node:test"), assert = require("node:assert");
const G = require("./engine-39.js"), O = require("./engine-38.js"), { game } = require("./sim-39.js");

// a quiet game: everybody adds 1 or does nothing, every guest gets a seat if possible
function quiet(extra = 6) {
  const cast = G.castOf({ extra }), k = G.promisesFor({ extra }), env = {};
  for (const i of cast) env[i] = { act: "none", back: G.ROLES[i].team ? undefined : "n" };
  for (const i of ["archbishop", "senator", "mine"]) env[i].vote = "no";
  const pool = cast.filter(i => G.ROLES[i].wants).map(i => G.ROLES[i].wants);
  const give = (c, list) => { const m = G.MENUS[c].filter(x => pool.includes(x) || x === "hospital"); const out = list.filter(x => m.includes(x)); for (const x of m) if (out.length < k && !out.includes(x)) out.push(x); return out.slice(0, k); };
  env.president.promises = give("p", []); env.speaker.promises = give("s", []); env.general.promises = give("g", []);
  return { env, extra };
}

test("with no extra guests, version 39 gives the same result as version 38", () => {
  let same = 0, n = 0;
  for (let t = 0; t < 3000; t++) {
    const g = game({}, 0); let a, b;
    try { a = O.resolve(g); } catch { continue; }
    b = G.resolve(g); n++;
    // the old engine had special rules for the senator and the director; only compare games where nobody lost an action
    if (a.voided.length || b.voided.length) { n--; continue; }
    if (a.ruler === b.ruler && O.IDS.every(i => a.win[i] === b.win[i]) && JSON.stringify(a.total) === JSON.stringify(b.total)) same++;
  }
  assert.ok(n > 1000); assert.strictEqual(same, n);
});

test("the number of promises grows with the extra guests", () => {
  assert.deepStrictEqual([0, 1, 2, 3, 4, 5, 6].map(e => G.promisesFor({ extra: e })), [3, 3, 3, 4, 4, 4, 5]);
  assert.deepStrictEqual(G.castOf({ extra: 2 }).slice(-2), ["jailer", "cook"]);
});

test("a secret about a guest who isn't in the game doesn't exist", () => {
  assert.ok(!G.secretsOf(G.castOf({ extra: 2 })).spy);
  assert.ok(G.secretsOf(G.castOf({ extra: 3 })).spy);
  assert.deepStrictEqual(G.secretsOf(G.castOf({ extra: 4 })).bribe, undefined);
});

test("chain: my friend silences whoever publishes my secret, but my friend's own secret comes out, so mine comes out too", () => {
  const g = quiet();
  g.env.speaker = { ...g.env.speaker, act: "publish", target: "photographer", charge: "spy" }; // publishes the Photographer
  g.env.censor = { ...g.env.censor, act: "silence", target: "speaker" }; // her friend silences the publisher
  g.env.docker = { ...g.env.docker, act: "publish", target: "censor", charge: "bribe" }; // but the Censor is exposed
  const r = G.resolve(g);
  assert.deepStrictEqual(r.voided, ["censor", "photographer"]);
  assert.ok(r.out.includes("spy") && r.out.includes("bribe")); assert.ok(!r.circle);
  assert.strictEqual(r.detail.photographer.n, 0);
});

test("chain: a publisher who loses the action exposes nobody", () => {
  const g = quiet();
  g.env.photographer = { ...g.env.photographer, act: "publish", target: "censor", charge: "bribe" };
  g.env.speaker = { ...g.env.speaker, act: "publish", target: "photographer", charge: "spy" };
  const r = G.resolve(g);
  assert.deepStrictEqual(r.voided, ["photographer"]); assert.ok(!r.out.includes("bribe")); assert.ok(!r.circle);
});

test("silencing whoever knows your secret works", () => {
  const g = quiet();
  g.env.speaker = { ...g.env.speaker, act: "publish", target: "censor", charge: "bribe" };
  g.env.censor = { ...g.env.censor, act: "silence", target: "speaker" };
  const r = G.resolve(g);
  assert.deepStrictEqual(r.voided, []); assert.ok(!r.out.includes("bribe"));
});

test("circle: everybody exposed in the circle stays exposed", () => {
  const g = quiet();
  g.env.censor = { ...g.env.censor, act: "silence", target: "speaker" };
  g.env.speaker = { ...g.env.speaker, act: "publish", target: "photographer", charge: "spy" };
  g.env.photographer = { ...g.env.photographer, act: "publish", target: "censor", charge: "bribe" };
  const r = G.resolve(g);
  assert.ok(r.circle); assert.deepStrictEqual(r.voided, ["censor", "photographer"]);
  assert.ok(r.out.includes("spy") && r.out.includes("bribe"));
  assert.strictEqual(r.detail.censor.n, 0); assert.strictEqual(r.detail.photographer.n, 0);
});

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

test("the Censor closes the press: Journalist and Photographer are silenced", () => {
  const g = quiet();
  g.env.censor.act = "close";
  g.env.journalist = { ...g.env.journalist, act: "publish", target: "general", charge: "murder" };
  g.env.photographer = { ...g.env.photographer, act: "publish", target: "president", charge: "illness" };
  const r = G.resolve(g);
  assert.deepStrictEqual(r.publishers, []); assert.ok(r.silenced.includes("journalist") && r.silenced.includes("photographer"));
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
    g.env.general = { ...g.env.general, act: "arrest", target: "doctor" };
    g.env.censor = { ...g.env.censor, act: "arrest", target: G.GUARD[group][1] };
    g.env.bodyguard = { ...g.env.bodyguard, act: "guard", group };
    const r = G.resolve(g);
    assert.ok(!r.arrested.includes("doctor") && !r.arrested.includes(G.GUARD[group][1]), "group " + group);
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
  for (let e = 0; e <= 6; e++) for (let t = 0; t < 300; t++) G.resolve(game({}, e));
});
