// node --test prototype/winterball/engine-19.test.js
const test = require("node:test"), assert = require("node:assert");
const G = require("./engine-19.js");
// Quiet baseline: nobody's action changes the count.
function base() {
  const env = {
    president: { back: "p", act: "dissolve", promises: ["treaty", "elections", "debts"] }, captain: { back: "p", act: "hold", target: "president" },
    speaker: { back: "s", act: "bodyguard", vote: "no", promises: ["amnesty", "elections", "wages"] }, whip: { back: "s", act: "recount", vote: "no" },
    general: { back: "g", act: "radio", promises: ["mine", "church", "debts"] }, colonel: { back: "g", act: "holdline" },
    ambassador: { back: "p", act: "extract", target: "pim" }, archbishop: { back: "g", act: "sanctuary", target: "pim", vote: "no" },
    kettle: { back: "s", act: "filibuster", vote: "no" }, fane: { back: "g", act: "fund", vote: "no" },
    banker: { back: "p", act: "foreclose", target: "vey" }, union: { back: "s", act: "barricade", target: "pim" },
    director: { back: "p", act: "burn", target: "brother" }, editor: { back: "s", act: "broadcast" }, pim: { back: "s", act: "wine", target: "vey" },
    prophet: { back: "s", act: "preach" }, archivist: { back: "p", act: "lock", target: "vey" }, vey: { back: "s", act: "bury", target: "brother" },
  };
  env.general.act = "march"; env.general.back = "g";
  return { wren: "kettle", env: { ...env, kettle: { ...env.kettle, wrenBack: "f" } }, forgeries: { x1: { t: "Varro sold the forts", about: "general", eff: "nobody" }, x2: { t: "Kettle's seat was bought", about: "kettle", eff: "vote" } } };
}
const has = (r, pw, s) => r.parts[pw].some(x => x.startsWith(s));

