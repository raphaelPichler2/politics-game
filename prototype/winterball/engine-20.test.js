// node --test prototype/winterball/engine-20.test.js   (rules: design/21-winter-ball-20-draft-rules.md)
const test = require("node:test"), assert = require("node:assert");
const G = require("./engine-20.js");
// Quiet baseline: President 8, Speaker 10, General 12; nobody changes the count.
function base() {
  return { env: {
    president: { act: "none", promises: ["treaty", "debts", "elections"] }, partner: { act: "none" },
    speaker: { act: "none", promises: ["pardon", "elections", "courts"] }, docker: { act: "none" },
    general: { act: "none", promises: ["church", "debts", "courts"] }, second: { act: "none" },
    ambassador: { back: "p", act: "none" }, archbishop: { back: "g", act: "none", vote: "no" }, banker: { back: "g", act: "none" },
    lawyer: { back: "s", act: "none" }, doctor: { back: "s", act: "none" }, senator: { back: "s", act: "none", vote: "no" },
    mine: { back: "p", act: "none", vote: "no" }, journalist: { back: "s", act: "none" }, director: { back: "g", act: "none" },
    waiter: { back: "p", act: "none" } } };
}
// The rule tests count with a General of 4, so that tuning the real strength doesn't touch them.
const play = (f = () => {}) => { const g = { str: { general: 4 }, ...base() }; f(g.env, g); return G.resolve(g); };
test("the General really has strength 3", () => { assert.equal(G.ROLES.general.str, 3); assert.equal(G.resolve(base()).total.g, play().total.g - 1); });
const noTreaty = e => { e.president.promises = ["debts", "elections", "courts"]; };

