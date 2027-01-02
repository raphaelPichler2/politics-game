// node --test engine-42.test.js  (version 42, draft: new third abilities, user 2027-01-01)
const test = require("node:test"), assert = require("node:assert"), G = require("./engine-42.js");
function quiet(extra = 0) { // everybody does nothing and sits in a team if there is a seat
  const cast = G.castOf({ extra }), k = G.promisesFor({ extra }), env = {}, seats = { p: [], s: [], g: [] };
  for (const i of cast) env[i] = { act: "none", ...(G.ROLES[i].team ? {} : { back: "n", number: 99 }), ...(G.ROLES[i].votes ? { vote: "no" } : {}) };
  const menu = c => G.MENUS[c].filter(x => x === "hospital" || cast.some(i => G.ROLES[i].wants === x));
  const sit = (c, ...who) => { for (const i of who) { env[i].back = c; seats[c].push(i === "doctor" ? "hospital" : G.ROLES[i].wants); } };
  const go = (at = k - 1) => { for (const [c, l] of Object.entries(G.LEADER)) { const all = [...seats[c], ...menu(c).filter(x => !Object.values(seats).flat().includes(x)), ...menu(c)].filter((x, j, a) => a.indexOf(x) === j).slice(0, k); env[G.RIGHT[c]].promises = [all[at]]; env[l].promises = all.filter((x, j) => j !== at); } return G.resolve({ env, extra }); };
  return { env, sit, go };
}
const n = (r, id) => +r.detail?.[id]?.n || 0, total = r => r.total;
const diff = (setup, act, extra) => { const a = quiet(extra), b = quiet(extra); setup(a); setup(b); act(b.env); const x = a.go().total, y = b.go().total; return Object.fromEntries("psg".split("").map(c => [c, y[c] - x[c]])); };

