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
