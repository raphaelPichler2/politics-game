// node --test engine-38.test.js : the new parts of version 38 (draft), and a scripted game through room-38.js.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), os = require("os"), path = require("path");
const G = require("./engine-38.js"), { play } = require("./room-38.js"), { sheet } = require("./sheets-38.js");
const base = () => { const e = {}; for (const i of G.IDS) { e[i] = { act: "none" }; if (!G.ROLES[i].team) e[i].back = "p"; if (G.ROLES[i].votes) e[i].vote = "no"; }
  e.president.promises = ["treaty", "church", "arms"]; e.speaker.promises = ["press", "courts", "opera"]; e.general.promises = ["debts", "mine", "arms"]; return e; };
const run = f => { const e = base(); f(e); return G.resolve({ env: e }); };

test("18 characters, 12 want a promise, arms and opera from all three leaders", () => {
  assert.equal(G.IDS.length, 18); assert.equal(G.IDS.filter(i => G.ROLES[i].wants).length, 12);
  for (const c of G.CAMPS) assert.ok(G.MENUS[c].includes("arms") && G.MENUS[c].includes("opera"), c);
});
test("double game: in both teams, 0 for both, wins with either; revenge if one leader didn't write arms", () => {
  let r = run(e => { e.trader = { back: "p", also: "g", act: "twoface" }; });
  assert.equal(r.detail.trader.n, 0); assert.equal(r.also, "g"); assert.deepEqual(r.noShow.trader, []); assert.ok(!r.betrayed.g.includes("trader"));
  assert.equal(r.win.trader, ["p", "g"].includes(r.ruler));
  r = run(e => { e.trader = { back: "p", also: "g", act: "twoface" }; e.general.promises = ["debts", "mine", "service"]; }); assert.ok(r.betrayed.g.includes("trader"));
  assert.throws(() => run(e => { e.trader = { back: "p", act: "twoface" }; }), /twoface/);
});
test("delivery gives 3 and the trader counts 0", () => {
  const r = run(e => { e.trader = { back: "p", act: "deliver", target: "partner" }; e.general.promises = ["debts", "mine", "service"]; }); assert.equal(r.detail.partner.n, 4); assert.equal(r.detail.trader.n, 0);
});
test("the song gives 1 to four guests wherever they stand", () => {
  const r0 = run(() => {}), r = run(e => { e.singer = { back: "s", act: "song" }; });
  for (const i of G.SONG) assert.equal(r.detail[i].n, r0.detail[i].n + 1, i);
});
test("the invented scandal: true for the accuser, the strength goes to the Singer, nothing for the partner, no scoop, no blessing", () => {
  const r = run(e => { e.singer = { back: "s", act: "none" }; e.lawyer.back = "s"; Object.assign(e.docker, { act: "publish", target: "partner", charge: "affair" }); Object.assign(e.journalist, { back: "s", act: "scoop" }); e.archbishop.act = "bless"; });
  assert.deepEqual(r.wrong, []); assert.equal(r.detail.docker.n, 0); assert.equal(r.detail.singer.n, 1); assert.equal(r.detail.partner.n, 1);
  assert.equal(r.scoopOn, false); assert.equal(r.detail.journalist.n, 1);
});
test("the Journalist: double, publish +1 and scoop only with a real secret out and no Director in her team", () => {
  const murder = e => Object.assign(e.speaker, { act: "publish", target: "general", charge: "murder" });
  let r = run(e => { Object.assign(e.journalist, { back: "s", act: "double", target: "speaker" }); }); assert.ok(!/doubled/.test(r.detail.speaker.why));
  r = run(e => { murder(e); Object.assign(e.journalist, { back: "s", act: "double", target: "docker" }); }); assert.ok(/doubled/.test(r.detail.docker.why));
  r = run(e => { Object.assign(e.journalist, { back: "s", act: "publish", target: "general", charge: "murder" }); }); assert.equal(r.detail.journalist.n, 2);
  r = run(e => { murder(e); Object.assign(e.journalist, { back: "s", act: "scoop" }); }); assert.equal(r.detail.journalist.n, 3);
});
test("sheets: secret tricks are known only to the Banker and the Journalist", () => {
  for (const i of G.IDS) { const t = sheet(i); assert.doesNotMatch(t, /undefined|NaN/, i);
    assert.equal(/double game/.test(t), ["trader", "banker"].includes(i), i); }
  assert.match(sheet("journalist"), /Singer invents scandals/); assert.doesNotMatch(sheet("partner"), /affair/);
});
test("a scripted game runs through room-38 and prints the dawn", async () => {
  const back = { ambassador: "p", archbishop: "s", banker: "g", lawyer: "s", doctor: "s", senator: "s", mine: "p", journalist: "s", director: "g", waiter: "s", trader: "p", singer: "s" };
  const pr = { president: ["treaty", "mine", "arms"], speaker: ["pardon", "elections", "opera"], general: ["inquiry", "debts", "arms"] };
  const env = id => ({ act: "none", back: back[id], promises: pr[id], ...(G.ROLES[id].votes ? { vote: "no" } : {}),
    ...(id === "trader" ? { act: "twoface", also: "g" } : id === "singer" ? { act: "song" } : id === "docker" ? { act: "publish", target: "partner", charge: "affair" } : id === "journalist" ? { act: "double", target: "speaker" } : {}) });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "room38-"));
  const ask = async (id, system, text, kind) => kind === "envelope" ? { envelope: env(id) } : kind === "debrief" ? { debrief: "ok" } : {};
  await play({ dir, cast: {}, ask, rounds: 1 });
  const out = fs.readFileSync(path.join(dir, "result.md"), "utf8");
  assert.match(out, /double game/); assert.match(out, /The Singer sang/); assert.match(out, /Singer had invented it/); assert.match(out, /no real secret came out/); assert.doesNotMatch(out, /undefined|NaN/);
});
