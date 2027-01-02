// What-if: games 28 to 47 if nobody had written the treaty and the General's camp got 0, 3 or 4 more (rule of version 30; uprisings left out). Nobody changes anything else. node karst-what-if.js
const fs = require("fs");
for (const d of [0, 3, 4]) for (const spy of [false, true]) {
  const c = {}, tops = [];
  for (const [v, a, b] of [[24, 28, 31], [25, 32, 35], [26, 36, 39], [27, 40, 43], [28, 44, 47]]) for (let k = a; k <= b; k++) {
    const G = require(`./engine-${v}.js`), g = JSON.parse(fs.readFileSync(`${__dirname}/../../playtest/live${v}-${k}/game.json`));
    // another promise takes the place of the treaty, one that gives nobody a seat
    const other = (c, not) => G.MENUS[c].find(x => x !== "treaty" && !not.includes(x) && !G.IDS.some(i => G.ROLES[i].wants === x && g.env[i].back === c));
    for (const [i, c] of [["president", "p"], ["speaker", "s"], ["general", "g"]]) { const l = g.env[i].promises, o = other(c, l); if (l.includes("treaty") && !o) throw new Error(`${k}: no empty promise`); g.env[i].promises = l.map(x => x === "treaty" ? o : x); }
    for (const i of ["president", "partner"]) if (g.env[i].target === "treaty") g.env[i].target = other("p", g.env.president.promises);
    g.env.general.act = "defend"; delete g.env.general.target; if (spy) g.env.director.back = "k";
    g.env.general.act = "none"; const r = G.resolve(g), t = { ...r.total }, s = r.karst.strength; if (r.healed) t[r.healed] -= 2; t.g += d;
    const by = () => ["p", "s", "g"].sort((a, b) => t[b] - t[a]); if (r.healed) t[by()[2]] += 2;
    const first = by()[0], res = s > t[first] ? "karst" : first; c[res] = (c[res] || 0) + 1; tops.push(`${k}:${t.p}/${t.s}/${t.g}${res[0]}`);
  }
  console.log(`defence +${d}, director ${spy ? "with Karst" : "as played"}`, JSON.stringify(c), d === 4 ? tops.join(" ") : "");
}
