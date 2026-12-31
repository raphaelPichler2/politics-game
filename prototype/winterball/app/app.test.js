// End-to-end over HTTP: 22 phones join (each gets a role at once), everybody seals, the host closes and reveals. node --test app/app.test.js
const test = require("node:test"), assert = require("node:assert"), os = require("os"), path = require("path"), fs = require("fs");
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "wb-")); process.env.HOST_PIN = "123456";
const { server } = require("./server.js"), SIM = require("../sim-41.js"), G = require("../engine-41.js");
let base; const post = async (p, b) => { const r = await fetch(base + p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }); return { ...(await r.json()), http: r.status }; };
const host = (p, b = {}) => post("/api/host" + (p ? "/" + p : ""), { pin: "123456", ...b });

test("a whole evening through the app", async () => {
  await new Promise(r => server.listen(0, r)); base = `http://localhost:${server.address().port}`;
  try {
    assert.strictEqual((await post("/api/host", { pin: "1" })).http, 403, "wrong host code");
    const names = Array.from({ length: 22 }, (_, i) => `Gast${i + 1}`), phones = {};
    for (const n of names) { const r = await post("/api/join", { name: n }); assert.ok(r.key && r.code); phones[n] = r; }
    let h = await host(); assert.strictEqual(h.count, 22); assert.ok(!JSON.stringify(h).includes(phones.Gast1.key), "the host never sees seat keys");
    await post("/api/join", { name: "Gast22" }); h = await host(); assert.strictEqual(h.count, 23, "a double shows up"); h = await host("remove", { gid: h.guests.at(-1).gid });
    h = await host("pin", { gid: h.guests[0].gid, role: "president" });
    h = await host(); assert.strictEqual(h.count, 22); assert.strictEqual(h.guests[0].role, "president"); assert.strictEqual(h.promises, 4, "22 guests: 4 promises each");
    assert.strictEqual(new Set(h.guests.filter(g => g.status === "seated").map(g => g.role)).size, 22, "22 different roles");
    // up to 24 seats; the 24th guest brings a 5th promise and opens the leaders' sealed envelopes again; the 25th waits
    const pres = await post("/api/envelope", { key: phones.Gast1.key, envelope: { act: "none", promises: ["treaty", "church", "courts", "press"] } }); assert.ok(pres.ok, JSON.stringify(pres.problems));
    const g23 = await post("/api/join", { name: "Gast23" }), g24 = await post("/api/join", { name: "Gast24" }); assert.deepStrictEqual([g23.role, g24.role], ["censor", "bodyguard"]);
    h = await host(); assert.strictEqual(h.promises, 5); assert.ok(!h.sealed.president, "more promises: the President must seal again");
    const late = await post("/api/join", { name: "Gast1" }); assert.strictEqual(late.http, 200); assert.strictEqual(late.role, undefined); assert.strictEqual(late.status, "waiting");
    const me1 = await post("/api/me", { key: phones.Gast1.key }); assert.strictEqual(me1.label, "Präsident Gast1"); assert.ok(me1.card.acts.length >= 2 && me1.others.length === 23); assert.ok(me1.others.every(o => o.blurb && o.win));
    const moved = await post("/api/recover", { name: "gast1", code: phones.Gast1.code }); assert.strictEqual(moved.role, "president");
    assert.strictEqual((await post("/api/me", { key: phones.Gast1.key })).http, 401, "the old phone is signed out"); phones.Gast1.key = moved.key;
    assert.strictEqual((await post("/api/recover", { name: "Gast2", code: "XXXX" })).http, 400);
    // a waiting guest takes over a seat
    h = await host(); const w = h.guests.find(g => g.status === "waiting"), seat = h.guests.find(g => g.name === "Gast5");
    h = await host("give", { from: seat.gid, to: w.gid }); assert.strictEqual(h.guests.find(g => g.gid === w.gid).role, seat.role);
    assert.strictEqual((await post("/api/me", { key: phones.Gast5.key })).http, 401); phones.Gast5 = late; // the late phone now holds Gast5's old role
    for (const n of ["Gast23", "Gast24"]) { h = await host(); h = await host("remove", { gid: h.guests.find(g => g.name === n && g.status === "seated").gid }); }
    assert.strictEqual(h.count, 22); assert.strictEqual(h.promises, 4);
    // midnight: envelopes from a random but sensible game
    const sim = SIM.game({}, 4).env; h = await host();
    const byRole = Object.fromEntries(h.guests.filter(g => g.status === "seated").map(g => [g.role, Object.values(phones).find(p => p.key && h.guests.find(x => x.gid === g.gid)) && g]));
    let bad = 0, sealed = 0;
    for (const [n, p] of Object.entries(phones)) {
      const m = await post("/api/me", { key: p.key }); if (m.http !== 200 || !m.role) continue; assert.ok(m.fields.length >= 1);
      const e = { ...sim[m.role] }; if (Array.isArray(e.promises)) e.promises = e.promises.slice(0, G.promisesFor({ extra: 4 }));
      const r = await post("/api/envelope", { key: p.key, envelope: e }); if (r.ok) sealed++; else { bad++; console.log("refused", m.role, JSON.stringify(e), r.problems); }
    }
    const bogus = await post("/api/envelope", { key: phones.Gast1.key, envelope: { act: "knife" } }); assert.ok(bogus.ok === false && bogus.problems.length, "a wrong envelope is refused with the reason");
    h = await host(); assert.strictEqual(Object.keys(h.sealed).length, sealed);
    const cl = await host("close"); if (cl.error) console.log("close:", cl.error); h = await host(); assert.strictEqual(h.phase, "closed"); assert.strictEqual(h.chapters.length, 7); assert.strictEqual(h.chapters[0].title, "Die Nacht"); assert.ok(!/undefined/.test(JSON.stringify(h.chapters)), JSON.stringify(h.chapters).match(/.{80}undefined.{40}/)?.[0]);
    for (let i = 0; i < 7; i++) await host("reveal", { step: 1 });
    const end = await post("/api/me", { key: phones.Gast1.key }); assert.strictEqual(end.chapters.length, 7); assert.strictEqual(typeof end.result.won, "boolean");
    const scr = await (await fetch(base + "/api/screen")).json(); assert.strictEqual(scr.chapters.length, 7);
    console.log(`unsealed guests ${h.guests.filter(g => g.status === "seated" && !h.sealed[g.role]).map(g => g.name)}; sealed ${sealed}, refused ${bad}, ruler ${h.result.ruler}, late ${h.late.join(", ") || "none"}`);
  } finally { server.close(); }
});
