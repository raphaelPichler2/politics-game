// What a guest sees on the other guests' cards. node --test app/karten.test.js
const test = require("node:test"), assert = require("node:assert"), G = require("../engine-42.js"), K = require("./karten.js"), { api, state, reset } = require("./server.js");

test("every card says how many abilities of the other guest the viewer doesn't know", () => {
  for (const noon of [false, true]) for (const extra of [-2, 6]) { const cast = G.castOf({ extra });
    for (const v of cast) for (const x of cast) if (v !== x) { const c = K.view(v, x, cast, i => i, noon);
      assert.strictEqual(c.acts.length + c.actsUnknown, G.ACTIONS[x].length, `${v} sees ${x}`); } }
  const cast = G.castOf({ extra: -2 });
  assert.strictEqual(K.view("waiter", "banker", cast, i => i, false).actsUnknown, 3);
  assert.strictEqual(K.view("president", "partner", cast, i => i, false).actsUnknown, 0, "leader and right hand know everything");
});

test("a role without a guest is called by its role, never 'noch nicht da' or '?' inside a text", () => {
  reset(); const me = api["POST /api/join"]({ name: "Eva", invite: process.env.INVITE });
  for (const role of G.castOf({ extra: -2 })) { state().guests[0].role = role; state().noon = true;
    const t = JSON.stringify(api["POST /api/me"]({}, state().guests[0])); assert.ok(!/noch nicht da|\(\?\)/.test(t), role + ": " + t.match(/.{60}(noch nicht da|\(\?\)).{30}/)?.[0]); }
  assert.ok(me.key); reset();
});

test("the list of charges (user 2027-01-01): no treason or spy; Director and Censor share bribery; every charge has a German name and a line in the rules", () => {
  const DE = require("./de.js"), rules = require("fs").readFileSync(require("path").join(__dirname, "regeln-de.md"), "utf8");
  assert.deepStrictEqual(G.CHARGES, ["murder", "illness", "debts", "bribe", "rebel", "affair", "forgery", "theft", "satanist", "bald", "illiterate"]);
  for (const c of G.CHARGES) assert.ok(DE.CHARGE[c] && rules.replaceAll("**", "").includes(`\n| ${DE.CHARGE[c]} | ${DE.CHARGE_TEXT[c]} |`), c); // the same explanation in the envelope and in the rules
  const of = id => Object.values(G.SECRETS).find(s => s.about === id).charge;
  assert.deepStrictEqual(["director", "censor", "photographer"].map(of), ["bribe", "bribe", "forgery"]);
  for (const s of Object.values(G.SECRETS)) assert.ok(G.CHARGES.includes(s.charge));
  const cast = G.castOf({ extra: 6 }); for (const id of cast) assert.ok(!/„Verrat“|„Spion“|spioniert|als Spion/.test(JSON.stringify(K.own(id, cast, i => i)) + rules), id);
});

test("charges are listed alphabetically in the app and the rules, so the order doesn't show which ones are empty", () => {
  reset(); api["POST /api/join"]({ name: "Eva", invite: process.env.INVITE }); state().guests[0].role = "speaker";
  const inApp = api["POST /api/me"]({}, state().guests[0]).fields.find(f => f.key === "charge").opts.map(o => o[1]), az = [...inApp].sort((a, b) => a.localeCompare(b, "de"));
  assert.deepStrictEqual(inApp, az); assert.ok(api["POST /api/me"]({}, state().guests[0]).fields.find(f => f.key === "charge").opts.every(o => o[2])); reset();
  const rules = require("fs").readFileSync(require("path").join(__dirname, "regeln-de.md"), "utf8"); assert.deepStrictEqual([...az].sort((a, b) => rules.indexOf(`\n| ${a} | `) - rules.indexOf(`\n| ${b} | `)), az);
});
