// node --test prototype/winterball/live-19.test.js : what the players are given must match the engine.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const G = require("./engine-19.js"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "wb19-"));
cp.execFileSync("node", [path.join(__dirname, "live-19.js"), "init", dir, "kettle", "fane"]);
const rules = fs.readFileSync(path.join(dir, "rules.md"), "utf8"), brief = id => fs.readFileSync(path.join(dir, "brief", id + ".md"), "utf8");
test("the players' rules are version 19", () => assert.match(rules.split("\n")[0], /version 19/));
test("every guest is in the guest table with the engine's strength", () => {
  const rows = rules.split("## Who is at the ball")[1].split("##")[0].split("\n");
  for (const id of G.IDS) { const key = { whip: "Whip", captain: "Captain Brand", vey: "Vey" }[id] || G.ROLES[id].n; const row = rows.find(r => r.startsWith("|") && r.split("|")[1].includes(key)); assert.ok(row, id); assert.equal(+row.split("|")[2], G.ROLES[id].str, id); }
});
test("no removed role, pledge or action is left", () => { for (const t of [rules, fs.readFileSync(path.join(dir, "seal-instructions.md"), "utf8"), ...G.IDS.map(brief)]) assert.doesNotMatch(t, /Ysolde|Northern pact|\bLend\b|Embargo|Recognise/i); });
test("the new rules are explained", () => { for (const w of [/Authenticate/, /Loans/, /disgraced/, /lock the archive/i]) assert.match(rules, w); });
test("every briefing gives its hidden action", () => { for (const id of G.IDS) for (const a of G.ACTIONS[id].slice(1)) assert.ok(brief(id).includes("`" + a + "`"), `${id}: ${a}`); });
test("submit refuses a round that isn't 1 to 5 (live 19-1: Pim handed in round \"seal\" and was dropped)", () => {
  fs.mkdirSync(path.join(dir, "rseal"), { recursive: true }); fs.writeFileSync(path.join(dir, "rseal", "pim.json"), JSON.stringify({ envelope: { back: "s", act: "wine", target: "general" } }));
  const r = cp.spawnSync("node", [path.join(__dirname, "live-19.js"), "submit", dir, "seal", "pim"], { encoding: "utf8" });
  assert.equal(r.status, 1); assert.match(r.stdout, /round must be a number from 1 to 5/);
});
test("afternoon: swap, announced radio, signed pledge", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "wb19b-")), L = path.join(__dirname, "live-19.js"), run = (...a) => cp.spawnSync("node", [L, ...a], { encoding: "utf8" });
  run("init", d, "kettle", "fane"); const st = () => JSON.parse(fs.readFileSync(path.join(d, "state.json"))), s0 = st();
  const put = (r, id, o) => { fs.mkdirSync(path.join(d, "r" + r), { recursive: true }); fs.writeFileSync(path.join(d, "r" + r, id + ".json"), JSON.stringify(o)); return run("submit", d, String(r), id); };
  for (const id of G.IDS) put(1, id, {});
  assert.equal(put(1, "archivist", { forge: { about: "general", title: "Varro sold the forts", effect: "nobody", swap: "vey" } }).status, 0);
  assert.equal(put(1, "vey", { shows: [{ to: "editor", file: s0.codes.hollowford }] }).status, 0);
  assert.equal(put(1, "general", { radio: "editor" }).status, 0);
  assert.equal(put(1, "kettle", { letters: [{ to: "speaker", text: "Amnesty?" }] }).status, 0);
  assert.equal(run("route", d, "1").status, 0);
  const box = (r, id) => fs.readFileSync(path.join(d, "inbox" + r, id + ".md"), "utf8"), s1 = st();
  assert.ok(s1.apps.editor.includes("x1")); assert.ok(!s1.apps.editor.includes("hollowford"));
  assert.match(box(2, "editor"), /Vey the spy master Showed you a file:.*Varro sold the forts/); assert.doesNotMatch(box(2, "vey"), /swap|forg/i); assert.match(box(2, "archivist"), /swap worked/);
  assert.match(box(2, "pim"), /Editor Lusk.* will not publish/); assert.match(box(2, "speaker"), /pledge/);
  for (const id of G.IDS) put(2, id, {}); put(2, "speaker", { wrenReply: { text: "Agreed", pledge: true } }); /* live 19-3: this shape arrived as [object Object] */ run("route", d, "2");
  assert.deepEqual(st().pledged, ["s"]); assert.match(box(3, "kettle"), /signed word/); assert.match(box(3, "kettle"), /from Speaker Orsen:\*\* Agreed/);
  const e = t => ({ envelope: { back: "g", act: "radio", target: t, promises: ["mine", "church", "debts"] } });
  assert.equal(put(5, "general", e("editor")).status, 0); assert.equal(put(5, "general", e("vey")).status, 1);
});
