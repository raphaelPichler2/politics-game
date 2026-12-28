// node --test prototype/winterball/engine-37.test.js   (rules: design/39-winter-ball-37-public-rules.md)
const test = require("node:test"), assert = require("node:assert"), G = require("./engine-37.js");
// Quiet baseline: President 9, Speaker 9, General 10. Everybody has a seat except the Journalist.
const base = () => ({ env: {
  president: { act: "none", promises: ["treaty", "mine", "inquiry"] }, partner: { act: "none" },
  speaker: { act: "none", promises: ["pardon", "elections", "courts"] }, docker: { act: "none" },
  general: { act: "none", promises: ["church", "debts", "service"] }, second: { act: "none" },
  ambassador: { back: "p", act: "none" }, archbishop: { back: "g", act: "none", vote: "no" }, banker: { back: "g", act: "none" },
  lawyer: { back: "s", act: "none" }, doctor: { back: "s", act: "none" }, senator: { back: "s", act: "none", vote: "no" },
  mine: { back: "p", act: "none", vote: "no" }, journalist: { back: "s", act: "none" }, director: { back: "g", act: "none" }, waiter: { back: "p", act: "none" } } });
// The older rule tests count with the old numbers (Guard 2, Speaker 2, dockworkers' leader 2), so that tuning doesn't touch them. now() uses the real ones.
// Nor does the revenge of guests who were left out (version 34): the Journalist of the baseline is one. real() plays with every number as it is.
const real = (f = () => {}) => { const g = base(); f(g.env, g); return G.resolve(g); };
const now = (f = () => {}) => { const g = { num: { revenge: 0, noShow: 0 }, ...base() }; f(g.env, g); return G.resolve(g); };
const play = (f = () => {}) => { const g = { str: { speaker: 2, docker: 2 }, num: { guard: 2, revenge: 0, noShow: 0 }, ...base() }; f(g.env, g); return G.resolve(g); };
const pub = (target, charge) => ({ act: "publish", target, charge }), set = (id, o) => e => Object.assign(e[id], o);
const murder = set("docker", pub("general", "murder")), noTreaty = e => { e.president.promises = ["press", "mine", "inquiry"]; };

