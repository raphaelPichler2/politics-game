// What-if on games 36 to 59, nobody changes anything else: how strong are the massacre and the triple speech? node what-if-speaker.js
const fs = require("fs"), V = [[26, 36, 39], [27, 40, 43], [28, 44, 47], [29, 48, 51], [30, 52, 55], [31, 56, 59]];
const load = (v, speech) => { let s = fs.readFileSync(`${__dirname}/engine-${v}.js`, "utf8"); if (speech) { if (!s.includes("speech: 3 }")) throw new Error("speech " + v); s = s.replace("speech: 3 }", `speech: ${speech} }`); } const m = { exports: {} }; new Function("module", "exports", "require", s)(m, m.exports, require); return m.exports; };
const mute = (g, ids) => { for (const i of ids) if (g.env[i].act === "publish" && g.env[i].target === "general" && g.env[i].charge === "murder") g.env[i].act = "none"; };
const cases = {
  "as played": [], "speech counts 2": [2], "speech counts 1": [1], "massacre never comes out": [0, (g, G) => mute(g, G.IDS)],
  "the General's silence also hits the leader's second (as they aimed)": [0, g => { if (g.env.general.act === "silence" && ["speaker", "docker"].includes(g.env.general.target)) mute(g, ["speaker", "docker"]); }],
  "... and he always silences the Speaker": [0, g => { g.env.general.act = "silence"; g.env.general.target = "speaker"; mute(g, ["speaker", "docker"]); }],
};
for (const [name, [speech, f]] of Object.entries(cases)) { const c = {}; let removed = 0, out = 0; for (const [v, a, b] of V) { const G = load(v, speech); for (let k = a; k <= b; k++) { const g = JSON.parse(fs.readFileSync(`${__dirname}/../../playtest/live${v}-${k}/game.json`)); if (f) f(g, G); const r = G.resolve(g); c[r.ruler] = (c[r.ruler] || 0) + 1; removed += r.removed; out += r.out.includes("massacre"); } } console.log(name.padEnd(68), JSON.stringify(c), "removed", removed, "massacre out", out); }
