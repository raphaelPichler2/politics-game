// End-to-end over HTTP: guests join (each gets a role at once), fill in their envelopes (saved as they go, nobody seals), the host ends the day and reveals. node --test app/app.test.js
const test = require("node:test"), assert = require("node:assert"), os = require("os"), path = require("path"), fs = require("fs");
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "wb-")); process.env.HOST_PIN = "123456";
const { server, reset } = require("./server.js"), SIM = require("../sim-41.js"), G = require("../engine-42.js");
let base; const post = async (p, b) => { const r = await fetch(base + p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }); return { ...(await r.json()), http: r.status }; };
const host = (p, b = {}) => post("/api/host" + (p ? "/" + p : ""), { pin: "123456", ...b });

// a sensible envelope for this cast, from a random simulated game
function envelopeFor(role, sim, cast, k) {
  const e = { ...sim[role] }, menu = c => G.MENUS[c].filter(p => p === "hospital" || cast.some(i => G.ROLES[i].wants === p));
  if (!G.ACTIONS[role].includes(e.act)) e.act = "none"; // the simulation still plays version 41
  if (e.target && G.ROLES[e.target] && !cast.includes(e.target)) e.act = "none";
  if (e.act === "extra" && !menu("p").includes(e.target)) e.act = "none";
  const t = G.ROLES[role].team; if (t) { const m = menu(t), all = [...new Set([...sim[G.LEADER[t]].promises.filter(p => m.includes(p)), ...m])].slice(0, k); e.promises = G.LEADER[t] === role ? all.slice(0, -1) : all.slice(-1); }
  if (!G.ROLES[role].team && e.number === undefined) e.number = 10;
  return e;
}

async function evening(n) {
  reset();
  const names = Array.from({ length: n }, (_, i) => `Gast${i + 1}`), phones = {};
  for (const x of names) { const r = await post("/api/join", { name: x }); assert.ok(r.key && r.code && r.role, "a role at once"); phones[x] = r; }
  let h = await host(); assert.strictEqual(h.count, n); assert.strictEqual(h.promises, G.promisesFor({ extra: n - 18 }));
  const cast = G.castOf({ extra: n - 18 }); assert.deepStrictEqual(new Set(h.guests.map(g => g.role)), new Set(cast), "exactly the cast for this size");
  const sim = SIM.game({}, 0).env;
  for (const p of Object.values(phones)) { const m = await post("/api/me", { key: p.key }); await post("/api/envelope", { key: p.key, envelope: envelopeFor(m.role, sim, cast, h.promises) }); }
  h = await host(); const filled = Object.keys(h.sealed).length;
  const cl = await host("close"); assert.ok(!cl.error, cl.error); h = await host();
  assert.strictEqual(h.phase, "closed"); assert.strictEqual(h.chapters.length, 7); assert.strictEqual(h.chapters[0].title, "Die Nacht");
  assert.ok(!/undefined|NaN/.test(JSON.stringify(h.chapters)), JSON.stringify(h.chapters).match(/.{80}(undefined|NaN).{40}/)?.[0]);
  return { h, phones, filled };
}

test("a whole evening through the app", async () => {
  await new Promise(r => server.listen(0, r)); base = `http://localhost:${server.address().port}`;
  try {
    assert.strictEqual((await post("/api/host", { pin: "1" })).http, 403, "wrong host code");
    // 22 guests: the first 16 get the core roles, then the trader, the Singer, then the extra roles in order
    const names = Array.from({ length: 22 }, (_, i) => `Gast${i + 1}`), phones = {};
    for (const n of names) { const r = await post("/api/join", { name: n }); assert.ok(r.key && r.code); phones[n] = r; }
    assert.deepStrictEqual(names.slice(16).map(n => phones[n].role), ["trader", "singer", "jailer", "cook", "photographer", "bookie"]);
    assert.ok(names.slice(0, 16).every(n => !["trader", "singer"].includes(phones[n].role) && G.BASE[phones[n].role]));
    let h = await host(); assert.strictEqual(h.count, 22); assert.strictEqual(h.promises, 5); assert.ok(!JSON.stringify(h).includes(phones.Gast1.key), "the host never sees seat keys");
    await post("/api/join", { name: "Gast22" }); h = await host(); assert.strictEqual(h.count, 23, "a double shows up"); h = await host("remove", { gid: h.guests.at(-1).gid });
    h = await host("pin", { gid: h.guests[0].gid, role: "president" }); assert.strictEqual(h.guests[0].role, "president");
    // the envelope is saved as it is filled in; "done" only when complete
    const half = await post("/api/envelope", { key: phones.Gast1.key, envelope: { act: "arrest" } }); assert.strictEqual(half.done, false);
    const full = await post("/api/envelope", { key: phones.Gast1.key, envelope: { act: "none", promises: ["treaty", "church", "courts", "press"] } }); assert.strictEqual(full.done, true);
    // up to 24; the 24th guest brings a 5th promise, so the President's envelope is not done any more; the 25th waits
    const g23 = await post("/api/join", { name: "Gast23" }), g24 = await post("/api/join", { name: "Gast24" }); assert.deepStrictEqual([g23.role, g24.role], ["censor", "bodyguard"]);
    h = await host(); assert.strictEqual(h.promises, 6); assert.ok(!h.sealed.president, "more promises: the President must add one");
    const late = await post("/api/join", { name: "Gast1" }); assert.strictEqual(late.role, undefined); assert.strictEqual(late.status, "waiting");
    const me1 = await post("/api/me", { key: phones.Gast1.key }); assert.strictEqual(me1.label, "Gast1 (Präsident)"); assert.ok(me1.card.acts.length >= 2 && me1.others.length === 23); assert.ok(me1.others.every(o => o.blurb && o.win));
    const moved = await post("/api/recover", { name: "gast1", code: phones.Gast1.code }); assert.strictEqual(moved.role, "president");
    assert.strictEqual((await post("/api/me", { key: phones.Gast1.key })).http, 401, "the old phone is signed out");
    assert.strictEqual((await post("/api/recover", { name: "Gast2", code: "XXXX" })).http, 400);
    h = await host(); const w = h.guests.find(g => g.status === "waiting"), seat = h.guests.find(g => g.name === "Gast5");
    h = await host("give", { from: seat.gid, to: w.gid }); assert.strictEqual(h.guests.find(g => g.gid === w.gid).role, seat.role);
    assert.strictEqual((await post("/api/me", { key: phones.Gast5.key })).http, 401);
    // whole evenings at 16, 17, 20 and 24 guests
    for (const n of [16, 17, 20, 24]) {
      const { h, filled } = await evening(n);
      for (let i = 0; i < 7; i++) await host("reveal", { step: 1 });
      console.log(`${n} guests: ${filled} filled in, ruler ${h.result.ruler}, not done: ${h.late.join(", ") || "none"}`);
    }
    const scr = await (await fetch(base + "/api/screen")).json(); assert.strictEqual(scr.chapters.length, 7);
  } finally { server.close(); }
});
