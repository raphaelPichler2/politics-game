// Draws Wren, the Archbishop's clue, and the hidden temperaments for a live game.
// node cast-19.js <cast.json>  -> writes { id: { temper, model } }, prints "<wren> <clueNot>"
const fs = require("fs"), G = require("./engine-19.js"), shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const MODEL = { analyst: "opus", simple: "haiku" }; // smarter / less smart players; everyone else: sonnet
const tempers = ["liar", "liar", "analyst", "analyst", "shy", "shy", "simple", "simple", "charmer"], ids = shuffle(G.IDS), cast = {};
ids.forEach((id, i) => { const temper = tempers[i] || "normal"; cast[id] = { temper, model: MODEL[temper] || "sonnet" }; });
fs.writeFileSync(process.argv[2], JSON.stringify(cast, null, 1));
const [wren, not] = shuffle(G.COVERS); console.log(wren, not);
