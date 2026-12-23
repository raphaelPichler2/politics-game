// One-change replays for a sealed 16-18 player game: node cf-19.js <game.json>
const G = require("./engine-19.js"), fs = require("fs");
const base = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const r0 = G.resolve(base), out = [];
const fmt = r => `${r.ruler || "-"} ${["p", "s", "g", "f"].map(k => k + r.totals[k]).join(" ")}`;
let tried = 0, flips = 0;
for (const id of base.present) {
  const e0 = base.env[id];
  const variants = [];
  for (const b of ["p", "s", "g"]) if (b !== e0.back) variants.push([`backs ${b}`, { ...e0, back: b }]);
  for (const a of G.ACTIONS[id].concat(id === base.wren ? G.ACTIONS.wren : [])) if (a !== e0.act) {
    const tt = G.TARGET[a]; const e = { ...e0, act: a };
    if (tt === "guest" || tt === "senator") { for (const t of base.present.filter(x => x !== id && (tt !== "senator" || G.ROLES[x].senate))) variants.push([`${a} ${t}`, { ...e, target: t }]); }
    else if (tt === "claimant") for (const t of ["p", "s", "g"]) variants.push([`${a} ${t}`, { ...e, target: t }]);
    else if (a === "authenticate") for (const t of Object.keys(base.forgeries)) variants.push([`${a} ${t}`, { ...e, target: t }]);
    else if (tt === "three") { const o = base.present.filter(x => x !== id); for (const pw of ["p", "s", "g"]) { const t = o.filter(x => base.env[x].back === pw).slice(0, 3); if (t.length === 3) variants.push([`${a} for ${pw}`, { ...e, targets: t }]); } }
    else if (tt === "secret") for (const t of (G.PUBLISH.includes(a) ? base.apps[id] : Object.keys(G.SECRETS).concat(Object.keys(base.forgeries)))) variants.push([`${a} ${t}`, { ...e, target: t, target2: undefined }]);
    else variants.push([a, e]);
  }
  if (e0.vote) variants.push([`votes ${e0.vote === "yes" ? "no" : "yes"}`, { ...e0, vote: e0.vote === "yes" ? "no" : "yes" }]);
  for (const [label, e] of variants) {
    const g = JSON.parse(JSON.stringify(base)); g.env[id] = e;
    if (G.validate(g).length) continue;
    tried++;
    const r = G.resolve(g);
    if (r.ruler !== r0.ruler) { flips++; out.push(`${id} ${label}: ${fmt(r)}`); }
  }
}
console.log(`as played: ${fmt(r0)}\n${tried} single changes, ${flips} flip the ruler. Flipping players: ${[...new Set(out.map(x => x.split(" ")[0]))].join(", ")}\n` + out.slice(0, 40).join("\n"));
