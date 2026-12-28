// Who could still have won? For every player: would one other envelope of their own have made them win, or changed who rules? node could-win.js 30 31
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../../playtest"), W = {}, C = {}, F = {}; let n = 0; const rows = [];
for (const v of process.argv.slice(2)) { const G = require(`./engine-${v}.js`);
  for (const f of fs.readdirSync(D).filter(f => f.startsWith(`live${v}-`) && fs.existsSync(path.join(D, f, "resolved.json"))).sort((a, b) => a.split("-")[1] - b.split("-")[1])) {
    const g = JSON.parse(fs.readFileSync(path.join(D, f, "game.json"))), r = G.resolve(g), open = [], turn = []; n++;
    for (const id of G.IDS) { const e = g.env[id], alt = [], lead = Object.values(G.LEADER || { p: "president", s: "speaker", g: "general" }).includes(id);
      const proms = lead ? [e.promises, ...e.promises.flatMap((_, x) => G.MENUS[G.ROLES[id].team].filter(p => !e.promises.includes(p)).map(p => e.promises.map((q, y) => y === x ? p : q)))] : [undefined];
      const backs = G.ROLES[id].team ? [undefined] : ["p", "s", "g", "n", "r", "k"], votes = G.ROLES[id].votes ? ["yes", "no"] : [e.vote];
      for (const back of backs) for (const vote of votes) for (const act of [...G.ACTIONS[id], "none"]) { const T = act === "publish" ? Object.values(G.SECRETS).filter(s => s.about !== id).map(s => ({ target: s.about, charge: s.charge })) : act === "extra" ? G.MENUS.p.map(target => ({ target })) : (G.ANY_GUEST || G.NEEDS_GUEST).includes(act) ? G.IDS.map(target => ({ target })) : [{}];
        for (const t of T) for (const promises of proms) for (const gift of ["n", "r"].includes(back) && G.ADDS.includes(act) ? ["p", "s", "g"] : [undefined]) for (const bv of act === "blackmail" ? ["yes", "no"] : [vote]) alt.push({ act, ...t, ...(back ? { back } : {}), ...(promises ? { promises } : {}), ...(bv ? { vote: bv } : {}), ...(gift ? { gift } : {}) }); }
      let w = r.win[id], c = false; for (const x of alt) { if (w && c) break; try { const q = G.resolve({ env: { ...g.env, [id]: x } }); w ||= q.win[id]; c ||= q.ruler !== r.ruler; } catch {} }
      W[id] = (W[id] || 0) + r.win[id]; C[id] = (C[id] || 0) + w; F[id] = (F[id] || 0) + c; if (w && !r.win[id]) open.push(id); if (c) turn.push(id); }
    rows.push(`${f}: rules ${r.ruler} | winners ${G.IDS.filter(i => r.win[i]).length} | could also have won with another envelope of their own: ${open.length} (${open.join(", ") || "-"}) | could have changed the ruler: ${turn.length}`); } }
console.log(rows.join("\n")); console.log(`\n${n} games: role, won, could have won, could have changed the ruler`); for (const i of Object.keys(W).sort((a, b) => W[b] - W[a])) console.log(i.padEnd(12), String(W[i]).padStart(3), String(C[i]).padStart(3), String(F[i]).padStart(3));
