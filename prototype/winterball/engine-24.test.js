// node --test prototype/winterball/engine-24.test.js   (rules: design/26-winter-ball-24-public-rules.md)
const test = require("node:test"), assert = require("node:assert"), G = require("./engine-24.js");
// Quiet baseline: President 9, Speaker 9, General 10. Everybody has a seat except the Journalist.
const base = () => ({ env: {
  president: { act: "none", promises: ["treaty", "mine", "inquiry"] }, partner: { act: "none" },
  speaker: { act: "none", promises: ["hospital", "elections", "courts"] }, docker: { act: "none" },
  general: { act: "none", promises: ["church", "debts", "service"] }, second: { act: "none" },
  ambassador: { back: "p", act: "none" }, archbishop: { back: "g", act: "none", vote: "no" }, banker: { back: "g", act: "none" },
  lawyer: { back: "s", act: "none" }, doctor: { back: "s", act: "none" }, senator: { back: "s", act: "none", vote: "no" },
  mine: { back: "p", act: "none", vote: "no" }, journalist: { back: "s", act: "none" }, director: { back: "g", act: "none" }, waiter: { back: "p", act: "none" } } });
const play = (f = () => {}) => { const g = base(); f(g.env, g); return G.resolve(g); };
const pub = (target, charge) => ({ act: "publish", target, charge }), set = (id, o) => e => Object.assign(e[id], o);
const murder = set("docker", pub("general", "murder")), noTreaty = e => { e.president.promises = ["press", "mine", "inquiry"]; };

