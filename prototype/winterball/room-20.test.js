// node --test prototype/winterball/room-20.test.js : who hears what in the room, with scripted players instead of agents.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path");
const G = require("./engine-20.js"), { play, dawn } = require("./room-20.js");
const back = { ambassador: "p", archbishop: "s", banker: "g", lawyer: "s", doctor: "s", senator: "s", mine: "p", journalist: "s", director: "g", waiter: "s" };
const pr = { president: ["treaty", "debts", "elections"], speaker: ["pardon", "elections", "courts"], general: ["church", "debts", "courts"] };
const envelope = id => ({ act: "none", back: back[id], promises: pr[id], ...(G.ROLES[id].votes ? { vote: "no" } : {}) });
async function game(script = {}) {
  const heard = Object.fromEntries(G.IDS.map(i => [i, ""])), sys = {}, dir = fs.mkdtempSync(path.join(os.tmpdir(), "room20-"));
  const ask = async (id, system, text, kind, round) => { sys[id] = system; heard[id] += "\n" + text; return script[kind]?.(id, round, text) ?? (kind === "envelope" ? { envelope: envelope(id) } : kind === "debrief" ? { debrief: "ok" } : {}); };
  const out = await play({ dir, cast: {}, ask, rounds: 2, codes: { massacre: "T-11", dying: "T-12", debt: "T-13", payroll: "T-14", identity: "T-15", fake: "T-16" } });
  return { heard, sys, out, dir };
}
test("everybody hears what is said in the room", async () => {
  const { heard } = await game({ room: (id, r) => id === "banker" && r === 1 ? { say: "Money talks." } : {} });
  for (const id of G.IDS) if (id !== "banker") assert.match(heard[id], /Banker: Money talks\./, id);
});
test("two guests who leave together are seen by all, but only they hear it", async () => {
  const { heard } = await game({ room: (id, r) => id === "banker" && r === 1 ? { aside: "general" } : {}, invited: id => id === "general" ? { go: "banker" } : {}, aside: (id, r) => r ? { say: id === "banker" ? "psst money" : "psst guns" } : {} });
  assert.match(heard.general, /psst money/); assert.match(heard.banker, /psst guns/);
  for (const id of G.IDS) if (!["banker", "general"].includes(id)) { assert.doesNotMatch(heard[id], /psst/, id); assert.match(heard[id], /Banker and the General went to another room/, id); }
});
test("nobody can be dragged out: a refusal is public and there is no talk", async () => {
  let talked = 0; const { heard } = await game({ room: (id, r) => id === "banker" && r === 1 ? { aside: "general" } : {}, aside: (id, r) => { if (r) talked++; return {}; } });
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
test("tokens: only the receiver notices, you need to own it, one per round", async () => {
  const { heard, out } = await game({ room: (id, r) => r > 1 ? {} : id === "waiter" ? { token: { to: "speaker", code: "T-11" } } : id === "banker" ? { token: { to: "speaker", code: "T-12" } } : {} });
  assert.ok(out.state.apps.speaker.includes("massacre")); assert.ok(!out.state.apps.speaker.includes("dying")); assert.match(heard.speaker, /Waiter gave you a token/);
  assert.match(heard.banker, /don't have/); for (const id of G.IDS) if (!["waiter", "speaker"].includes(id)) assert.doesNotMatch(heard[id], /gave you a token/, id);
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
  Object.assign(env.director, { act: "arrest", target: "general" }); Object.assign(env.second, { act: "protect", target: "general" }); Object.assign(env.banker, { act: "plus2" }); Object.assign(env.waiter, { act: "wine", target: "banker" });
  const apps = structuredClone(G.START_TOKENS), r = G.resolve({ env, apps }), t = dawn(env, r);
  for (const x of [/Director tried to arrest the General[^\n]*protected/, /Waiter spilled wine over the Banker[^\n]*failed/, /Archbishop[^\n]*Speaker[^\n]*church[^\n]*not/, /Doctor[^\n]*rebel/]) assert.match(t, x);
  for (let i = 1; i <= 7; i++) assert.match(t, new RegExp(`## ${i}\\.`)); assert.doesNotMatch(t, /undefined|NaN/);
  for (const c of G.CAMPS) assert.equal(G.IDS.filter(i => r.detail[i].camp === c && r.detail[i].counts).reduce((a, i) => a + r.detail[i].n, 0) + (c === (r.removed ? "s" : "p") ? 2 : 0), r.total[c]);
});
