// Version 42 in the app: new abilities, the Judge, the Colonel, the stories. node --test app/neu.test.js
process.env.DATA_DIR ||= require("fs").mkdtempSync(require("path").join(require("os").tmpdir(), "wb-"));
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), G = require("../engine-42.js"), K = require("./karten.js"), DE = require("./de.js"), L = require("./lore-de.js"), { api, state, reset } = require("./server.js");
const all = G.castOf({ extra: 6 }), rules = fs.readFileSync(path.join(__dirname, "regeln-de.md"), "utf8"), pick = a => a[Math.floor(Math.random() * a.length)];

test("every guest has a story, every secret too; the story is only on the own card", () => {
  for (const i of all) { assert.ok(L.STORY[i].length > 80, i); assert.strictEqual(K.own(i, all, x => x).story, L.STORY[i]);
    for (const v of all) if (v !== i) assert.ok(!JSON.stringify(K.view(v, i, all, x => x)).includes(L.STORY[i].slice(0, 40)), `${v} reads the story of ${i}`); }
  for (const s of Object.keys(G.SECRETS)) assert.ok(L.SECRET_STORY[s], s);
});
test("no old names, every ability has a German name and text", () => {
  const t = all.map(i => JSON.stringify(K.own(i, all, x => DE.ROLE[x])) + all.filter(v => v !== i).map(v => JSON.stringify(K.view(i, v, all, x => DE.ROLE[x]))).join("")).join("") + rules;
  assert.ok(!/anwalt|Stellvertret|undefined/i.test(t), t.match(/.{60}(anwalt|Stellvertret|undefined).{30}/i)?.[0]);
  assert.strictEqual(DE.ROLE.lawyer, "Richterin"); assert.strictEqual(DE.ROLE.second, "Oberst");
  assert.ok(K.own("ambassador", all, x => x).win.includes("Bankierin")); assert.ok(!JSON.stringify(K.view("banker", "ambassador", all, x => x).win).includes("Bankierin"), "nobody else knows her condition");
});
test("60 whole evenings with random choices: every envelope is valid, the morning has no holes, every new ability is told", () => {
  let told = "";
  for (let t = 0; t < 60; t++) { reset(); const n = pick([16, 18, 20, 24]), seats = [];
    for (let j = 0; j < n; j++) seats.push(api["POST /api/join"]({ name: "G" + j, invite: process.env.INVITE }));
    for (const g of state().guests) { const e = {}; for (let r = 0; r < 12; r++) { const m = api["POST /api/me"]({}, g), f = m.fields.find(x => m.missing.some(y => y.key === x.key)); if (!f) break;
      const o = f.type === "guest" ? f.byAct[e.act] : f.opts; e[f.key] = f.type === "number" ? 9 : f.type === "multi" ? [...o].sort(() => Math.random() - .5).slice(0, f.k).map(x => x[0]) : pick(f.key === "act" && Math.random() < .5 ? o.filter(x => x[0] !== "none") : o)[0]; api["POST /api/envelope"]({ envelope: e, role: g.role }, g); } }
    api["POST /api/host/close"](); const c = JSON.stringify(state().chapters); assert.ok(!/undefined|NaN/.test(c), c.match(/.{80}(undefined|NaN).{40}/)?.[0]); assert.deepStrictEqual(state().late, []); told += c; }
  reset(); for (const w of ["spricht ihr Urteil", "Eilantrag", "Geheimabkommen", "hört", "Sonderschicht", "Skandal"]) assert.ok(told.includes(w), w);
});
test("wine on a guest who backs the rebels (and so has no action) doesn't break the morning", () => {
  reset(); for (let j = 0; j < 16; j++) api["POST /api/join"]({ name: "G" + j, invite: process.env.INVITE });
  const at = r => state().guests.find(g => g.role === r);
  api["POST /api/envelope"]({ envelope: { back: "r", number: 9 } }, at("lawyer")); api["POST /api/envelope"]({ envelope: { back: "s", act: "wine", target: "lawyer" } }, at("waiter"));
  api["POST /api/host/close"](); assert.match(state().chapters[0].text, /Wein über, aber es war ohnehin nichts geplant/); reset();
});
test("the cards say what a wrong charge costs: only the Dockworkers' leader and the Colonel pay", () => {
  const t = i => K.act(i, "publish").text; assert.match(t("docker"), /zählst du 1 weniger/); assert.match(t("second"), /zählst du 2 weniger/);
  for (const i of ["speaker", "senator", "journalist", "photographer"]) { assert.ok(!/weniger/.test(t(i)), i); assert.match(t(i), /Stimmt er nicht, passiert nichts/); }
});
test("leaders and right hands both have a promise step, the morning tells who wrote what", () => {
  reset(); for (let j = 0; j < 16; j++) api["POST /api/join"]({ name: "G" + j, invite: process.env.INVITE });
  const at = r => state().guests.find(g => g.role === r), step = r => api["POST /api/me"]({}, at(r)).fields.find(f => f.key === "promises");
  for (const r of ["president", "speaker", "general"]) assert.strictEqual(step(r).k, 2, r);
  for (const r of ["partner", "docker", "second"]) { assert.strictEqual(step(r).k, 1, r); assert.match(step(r).help, /dasselbe/); }
  assert.strictEqual(step("banker"), undefined);
  const put = (r, e) => api["POST /api/envelope"]({ envelope: e, role: r }, at(r));
  assert.strictEqual(put("president", { act: "none", promises: ["treaty", "church"] }).done, true); assert.strictEqual(put("partner", { act: "none" }).done, false); assert.strictEqual(put("partner", { act: "none", promises: ["church"] }).done, true);
  put("general", { act: "none", promises: ["treaty", "church"] }); put("second", { act: "none", promises: ["mine"] });
  api["POST /api/host/close"](); const t = state().chapters.find(c => c.title === "Die Versprechen").text;
  assert.match(t, /Präsident\) verspricht: Friedensvertrag|Präsident\) verspricht: .+, .+/); assert.match(t, /Partnerin des Präsidenten\) verspricht: /); assert.match(t, /Platz bleibt leer/); assert.match(t, /Oberst\) verspricht: /); reset();
});
test("the scripts inside the pages have no syntax error", () => {
  const dir = path.join(__dirname, "public"); let n = 0;
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".html"))) for (const [, code] of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)) { n++; assert.doesNotThrow(() => new Function(code), f); }
  assert.ok(n >= 2, "found the scripts");
});