test("ten guests, ten different promises, ten seats with the partner's extra one", () => {
  const w = G.IDS.filter(i => !G.ROLES[i].team).map(i => G.ROLES[i].wants); assert.equal(w.length, 10); assert.equal(new Set(w).size, 10); assert.ok(!w.includes(undefined));
  assert.deepEqual([...G.MENUS.p].sort(), [...w].sort()); assert.deepEqual(w.filter(x => !G.MENUS.s.includes(x)).sort(), ["debts", "service"]); assert.deepEqual(w.filter(x => !G.MENUS.g.includes(x)), ["hospital"]);
  for (const id of G.IDS) assert.ok(G.ACTIONS[id].length <= 3, id);
});
test("baseline: a team needs the written promise, and everybody in the ruling team wins", () => {
  const r = play(); assert.deepEqual(r.total, { p: 9, s: 9, g: 10, r: 0 }); assert.equal(r.ruler, "g"); assert.equal(r.detail.journalist.counts, false);
  assert.deepEqual(G.IDS.filter(i => r.win[i]), ["general", "second", "archbishop", "banker", "journalist", "director"]);
});
test("without a team you win if first and third are at most 2 apart", () => {
  assert.deepEqual(play().left, ["journalist"]); assert.equal(play().close, true);
  const at = n => play(e => { e.general.act = "arrest"; e.general.target = "docker"; if (n) e.archbishop.act = "sermon"; e.lawyer = { back: "s", act: "none" }; });
  const r = at(0); assert.deepEqual([r.total.s, r.total.g], [7, 10]); assert.equal(r.close, false); assert.equal(r.win.journalist, false);
  const two = play(e => { e.director.act = "plus1"; }); assert.deepEqual([two.total.p, two.total.g], [9, 11]); assert.equal(two.win.journalist, true);
});
test("standing alone: strength counts for nobody, +1 and +2 go to the camp named as gift", () => {
  const r = play(e => { e.banker = { back: "n", act: "plus2", gift: "s" }; }); assert.deepEqual(r.total, { p: 9, s: 11, g: 8, r: 0 }); assert.equal(r.detail.banker.counts, false); assert.deepEqual(r.left, ["banker", "journalist"]); assert.equal(r.win.banker, false);
  assert.throws(() => play(set("banker", { back: "n", act: "plus2" }))); assert.throws(() => play(set("banker", { back: "n", act: "plus2", gift: "r" }))); assert.doesNotThrow(() => play(set("banker", { back: "n", act: "insure" })));
});
test("left out by a leader: the added strength still goes to that camp, other actions happen too", () => {
  assert.equal(play(e => { e.general.promises = ["church", "press", "service"]; e.banker.act = "plus2"; }).total.g, 10);
  assert.equal(play(e => { e.president.promises = ["press", "mine", "inquiry"]; e.ambassador.act = "trade"; e.speaker.promises[0] = "treaty"; }).detail.docker.n, 4);
});
test("a gift suffers from tax, strike and arrest like added strength", () => {
  const f = (...g) => play(e => { e.banker = { back: "n", act: "plus2", gift: "p" }; for (const x of g) x(e); }).total;
  assert.equal(f().p, 11); assert.deepEqual([f(set("docker", { act: "tax" })).p, f(set("docker", { act: "tax" })).s], [9, 11]); assert.equal(f(set("docker", { act: "strike" })).p, 10); assert.equal(f(set("director", { act: "arrest", target: "banker" })).p, 9);
});
test("wine over the partner costs the fourth guest the seat", () => {
  const f = e => { e.partner = { act: "extra", target: "press" }; e.journalist.back = "p"; }; assert.equal(play(f).total.p, 10); assert.equal(play(f).detail.journalist.counts, true);
  const r = play(e => { f(e); e.waiter.act = "wine"; e.waiter.target = "partner"; }); assert.equal(r.total.p, 9); assert.deepEqual(r.left, ["journalist"]);
});
test("a guilty leader loses archbishop and ambassador, who are then without a team", () => {
  const r = play(murder); assert.equal(r.detail.archbishop.counts, false); assert.ok(r.left.includes("archbishop")); assert.equal(r.total.g, 6);
});
test("the rebels: without a coup their friends have no team; with one they are in it", () => {
  const r = play(set("mine", { back: "r", act: "plus2" })); assert.ok(r.left.includes("mine")); assert.equal(r.total.p, 8); assert.equal(r.total.r, 0);
  const c = play(e => { e.doctor = { back: "r", act: "coup" }; e.mine = { back: "r", act: "arm", vote: "no" }; }); assert.deepEqual([c.total.r, c.ruler], [12, "r"]); assert.ok(c.win.doctor && c.win.mine && !c.win.general); assert.ok(!c.left.includes("mine"));
  const x = play(e => { e.doctor = { back: "r", act: "coup" }; e.second = pub("doctor", "rebel"); }); assert.equal(x.total.r, 0); assert.equal(x.win.doctor, false); assert.equal(x.win.second, true);
  assert.ok(G.problems("doctor", { env: { doctor: { back: "r", act: "none" } } }).length);
});
test("an exposed doctor never wins, also without a team; the General can't promise the hospital", () => {
  assert.equal(play(e => { e.doctor.back = "n"; e.second = pub("doctor", "rebel"); }).win.doctor, false); assert.throws(() => play(e => { e.general.promises[0] = "hospital"; }));
});
test("journalist: 2 more if a true secret comes out tonight and the director isn't in the camp it goes to", () => {
  const j = (camp, out) => play(e => { e.journalist = { back: camp, act: "scoop" }; e[{ s: "speaker", g: "general" }[camp]].promises[2] = "press"; e.president.promises[2] = "service"; if (camp === "g") { e.general.promises[1] = "service"; } if (out) murder(e); }).detail.journalist.n;
  assert.equal(j("s", true), 3); assert.equal(j("s", false), 1); assert.equal(j("g", true), 1);
});
test("archbishop: 2 more if the banker isn't in the camp it goes to", () => {
  assert.equal(G.ROLES.archbishop.str, 1); assert.equal(play(set("archbishop", { act: "sermon" })).detail.archbishop.n, 1);
  assert.equal(play(e => { e.archbishop.act = "sermon"; e.banker.back = "n"; }).detail.archbishop.n, 3);
  assert.equal(play(e => { e.archbishop = { back: "n", act: "sermon", gift: "p", vote: "no" }; }).total.p, 11); assert.equal(play(e => { e.archbishop = { back: "n", act: "sermon", gift: "g", vote: "no" }; }).total.g, 9);
});
test("lawyer, waiter, journalist and director are ordinary team players now", () => {
  const r = play(e => { e.lawyer.act = "help"; e.lawyer.target = "speaker"; e.docker.act = "tax"; e.banker.act = "plus2"; }); assert.equal(r.ruler, "s"); assert.ok(r.win.lawyer && r.win.doctor && r.win.senator && !r.win.waiter);
  assert.equal(play(e => { e.waiter.back = "g"; e.general.promises = ["inquiry", "debts", "mine"]; }).detail.waiter.counts, true);
});
test("Karst: attacks only without a treaty, the director may help it, and then nobody else wins", () => {
  assert.equal(play().karst, null); const r = play(e => { noTreaty(e); e.director.back = "k"; }); assert.deepEqual([r.karst.strength, r.ruler], [14, "k"]); assert.deepEqual(G.IDS.filter(i => r.win[i]), ["director"]);
  const h = play(e => { noTreaty(e); e.general.act = "defend"; e.banker.back = "n"; }); assert.equal(h.karst.wins, false); assert.ok(h.win.general);
  assert.ok(play(set("director", { back: "k" })).left.includes("director"));
});
test("votes, illness, blackmail, insurance, speech as before", () => {
  const yes = (...x) => e => x.forEach(i => e[i].vote = "yes"); assert.equal(play(yes("senator")).removed, false); const r = play(yes("senator", "mine")); assert.equal(r.removed, true); assert.deepEqual([r.total.p, r.total.s], [7, 11]);
  assert.deepEqual(play(set("speaker", pub("president", "illness"))).votes, { yes: 3, no: 3 }); assert.equal(play(e => { yes("senator")(e); e.senator.act = "speech"; }).removed, true);
  assert.equal(play(e => { yes("senator", "mine")(e); e.banker = { back: "g", act: "blackmail", vote: "no" }; }).removed, false); assert.equal(play(set("banker", { act: "insure" })).total.s, 11);
});
test("accusations, silence, knife, protection, slander, massacre as before", () => {
  assert.deepEqual(play(murder).out, ["massacre"]); assert.equal(play(set("docker", pub("mine", "murder"))).detail.docker.n, 1); assert.equal(play(set("second", pub("waiter", "rebel"))).total.g, 8);
  assert.deepEqual(play(e => { murder(e); e.general.act = "silence"; e.general.target = "docker"; }).out, []); assert.deepEqual(play(e => { murder(e); e.doctor.act = "knife"; e.doctor.target = "docker"; }).out, []);
  assert.equal(play(e => { e.director.act = "arrest"; e.director.target = "speaker"; e.partner = { act: "protect", target: "speaker" }; }).detail.speaker.n, 2); assert.equal(play(set("journalist", { act: "slander", target: "partner" })).total.p, 7);
  assert.equal(play(set("journalist", pub("director", "treason"))).detail.director.n, 0); assert.equal(play(set("archbishop", pub("president", "illness"))).detail.archbishop.n, -1);
});
test("five secrets; the lawyer has none any more; three charges fit nobody", () => {
  assert.equal(Object.keys(G.SECRETS).length, 5); assert.ok(!Object.values(G.SECRETS).some(s => s.about === "lawyer")); assert.equal(G.CHARGES.filter(c => !Object.values(G.SECRETS).some(s => s.charge === c)).length, 3);
  const d = play(set("archbishop", { act: "bless" })).detail; assert.deepEqual(G.IDS.filter(i => /blessed/.test(d[i].why)), ["president", "general", "doctor", "senator", "director"]);
});