test("cast: 18 guests, Archivist in, Ysolde and the Northern pact out", () => {
  assert.equal(G.IDS.length, 18); assert.ok(G.ROLES.archivist); assert.ok(!G.ROLES.envoy); assert.ok(!G.PLEDGES.includes("north"));
});
test("every start file is a real secret, every camp can write 3 promises", () => {
  for (const id of G.IDS) for (const f of G.START_FILES[id]) assert.ok(G.SECRETS[f], `${id}: ${f}`);
  assert.ok(G.okPromises("p", ["treaty", "elections", "debts"])); assert.ok(G.okPromises("s", ["treaty", "mine", "wages"])); assert.ok(!G.okPromises("s", ["treaty", "amnesty", "wages"]));
});
test("a published forgery has no effect and disgraces the publisher", () => {
  const g = base(); g.env.editor = { back: "s", act: "publish", target: "x1" };
  const r = G.resolve(g);
  assert.ok(has(r, "g", "General Varro")); assert.ok(!has(r, "s", "Editor Lusk"));
  assert.equal(r.win.editor, false); assert.equal(r.win.archivist, true); assert.deepEqual(r.disgraced, ["editor"]);
});
test("a disgraced Speaker loses but the Senate may still rule", () => {
  const g = base(); g.env.speaker = { ...g.env.speaker, act: "leak", target: "x1" };
  g.env.union.act = "strike"; g.env.union.target = "g"; for (const x of ["president", "captain", "director", "archivist", "general", "colonel"]) if (!["president", "general"].includes(x)) g.env[x].back = "s";
  const r = G.resolve(g); assert.equal(r.ruler, "s"); assert.equal(r.win.speaker, false);
});
test("an authenticated forgery works and nobody is disgraced", () => {
  const g = base(); g.env.editor = { back: "s", act: "publish", target: "x1" }; g.env.archivist = { back: "p", act: "authenticate", target: "x1" };
  const r = G.resolve(g);
  assert.ok(!has(r, "g", "General Varro")); assert.ok(has(r, "s", "Editor Lusk")); assert.equal(r.win.archivist, true); assert.deepEqual(r.disgraced, []);
});
test("an authenticated vote forgery cancels the senator's vote", () => {
  const g = base(); g.env.editor = { back: "s", act: "publish", target: "x2" }; g.env.archivist = { back: "p", act: "authenticate", target: "x2" };
  assert.match(G.resolve(g).log.join("\n"), /Senator Kettle absent/);
});
test("the Archivist's own secret stops Authenticate, whatever the print order", () => {
  const g = base(); g.env.speaker = { ...g.env.speaker, act: "leak", target: "x1" }; g.env.editor = { back: "s", act: "publish", target: "archive" }; g.env.archivist = { back: "p", act: "authenticate", target: "x1" };
  assert.deepEqual(G.resolve(g).disgraced, ["speaker"]);
});
test("Lock stops the named guest's publishing", () => {
  const g = base(); g.env.editor = { back: "s", act: "publish", target: "x1" }; g.env.archivist = { back: "p", act: "lock", target: "editor" };
  const r = G.resolve(g); assert.deepEqual(r.disgraced, []); assert.equal(r.win.archivist, false);
});
test("a forgery doesn't count as a secret for Vey", () => {
  const g = base(); g.env.pim.act = "note"; g.env.pim.target = "x1"; g.env.archivist = { back: "p", act: "authenticate", target: "x2" }; g.env.vey = { back: "s", act: "rumour", target: "son" };
  assert.equal(G.resolve(g).win.vey, false);
});
test("Loans: three guests count +1 each, on opposite sides too", () => {
  const a = G.resolve(base()), g = base(); g.env.banker = { back: "p", act: "loans", targets: ["colonel", "whip", "vey"] };
  const r = G.resolve(g); // foreclose on Vey (strength 0) changed nothing in the baseline
  assert.equal(r.totals.g - a.totals.g, 1); assert.equal(r.totals.s - a.totals.s, 2);
});
test("Loans need three different guests, not the Banker", () => {
  for (const targets of [["pim", "pim", "vey"], ["banker", "pim", "vey"], ["pim"], undefined]) { const g = base(); g.env.banker = { back: "p", act: "loans", targets }; assert.ok(G.validate(g).some(e => /loans/.test(e))); }
});
test("a loan doesn't revive strength a secret has wiped out", () => {
  const g = base(); g.env.banker = { back: "p", act: "loans", targets: ["director", "whip", "vey"] }; g.env.editor = { back: "s", act: "publish", target: "payroll" };
  assert.ok(!has(G.resolve(g), "p", "Director"));
});
test("Seize the radio silences exactly the named guest and costs no strength", () => {
  const g = base(); g.env.general = { ...g.env.general, act: "radio", target: "editor" }; g.env.speaker = { ...g.env.speaker, act: "leak", target: "payroll" }; g.env.editor = { back: "s", act: "publish", target: "x1" };
  const r = G.resolve(g); assert.deepEqual(r.published, ["payroll"]); assert.deepEqual(r.disgraced, []); assert.ok(r.parts.g.includes("General Varro +3"));
});
test("impeachment costs the Palace 2 more", () => {
  const g = base(); g.env.general = { ...g.env.general, act: "radio", target: "vey" }; const a = G.resolve(g); g.env.kettle.act = "rally"; // no march, or the Guard counts 0 anyway
   for (const id of ["speaker", "whip", "archbishop", "kettle"]) g.env[id].vote = "yes";
  const r = G.resolve(g); assert.ok(r.impeached); assert.equal(a.totals.p - r.totals.p, 4); // the Guard's 2 and the shame of 2
});
test("a broken pledge to the Front costs that power 2, a kept one nothing", () => {
  const a = G.resolve(base()), g = base(); g.pledged = ["p"];
  assert.equal(a.totals.p - G.resolve(g).totals.p, 2);
  const h = base(); h.pledged = ["s"]; assert.equal(G.resolve(h).totals.s, a.totals.s); // the Speaker did write Amnesty
});
test("no revenge once Wren is unmasked", () => {
  const g = base(); g.pledged = ["p"]; g.env.archbishop = { ...g.env.archbishop, act: "accuse", target: "kettle" };
  assert.ok(!G.resolve(g).parts.p.some(x => /revenge/.test(x)));
});
test("the log says when Hold the line cancels Hollow Ford, and that an impeached President can still rule", () => {
  const g = base(); g.env.editor = { back: "s", act: "publish", target: "hollowford" };
  const log = G.resolve(g).log.join("\n"); assert.match(log, /Colonel Adler holds the line: Hollow Ford does nothing/); assert.doesNotMatch(log, /Consequence: The General and the Colonel count 1 each/);
  for (const id of ["speaker", "whip", "archbishop", "kettle"]) g.env[id].vote = "yes"; g.env.kettle.act = "rally";
  assert.match(G.resolve(g).log.join("\n"), /IMPEACHED \(the Guard stands down; the Palace loses 2 more; he can still rule\)/);
});
