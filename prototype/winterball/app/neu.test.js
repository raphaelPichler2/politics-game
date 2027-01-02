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
const fill = n => { reset(); for (let j = 0; j < n; j++) api["POST /api/join"]({ name: "G" + j, invite: process.env.INVITE }); }, at = r => state().guests.find(g => g.role === r), put = (r, e) => api["POST /api/envelope"]({ envelope: e, role: r }, at(r)), my = r => api["POST /api/me"]({}, at(r));
test("a guest with a new role never sees or inherits the envelope of the guest before", () => {
  fill(16); put("doctor", { back: "p", act: "help", target: "banker", number: 9 }); put("mine", { back: "s", act: "plus2", vote: "yes" }); const a = at("doctor");
  api["POST /api/host/pin"]({ gid: a.gid, role: "mine" }); assert.strictEqual(my("doctor").envelope, null); assert.strictEqual(my("mine").envelope, null);
  put("waiter", { back: "p", act: "none" }); api["POST /api/host/remove"]({ gid: at("waiter").gid }); api["POST /api/join"]({ name: "neu", invite: process.env.INVITE }); assert.strictEqual(my("waiter").envelope, null); reset();
});
test("after closing, the envelope still shows what counted", () => {
  fill(16); put("waiter", { back: "p", act: "help", target: "banker" }); api["POST /api/host/close"](); const m = my("waiter");
  assert.ok(m.fields.length); assert.strictEqual(m.envelope.target, "banker"); assert.strictEqual(my("doctor").envelope.number, undefined, "no made-up number for who handed in nothing"); reset();
});
test("the morning count adds up, and no wrong reason is given for guests without a team", () => {
  for (let t = 0; t < 40; t++) { const n = pick([22, 24]); fill(n);
    for (const g of state().guests) { const e = {}; for (let r = 0; r < 12; r++) { const m = my(g.role), f = m.fields.find(x => m.missing.some(y => y.key === x.key)); if (!f) break; const o = f.type === "guest" ? f.byAct[e.act] : f.opts;
      e[f.key] = f.type === "number" ? 9 : f.type === "multi" ? o.slice(0, f.k).map(x => x[0]) : f.key === "act" && g.role === "bookie" ? "race" : pick(o)[0]; put(g.role, e); } }
    api["POST /api/host/close"](); const c = state().chapters.find(x => x.title === "Die Zählung").text; assert.ok(!/weil ihr Lager/.test(c));
    for (const line of c.split("\n").slice(0, 3)) { const [, total, parts] = /: (-?\d+)\*\* = (.*)$/.exec(line), sum = parts.split(" · ").filter(Boolean).reduce((s, x) => s + +/(-?\d+)$/.exec(x)[1], 0); assert.strictEqual(sum, +total, line); } } reset();
});
test("card texts that were wrong or hard to read", () => {
  const all24 = G.castOf({ extra: 6 }), t = all24.flatMap(i => all24.filter(v => v !== i).map(v => JSON.stringify(K.view(v, i, all24, x => x, true)))).join("") + all24.flatMap(i => G.ACTIONS[i].map(a => K.act(i, a).text)).join("");
  assert.ok(!/(er|sie) bist/.test(t)); assert.match(K.act("mine", "arm").text, /nur deine eigene Zahl/); assert.match(K.act("docker", "tax").text, /zählst stattdessen 3 mehr/);
});
test("one promise too few or too many at closing time doesn't wipe the whole envelope", () => {
  fill(17); put("speaker", { act: "motion", promises: ["courts", "press"] }); put("docker", { act: "strike" }); put("lawyer", { back: "s", act: "help", target: "waiter" });
  api["POST /api/join"]({ name: "spät", invite: process.env.INVITE }); api["POST /api/host/close"]();
  const f = state().final; assert.deepStrictEqual(f.speaker.promises, ["courts", "press"]); assert.strictEqual(f.speaker.act, "motion"); assert.strictEqual(f.docker.act, "strike"); assert.deepStrictEqual(f.docker.promises, []); assert.ok(state().late.some(x => x.includes("Sprecherin")));
  const line = state().chapters.find(c => c.title === "Die Zählung").text.split("\n").find(x => x.includes("Lager der Sprecherin")); assert.ok(line.includes(`${at("lawyer").name} 2`), line); // the Judge is still in the team
  fill(18); put("general", { act: "none", promises: ["treaty", "church", "courts"] }); api["POST /api/host/remove"]({ gid: at("singer").gid }); api["POST /api/host/close"](); assert.deepStrictEqual(state().final.general.promises, ["treaty", "church"]); reset();
});
test("the Doctor has strength 4, and no other guest sees it or her knife", () => {
  for (const extra of [-2, 0, 6]) { const c = G.castOf({ extra }); assert.strictEqual(K.own("doctor", c, x => x).str, 4); assert.ok(!/ist stärker/.test(rules + K.own("general", c, x => x).blurb), "the General is not the strongest any more, and the texts must not say so");
    for (const v of c) if (v !== "doctor") { const o = K.view(v, "doctor", c, x => x, true); assert.ok(o.str === undefined || o.str === null, v); assert.ok(!JSON.stringify(o).includes("Messer"), v); } }
  const { NOON } = require("./mittag.js"); for (const [v, l] of Object.entries(NOON)) for (const [x, f] of l) assert.ok(f === "str" || G.ACTIONS[x].includes(f), `${v} knows ${f} of ${x}`);
});
test("the Doctor's own card says openly that she is the underdog; nobody else's card or view does", () => {
  const c = G.castOf({ extra: 6 }); assert.match(K.own("doctor", c, x => x).note, /Underdog/);
  for (const v of c) if (v !== "doctor") { assert.ok(!K.own(v, c, x => x).note, v); assert.ok(!/Underdog/.test(JSON.stringify(K.view(v, "doctor", c, x => x))), v); }
  assert.ok(c.every(i => i === "doctor" || G.ROLES[i].str < G.ROLES.doctor.str), "the note says she is the strongest");
});
test("first step: everybody has a short one, only on the own card, without giving anything away", () => {
  const { START } = require("./tipps-de.js"), word = { trader: "Waffenh", singer: "Sängerin", jailer: "Kerkerm", cook: "Koch", photographer: "Fotograf", bookie: "Buchm", censor: "Zensor", bodyguard: "Leibw" };
  for (const i of all) { const [t, q] = START[i], s = t + " " + q; assert.ok(s.length <= 245, `${i} ${s.length}`); assert.match(q, /\?$/); assert.deepStrictEqual(K.own(i, all, x => x).start, [t, q]);
    for (const w of Object.values(word)) assert.ok(!s.includes(w), `${i} names ${w}, who may not be there`);
    for (const v of all) if (v !== i) assert.ok(!JSON.stringify(K.view(v, i, all, x => x)).includes(q), `${v} reads the first step of ${i}`);
    for (const [k, x] of Object.entries(G.SECRETS)) if (x.about === i && !x.fake) for (const n of x.knows) assert.ok(!s.includes(DE.ROLE[n]), `${i}: names ${n}, who knows ${k}`); }
});
test("everybody sees who votes on the President: Speaker, Senator, Mine owner, Archbishop", () => {
  const want = { speaker: true, senator: true, mine: true, archbishop: true };
  for (const noon of [false, true]) for (const i of all) { assert.strictEqual(K.own(i, all, x => x, noon).votes, !!want[i], i); for (const v of all) if (v !== i) assert.strictEqual(K.view(v, i, all, x => x, noon).votes, !!want[i], `${v} looks at ${i}`); }
  assert.deepStrictEqual(all.filter(i => G.ROLES[i].votes).sort(), ["archbishop", "mine", "senator"]);
});
test("a secret only counts if it is published at night: no text says it just 'comes out' (user 2027-01-02)", () => {
  const files = ["karten.js", "tipps-de.js", "regeln-de.md", "morgen-de.js", "server.js", "public/player.html"];
  for (const f of files) { const t = fs.readFileSync(path.join(__dirname, f), "utf8").split("\n").filter(l => !l.trim().startsWith("//")).join("\n"), m = t.match(/.{0,50}(herauskomm|herauskam|kam heraus|[Kk]omm(t|en) [^.]{0,45}heraus(?!f)|aufgeflogen|auffliegt).{0,20}/); assert.ok(!m, `${f}: ${m?.[0]}`); }
  assert.match(rules, /tagsüber/i);
});
test("the General's defence is secret: only the Colonel (always) and the Director (from noon) know it; the rules don't tell", () => {
  for (const extra of [-2, 6]) { const c = G.castOf({ extra }), knows = noon => c.filter(v => v !== "general" && K.view(v, "general", c, x => x, noon).acts.some(a => a.id === "defend")).sort();
    assert.deepStrictEqual(knows(false), ["second"]); assert.deepStrictEqual(knows(true), ["director", "second"]); assert.ok(c.some(v => v !== "second" && K.view(v, "general", c, x => x, true).acts.some(a => a.id === "silence"))); }
  assert.ok(!/verteidig/i.test(rules));
});
test("plain +1 is public from the start; at noon nobody learns what is public anyway; no gaps except the wanted ones", () => {
  const { NOON } = require("./mittag.js"), sees = (v, x, c, noon) => K.view(v, x, c, y => y, noon);
  for (const extra of [-2, -1, 0, 1, 2, 3, 4, 5, 6]) { const c = G.castOf({ extra });
    for (const x of c) { const others = c.filter(v => v !== x), strangers = others.filter(v => !G.ROLES[x].team || G.ROLES[v].team !== G.ROLES[x].team);
      for (const v of others) { const a = sees(v, x, c, false).acts.find(y => y.id === "plus1"); assert.strictEqual(!!a, G.ACTIONS[x].includes("plus1"), `${v} > ${x}`); assert.ok(!a?.mine); }
      const open = G.ACTIONS[x].filter(f => !strangers.some(v => sees(v, x, c, true).acts.some(a => a.id === f))), want = { doctor: ["knife"], singer: ["scandal"] }[x] || []; assert.deepStrictEqual(open, want, `${c.length}: nobody knows about ${x}`);
      if (x !== "doctor") assert.ok(strangers.some(v => sees(v, x, c, true).str != null), `${c.length}: nobody knows the strength of ${x}`); } }
  for (const [v, l] of Object.entries(NOON)) { assert.strictEqual(new Set(l.map(f => f[0] + f[1])).size, l.length, v); for (const [x, f] of l) if (f !== "str") assert.ok(sees(v, x, all, true).acts.find(a => a.id === f)?.mine, `${v} learns ${x} ${f}, which is public`); }
  assert.match(rules, /steht unter \*\*Gäste\*\*/); // the rules no longer repeat the public abilities, the guest pages show them
});
test("the rules are short and give nothing away: no ability that only some guests know (user 2027-01-02)", () => {
  const n = rules.split(/\s+/).filter(w => /[\wäöü]/i.test(w)).length; assert.ok(n <= 1000, `${n} words`);
  const open = new Set(all.flatMap(x => K.view(all.find(v => v !== x && !G.ROLES[v].team), x, all, y => y, false).acts.map(a => a.name))), secret = new Set(all.flatMap(x => K.own(x, all, y => y).acts.map(a => a.name)).filter(a => !open.has(a)));
  const plain = new Set(["Messer", "Verdoppeln", "Zum Schweigen bringen"]); // things that can happen, without a hint at who does them
  for (const a of secret) if (!plain.has(a)) assert.ok(!rules.includes(a), a);
  assert.ok(!/\bWein\b|verschütt|\bsingen\b|erpress|aufgedeckt|deckt niemanden|in der Hand hat/i.test(rules));
  for (const i of ["ambassador", "director"]) assert.ok(!/halb so viel Stärke/.test(K.own(i, all, x => x).tips.join()), "Karst's strength is in the rules, so it is no private knowledge");
});
