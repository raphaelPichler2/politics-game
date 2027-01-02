// node --test prototype/winterball/live-20.test.js : what the players are given must match the engine.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const G = require("./engine-20.js"), L = path.join(__dirname, "live-20.js"), run = (...a) => cp.spawnSync("node", [L, ...a], { encoding: "utf8" });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wb20-")), rd = (...f) => fs.readFileSync(path.join(dir, ...f), "utf8"), st = () => JSON.parse(rd("state.json"));
const put = (r, id, o) => { fs.mkdirSync(path.join(dir, "r" + r), { recursive: true }); fs.writeFileSync(path.join(dir, "r" + r, id + ".json"), JSON.stringify(o)); return run("submit", dir, String(r), id); };
assert.equal(run("init", dir).status, 0);
const brief = id => rd("brief", id + ".md");

test("every briefing gives its own strength and all of its actions", () => {
  for (const id of G.IDS) { assert.match(brief(id), new RegExp(`strength is \\*\\*${G.ROLES[id].str}\\*\\*`), id); for (const a of G.ACTIONS[id]) assert.ok(brief(id).includes("`" + a + "`"), `${id}: ${a}`); }
});
test("nobody but the doctor learns who the rebel leader is", () => {
  for (const id of G.IDS) if (id !== "doctor") { assert.doesNotMatch(brief(id), /doctor[^.\n]*rebel leader|rebel leader[^.\n]*doctor/i, id); assert.doesNotMatch(brief(id), /`coup`/, id); }
  assert.match(brief("doctor"), /You are secretly the rebel leader/); assert.doesNotMatch(rd("rules.md"), /doctor[^.\n]*rebel|rebel[^.\n]*doctor/i);
});
test("only the General's strength is public, the false token is not marked", () => {
  assert.match(rd("rules.md"), /General[^\n]*strength 3/); assert.doesNotMatch(rd("rules.md"), /strength [124567]/);
  assert.match(brief("director"), /false/); assert.doesNotMatch(JSON.stringify(st().codes), /"T-..":/);
});
test("who knows what: public actions, private strengths with a reason, a few secret goals", () => {
  for (const w of [/Director[^\n]*arrest/, /Journalist[^\n]*publish/, /Archbishop[^\n]*bless/, /senator[^\n]*speech/i]) assert.match(rd("rules.md"), w);
  assert.match(brief("speaker"), /Dockworkers' leader \([^)]+\): strength 2/); assert.match(brief("archbishop"), /Star lawyer[^\n]*last/); assert.match(brief("ambassador"), /Director[^\n]*Karst[^\n]*wins/);
  for (const id of G.IDS) if (!["lawyer", "archbishop"].includes(id)) assert.doesNotMatch(brief(id), /lawyer[^\n]*finish(es)? last/i, id);
});
test("the blackmail is a secret of the Banker and the senator, the tax is unknown to the Banker", () => {
  for (const id of G.IDS) if (!["banker", "senator"].includes(id)) assert.doesNotMatch(brief(id), /blackmail/i, id);
  assert.doesNotMatch(brief("banker"), /\btax/i); assert.match(brief("banker"), /Dockworkers' leader[^\n]*perhaps more/); assert.match(brief("docker"), /Banker[^\n]*add 2, perhaps more/);
  for (const id of ["speaker", "journalist", "waiter"]) assert.match(brief(id), /Dockworkers' leader[^\n]*tax/, id); assert.doesNotMatch(rd("rules.md"), /\btax/i);
});
test("three guests know how strong the rebels are, but not who leads them", () => {
  for (const id of G.IDS) if (id !== "doctor") (["second", "mine", "docker"].includes(id) ? assert.match : assert.doesNotMatch)(brief(id), /rebels[^\n]*strength of 2/, id);
});
test("the Doctor doesn't stand out", () => {
  const r = rd("rules.md"); assert.match(r, /Doctor \| a hospital/); assert.match(r, /mine collapsed/); assert.doesNotMatch(brief("waiter"), /never seen the Doctor/);
  assert.match(brief("waiter"), /not sure[^\n]*Doctor[^\n]*lawyer/); assert.match(brief("general"), /Speaker \([^)]+\)[^\n]*publish/); assert.doesNotMatch(brief("second"), /Waiter \([^)]+\): strength/);
});
test("rounds: messages, tokens, bad hand-ins", () => {
  const c = st().codes; for (const id of G.IDS) assert.equal(put(1, id, {}).status, 0);
  assert.equal(put(1, "waiter", { messages: [{ to: "journalist", text: "psst" }], shows: [{ to: "journalist", token: c.massacre }] }).status, 0);
  assert.equal(put(1, "director", { shows: [{ to: "speaker", token: c.fake }] }).status, 0);
  assert.equal(put(1, "banker", { shows: [{ to: "speaker", token: c.massacre }] }).status, 1); assert.equal(put(1, "banker", { messages: [{ to: "nobody", text: "x" }] }).status, 1);
  assert.equal(put(1, "banker", {}).status, 0); assert.equal(put("seal", "banker", {}).status, 1);
  assert.equal(run("route", dir, "1").status, 0);
  assert.ok(st().apps.journalist.includes("massacre")); assert.match(rd("inbox2", "journalist.md"), /Waiter to you:\*\* psst/); assert.match(rd("inbox2", "speaker.md"), /Director gave you/); assert.doesNotMatch(rd("inbox2", "speaker.md"), /false|fake/i);
});
test("envelopes are checked against the engine and the night is resolved", () => {
  for (const r of [2, 3, 4]) { for (const id of G.IDS) put(r, id, {}); assert.equal(run("route", dir, String(r)).status, 0); }
  const c = st().codes, back = { ambassador: "p", archbishop: "g", banker: "g", lawyer: "s", doctor: "s", senator: "s", mine: "p", journalist: "s", director: "g", waiter: "s" };
  const pr = { president: ["treaty", "debts", "elections"], speaker: ["pardon", "elections", "courts"], general: ["church", "debts", "courts"] };
  for (const id of G.IDS) { const e = { act: "none", back: back[id], promises: pr[id] }; if (G.ROLES[id].votes) e.vote = "no"; if (id === "journalist") { e.act = "publish"; e.target = c.massacre; } assert.equal(put(5, id, { envelope: e }).status, 0, id); }
  assert.equal(put(5, "waiter", { envelope: { back: "r", act: "none" } }).status, 1); assert.equal(put(5, "waiter", { envelope: { back: "s", act: "none" } }).status, 0);
  assert.equal(run("seal", dir).status, 0); assert.match(rd("result.md"), /Speaker rules/); assert.match(rd("result.md"), /Indebted senator: no/); assert.match(rd("inbox6", "waiter.md"), /You WIN/); assert.match(rd("inbox6", "general.md"), /You LOSE/);
});