test("cast: 16 characters, at most three actions each", () => {
  assert.equal(G.IDS.length, 16); for (const id of G.IDS) assert.ok(G.ACTIONS[id].length <= 3, id);
});
test("baseline count: promises decide whose strength counts", () => {
  const r = play(); assert.deepEqual(r.total, { p: 8, s: 10, g: 12, r: 0 }); assert.equal(r.ruler, "g");
  assert.ok(r.win.general && r.win.second && r.win.banker && r.win.archbishop && r.win.director); assert.ok(!r.win.speaker && !r.win.mine);
});
test("promises never exclude each other; two are off the menu", () => {
  const r = play(e => { e.general.promises = ["church", "treaty", "debts"]; }); assert.equal(r.total.g, 12); assert.equal(r.win.archbishop, true);
  for (const c of G.CAMPS) assert.equal(G.MENUS[c].length, c === "p" ? 7 : 6); assert.ok(!G.MENUS.s.includes("debts") && !G.MENUS.g.includes("pardon"));
});
test("false token: no effect, and the journalist loses if she publishes it", () => {
  const f = (e, g) => { g.apps = { ...G.START_TOKENS, journalist: ["fake"], docker: ["massacre"] }; e.docker = { act: "publish", target: "massacre" }; };
  assert.ok(G.START_TOKENS.director.includes("fake"));
  assert.equal(play(f).win.journalist, true);
  const r = play((e, g) => { f(e, g); e.journalist = { back: "s", act: "publish", target: "fake" }; }); assert.equal(r.win.journalist, false); assert.deepEqual(r.out, ["massacre"]); assert.deepEqual(r.fakeBy, ["journalist"]);
});
test("a false token alone is not a published secret", () => {
  const r = play((e, g) => { g.apps = { ...G.START_TOKENS, speaker: ["fake"] }; e.speaker = { ...e.speaker, act: "publish", target: "fake" }; }); assert.deepEqual(r.out, []); assert.equal(r.win.journalist, false);
});
test("strengths can be overridden for experiments", () => assert.equal(G.resolve({ ...base(), str: { general: 6 } }).total.g, 14));
test("lawyer wins only if her camp promised the courts and finishes last", () => {
  assert.equal(play().win.lawyer, false);
  assert.equal(play(e => { e.doctor.back = e.journalist.back = "p"; }).win.lawyer, true);
});
test("the partner adds a 4th promise", () => {
  const r = play(e => { e.partner = { act: "extra", target: "courts" }; e.lawyer.back = "p"; }); assert.equal(r.total.p, 10);
});
test("only menus of the camp and no doubles are allowed", () => {
  assert.throws(() => play(e => { e.speaker.promises = ["debts", "elections", "courts"]; }));
  assert.throws(() => play(e => { e.partner = { act: "extra", target: "treaty" }; }));
});
test("vote: more yes than no removes the President, a tie keeps him", () => {
  const yes = (...ids) => e => ids.forEach(i => e[i].vote = "yes");
  assert.equal(play(yes("senator")).removed, false);
  const r = play(yes("senator", "mine")); assert.equal(r.removed, true); assert.equal(r.total.p, 6); assert.equal(r.total.s, 12);
});
test("vote: secret adds a yes, the President adds a no, a speech doubles", () => {
  const dying = e => { e.senator.vote = "yes"; e.speaker = { ...e.speaker, act: "publish", target: "dying" }; };
  const apps = { ...G.START_TOKENS, speaker: ["dying"] };
  assert.equal(play((e, g) => { dying(e); g.apps = apps; }).removed, true);
  assert.equal(play((e, g) => { dying(e); g.apps = apps; e.president.act = "convince"; }).removed, false);
  assert.equal(play(e => { e.senator = { ...e.senator, vote: "yes", act: "speech" }; }).removed, true);
});
test("blackmail decides the senator's vote; the published debt voids it", () => {
  const both = e => { e.senator.vote = e.mine.vote = "yes"; e.banker = { back: "g", act: "blackmail", vote: "no" }; };
  assert.equal(play(both).removed, false);
  const r = play(e => { both(e); e.senator = { ...e.senator, act: "publish", target: "debt" }; }); assert.deepEqual(r.votes, { yes: 2, no: 1 }); assert.equal(r.removed, true);
});
test("massacre: General and second count 1 each, the archbishop not for him", () => {
  const r = play((e, g) => { g.apps = { ...G.START_TOKENS, docker: ["massacre"] }; e.docker = { act: "publish", target: "massacre" }; });
  assert.equal(r.total.g, 6); assert.equal(r.ruler, "s");
});
test("waiter wins with the camp he backs if it didn't promise the mine", () => {
  assert.equal(play(e => { e.waiter.back = "g"; }).win.waiter, true);
  assert.equal(play(e => { e.waiter.back = "g"; e.general.promises = ["church", "debts", "mine"]; }).win.waiter, false);
  assert.equal(play().win.waiter, false);
});
test("exposed director counts 0 but can still win", () => {
  const r = play((e, g) => { g.apps = { ...G.START_TOKENS, journalist: ["payroll"] }; e.journalist = { back: "s", act: "publish", target: "payroll" }; e.banker.act = "plus2"; });
  assert.equal(r.ruler, "g"); assert.equal(r.total.g, 12); assert.equal(r.win.director, true); assert.equal(r.win.journalist, false);
});
test("journalist wins if a secret is out and the director loses", () => {
  const r = play((e, g) => { g.apps = { ...G.START_TOKENS, journalist: ["massacre"] }; e.journalist = { back: "s", act: "publish", target: "massacre" }; });
  assert.equal(r.win.director, false); assert.equal(r.win.journalist, true);
});
test("arrest: strength 0, action still works; protection stops it", () => {
  const f = e => { e.director = { back: "g", act: "arrest", target: "speaker" }; e.speaker.act = "plus1"; };
  assert.equal(play(f).total.s, 8);
  assert.equal(play(e => { f(e); e.lawyer = { back: "s", act: "protect", target: "speaker" }; }).total.s, 11);
});
test("silence stops publishing and ignores protection; the knife doesn't", () => {
  const f = (e, g) => { g.apps = { ...G.START_TOKENS, speaker: ["massacre"] }; e.speaker = { ...e.speaker, act: "publish", target: "massacre" }; e.partner = { act: "protect", target: "speaker" }; };
  assert.deepEqual(play((e, g) => { f(e, g); e.director = { back: "g", act: "silence", target: "speaker" }; }).out, []);
  assert.deepEqual(play((e, g) => { f(e, g); e.doctor = { back: "s", act: "knife", target: "speaker" }; }).out, ["massacre"]);
});
test("wine cancels the director, banker or archbishop only", () => {
  const r = play(e => { e.banker.act = "plus2"; e.waiter = { back: "s", act: "wine", target: "banker" }; }); assert.equal(r.total.g, 12);
  assert.throws(() => play(e => { e.waiter = { back: "s", act: "wine", target: "general" }; }));
});
test("slander goes below 0; the lawyer helps somebody else", () => {
  assert.equal(play(e => { e.journalist = { back: "s", act: "slander", target: "partner" }; }).total.p, 6);
  assert.equal(play(e => { e.lawyer = { back: "s", act: "help", target: "general" }; }).total.g, 13);
});
test("bless: +1 for everybody whose own secret the archbishop holds", () => {
  const r = play((e, g) => { g.apps = { ...G.START_TOKENS, archbishop: ["dying", "massacre", "debt"] }; e.archbishop.act = "bless"; });
  assert.deepEqual(r.total, { p: 9, s: 11, g: 13, r: 0 });
});
test("publishing needs the token", () => assert.throws(() => play(e => { e.docker = { act: "publish", target: "massacre" }; })));
test("hunt: right wins alone and exposes the rebel, wrong costs the Army 1", () => {
  const r = play(e => { e.second = { act: "hunt", target: "doctor" }; e.archbishop.back = "p"; e.banker.back = "p"; e.director.back = "p"; });
  assert.equal(r.win.second, true); assert.equal(r.win.general, false); assert.equal(r.win.doctor, false); assert.equal(r.total.s, 8);
  assert.equal(play(e => { e.second = { act: "hunt", target: "waiter" }; }).total.g, 11);
});
test("coup: 3 + 5 and helpers with the token; the mine owner wins with it", () => {
  const f = (e, g) => { g.apps = { ...G.START_TOKENS, mine: ["identity"], waiter: ["massacre", "identity"] }; e.doctor = { back: "r", act: "coup" }; e.mine = { back: "r", act: "plus2", vote: "no" }; e.waiter = { back: "r", act: "plus1" }; };
  const r = play(f); assert.equal(r.total.r, 13); assert.equal(r.ruler, "r"); assert.ok(r.win.doctor && r.win.mine); assert.ok(!r.win.general);
  assert.equal(play((e, g) => { f(e, g); e.second = { act: "hunt", target: "doctor" }; }).total.r, 0);
  assert.throws(() => play(e => { e.waiter.back = "r"; }));
});
test("a coup that only ties fails", () => {
  const r = play((e, g) => { g.apps = { ...G.START_TOKENS, mine: ["identity"] }; e.doctor = { back: "r", act: "coup" }; e.mine = { back: "r", act: "plus2", vote: "no" }; e.lawyer = { back: "s", act: "help", target: "doctor" }; });
  assert.equal(r.total.r, 12); assert.equal(r.total.g, 12); assert.equal(r.ruler, "g");
});
test("publishing the rebel's identity: he loses, the publisher counts +2", () => {
  const r = play((e, g) => { g.apps = { ...G.START_TOKENS, docker: ["identity"] }; e.docker = { act: "publish", target: "identity" }; }); assert.equal(r.total.s, 10); assert.equal(r.win.doctor, false);
});
test("Karst attacks only if nobody promised the treaty; director helps it", () => {
  assert.equal(play().karst, null);
  let r = play(noTreaty); assert.equal(r.karst.strength, 12); assert.equal(r.karst.wins, false); assert.equal(r.ruler, "g");
  r = play(e => { noTreaty(e); e.director.back = "k"; }); assert.equal(r.karst.strength, 14); assert.equal(r.ruler, "k");
  assert.deepEqual(G.IDS.filter(i => r.win[i]), ["director"]);
});
test("General's defence makes him the hero, the strongest camp still rules", () => {
  const r = play(e => { noTreaty(e); e.general.act = "defend"; e.archbishop.back = "p"; e.banker.back = "p"; e.director.back = "p"; });
  assert.equal(r.karst.wins, false); assert.notEqual(r.ruler, "g"); assert.equal(r.win.general, true); assert.equal(r.win.second, true);
});
test("one envelope can be checked on its own", () => {
  assert.deepEqual(G.problems("waiter", base()), []); assert.equal(G.problems("waiter", { env: { waiter: { back: "r", act: "none" } } }).length, 1);
});
test("tax: the banker's +2 becomes +1 and the dockworkers' leader gets 1; otherwise nothing", () => {
  const go = (b, wine) => play(e => { Object.assign(e.docker, { act: "tax" }); Object.assign(e.banker, b); if (wine) Object.assign(e.waiter, { act: "wine", target: "banker" }); }).detail;
  const hit = go({ act: "plus2" }), idle = go({ act: "blackmail", vote: "no" }), wined = go({ act: "plus2" }, true);
  assert.deepEqual([hit.banker.n, hit.docker.n], [3, 3]); assert.deepEqual([idle.banker.n, idle.docker.n], [2, 2]); assert.deepEqual([wined.banker.n, wined.docker.n], [2, 2]);
});
