// node --test prototype/winterball/engine-23.test.js   (rules: design/25-winter-ball-23-public-rules.md)
const test = require("node:test"), assert = require("node:assert");
const G = require("./engine-23.js");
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
const pub = (target, charge) => ({ act: "publish", target, charge });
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
test("waiter wins with the camp he backs if it didn't promise the mine", () => {
  assert.equal(play(e => { e.waiter.back = "g"; }).win.waiter, true);
  assert.equal(play(e => { e.waiter.back = "g"; e.general.promises = ["church", "debts", "mine"]; }).win.waiter, false);
  assert.equal(play().win.waiter, false);
});
test("arrest: strength 0, action still works; protection stops it", () => {
  const f = e => { e.director = { back: "g", act: "arrest", target: "speaker" }; e.speaker.act = "plus1"; };
  assert.equal(play(f).total.s, 8);
  assert.equal(play(e => { f(e); e.lawyer = { back: "s", act: "protect", target: "speaker" }; }).total.s, 11);
});
test("slander goes below 0; the lawyer helps somebody else", () => {
  assert.equal(play(e => { e.journalist = { back: "s", act: "slander", target: "partner" }; }).total.p, 6);
  assert.equal(play(e => { e.lawyer = { back: "s", act: "help", target: "general" }; }).total.g, 13);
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
test("accusation: true ones come out, everything else is wrong and costs the publisher 1", () => {
  const r = play(e => { Object.assign(e.docker, pub("general", "murder")); }); assert.deepEqual(r.out, ["massacre"]); assert.deepEqual(r.wrong, []); assert.equal(r.detail.docker.n, 2);
  for (const [t, c] of [["general", "theft"], ["mine", "murder"]]) { const x = play(e => { Object.assign(e.docker, pub(t, c)); }); assert.deepEqual(x.out, []); assert.deepEqual(x.wrong, ["docker"]); assert.equal(x.detail.docker.n, 1); assert.equal(x.total.s, 9); }
});
test("an accusation needs a guest and a charge from the list; accusing yourself is allowed", () => {
  assert.throws(() => play(e => { Object.assign(e.docker, pub("general", "bribery")); })); assert.throws(() => play(e => { Object.assign(e.docker, pub("nobody", "murder")); }));
  assert.deepEqual(play(e => { Object.assign(e.senator, pub("senator", "debts")); }).out, ["debt"]);
});
test("a wrong accusation by the General's second costs the Army 2, also below 0", () => {
  assert.equal(play(e => { e.second = pub("waiter", "rebel"); }).total.g, 10);
  assert.equal(play(e => { e.second = pub("waiter", "rebel"); Object.assign(e.docker, pub("general", "murder")); }).detail.second.n, -1);
});
test("the second wins if the rebel leader is exposed, whoever does it, even if the General loses", () => {
  for (const id of ["second", "docker"]) {
    const r = play(e => { Object.assign(e[id], pub("doctor", "rebel")); e.archbishop.back = e.banker.back = e.director.back = "p"; });
    assert.equal(r.win.second, true, id); assert.equal(r.win.general, false); assert.equal(r.win.doctor, false); assert.equal(r.detail.doctor.n, 0); assert.equal(r.detail[id].n, 2);
  }
});
test("massacre: General and second count 1 each; archbishop and ambassador leave him", () => {
  const f = e => { Object.assign(e.docker, pub("general", "murder")); e.general.promises = ["church", "debts", "treaty"]; e.ambassador.back = "g"; }, r = play(f);
  assert.equal(r.detail.ambassador.counts, false); assert.equal(r.detail.archbishop.counts, false); assert.equal(r.total.g, 6); assert.equal(r.win.ambassador, false);
  const keep = play(e => { f(e); e.ambassador.back = "p"; }); assert.equal(keep.detail.ambassador.counts, true);
  const win = play(e => { f(e); e.director.back = "g"; for (const i of ["waiter", "journalist", "lawyer"]) e[i].back = "g"; e.general.promises = ["treaty", "church", "courts"]; e.lawyer.act = "none"; e.doctor.back = "p"; });
  assert.equal(win.ruler, "g"); assert.equal(win.win.ambassador, false); assert.equal(win.win.archbishop, false);
});
test("illness adds two yes votes, more than the one no the President can add", () => {
  const f = e => { e.senator.vote = "yes"; Object.assign(e.speaker, pub("president", "illness")); };
  assert.equal(play(f).removed, true); assert.equal(play(e => { f(e); e.president.act = "convince"; }).removed, true); assert.deepEqual(play(e => { f(e); e.president.act = "convince"; }).votes, { yes: 4, no: 3 }); assert.equal(play(e => { e.senator = { ...e.senator, vote: "yes", act: "speech" }; }).removed, true);
});
test("blackmail decides the senator's vote; published debts void it", () => {
  const both = e => { e.senator.vote = e.mine.vote = "yes"; e.banker = { back: "g", act: "blackmail", vote: "no" }; };
  assert.equal(play(both).removed, false); assert.deepEqual(play(e => { both(e); Object.assign(e.senator, pub("senator", "debts")); }).votes, { yes: 2, no: 1 });
});
test("the director's treason: strength 0, he can still win", () => {
  const r = play(e => { Object.assign(e.journalist, pub("director", "treason")); e.banker.act = "plus2"; }); assert.equal(r.total.g, 12); assert.equal(r.win.director, true); assert.equal(r.win.journalist, false);
});
test("the lawyer's treason: her camp counts 2 more", () => {
  const r = play(e => { Object.assign(e.docker, pub("lawyer", "treason")); }); assert.deepEqual(r.out, ["throws"]); assert.equal(r.total.s, 12);
  const f = e => { e.doctor.back = e.journalist.back = "p"; e.waiter.back = "g"; }; assert.equal(play(f).win.lawyer, true);
});
test("journalist: a true secret out and the director loses; a wrong accusation of her own ruins it", () => {
  assert.equal(play(e => { Object.assign(e.journalist, pub("general", "murder")); }).win.journalist, true);
  const f = e => { Object.assign(e.docker, pub("general", "murder")); }; assert.equal(play(f).win.journalist, true); assert.equal(play(e => { f(e); Object.assign(e.journalist, pub("speaker", "theft")); }).win.journalist, false);
  assert.equal(play(e => { Object.assign(e.docker, pub("speaker", "theft")); }).win.journalist, false);
});
test("silence stops an accusation and its cost, and ignores protection; the knife doesn't", () => {
  const f = (t, c) => e => { Object.assign(e.speaker, pub(t, c)); e.partner = { act: "protect", target: "speaker" }; };
  const mute = e => { e.director = { back: "g", act: "silence", target: "speaker" }; };
  assert.deepEqual(play(e => { f("general", "murder")(e); mute(e); }).out, []); assert.equal(play(e => { f("general", "theft")(e); mute(e); }).detail.speaker.n, 2);
  assert.deepEqual(play(e => { f("general", "murder")(e); e.doctor = { back: "s", act: "knife", target: "speaker" }; }).out, ["massacre"]);
});
test("everybody without a camp of their own may back the rebels; without a coup it is wasted", () => {
  for (const id of G.IDS) if (!G.ROLES[id].team && id !== "doctor") assert.deepEqual(G.problems(id, { env: { ...base().env, [id]: { ...base().env[id], back: "r" } } }), [], id);
  assert.ok(G.problems("doctor", { env: { doctor: { back: "r", act: "none" } } }).length);
  const r = play(e => { e.mine.back = "r"; }); assert.equal(r.total.r, 0); assert.equal(r.win.mine, false); assert.equal(r.total.p, 8);
});
test("coup: 3 + 5 and helpers; the mine owner wins with it; exposing the leader stops it; a tie fails", () => {
  const f = e => { e.doctor = { back: "r", act: "coup" }; e.mine = { back: "r", act: "plus2", vote: "no" }; e.waiter = { back: "r", act: "plus1" }; };
  const r = play(f); assert.equal(r.total.r, 13); assert.equal(r.ruler, "r"); assert.ok(r.win.doctor && r.win.mine && !r.win.waiter && !r.win.general);
  assert.equal(play(e => { f(e); e.second = pub("doctor", "rebel"); }).total.r, 0);
  const t = play(e => { f(e); e.waiter = { back: "p", act: "none" }; e.lawyer = { back: "s", act: "help", target: "doctor" }; }); assert.deepEqual([t.total.r, t.total.g, t.ruler], [12, 12, "g"]);
});
test("two charges are true twice or never, so the list gives nothing away", () => {
  const used = Object.values(G.SECRETS).map(s => s.charge); assert.equal(G.CHARGES.length, 8); assert.equal(used.length, 6); assert.equal(used.filter(c => c === "treason").length, 2); assert.equal(G.CHARGES.filter(c => !used.includes(c)).length, 3);
});

test("wine reaches the partner, the General's second and the director, nobody else", () => {
  const w = t => e => { e.waiter = { back: "s", act: "wine", target: t }; };
  assert.deepEqual([...G.WINEABLE].sort(), ["director", "partner", "second"]); for (const t of ["banker", "archbishop", "general"]) assert.throws(() => play(w(t)));
  assert.ok(!play(e => { e.partner = { act: "extra", target: "mine" }; w("partner")(e); }).promises.p.includes("mine"));
  assert.deepEqual(play(e => { e.second = pub("doctor", "rebel"); w("second")(e); }).out, []);
  assert.deepEqual(play(e => { e.director = { back: "g", act: "arrest", target: "speaker" }; w("director")(e); }).arrested, []);
});
test("tax: the banker's +2 goes to the dockworkers' leader; otherwise nothing", () => {
  const go = b => play(e => { e.docker.act = "tax"; Object.assign(e.banker, b); }).detail, hit = go({ act: "plus2" }), idle = go({ act: "insure" });
  assert.deepEqual([hit.banker.n, hit.docker.n], [2, 4]); assert.deepEqual([idle.banker.n, idle.docker.n], [2, 2]);
});
test("general strike: everybody who adds strength to themselves counts 1 less", () => {
  const d = play(e => { e.docker.act = "strike"; e.banker.act = "plus2"; e.waiter.act = "plus1"; e.lawyer.act = "help"; e.lawyer.target = "general"; }).detail;
  assert.deepEqual([d.banker.n, d.waiter.n, d.docker.n, d.lawyer.n, d.general.n], [3, 1, 2, 2, 5]);
});
test("insurance: whoever loses the vote gets 2", () => {
  const stay = play(e => { e.banker.act = "insure"; }); assert.equal(stay.removed, false); assert.deepEqual([stay.total.p, stay.total.s], [8, 12]);
  const gone = play(e => { e.banker.act = "insure"; e.senator.vote = e.mine.vote = "yes"; }); assert.equal(gone.removed, true); assert.deepEqual([gone.total.p, gone.total.s], [8, 12]);
});
test("blessing: everybody with a secret counts 1 more, without naming anybody", () => {
  const d = play(e => { e.archbishop.act = "bless"; }).detail; for (const id of G.IDS) assert.equal(/blessed/.test(d[id].why), Object.values(G.SECRETS).some(s => s.about === id), id); assert.equal(d.president.n, 2);
});
test("the archbishop may publish, but breaking the seal of confession costs 2", () => {
  const f = (t, c) => play(e => { Object.assign(e.archbishop, pub(t, c)); }); assert.deepEqual(f("president", "illness").out, ["dying"]);
  assert.equal(f("president", "illness").detail.archbishop.n, 0); assert.equal(f("director", "treason").detail.archbishop.n, 2); assert.equal(f("director", "theft").detail.archbishop.n, 1);
});
test("the ambassador can give the dockworkers' leader 2", () => { const r = play(e => { e.ambassador.act = "trade"; }); assert.equal(r.detail.docker.n, 4); assert.equal(r.detail.ambassador.n, 3); });
test("the mine owner arms the rebels: 3 more in a coup, nothing without one", () => {
  assert.deepEqual(play(e => { e.mine.act = "arm"; }).total, play().total);
  const r = play(e => { e.doctor = { back: "r", act: "coup" }; e.mine = { back: "r", act: "arm", vote: "no" }; }); assert.equal(r.total.r, 12);
  assert.equal(play(e => { e.doctor = { back: "r", act: "coup" }; e.mine = { back: "r", act: "arm", vote: "no" }; e.second = pub("doctor", "rebel"); }).total.r, 0);
});
test("the General can arrest and silence like the director; both can act in one night", () => {
  const r = play(e => { e.general.act = "silence"; e.general.target = "docker"; Object.assign(e.docker, pub("general", "murder")); e.director = { back: "g", act: "arrest", target: "speaker" }; }); assert.deepEqual(r.out, []); assert.equal(r.detail.speaker.n, 0);
  const two = play(e => { e.general.act = "arrest"; e.general.target = "speaker"; e.director = { back: "g", act: "arrest", target: "docker" }; }); assert.deepEqual(two.arrested.sort(), ["docker", "speaker"]);
  assert.equal(play(e => { e.general.act = "arrest"; e.general.target = "speaker"; e.lawyer = { back: "s", act: "protect", target: "speaker" }; }).detail.speaker.n, 2);
});
test("the doctor may simply add 1", () => assert.equal(play(e => { e.doctor.act = "plus1"; }).detail.doctor.n, 3));
test("version 23: the President's illness counts as two yes votes, and the Doctor knows it too", () => {
  const f = e => Object.assign(e.speaker, pub("president", "illness")); assert.deepEqual(play(f).votes, { yes: 3, no: 3 }); assert.equal(play(e => { f(e); e.mine.vote = "yes"; }).removed, true);
  assert.deepEqual(Object.keys(G.SECRETS).filter(s => G.SECRETS[s].knows.includes("doctor")), ["dying"]);
});
