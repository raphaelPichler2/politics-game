// node --test prototype/winterball/room-36.test.js : who hears what in the room, with scripted players instead of agents.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path");
const G = require("./engine-36.js"), { play, dawn } = require("./room-36.js");
const back = { ambassador: "p", archbishop: "s", banker: "g", lawyer: "s", doctor: "s", senator: "s", mine: "p", journalist: "s", director: "g", waiter: "s" };
const pr = { president: ["treaty", "mine", "church"], speaker: ["pardon", "elections", "courts"], general: ["inquiry", "debts", "service"] };
const envelope = id => ({ act: "none", back: back[id], promises: pr[id], ...(G.ROLES[id].votes ? { vote: "no" } : {}) });
async function game(script = {}) {
  const heard = Object.fromEntries(G.IDS.map(i => [i, ""])), sys = {}, dir = fs.mkdtempSync(path.join(os.tmpdir(), "room36-"));
  const ask = async (id, system, text, kind, round) => { sys[id] = system; heard[id] += "\n" + text; return script[kind]?.(id, round, text) ?? (kind === "envelope" ? { envelope: envelope(id) } : kind === "debrief" ? { debrief: "ok" } : {}); };
  const out = await play({ dir, cast: {}, ask, rounds: 2 });
  return { heard, sys, out, dir };
}
test("everybody hears what is said in the room", async () => {
  const { heard } = await game({ room: (id, r) => id === "banker" && r === 1 ? { say: "Money talks." } : {} });
  for (const id of G.IDS) if (id !== "banker") assert.match(heard[id], /Banker: Money talks\./, id);
});
test("two guests who leave together are seen by all, but only they hear it", async () => {
  const { heard } = await game({ room: (id, r) => id === "banker" && r === 1 ? { aside: "general" } : {}, invited: id => id === "general" ? { go: "banker" } : {}, aside: (id, r) => r === 1 ? { say: id === "banker" ? "psst money" : "psst guns" } : {} });
  assert.match(heard.general, /psst money/); assert.match(heard.banker, /psst guns/);
  for (const id of G.IDS) if (!["banker", "general"].includes(id)) { assert.doesNotMatch(heard[id], /psst/, id); assert.match(heard[id], /Banker and the General went to another room/, id); }
});
test("nobody can be dragged out: a refusal is public and there is no talk", async () => {
  let talked = 0; const { heard } = await game({ room: (id, r) => id === "banker" && r === 1 ? { aside: "general" } : {}, aside: (id, r) => { if (r === 1 || r === 2) talked++; return {}; } });
  assert.equal(talked, 0); assert.match(heard.waiter, /General stayed in the room/);
});
test("each guest is in at most one pair per round", async () => {
  const { out } = await game({ room: id => id !== "general" ? { aside: "general" } : { aside: "banker" }, invited: (id, r, t) => ({ go: "general" }) });
  for (const r of [1, 2]) { const p = out.pairs.filter(x => x.round === r).flatMap(x => x.pair); assert.ok(p.length); assert.equal(new Set(p).size, p.length); }
});
test("each leader talks alone with the second before round 1", async () => {
  const { heard, sys } = await game({ aside: (id, r) => r === 0 ? { say: `plan of ${id}` } : {} });
  for (const [a, b] of [["president", "partner"], ["speaker", "docker"], ["general", "second"]]) { assert.match(heard[a], new RegExp(`plan of ${b}`)); assert.match(heard[b], new RegExp(`plan of ${a}`)); }
  for (const id of G.IDS) if (!G.ROLES[id].team) assert.doesNotMatch(heard[id], /plan of/, id); assert.match(sys.waiter, /Before round 1/);
});
test("in the other room each of the two speaks twice, and knows how often is left", async () => {
  const left = []; const { heard } = await game({ room: (id, r) => id === "banker" && r === 1 ? { aside: "general" } : {}, invited: id => id === "general" ? { go: "banker" } : {}, aside: (id, r, t) => { if (r && id === "banker") left.push(/(\d) more time|last thing/.exec(t)[0]); return r ? { say: `line of ${id}` } : {}; } });
  assert.equal(heard.general.match(/line of banker/g).length, 2); assert.deepEqual(left, ["1 more time", "last thing"]);
});
test("briefings: nobody is told the rebel leader, liars are believed less, no files or other games mentioned", async () => {
  const { sys, heard } = await game(); for (const id of G.IDS) { if (id !== "doctor") assert.doesNotMatch(sys[id], /doctor[^.\n]*rebel leader|rebel leader[^.\n]*doctor/i, id); assert.match(sys[id], /believe them less/); assert.doesNotMatch(heard[id], /"notes"|"reasoning"/); assert.match(sys[id], /^This is a playtest of a fictional party game/); assert.doesNotMatch(sys[id], /\/Users|\/private|node |\.json|undefined/, id); }
});
test("a bad envelope is asked for again", async () => {
  let n = 0; const { out } = await game({ envelope: id => id === "banker" && !n++ ? { envelope: { back: "g", act: "arrest" } } : { envelope: envelope(id) } });
  assert.equal(n, 2); assert.deepEqual(out.late, []);
});
test("the dawn lays everything open and explains failed actions and broken promises", () => {
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)]));
  Object.assign(env.director, { act: "arrest", target: "general" }); Object.assign(env.second, { act: "protect", target: "general" }); Object.assign(env.partner, { act: "extra", target: "press" }); Object.assign(env.waiter, { act: "wine", target: "partner" });
  const r = G.resolve({ env }), t = dawn(env, r);
  for (const x of [/Director tried to arrest the General[^\n]*protected/, /Waiter spilled wine over President's partner[^\n]*failed/, /Archbishop[^\n]*Speaker[^\n]*church[^\n]*not[^\n]*no team/, /Doctor[^\n]*rebel/]) assert.match(t, x);
  for (let i = 1; i <= 7; i++) assert.match(t, new RegExp(`## ${i}\\.`)); assert.doesNotMatch(t, /undefined|NaN/);
  for (const c of G.CAMPS) assert.equal(G.IDS.filter(i => r.detail[i].camp === c && r.detail[i].counts).reduce((a, i) => a + r.detail[i].n, 0) + (c === (r.removed ? "s" : "p") ? G.NUM.guard : 0), r.total[c]);
});
test("the dawn explains accusations: true, wrong, and who turns away", () => {
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); env.general.promises = ["treaty", "church", "service"]; env.ambassador.back = env.archbishop.back = "g"; env.mine.back = "r";
  Object.assign(env.docker, { act: "publish", target: "general", charge: "murder" }); Object.assign(env.second, { act: "publish", target: "waiter", charge: "rebel" }); Object.assign(env.archbishop, { act: "bless" });
  const r = G.resolve({ env }), t = dawn(env, r);
  for (const x of [/Dockworkers' leader accused the General of murder: true![^\n]*Hollow Ford/, /second accused the Waiter of rebel: wrong\. The Army counts 2 less/, /Archbishop turns away from the General/, /Archbishop blessed everybody[^\n]*the President/, /Mine owner stood with the rebels, but there was no uprising: no team/]) assert.match(t, x);
  assert.doesNotMatch(t, /undefined|NaN|token/);
  for (const c of G.CAMPS) assert.equal(G.IDS.filter(i => r.detail[i].camp === c && r.detail[i].counts).reduce((a, i) => a + r.detail[i].n, 0) + (c === (r.removed ? "s" : "p") ? G.NUM.guard : 0), r.total[c]);
});
test("sheets: strength, actions, and who knows which secret from the start", async () => {
  const { sys, heard } = await game(), about = (id, re) => re.test(sys[id]);
  for (const id of G.IDS) { assert.match(sys[id], new RegExp(`strength is \\*\\*${G.ROLES[id].str}\\*\\*`), id); for (const a of G.ACTIONS[id]) assert.ok(sys[id].includes("- `" + a + "`:"), id + a); assert.doesNotMatch(sys[id] + heard[id].split("You WIN")[0].split("You LOSE")[0], /\btoken|\bhunt:|T-\d/i, id); }
  const who = re => G.IDS.filter(id => about(id, re)).sort().join();
  assert.equal(who(/ordered the massacre/), "general,senator"); assert.equal(who(/President is dying/), "archbishop,doctor,president"); assert.equal(who(/owes the Banker everything/), "banker,senator");
  assert.equal(who(/finish(es)? last|take over a beaten camp/), ""); assert.equal(who(/Karst pays the Director/), "director,waiter"); assert.equal(who(/Doctor is the leader of the rebels/), "doctor");
  assert.equal(who(/blackmail the senator|decide the Indebted senator's vote/), "banker,senator".split(",").filter(id => about(id, /blackmail the senator|decide the Indebted senator's vote/)).join());
  assert.equal(who(/massacre/i), "general,senator"); assert.equal(who(/strength of 2\. You don't know/), "docker,mine,second");
});
test("public rules: the crime rule, all charges, the rebels, and no hint who is guilty", async () => {
  const { sys } = await game(); for (const c of G.CHARGES) assert.ok(sys.waiter.includes("| `" + c + "` |"), c);
  const rules = fs.readFileSync(path.join(__dirname, "../../design/38-winter-ball-36-public-rules.md"), "utf8");
  assert.match(rules, /proven guilty of a crime/); assert.match(rules, /chose the rebels/); assert.doesNotMatch(rules, /massacre|hollow ford|token|\btax\b|bribery/i); assert.doesNotMatch(rules, /doctor[^.\n]*rebel|rebel[^.\n]*doctor/i);
});
test("the second's sheet names the right price of a wrong accusation", async () => {
  const { sys } = await game(), own = id => sys[id].split("# Your private sheet")[1];
  assert.match(own("second"), /`publish`:[^\n]*Wrong: the Army counts 2 less/); assert.doesNotMatch(own("second"), /Wrong: you count 1 less/); assert.match(own("docker"), /Wrong: you count 1 less/);
});
test("version 22 at dawn: strike, trade, insurance, weapons, silenced accusations, wine over a protector", () => {
  const mk = f => { const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); f(env); const r = G.resolve({ env }), t = dawn(env, r); assert.doesNotMatch(t, /undefined|NaN/); return t; };
  const a = mk(e => { e.docker.act = "strike"; e.waiter.act = "plus1"; e.ambassador.act = "trade"; e.banker.act = "insure"; e.mine.act = "arm"; Object.assign(e.general, { act: "silence", target: "speaker" }); Object.assign(e.speaker, { act: "publish", target: "general", charge: "murder" }); });
  for (const x of [/general strike\. Nothing they added counts for: the Waiter\./, /2 more for the Dockworkers' leader/, /insured the loser of the vote: 3 more for the Speaker/, /\*\*the Speaker: [^\n]*insurance 3/, /without an uprising, nothing happens/, /General silenced the Speaker/, /Speaker wanted to accuse the General of murder, but was silenced/]) assert.match(a, x);
  const b = mk(e => { Object.assign(e.second, { act: "protect", target: "general" }); Object.assign(e.waiter, { act: "wine", target: "second" }); Object.assign(e.director, { act: "arrest", target: "general" }); }); assert.doesNotMatch(b, /second protected/); assert.match(b, /Director arrested the General/);
  const u = mk(e => { e.doctor = { back: "r", act: "uprising" }; e.mine = { back: "r", act: "arm", vote: "no" }; }); assert.match(u, /The Doctor called an uprising[^\n]*at most 4[^\n]*\(3, \+1[^\n]*(succeeded|failed)/); assert.match(u, /weapons to the rebels: nothing extra/); assert.doesNotMatch(u, /for the weapons/);
  assert.match(mk(e => { Object.assign(e.general, { act: "arrest", target: "speaker" }); }), /General arrested the Speaker/);
});
test("version 22 sheets: who knows about the tax, the blackmail and the weapons; the rebel leader could be anybody", async () => {
  const { sys } = await game(), own = id => sys[id].split("# Your private sheet")[1];
  assert.match(own("banker"), /Dockworkers' leader can tax you/); assert.deepEqual(G.IDS.filter(id => /arm the rebels/.test(own(id))), ["docker", "doctor"]);
  assert.deepEqual(G.IDS.filter(id => /blackmail the senator/.test(own(id))), ["senator"]); assert.match(sys.waiter, /could be any of the ten guests/); assert.match(own("archbishop"), /can't publish anything yourself/); assert.doesNotMatch(own("archbishop"), /`charge` = the secret/);
});
test("version 23: sheets and dawn speak of two yes votes", async () => {
  const { sys } = await game(); for (const id of ["president", "archbishop", "doctor"]) assert.match(sys[id], /two more yes votes/, id); assert.match(sys.doctor, /President is your patient/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); Object.assign(env.speaker, { act: "publish", target: "president", charge: "illness" }); assert.match(dawn(env, G.resolve({ env })), /Two more yes, because the President is dying/);
});
test("version 23: the senator is told that silence and knowledge both have a price", async () => {
  const { sys } = await game(); assert.match(sys.senator, /General would pay a lot for your silence, and his rivals for what you know/);
});

test("version 24 sheets: a promise and the way without a team for all ten guests; nothing is left of the old goals", async () => {
  const { sys } = await game(), own = id => sys[id].split("# Your private sheet")[1];
  for (const id of G.IDS) { const w = G.ROLES[id].says || G.ROLES[id].wants; if (w) { assert.ok(own(id).includes("`" + w + "`"), id); assert.match(own(id), /Without a team[^\n]*first and the third/, id); assert.ok(sys[id].includes("| `" + w + "`")); } else assert.doesNotMatch(own(id), /Without a team/, id); assert.doesNotMatch(sys[id], /\bcoup\b|did NOT write `mine`|Director loses/, id); }
  assert.match(own("journalist"), /`scoop`:[^\n]*Director/); assert.match(own("archbishop"), /`sermon`:[^\n]*Banker/); assert.doesNotMatch(own("journalist"), /you lose/);
  for (const id of G.IDS) if (id !== "doctor") assert.doesNotMatch(own(id), /Doctor[^\n]*(uprising|rebel lead)/, id);
});
test("version 24 envelopes: guests may stand alone and name a gift; leaders and seconds are not asked", async () => {
  const { heard } = await game(); const mid = id => heard[id].split("Midnight")[1].split("The game is over")[0];
  for (const id of G.IDS) if (G.ROLES[id].team) assert.doesNotMatch(mid(id), /"gift"|the rebels: no team/, id); else assert.match(mid(id), /r \(the rebels: no team\)/, id);
  assert.match(mid("banker"), /"gift"/); assert.match(mid("doctor"), /"gift"/); assert.doesNotMatch(mid("lawyer"), /"gift"/);
});
test("version 24 dawn: gifts, who is without a team, and whether it was close", () => {
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); env.banker = { back: "n", act: "plus3", gift: "p" };
  const r = G.resolve({ env }), t = dawn(env, r); assert.match(t, /\*\*the President: [^\n]*gift of the Banker 3/); assert.match(t, /Banker stood alone/); assert.match(t, /Without a team: [^\n]*the Banker/); assert.match(t, /between the first and the third camp: \d+/); assert.doesNotMatch(t, /undefined|NaN/);
  for (const c of G.CAMPS) { const l = t.split("\n").find(x => x.startsWith(`- **${{ p: "the President", s: "the Speaker", g: "the General" }[c]}: `)); assert.ok(l.includes(`: ${r.total[c]}**`)); }
});

test("version 25: only the doctor's sheet says that the hospital is a cover for the pardon; leaders see both on their list", async () => {
  const { sys, heard } = await game(), own = id => sys[id].split("# Your private sheet")[1].split("## Ids")[0];
  assert.match(own("doctor"), /only your cover: `hospital` gives you no seat[^\n]*`pardon`/); for (const id of G.IDS) if (id !== "doctor") assert.doesNotMatch(own(id), /pardon|hospital/, id);
  const mid = id => heard[id].split("Midnight")[1].split("Since your last turn")[0]; assert.match(mid("president"), /hospital, pardon/); assert.match(mid("general"), /hospital/); assert.doesNotMatch(mid("general"), /pardon/);
  assert.match(sys.waiter, /The uprising/); assert.equal(mid("doctor").match(/"back": "[^"]*"/)[0], mid("waiter").match(/"back": "[^"]*"/)[0]);
});

test("version 26: sheets, rules and envelopes match the new numbers", async () => {
  const { sys, heard } = await game(), own = id => sys[id].split("# Your private sheet")[1], mid = id => heard[id].split("Midnight")[1].split("Since your last turn")[0];
  for (const id of G.IDS) { assert.doesNotMatch(sys[id], /Guard \(2\)|Guard adds 2|doubles|counts double|You can only reach|Ambassador knows|Ambassador has something/, id); assert.match(sys[id], /Guard \(3\)/, id); }
  assert.match(own("president"), /Guard adds 3/); assert.match(own("president"), /`extra`:[^\n]*only one counts/); assert.match(own("partner"), /`extra`:[^\n]*only one counts/); assert.match(own("senator"), /`speech`:[^\n]*three times/); assert.match(own("journalist"), /`scoop`: you count 2 more/); assert.match(own("journalist"), /Waiter[^\n]*Director/);
  assert.match(own("waiter"), /`wine`:[^\n]*any (other )?guest/); assert.match(own("director"), /his action fails/); assert.match(mid("president"), /or promise/); assert.doesNotMatch(own("ambassador"), /Karst pays|treason/);
});
test("version 26 dawn: triple vote, Guard 3 and the exposed director", () => {
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); Object.assign(env.senator, { act: "speech", vote: "yes" }); Object.assign(env.docker, { act: "publish", target: "director", charge: "treason" }); Object.assign(env.director, { act: "arrest", target: "speaker" }); Object.assign(env.president, { act: "extra", target: "press" });
  const r = G.resolve({ env }), t = dawn(env, r); assert.match(t, /yes, three times because of a speech/); assert.match(t, /The Guard \(3\) goes to the Speaker/); assert.match(t, /Guard 3/); assert.match(t, /The Director was exposed, so that action \(arrest\) failed/); assert.doesNotMatch(t, /Director arrested|undefined|NaN|Guard 2|Guard \(2\)/); assert.match(t, /The President promised one thing more: press/);
  for (const c of G.CAMPS) assert.ok(t.includes(`: ${r.total[c]}** =`));
});

test("version 27: sheets and dawn know the doubling and nothing is left of slander", async () => {
  const { sys } = await game(), own = id => sys[id].split("# Your private sheet")[1]; for (const id of G.IDS) assert.doesNotMatch(sys[id], /slander/, id);
  for (const id of ["partner", "waiter", "journalist"]) assert.match(own(id), /`double`: [^\n]*`target`[^\n]*twice/, id); assert.match(sys.banker, /Guard belongs to no guest and is never doubled/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); Object.assign(env.partner, { act: "double", target: "ambassador" }); Object.assign(env.waiter, { act: "double", target: "speaker" }); Object.assign(env.director, { act: "arrest", target: "speaker" });
  const r = G.resolve({ env }), t = dawn(env, r); assert.match(t, /President's partner doubled the Ambassador: 6 instead of 3/); assert.match(t, /The Waiter doubled the Speaker, but there was nothing to double/); assert.match(t, /Ambassador 6 \(3, doubled\)/); assert.doesNotMatch(t, /undefined|NaN/);
});
test("version 28: the President's sheet and the dawn know the arrest", async () => {
  const { sys, heard } = await game(), own = id => sys[id].split("# Your private sheet")[1]; assert.match(own("president"), /`arrest`:/); assert.doesNotMatch(own("president"), /`publish`:/); assert.doesNotMatch(own("director"), /These guests can publish/); assert.match(own("ambassador"), /President[^\n]*arrest/);
  assert.doesNotMatch(heard.president.split("Midnight")[1].split("Since your last turn")[0], /"charge"/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); Object.assign(env.president, { act: "arrest", target: "banker" }); assert.match(dawn(env, G.resolve({ env })), /The President arrested the Banker, whose strength is 0/);
});

test("version 29: nobody is told that the Ambassador leaves a guilty leader", async () => {
  const { sys } = await game(); for (const id of G.IDS) { assert.doesNotMatch(sys[id], /Archbishop\s+and the Ambassador/, id); assert.match(sys[id], /The church keeps clean hands/, id); }
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); env.general.promises = ["treaty", "church", "service"]; env.ambassador.back = "g"; env.archbishop.back = "g"; Object.assign(env.docker, { act: "publish", target: "general", charge: "murder" });
  const t = dawn(env, G.resolve({ env })); assert.doesNotMatch(t, /Ambassador turns away/); assert.match(t, /Archbishop turns away/);
});

test("version 30: sheet and dawn say when the weapons count", async () => {
  const { sys } = await game(); assert.match(sys.mine, /`arm`:[^\n]*If you choose the rebels yourself, they already get that 1 and the weapons add nothing/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); env.doctor = { back: "r", act: "uprising" }; env.mine.act = "arm";
  const t = dawn(env, G.resolve({ env })); assert.match(t, /weapons to the rebels: 1 more/); assert.match(t, /at most 4 apart \(3, \+1 for the weapons\)/);
});

test("version 35 (was version 30): all ten sheets offer the rebels, and the public rules don't say who widens the distance", async () => {
  const { sys } = await game(), own = id => sys[id].split("# Your private sheet")[1];
  for (const id of G.IDS.filter(i => !G.ROLES[i].team)) assert.match(own(id), /you chose the rebels/, id);
  const rules = sys.banker.split("# Your private sheet")[0]; assert.match(rules, /at most 3 apart/); assert.match(rules, /it is 4, never more/); assert.doesNotMatch(rules, /Mine owner[^.\n]*(rebels|uprising)/i); assert.doesNotMatch(rules, /every guest who chose/); assert.doesNotMatch(own("doctor"), /every guest who chose/);
});

test("version 30: nobody hears of a hero any more; sheet and dawn know the General's defence", async () => {
  const { sys } = await game(); for (const id of G.IDS) assert.doesNotMatch(sys[id], /\bhero\b/i, id);
  assert.match(sys.general, /`defend`: if Karst attacks, you count 4 more/); assert.match(sys.waiter, /General: count 4 more if Karst attacks/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); for (const i of ["president", "speaker", "general"]) { const c = G.ROLES[i].team, l = env[i].promises; env[i].promises = l.map(x => x === "treaty" ? G.MENUS[c].find(y => y !== "treaty" && !l.includes(y)) : x); } env.general.act = "defend";
  const t = dawn(env, G.resolve({ env })); assert.match(t, /General 7 \(3, \+4 defence against Karst\)/); assert.doesNotMatch(t, /hero|undefined|NaN/);
});

test("version 31: no sheet and no rule speaks of the wounded, and the insurance says 3", async () => {
  const { sys } = await game(); for (const id of G.IDS) assert.doesNotMatch(sys[id], /wounded|`heal`/, id); assert.match(sys.banker, /`insure`: whoever loses the vote on the President gets 3/);
});

test("version 31: the uprising is on the doctor's sheet and nobody else hears that the Doctor can do it", async () => {
  const { sys, heard } = await game(); assert.match(sys.doctor, /`uprising`: /); assert.doesNotMatch(sys.doctor, /your night action still works/);
  for (const id of G.IDS.filter(i => i !== "doctor")) { assert.doesNotMatch(sys[id], /`uprising`|Doctor[^\n]*call an uprising/, id); }
  assert.match(heard.doctor, /one of uprising, knife, plus1/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); env.doctor = { back: "r", act: "uprising" }; Object.assign(env.waiter, { act: "wine", target: "doctor" });
  const t = dawn(env, G.resolve({ env })); assert.match(t, /wanted to call an uprising, but was stopped/); assert.doesNotMatch(t, /undefined|NaN/);
});

test("version 32: the sheets know the new numbers, and the General knows what the dockworkers' leader can do", async () => {
  const { sys } = await game(), own = id => sys[id].split("# Your private sheet")[1];
  assert.match(own("general"), /Dockworkers' leader \([^)]*\): strength 1; can publish an accusation, tax/); assert.match(own("docker"), /`tax`:[^\n]*adds 3/); assert.match(own("docker"), /`strike`:[^\n]*counts 0/); assert.match(own("banker"), /`plus3`: you count 3 more/); assert.match(own("banker"), /if you add 3 while she does, she gets them/);
  for (const id of G.IDS) assert.doesNotMatch(sys[id], /undefined|NaN/, id);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); env.banker.act = "plus3"; env.docker.act = "tax"; const t = dawn(env, G.resolve({ env })); assert.match(t, /her 3 extra strength goes to the docks/); assert.doesNotMatch(t, /undefined|NaN/);
});
test("room change (user, 2026-12-26): leader and second have a last word alone after the last round, before the envelopes", async () => {
  const order = [], { heard, sys, out } = await game({ aside: (id, r) => { order.push("aside" + r); return r === 3 ? { say: `last word of ${id}` } : {}; }, envelope: id => { order.push("envelope"); return { envelope: envelope(id) }; } });
  for (const [a, b] of [["president", "partner"], ["speaker", "docker"], ["general", "second"]]) { assert.match(heard[a].split("Midnight")[0], new RegExp(`last word of ${b}`)); assert.match(heard[b].split("Midnight")[0], new RegExp(`last word of ${a}`)); }
  for (const id of G.IDS) { assert.match(sys[id], /After the last round each leader has a last word alone with their second/); if (!G.ROLES[id].team) assert.doesNotMatch(heard[id], /last word of/, id); }
  assert.ok(order.lastIndexOf("aside3") < order.indexOf("envelope")); assert.equal(out.pairs.filter(p => p.round === 3).length, 3);
});
test("room change: halfway every guest who hasn't been alone with a leader yet may talk to one of their choice, and the leader can't refuse", async () => {
  const asked = [], { heard, out, sys } = await game({ room: (id, r) => id === "banker" && r === 1 ? { aside: "general" } : {}, invited: id => id === "general" ? { go: "banker" } : {}, audience: id => { asked.push(id); return { leader: id === "waiter" ? "" : id === "lawyer" ? "banker" : "speaker" }; }, aside: (id, r) => r === 1 ? { say: `private ${id}` } : {} });
  assert.deepEqual(asked.sort(), G.IDS.filter(i => !G.ROLES[i].team && i !== "banker").sort());
  const a = out.pairs.filter(p => p.audience).map(p => p.pair); assert.equal(a.length, 7); assert.ok(a.every(p => p[1] === "speaker")); assert.ok(!a.flat().includes("waiter") && !a.flat().includes("lawyer"));
  assert.match(heard.speaker, /private doctor/); assert.match(heard.doctor, /private speaker/); assert.doesNotMatch(heard.mine, /private doctor/); assert.match(heard.banker, /Doctor and the Speaker went to another room together/); assert.match(sys.doctor, /no leader can refuse/);
});
test("the envelope form has as many closing as opening brackets", async () => {
  const { heard } = await game(); for (const id of G.IDS) { const f = heard[id].split("Midnight")[1].split("Reply: ")[1].split("\n")[0]; for (const [a, b] of ["{}", "[]"]) assert.equal(f.split(a).length, f.split(b).length, id); }
});

test("version 33: sheets and dawn know that the senator's action fails; the Journalist knows that he hides something, not what", async () => {
  const { sys } = await game(), own = id => sys[id].split("# Your private sheet")[1];
  assert.match(own("journalist"), /The Indebted senator hides something too, and you don't know what/); assert.doesNotMatch(own("journalist"), /owes the Banker/); for (const id of ["senator", "banker"]) assert.match(own(id), /his vote doesn't count, his action fails/, id); assert.match(sys.waiter, /exposed secret/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); Object.assign(env.second, { act: "publish", target: "senator", charge: "debts" }); Object.assign(env.senator, { act: "publish", target: "general", charge: "murder" });
  const t = dawn(env, G.resolve({ env })); assert.match(t, /Indebted senator was exposed, so that action \(publish\) failed/); assert.doesNotMatch(t, /Hollow Ford|undefined|NaN/);
});

test("version 34: rules, dawn and the Banker's sheet: revenge for broken promises, and who knows about the tax", async () => {
  const { sys } = await game(), own = id => sys[id].split("# Your private sheet")[1];
  assert.match(sys.waiter, /A broken promise takes revenge/); assert.match(own("banker"), /Dockworkers' leader can tax you, and the Speaker may know it too/); assert.match(own("banker"), /guess right/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])), t = dawn(env, G.resolve({ env })); assert.match(t, /Archbishop stood with[^\n]*no team[^\n]*Speaker counts 2 less/); assert.doesNotMatch(t, /undefined|NaN/);
});
test("version 35: everybody knows who can publish, and everybody without a team can choose the rebels", async () => {
  const { sys, heard } = await game(), own = id => sys[id].split("# Your private sheet")[1];
  assert.match(sys.waiter, /Five guests can publish accusations, and nobody else:\*\* the Speaker, the Dockworkers' leader, the General's second, the Indebted senator and the Journalist/);
  assert.match(own("second"), /`silence`:/); assert.match(own("archbishop"), /`silence`:/); assert.match(own("archbishop"), /`sermon`:[^\n]*`target`/); assert.doesNotMatch(own("archbishop"), /`publish`|seal of confession/);
  for (const id of G.IDS) { assert.doesNotMatch(sys[id] + heard[id].split("Midnight")[1], /`n`|n \(no team\)|only few guests can choose/i, id); if (!G.ROLES[id].team) assert.match(heard[id], /r \(the rebels: no team\)/, id); }
});
test("version 35 at dawn: the sermon and the silence of the new hands", () => {
  const mk = f => { const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); f(env); return dawn(env, G.resolve({ env })); };
  const t = mk(e => { Object.assign(e.archbishop, { act: "sermon", target: "speaker" }); Object.assign(e.second, { act: "silence", target: "docker" }); Object.assign(e.docker, { act: "publish", target: "general", charge: "murder" }); Object.assign(e.waiter, { back: "r", act: "plus1", gift: "p" }); });
  assert.match(t, /Archbishop preached for the Speaker: 2 more/); assert.match(t, /General's second silenced the Dockworkers' leader, who wanted to publish something/); assert.match(t, /Waiter stood with the rebels[^\n]*no team/); assert.match(t, /gift of the Waiter 1/); assert.doesNotMatch(t, /undefined|NaN/);
  assert.match(mk(e => { Object.assign(e.archbishop, { act: "sermon", target: "general" }); }), /Archbishop preached for the General: nothing, because the Banker is in that team/);
});

test("version 36: rules and dawn tell guests what a double promise costs", async () => {
  const { sys } = await game(); assert.match(sys.waiter, /counts \*\*2 less\*\*/); assert.match(sys.banker, /doesn't turn up/); assert.match(sys.ambassador, /The treaty is the exception/);
  const env = Object.fromEntries(G.IDS.map(i => [i, envelope(i)])); env.general.promises = ["inquiry", "debts", "mine"]; const t = dawn(env, G.resolve({ env })); assert.match(t, /General wrote `mine`, but the Mine owner didn't turn up and counts 1 less/); assert.doesNotMatch(t, /undefined|NaN/);
});