test("Judge, verdict: +2 only if a real secret about the named guest comes out", () => {
  const set = q => { q.sit("s", "lawyer"); q.env.speaker = { ...q.env.speaker, act: "publish", target: "director", charge: "bribe" }; };
  assert.deepStrictEqual(diff(set, e => Object.assign(e.lawyer, { act: "verdict", target: "director" })), { p: 0, s: 2, g: 0 });
  assert.deepStrictEqual(diff(set, e => Object.assign(e.lawyer, { act: "verdict", target: "general" })), { p: 0, s: 0, g: 0 });
});
test("Speaker, motion: one more yes vote", () => { const q = quiet(); q.env.speaker.act = "motion"; const a = quiet().go(), b = q.go(); assert.strictEqual(b.votes.yes, a.votes.yes + 1); });
test("Ambassador, secret pact: both count 2 more, only if the guest is in another team", () => {
  const set = q => { q.sit("s", "ambassador", "judge" in G.ROLES ? "judge" : "lawyer"); q.sit("g", "banker"); };
  assert.deepStrictEqual(diff(set, e => Object.assign(e.ambassador, { act: "pact", target: "banker" })), { p: 0, s: 2, g: 2 });
  assert.deepStrictEqual(diff(set, e => Object.assign(e.ambassador, { act: "pact", target: "lawyer" })), { p: 0, s: 0, g: 0 });
  assert.deepStrictEqual(diff(set, e => Object.assign(e.ambassador, { act: "pact", target: "senator" })), { p: 0, s: 0, g: 0 }, "a guest without a team doesn't count");
});
test("Director, tap: +2 if somebody gives the named guest strength or doubles them", () => {
  const set = q => { q.sit("p", "director"); q.sit("g", "waiter", "banker"); Object.assign(q.env.waiter, { act: "double", target: "banker" }); };
  assert.deepStrictEqual(diff(set, e => Object.assign(e.director, { act: "tap", target: "banker" })), { p: 2, s: 0, g: 0 });
  assert.deepStrictEqual(diff(set, e => Object.assign(e.director, { act: "tap", target: "general" })), { p: 0, s: 0, g: 0 });
});
test("Singer, scandal: her invented affair only works if she chose it tonight; else it is a wrong charge like any other", () => {
  const set = q => { q.sit("s", "singer"); q.sit("g", "ambassador"); Object.assign(q.env.second, { act: "publish", target: "partner", charge: "affair" }); };
  const play = act => { const q = quiet(); set(q); q.env.singer.act = act; return q.go(); }, off = play("none"), on = play("scandal");
  assert.deepStrictEqual(off.wrong, ["second"]); assert.ok(!off.out.includes("affair"));
  assert.deepStrictEqual(on.wrong, []); assert.strictEqual(on.total.s - off.total.s, 2, "she counts what the General's second would have counted"); assert.strictEqual(on.total.g, off.total.g, "he counts 0 (before: 2 - 2 for the wrong charge)");
  assert.deepStrictEqual(G.ACTIONS.singer, ["scandal", "song", "plus1"]);
});
test("Mine owner, shift: every other guest in her team with strength 2 on the card counts 1 more", () => {
  assert.deepStrictEqual(diff(q => { q.sit("g", "mine", "banker", "senator"); }, e => Object.assign(e.mine, { act: "shift" })), { p: 0, s: 0, g: 2 }, "the General's second and the Banker");
  assert.deepStrictEqual(diff(q => { q.sit("s", "mine", "senator"); }, e => Object.assign(e.mine, { act: "shift" })), { p: 0, s: 0, g: 0 });
});
test("Doctor and Waiter give +1 to another guest", () => {
  for (const id of ["doctor", "waiter"]) assert.deepStrictEqual(diff(q => { q.sit("g", id, "banker"); }, e => Object.assign(e[id], { act: "help", target: "banker" })), { p: 0, s: 0, g: 1 }, id);
});
test("the Ambassador only wins if the Banker isn't in her team (her secret condition; the Banker still wins)", () => {
  const play = (...who) => { const q = quiet(); q.sit("g", "ambassador", ...who); q.env.general.act = "none"; q.env.doctor.back = "g"; return q.go(); };
  const a = play("senator"), b = play("banker"); assert.strictEqual(a.ruler, "g"); assert.strictEqual(b.ruler, "g");
  assert.strictEqual(a.win.ambassador, true); assert.strictEqual(b.win.ambassador, false); assert.strictEqual(b.win.banker, true);
});
test("Banker's secret (theft, the Judge knows): out, she counts 0", () => {
  assert.deepStrictEqual(G.SECRETS.embezzled, { about: "banker", charge: "theft", knows: ["lawyer"], voids: true, zero: true });
  assert.deepStrictEqual(diff(q => { q.sit("g", "banker"); q.env.banker.act = "plus3"; }, e => Object.assign(e.docker, { act: "publish", target: "banker", charge: "theft" })), { p: 0, s: 0, g: -5 });
});
test("the general strike also cancels what verdict and tap add (it is self-given strength)", () => {
  const set = q => { q.sit("s", "lawyer"); q.sit("p", "director"); q.sit("g", "waiter", "banker"); q.env.speaker = { ...q.env.speaker, act: "publish", target: "president", charge: "illness" };
    Object.assign(q.env.lawyer, { act: "verdict", target: "president" }); Object.assign(q.env.waiter, { act: "double", target: "banker" }); Object.assign(q.env.director, { act: "tap", target: "banker" }); };
  assert.deepStrictEqual(diff(set, e => { e.docker.act = "strike"; }), { p: -2, s: -2, g: 0 });
});
test("a wrong charge costs the Dockworkers' leader 1 and the Colonel 2, everybody else nothing (user 2027-01-02)", () => {
  const cost = id => { const d = diff(q => { if (!G.ROLES[id].team) q.sit("s", id); }, e => Object.assign(e[id], { act: "publish", target: "waiter", charge: "murder" }), 6); return d.p + d.s + d.g; };
  assert.deepStrictEqual(["docker", "second", "speaker", "senator", "journalist", "photographer"].map(cost), [-1, -2, 0, 0, 0, 0]);
});
test("promises: each camp has as many as before, the right hand writes one of them (user 2027-01-02)", () => {
  for (const [extra, k] of [[-2, 3], [0, 4], [3, 5], [6, 6]]) for (const c of G.CAMPS) { assert.strictEqual(G.seatsOf(G.LEADER[c], { extra }), k - 1); assert.strictEqual(G.seatsOf(G.RIGHT[c], { extra }), 1); }
  assert.strictEqual(G.seatsOf("waiter", {}), 0);
});
test("promises: who of the two writes which one changes nothing about the night", () => {
  const play = at => { const q = quiet(); q.sit("p", "banker", "archbishop"); q.sit("s", "waiter", "lawyer"); q.sit("g", "mine", "doctor"); q.env.senator.back = "g"; const r = q.go(at); return { total: r.total, ruler: r.ruler, win: r.win, counts: Object.fromEntries(Object.entries(r.detail).map(([i, d]) => [i, d.counts])) }; };
  const a = play(0); for (const at of [1, 2, 3]) assert.deepStrictEqual(play(at), a);
});
test("promises: the same one twice, or an extra one that is already there, is a wasted seat; a right hand without an envelope costs only hers", () => {
  const q = quiet(); q.go(); const { env } = q, twice = env.president.promises[0]; env.partner.promises = [twice];
  let r = G.resolve({ env, extra: 0 }); assert.deepStrictEqual(r.promises.p, env.president.promises); assert.deepStrictEqual(r.twice, { p: twice });
  Object.assign(env.partner, { act: "extra", target: env.president.promises[1] }); r = G.resolve({ env, extra: 0 }); assert.strictEqual(r.promises.p.length, 3);
  env.docker = { act: "none", promises: [], missed: true }; r = G.resolve({ env, extra: 0 }); assert.strictEqual(r.promises.s.length, 3);
  env.second.promises = ["pardon"]; assert.throws(() => G.resolve({ env, extra: 0 }), /promises/);
});
test("Journalist: publishing in a night with a real secret gives her 1, as her card says, and the strike cancels it", () => {
  const set = q => { q.sit("s", "journalist"); }, pub = e => Object.assign(e.journalist, { act: "publish", target: "senator", charge: "debts" });
  assert.deepStrictEqual(diff(set, pub), { p: 0, s: 1, g: 0 });
  assert.deepStrictEqual(diff(set, e => { pub(e); e.docker.act = "strike"; }), { p: 0, s: 0, g: 0 });
});