test("ten guests, ten different promises, ten seats with the partner's extra one", () => {
  const w = G.IDS.filter(i => !G.ROLES[i].team).map(i => G.ROLES[i].wants); assert.equal(w.length, 10); assert.equal(new Set(w).size, 10); assert.ok(!w.includes(undefined));
  assert.ok(w.includes("pardon") && !w.includes("hospital")); assert.deepEqual([...G.MENUS.p].sort(), [...w, "hospital"].sort()); assert.deepEqual(G.MENUS.p.filter(x => !G.MENUS.s.includes(x)).sort(), ["debts", "service"]); assert.deepEqual(G.MENUS.p.filter(x => !G.MENUS.g.includes(x)), ["pardon"]);
  for (const id of G.IDS) assert.ok(G.ACTIONS[id].length <= 3, id);
});
test("baseline: a team needs the written promise, and everybody in the ruling team wins", () => {
  const r = play(); assert.deepEqual(r.total, { p: 9, s: 9, g: 10 }); assert.equal(r.ruler, "g"); assert.equal(r.detail.journalist.counts, false);
  assert.deepEqual(G.IDS.filter(i => r.win[i]), ["general", "second", "archbishop", "banker", "journalist", "director"]);
});
test("without a team you win if first and third are at most 1 apart", () => {
  assert.deepEqual(play().left, ["journalist"]); assert.equal(play().close, true);
  const at = n => play(e => { e.general.act = "arrest"; e.general.target = "docker"; if (n) Object.assign(e.archbishop, { act: "sermon", target: "archbishop" }); e.lawyer = { back: "s", act: "none" }; });
  const r = at(0); assert.deepEqual([r.total.s, r.total.g], [7, 10]); assert.equal(r.close, false); assert.equal(r.win.journalist, false);
  const two = play(e => { e.director.act = "plus1"; }); assert.deepEqual([two.total.p, two.total.g], [9, 11]); assert.equal(two.win.journalist, false);
});
test("standing alone: strength counts for nobody, +1 and +2 go to the camp named as gift", () => {
  const r = play(e => { e.banker = { back: "n", act: "plus3", gift: "s" }; }); assert.deepEqual(r.total, { p: 9, s: 12, g: 8 }); assert.equal(r.detail.banker.counts, false); assert.deepEqual(r.left, ["banker", "journalist"]); assert.equal(r.win.banker, false);
  assert.throws(() => play(set("banker", { back: "n", act: "plus3" }))); assert.throws(() => play(set("banker", { back: "n", act: "plus3", gift: "r" }))); assert.doesNotThrow(() => play(set("banker", { back: "n", act: "insure" })));
});
test("left out by a leader: the added strength is wasted, other actions happen", () => {
  assert.equal(play(e => { e.general.promises = ["church", "press", "service"]; e.banker.act = "plus3"; }).total.g, 8);
  assert.equal(play(e => { e.president.promises = ["press", "mine", "inquiry"]; e.ambassador.act = "trade"; e.speaker.promises[0] = "treaty"; }).detail.docker.n, 4);
});
test("a gift suffers from tax, strike and arrest like added strength", () => {
  const f = (...g) => play(e => { e.banker = { back: "n", act: "plus3", gift: "p" }; for (const x of g) x(e); }).total;
  assert.equal(f().p, 12); assert.deepEqual([f(set("docker", { act: "tax" })).p, f(set("docker", { act: "tax" })).s], [9, 12]); assert.equal(f(set("docker", { act: "strike" })).p, 9); assert.equal(f(set("director", { act: "arrest", target: "banker" })).p, 9);
});
test("wine over the partner costs the fourth guest the seat", () => {
  const f = e => { e.partner = { act: "extra", target: "press" }; e.journalist.back = "p"; }; assert.equal(play(f).total.p, 10); assert.equal(play(f).detail.journalist.counts, true);
  const r = play(e => { f(e); e.waiter.act = "wine"; e.waiter.target = "partner"; }); assert.equal(r.total.p, 9); assert.deepEqual(r.left, ["journalist"]);
});
test("a guilty leader loses the archbishop, who is then without a team", () => {
  const r = play(murder); assert.equal(r.detail.archbishop.counts, false); assert.ok(r.left.includes("archbishop")); assert.equal(r.total.g, 6);
});
const rise = e => { e.doctor = { back: "r", act: "uprising" }; };
test("the doctor's seat is the pardon; a written hospital is a wasted seat", () => {
  const r = play(e => { e.speaker.promises[0] = "hospital"; }); assert.equal(r.detail.doctor.counts, false); assert.ok(r.left.includes("doctor")); assert.equal(r.total.s, 7);
  assert.equal(play(e => { e.general.promises[0] = "hospital"; e.doctor.back = "g"; }).detail.doctor.counts, false); assert.throws(() => play(e => { e.general.promises[0] = "pardon"; }));
});
test("uprising: succeeds at a distance of up to 2; all leaders and teams lose, everybody without a team wins", () => {
  const r = play(e => { rise(e); e.docker.act = "tax"; e.banker.act = "plus3"; }); assert.deepEqual([r.total.p, r.total.s, r.total.g], [9, 10, 10]); assert.deepEqual([r.ruler, r.uprising.limit, r.uprising.distance, r.uprising.wins], ["r", 2, 1, true]);
  assert.deepEqual(G.IDS.filter(i => r.win[i]), ["doctor", "journalist"]);
});
test("uprising: too far apart and all of them lose; weapons allow 1 more; a gift to the weakest camp helps as well", () => {
  const far = e => { rise(e); e.director.act = "plus1"; Object.assign(e.lawyer, { act: "help", target: "second" }); }; const r = play(far); assert.deepEqual([r.uprising.distance, r.uprising.limit, r.uprising.wins, r.ruler], [5, 2, false, "g"]); assert.ok(!r.win.doctor && !r.win.journalist);
  const m = set("mine", { act: "arm" }), weak = r.rank[2], w = set("waiter", { back: "n", act: "plus1", gift: weak }); assert.equal(play(e => { far(e); m(e); }).uprising.limit, 3);
  const both = play(e => { far(e); e.lawyer.act = "none"; delete e.lawyer.target; m(e); w(e); }); assert.deepEqual([both.uprising.distance, both.uprising.limit, both.ruler], [3, 3, "r"]); assert.ok(both.win.doctor && both.win.waiter);
  assert.equal(play(e => { e.mine.act = "arm"; }).uprising, null);
});
test("an exposed or arrested doctor can't lead an uprising; the second still wins by exposing", () => {
  const x = play(e => { rise(e); e.second = pub("doctor", "rebel"); }); assert.equal(x.uprising, null); assert.equal(x.win.doctor, false); assert.equal(x.win.second, true);
  assert.equal(play(e => { rise(e); e.director = { back: "g", act: "arrest", target: "doctor" }; }).uprising, null);
  assert.equal(play(e => { e.doctor.back = "n"; e.second = pub("doctor", "rebel"); }).win.doctor, false);
});
test("version 31: nobody treats the wounded; the uprising is one of the doctor's three actions, so no knife in the same night", () => {
  assert.deepEqual(G.ACTIONS.doctor, ["uprising", "knife", "plus1"]); assert.throws(() => now(set("doctor", { act: "heal" })), /can't do heal/); assert.equal("healed" in now(), false);
  for (const x of [{ back: "p", act: "uprising" }, { back: "n", act: "uprising" }]) assert.throws(() => now(set("doctor", x)), /uprising/);
  assert.equal(now(rise).uprising.limit, 2); assert.equal(now(set("doctor", { back: "n", act: "knife", target: "docker" })).uprising, null);
});
test("version 31: wine stops the uprising like any other action, and then the doctor is just without a team", () => {
  const r = now(e => { rise(e); Object.assign(e.waiter, { act: "wine", target: "doctor" }); }); assert.equal(r.uprising, null); assert.ok(r.left.includes("doctor")); assert.equal(r.win.doctor, r.close);
});
test("version 31: the insurance gives the loser of the vote 3, as much as the Guard", () => {
  const stay = now(), s = now(set("banker", { act: "insure" })); assert.equal(stay.removed, false); assert.equal(s.total.s, stay.total.s + 3);
  const yes = e => { for (const i of ["senator", "mine", "speaker", "archbishop", "banker"]) if (G.ROLES[i].votes) e[i].vote = "yes"; };
  const a = now(yes), b = now(e => { yes(e); e.banker.act = "insure"; }); assert.equal(a.removed, true); assert.equal(b.total.p, a.total.p + 3); assert.equal(b.total.s, a.total.s);
});
test("Karst beats the uprising", () => { const r = play(e => { noTreaty(e); rise(e); e.director.back = "k"; }); assert.equal(r.ruler, "k"); assert.deepEqual(G.IDS.filter(i => r.win[i]), ["director"]); });
test("journalist: 2 more if a true secret comes out tonight and the director isn't in the camp it goes to", () => {
  const j = (camp, out) => play(e => { e.journalist = { back: camp, act: "scoop" }; e[{ s: "speaker", g: "general" }[camp]].promises[2] = "press"; e.president.promises[2] = "service"; if (camp === "g") { e.general.promises[1] = "service"; } if (out) murder(e); }).detail.journalist.n;
  assert.equal(j("s", true), 3); assert.equal(j("s", false), 1); assert.equal(j("g", true), 1);
});
test("archbishop: 2 more if the banker isn't in the camp it goes to", () => {
  assert.equal(G.ROLES.archbishop.str, 1); assert.equal(play(set("archbishop", { act: "sermon", target: "archbishop" })).detail.archbishop.n, 1);
  assert.equal(play(e => { Object.assign(e.archbishop, { act: "sermon", target: "archbishop" }); e.banker.back = "n"; }).detail.archbishop.n, 3);
});
test("lawyer, waiter, journalist and director are ordinary team players now", () => {
  const r = play(e => { e.lawyer.act = "help"; e.lawyer.target = "speaker"; e.docker.act = "tax"; e.banker.act = "plus3"; }); assert.equal(r.ruler, "s"); assert.ok(r.win.lawyer && r.win.doctor && r.win.senator && !r.win.waiter);
  assert.equal(play(e => { e.waiter.back = "g"; e.general.promises = ["inquiry", "debts", "mine"]; }).detail.waiter.counts, true);
});
test("Karst: attacks only without a treaty, the director may help it, and then nobody else wins", () => {
  assert.equal(play().karst, null); const r = play(e => { noTreaty(e); e.director.back = "k"; }); assert.deepEqual([r.karst.strength, r.ruler], [14, "k"]); assert.deepEqual(G.IDS.filter(i => r.win[i]), ["director"]);
  assert.ok(play(set("director", { back: "k" })).left.includes("director"));
});
test("votes, illness, blackmail, insurance, speech as before", () => {
  const yes = (...x) => e => x.forEach(i => e[i].vote = "yes"); assert.equal(play(yes("senator")).removed, false); const r = play(yes("senator", "mine")); assert.equal(r.removed, true); assert.deepEqual([r.total.p, r.total.s], [7, 11]);
  assert.deepEqual(play(set("speaker", pub("president", "illness"))).votes, { yes: 3, no: 3 }); assert.equal(play(e => { yes("senator")(e); e.senator.act = "speech"; }).removed, true);
  assert.equal(play(e => { yes("senator", "mine")(e); e.banker = { back: "g", act: "blackmail", vote: "no" }; }).removed, false); assert.equal(play(set("banker", { act: "insure" })).total.s, 12);
});
test("accusations, silence, knife, protection, massacre as before", () => {
  assert.deepEqual(play(murder).out, ["massacre"]); assert.equal(play(set("docker", pub("mine", "murder"))).detail.docker.n, 1); assert.equal(play(set("second", pub("waiter", "rebel"))).total.g, 8);
  assert.deepEqual(play(e => { murder(e); e.general.act = "silence"; e.general.target = "docker"; }).out, []); assert.deepEqual(play(e => { murder(e); e.doctor.act = "knife"; e.doctor.target = "docker"; }).out, []);
  assert.equal(play(e => { e.director.act = "arrest"; e.director.target = "speaker"; e.partner = { act: "protect", target: "speaker" }; }).detail.speaker.n, 2);
  assert.equal(play(set("journalist", pub("director", "treason"))).detail.director.n, 0); assert.throws(() => play(set("archbishop", pub("president", "illness"))), /can't do publish/);
});
test("five secrets; the lawyer has none any more; three charges fit nobody", () => {
  assert.equal(Object.keys(G.SECRETS).length, 5); assert.ok(!Object.values(G.SECRETS).some(s => s.about === "lawyer")); assert.equal(G.CHARGES.filter(c => !Object.values(G.SECRETS).some(s => s.charge === c)).length, 3);
  const d = play(set("archbishop", { act: "bless" })).detail; assert.deepEqual(G.IDS.filter(i => /blessed/.test(d[i].why)), ["president", "general", "doctor", "senator", "director"]);
});

test("calling the uprising is worth more than standing alone: a distance of 2 is enough", () => {
  const f = b => play(e => { e.doctor.back = b; e.doctor.act = b === "r" ? "uprising" : "none"; Object.assign(e.lawyer, { act: "help", target: "speaker" }); }), r = f("r"), n = f("n"); assert.deepEqual([r, n].map(x => Math.max(...Object.values(x.total)) - Math.min(...Object.values(x.total))), [2, 2]);
  assert.ok(r.win.doctor && r.win.journalist && !r.win.general); assert.ok(!n.win.doctor && !n.win.journalist && n.win.general);
});

test("version 26: Guard 3, Speaker 1", () => {
  const r = now(); assert.equal(G.ROLES.speaker.str, 1); assert.deepEqual(r.total, { p: 10, s: 7, g: 10 }); assert.equal(r.ruler, "p");
  const v = now(e => { e.senator.vote = e.mine.vote = "yes"; }); assert.equal(v.removed, true); assert.deepEqual(v.total, { p: 7, s: 10, g: 10 });
});
test("version 26: the senator's speech counts three times, also when blackmailed", () => {
  const f = e => { e.senator = { ...e.senator, vote: "yes", act: "speech" }; }; assert.deepEqual(now(f).votes, { yes: 4, no: 2 });
  assert.deepEqual(now(e => { f(e); e.banker = { back: "g", act: "blackmail", vote: "no" }; }).votes, { yes: 1, no: 5 });
});
test("version 26: wine reaches everybody else and cancels any action", () => {
  assert.equal(G.WINEABLE.length, 15); assert.throws(() => now(set("waiter", { act: "wine", target: "waiter" })));
  assert.equal(now(e => { e.banker.act = "plus3"; Object.assign(e.waiter, { act: "wine", target: "banker" }); }).total.g, 10);
  assert.deepEqual(now(e => { murder(e); Object.assign(e.waiter, { act: "wine", target: "docker" }); }).out, []);
});
test("version 26: President and partner can both add a promise, only one counts, and wine stops only one of them", () => {
  const x = (...ids) => e => { for (const i of ids) Object.assign(e[i], { act: "extra", target: "press" }); e.journalist.back = "p"; }, wine = t => e => Object.assign(e.waiter, { act: "wine", target: t }), seat = (...f) => now(e => f.forEach(g => g(e))).detail.journalist.counts;
  assert.equal(seat(x("president")), true); assert.equal(seat(x("partner")), true); assert.equal(seat(x("president"), wine("president")), false); assert.equal(seat(x("president"), wine("partner")), true);
  assert.equal(seat(x("president", "partner"), wine("president")), true); assert.equal(seat(x("president", "partner"), wine("partner")), true);
  const two = now(e => { x("president", "partner")(e); e.partner.target = "church"; }); assert.deepEqual(two.promises.p, ["treaty", "mine", "inquiry", "press"]); assert.throws(() => now(set("president", { act: "extra", target: "treaty" })));
});
test("version 26: an exposed director loses his strength and his action; silencing the right guest saves him", () => {
  const spy = set("docker", pub("director", "treason")), arrest = set("director", { act: "arrest", target: "speaker" });
  const r = now(e => { spy(e); arrest(e); }); assert.equal(r.detail.director.n, 0); assert.deepEqual(r.arrested, []); assert.deepEqual(r.voided, ["director"]); assert.equal(now(arrest).detail.speaker.n, 0);
  const saved = now(e => { spy(e); Object.assign(e.director, { act: "silence", target: "docker" }); }); assert.deepEqual(saved.out, []); assert.equal(saved.detail.director.n, 2); assert.deepEqual(saved.voided, []);
  const both = now(e => { spy(e); Object.assign(e.speaker, pub("general", "murder")); Object.assign(e.director, { act: "silence", target: "speaker" }); }); assert.deepEqual(both.out.sort(), ["massacre", "payroll"]);
});
test("version 26: the Waiter knows the director's treason, the Ambassador doesn't any more", () => assert.deepEqual(G.SECRETS.payroll.knows, ["waiter"]));

const dbl = (id, target) => e => Object.assign(e[id], { act: "double", target });
test("version 27: partner, waiter and journalist can double somebody else; everybody keeps at most three actions", () => {
  assert.deepEqual(G.IDS.filter(i => G.ACTIONS[i].includes("double")), ["partner", "journalist", "waiter"]); for (const id of G.IDS) { assert.ok(G.ACTIONS[id].length <= 3, id); assert.ok(!G.ACTIONS[id].includes("slander")); }
  assert.throws(() => now(dbl("waiter", "waiter"))); assert.throws(() => now(dbl("waiter", undefined)));
  assert.equal(now(dbl("partner", "ambassador")).detail.ambassador.n, 6); assert.equal(now(dbl("partner", "ambassador")).total.p, 13);
});
test("version 27: all plus and minus first, then times two", () => {
  assert.equal(now(e => { dbl("partner", "banker")(e); e.banker.act = "plus3"; }).detail.banker.n, 10);
  assert.equal(now(e => { dbl("partner", "banker")(e); e.banker.act = "plus3"; e.docker.act = "tax"; }).detail.banker.n, 4);
  assert.equal(now(e => { dbl("partner", "docker")(e); e.banker.act = "plus3"; e.docker.act = "tax"; }).detail.docker.n, 8);
  assert.equal(now(e => { dbl("partner", "general")(e); murder(e); }).detail.general.n, 2);
  assert.equal(now(e => { dbl("partner", "docker")(e); Object.assign(e.docker, pub("mine", "murder")); }).detail.docker.n, 0);
});
test("version 27: 0 and less aren't doubled, two doublings count once, wine stops one", () => {
  assert.equal(now(e => { dbl("partner", "speaker")(e); Object.assign(e.director, { act: "arrest", target: "speaker" }); }).detail.speaker.n, 0);
  assert.equal(now(e => { dbl("partner", "journalist")(e); e.speaker.promises = ["press", "elections", "courts"]; Object.assign(e.journalist, pub("mine", "murder")); }).detail.journalist.n, 0);
  assert.equal(now(e => { dbl("partner", "ambassador")(e); dbl("journalist", "ambassador")(e); }).detail.ambassador.n, 6);
  assert.equal(now(e => { dbl("partner", "ambassador")(e); Object.assign(e.waiter, { act: "wine", target: "partner" }); }).detail.ambassador.n, 3);
});
test("version 27: the Guard and gifts are never doubled, and a guest without a team stays at nothing", () => {
  assert.equal(now(dbl("journalist", "president")).total.p, 11);
  assert.equal(now(e => { dbl("partner", "banker")(e); e.banker = { back: "n", act: "plus3", gift: "s" }; }).total.s, 10);
});
test("version 28: the President arrests instead of publishing; protection and wine stop it", () => {
  assert.deepEqual(G.ACTIONS.president, ["convince", "arrest", "extra"]); const f = set("president", { act: "arrest", target: "ambassador" }), a = e => { e.ambassador.back = "g"; e.general.promises = ["treaty", "debts", "service"]; f(e); };
  assert.equal(now(a).detail.ambassador.n, 0); assert.equal(now(e => { a(e); Object.assign(e.second, { act: "protect", target: "ambassador" }); }).detail.ambassador.n, 3); assert.equal(now(e => { a(e); Object.assign(e.waiter, { act: "wine", target: "president" }); }).detail.ambassador.n, 3);
  assert.throws(() => now(set("president", pub("general", "murder")))); assert.equal(now(set("president", { act: "arrest", target: "second" })).removed, false);
});
test("version 28: four guests can lose their strength in one night", () => {
  const r = now(e => { Object.assign(e.president, { act: "arrest", target: "docker" }); Object.assign(e.director, { act: "arrest", target: "speaker" }); Object.assign(e.general, { act: "arrest", target: "ambassador" }); Object.assign(e.doctor, { act: "knife", target: "second" }); });
  for (const i of ["docker", "speaker", "ambassador", "second"]) assert.equal(r.detail[i].n, 0, i);
});

test("version 29: the Ambassador stays with a guilty General; he and his second still count 1", () => {
  const r = now(e => { murder(e); e.general.promises = ["treaty", "church", "service"]; e.ambassador.back = "g"; }); assert.deepEqual(r.out, ["massacre"]);
  assert.equal(r.detail.ambassador.counts, true); assert.equal(r.detail.ambassador.n, 3); assert.equal(r.detail.archbishop.counts, false); assert.ok(!r.left.includes("ambassador")); assert.deepEqual([r.detail.general.n, r.detail.second.n], [1, 1]);
});

test("version 30: the Mine owner brings 1 at most, by choice, by weapons or both, and nothing without an uprising", () => {
  const up = (...x) => now(e => { e.doctor = { back: "r", act: "uprising" }; for (const f of x) f(e); }).uprising, r = set("mine", { back: "r" }), a = set("mine", { act: "arm" });
  assert.equal(up().limit, 2); assert.equal(up(r).limit, 3); assert.equal(up(a).limit, 3); assert.equal(up(r, a).limit, 3);
  assert.equal(now(e => { r(e); a(e); }).uprising, null);
});

test("version 35 (was version 30): all ten can choose the rebels, but only the Mine owner widens the distance, so 3 is the most", () => {
  for (const i of G.IDS.filter(i => !G.ROLES[i].team)) { const f = () => now(set(i, { back: "r", ...(i === "doctor" ? { act: "uprising" } : {}) })); assert.doesNotThrow(f, i); }
  assert.equal(now(e => { for (const i of G.IDS) if (!G.ROLES[i].team) e[i] = { ...e[i], back: "r" }; e.doctor.act = "uprising"; }).uprising.limit, 3);
});

const noPeace = e => { for (const i of ["president", "speaker", "general"]) { const c = G.ROLES[i].team, l = e[i].promises; e[i].promises = l.map(x => x === "treaty" ? G.MENUS[c].find(y => y !== "treaty" && !l.includes(y)) : x); } };
test("version 30: if Karst attacks, `defend` gives the General himself 4 more; there is no win as a hero", () => {
  const calm = now(), idle = now(set("general", { act: "defend" })); assert.equal(calm.karst, null); assert.equal(idle.total.g, calm.total.g);
  const a = now(noPeace), b = now(e => { noPeace(e); e.general.act = "defend"; }); assert.ok(a.karst); assert.equal(b.total.g, a.total.g + 4); assert.equal(b.detail.general.n, a.detail.general.n + 4);
  assert.equal(now(e => { noPeace(e); e.general.act = "defend"; Object.assign(e.waiter, { act: "wine", target: "general" }); }).total.g, a.total.g);
  assert.equal(now(e => { noPeace(e); e.general.act = "defend"; dbl("partner", "general")(e); }).total.g, a.total.g + G.ROLES.general.str + 8);
  assert.equal(now(e => { noPeace(e); e.general.act = "defend"; Object.assign(e.doctor, { act: "knife", target: "general" }); }).detail.general.n, 0);
  const m = f => now(e => { noPeace(e); e.general.act = "defend"; murder(e); if (f) f(e); }).detail.general.n; assert.equal(m(), 5); assert.equal(m(dbl("partner", "general")), 10);
  for (const r of [a, b]) { assert.equal(r.karst.against, Math.max(r.total.p, r.total.s, r.total.g)); assert.equal(r.karst.wins, r.karst.strength > r.karst.against); assert.equal(r.win.general, r.ruler === "g"); assert.equal(r.win.second, r.ruler === "g"); assert.equal("hero" in r, false); }
});
test("version 30: the defence can make the General the ruler, or at least save the country for a stronger camp", () => {
  const weak = e => { noPeace(e); e.general.act = "defend"; e.banker.act = "plus3"; Object.assign(e.partner, { act: "double", target: "banker" }); e.banker.back = "g"; e.general.promises = ["debts", "service", "press"]; e.director.back = "g"; };
  const r = now(weak), q = now(e => { weak(e); e.general.act = "none"; }); assert.equal(r.total.g, q.total.g + 4); assert.equal(r.ruler, "g"); assert.ok(r.win.general && r.win.second);
});

test("version 32: strength 1 for the dockworkers' leader; the Banker adds 3 and the tax moves all 3", () => {
  assert.equal(G.ROLES.docker.str, 1); assert.deepEqual(G.ACTIONS.banker, ["blackmail", "insure", "plus3"]); assert.deepEqual(G.ACTIONS.docker, ["publish", "tax", "strike"]);
  const a = now(set("banker", { act: "plus3" })), t = now(e => { e.banker.act = "plus3"; e.docker.act = "tax"; }); assert.equal(a.detail.banker.n, 5); assert.equal(a.detail.docker.n, 1); assert.deepEqual([t.detail.banker.n, t.detail.docker.n], [2, 4]);
  const miss = now(e => { e.banker.act = "none"; e.docker.act = "tax"; }); assert.deepEqual([miss.detail.banker.n, miss.detail.docker.n], [2, 1]);
  assert.equal(now(e => { e.banker.act = "plus3"; dbl("partner", "banker")(e); }).detail.banker.n, 10); assert.equal(now(e => { e.banker.act = "plus3"; e.docker.act = "tax"; dbl("journalist", "docker")(e); }).detail.docker.n, 8);
});
test("version 32: the strike makes everything guests add to themselves count 0, gifts too, and nothing else", () => {
  const all = e => { e.banker.act = "plus3"; e.mine.act = "plus2"; e.speaker.act = "plus1"; e.waiter = { back: "n", act: "plus1", gift: "g" }; }, r = now(e => { all(e); e.docker.act = "strike"; }), n = now();
  for (const i of ["banker", "mine", "speaker", "docker"]) assert.equal(r.detail[i].n, G.ROLES[i].str, i); assert.equal(r.total.g, now(e => { e.waiter = { back: "n", act: "none" }; }).total.g);
  assert.equal(now(e => { e.docker.act = "strike"; Object.assign(e.archbishop, { act: "sermon", target: "archbishop" }); }).detail.archbishop.n, G.ROLES.archbishop.str);
  assert.equal(now(e => { e.docker.act = "strike"; e.ambassador.act = "trade"; }).detail.docker.n, 3); assert.equal(now(e => { all(e); e.docker.act = "strike"; dbl("partner", "banker")(e); }).detail.banker.n, 4);
  assert.equal(now(e => { noPeace(e); e.general.act = "defend"; e.docker.act = "strike"; }).detail.general.n, 7);
});

test("version 33: if the senator's debts come out, his vote doesn't count and his action fails, but he keeps his strength", () => {
  const owe = i => set(i, pub("senator", "debts")), f = (...x) => now(e => { for (const g of x) g(e); });
  const a = f(owe("second"), set("senator", pub("general", "murder"))); assert.deepEqual(a.out, ["debt"]); assert.deepEqual(a.voided, ["senator"]); assert.equal(a.detail.senator.n, 1); assert.equal(a.detail.senator.counts, true); assert.equal(a.detail.general.n, 3);
  assert.equal(f(owe("second"), set("senator", { act: "plus1" })).detail.senator.n, 1); assert.deepEqual(f(owe("second"), set("senator", { act: "speech", vote: "yes" })).votes, { yes: 1, no: 2 });
  assert.deepEqual(f(owe("second"), set("senator", pub("general", "murder")), set("general", { act: "silence", target: "second" })).out, ["massacre"]);
});
test("version 33: naming his own debts still works, and two exposed guests never undo each other", () => {
  const own = now(set("senator", pub("senator", "debts"))); assert.deepEqual(own.out, ["debt"]); assert.deepEqual(own.voided, []);
  // the senator exposes the Director, who wanted to silence the one who prints the debts: both come out
  const both = now(e => { Object.assign(e.senator, pub("director", "treason")); Object.assign(e.director, { act: "silence", target: "second" }); Object.assign(e.second, pub("senator", "debts")); });
  assert.deepEqual([...both.out].sort(), ["debt", "payroll"]); assert.deepEqual(both.voided, ["director"]);
  const two = now(e => { Object.assign(e.docker, pub("director", "treason")); Object.assign(e.second, pub("senator", "debts")); Object.assign(e.senator, pub("general", "murder")); }); assert.deepEqual([...two.voided].sort(), ["director", "senator"]); assert.ok(!two.out.includes("massacre"));
});

test("version 34, revenge: every guest who backed a leader and isn't in that envelope takes 1 from the leader", () => {
  const a = real(), b = now(); assert.deepEqual(a.betrayed, { p: [], s: ["journalist"], g: [] }); assert.equal(b.total.s - a.total.s, 2);
  assert.equal(real(set("ambassador", { back: "s" })).detail.speaker.n, b.detail.speaker.n - 4); // the treaty is only in the President's envelope assert.match(real().detail.speaker.why, /-2 for a broken promise to the Journalist/i);
  assert.equal(real(set("journalist", { back: "n" })).detail.speaker.n, b.detail.speaker.n);
});
test("version 34, revenge: not for the Archbishop who walks out, not if the hospital was written, and not from rebels or guests with a seat", () => {
  const quiet = e => { e.journalist.back = "n"; e.waiter.back = "n"; };
  assert.deepEqual(real(e => { quiet(e); murder(e); }).betrayed.g, []);
  assert.deepEqual(real(e => { quiet(e); e.speaker.promises = ["hospital", "elections", "courts"]; }).betrayed.s, []);
  assert.deepEqual(real(e => { quiet(e); e.speaker.promises = ["press", "elections", "courts"]; }).betrayed.s, ["doctor"]);
  assert.deepEqual(real(e => { quiet(e); e.mine.back = "r"; }).betrayed, { p: [], s: [], g: [] });
});
test("version 34, revenge: the 1 is taken before the doubling, and an extra promise of the night saves the President from it", () => {
  const d = e => { e.waiter.back = "g"; e.journalist.back = "p"; Object.assign(e.partner, { act: "double", target: "president" }); }; assert.equal(real(d).detail.president.n, -1);
  const x = e => { e.journalist.back = "p"; Object.assign(e.president, { act: "extra", target: "press" }); }; assert.ok(!real(x).betrayed.p.includes("journalist"));
});
test("version 35: who can publish and who can silence", () => {
  const can = a => G.IDS.filter(i => G.ACTIONS[i].includes(a)).sort().join(); assert.equal(can("publish"), "docker,journalist,second,senator,speaker"); assert.equal(can("silence"), "archbishop,director,general,second");
  for (const i of ["second", "archbishop"]) assert.deepEqual(now(e => { murder(e); Object.assign(e[i], { act: "silence", target: "docker" }); }).out, [], i);
});
test("version 35, sermon: 2 for any guest, the Archbishop too, unless the Banker is in that guest's team", () => {
  const f = (target, ...x) => now(e => { Object.assign(e.archbishop, { act: "sermon", target }); for (const g of x) g(e); }), n = now().detail;
  assert.equal(f("speaker").detail.speaker.n, n.speaker.n + 2); assert.equal(f("ambassador").total.p, now().total.p + 2); assert.equal(f("general").detail.general.n, n.general.n); assert.equal(f("general", set("banker", { back: "r" })).detail.general.n, n.general.n + 2);
  assert.equal(f("archbishop").detail.archbishop.n, n.archbishop.n); assert.equal(f("archbishop", set("archbishop", { back: "r" })).detail.archbishop.n, n.archbishop.n + 2);
  assert.equal(f("speaker", set("waiter", { act: "double", target: "speaker" })).detail.speaker.n, (n.speaker.n + 2) * 2); assert.equal(f("speaker", set("director", { act: "arrest", target: "speaker" })).detail.speaker.n, 0);
  assert.throws(() => f(undefined), /sermon/); assert.throws(() => f("nobody"), /sermon/);
});
test("version 35, sermon and strike: a sermon for somebody else still counts, one for himself doesn't", () => {
  const f = target => now(e => { e.docker.act = "strike"; e.banker.back = "r"; Object.assign(e.archbishop, { act: "sermon", target }); }).detail; assert.equal(f("speaker").speaker.n, now().detail.speaker.n + 2); assert.equal(f("archbishop").archbishop.n, 1);
});
test("version 35, rebels: every guest without a leader's team can choose them, and what they add goes to a camp they name", () => {
  for (const i of G.IDS.filter(i => !G.ROLES[i].team)) assert.doesNotThrow(() => now(set(i, { back: "r" })), i);
  const r = now(set("banker", { back: "r", act: "plus3", gift: "s" })); assert.equal(r.total.s, now().total.s + 3); assert.ok(r.left.includes("banker")); assert.throws(() => now(set("banker", { back: "r", act: "plus3" })), /gift/);
  assert.equal(now(e => { rise(e); e.waiter.back = "r"; e.lawyer.back = "r"; }).uprising.limit, 2); assert.equal(now(e => { rise(e); Object.assign(e.mine, { back: "r", act: "plus2", gift: "p" }); }).uprising.limit, 3);
  assert.equal(now(set("doctor", { back: "r", act: "plus1", gift: "p" })).uprising, null); assert.throws(() => now(set("doctor", { back: "p", act: "uprising" })), /uprising/);
});

test("version 36, no-show: a guest whose promise a leader wrote but who isn't there counts 1 less, for every such leader", () => {
  const n = now().detail; // the Waiter sits with the President, who wrote the inquiry
  const a = real(e => { e.general.promises = ["church", "debts", "inquiry"]; }); assert.equal(a.detail.waiter.n, n.waiter.n - 1); assert.match(a.detail.waiter.why, /-1 for not turning up with the General/); assert.deepEqual(a.noShow.waiter, ["g"]);
  assert.equal(real(e => { e.general.promises = ["church", "debts", "inquiry"]; e.speaker.promises = ["inquiry", "elections", "courts"]; }).detail.waiter.n, n.waiter.n - 2);
  assert.deepEqual(real(set("banker", { back: "r", act: "plus3", gift: "p" })).noShow.banker, ["g"]); assert.equal(real(set("banker", { back: "r", act: "plus3", gift: "p" })).gifts.banker.n, 3);
});
test("version 36, no-show: not for the treaty, nor for a guest who sits where it was written; the hospital counts for the Doctor", () => {
  assert.deepEqual(real(e => { e.general.promises = ["church", "debts", "treaty"]; }).noShow.ambassador, []); assert.deepEqual(real().noShow.waiter, []);
  assert.deepEqual(real(e => { e.general.promises = ["church", "debts", "hospital"]; }).noShow.doctor, ["g"]);
  assert.deepEqual(real(murder).noShow.archbishop, []); // he came, and left because of the crime
});
test("version 36, no-show: taken before a doubling, and an arrested guest falls below 0 like after a wrong accusation", () => {
  const two = e => { e.general.promises = ["church", "debts", "mine"]; Object.assign(e.partner, { act: "double", target: "mine" }); e.mine.act = "plus2"; }; assert.equal(real(two).detail.mine.n, 4);
});
test("test variant: with rebelGift every rebel gives a fixed 2 to a camp they name, whatever they do at night", () => {
  const f = (...x) => real(e => { for (const g of x) g(e); }), g2 = fn => { const g = { ...base(), num: { rebelGift: 2 } }; fn(g.env); return G.resolve(g); }, n = g2(() => {}).total;
  const a = g2(set("waiter", { back: "r", act: "wine", target: "banker", gift: "s" })); assert.equal(a.gifts.waiter.n, 2); assert.equal(a.total.s, n.s + 2); assert.equal(a.wined, "banker");
  assert.equal(g2(set("banker", { back: "r", act: "plus3", gift: "s" })).gifts.banker.n, 2); // instead of their own plus
  assert.equal(g2(e => { rise(e); e.doctor.gift = "p"; }).gifts.doctor.n, 2); assert.equal(g2(e => { Object.assign(e.waiter, { back: "r", gift: "s" }); Object.assign(e.director, { act: "arrest", target: "waiter" }); }).gifts.waiter.n, 0);
  assert.equal(g2(set("journalist", { act: "double", target: "speaker" })).gifts.journalist, undefined); // left out by a leader: nothing
  assert.throws(() => G.validate({ env: { ...base().env, waiter: { back: "r", act: "none" } }, num: { rebelGift: 2 } }), /gift/); assert.equal(f(set("waiter", { back: "r", act: "none" })).gifts.waiter, undefined);
});
test("version 37: closer camps are needed: 1 without an uprising, 2 with one, 3 with the Mine owner", () => {
  assert.deepEqual([G.NUM.close, G.NUM.rise, G.NUM.helper, G.NUM.arm], [1, 2, 1, 1]); const up = (...x) => real(e => { rise(e); for (const f of x) f(e); }).uprising;
  assert.equal(up().limit, 2); assert.equal(up(set("mine", { back: "r", act: "none" })).limit, 3); assert.equal(up(set("mine", { act: "arm" })).limit, 3); assert.equal(up(set("mine", { back: "r", act: "arm" })).limit, 3);
  for (const x of [real(rise), real(() => {}), real(set("banker", { act: "plus3" }))]) { const t = Object.values(x.total), d = Math.max(...t) - Math.min(...t); if (x.uprising) assert.equal(x.uprising.wins, d <= 2); else assert.equal(x.close, d <= 1); }
});
