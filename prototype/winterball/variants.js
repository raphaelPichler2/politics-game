// Variants of version 37 for the test loop. node variants.js <name> <folder>: writes a complete frozen copy of the game into that folder.
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "../..");
const RULES = "design/39-winter-ball-37-public-rules.md", FILES = ["engine-37.js", "sheets-37.js", "room-37.js", "tempers.js"];
const V = { // the variants of passes 1 and 2 (versions 35 and 36) are described in design/16; their archives hold the code they were played with
  close: { rounds: 8, actions: { director: ["arrest", "plus1"] } }, // the basis: three who silence (General, second, Archbishop), leader pays 2, guest pays 1
  closehard: { rounds: 8, noShow: 2, actions: { director: ["arrest", "plus1"] } }, // guests pay 2 as well
  closerebels: { rounds: 8, rebelGift: 2, actions: { director: ["arrest", "plus1"] } }, // every rebel gives 2 to a camp they name
  rebels2: { rounds: 8, noShow: 2, close: 2, rise: 3, pre: 1, actions: { director: ["arrest", "plus1"] } }, // user 2026-12-28: guest pays 2, without a team you win at 2 apart counted without revenge, 2 less distance for a no-show
  rebels3: { rounds: 8, noShow: 2, close: 2, rise: 3, pre: 1, mineSelf: 1, actions: { director: ["arrest", "plus1"] } }, // rebels2, and the Mine owner's r widens only her own distance while her weapons always widen the uprising's (user 2026-12-28)
  closetwo: { rounds: 8, actions: { second: ["publish", "protect", "plus1"], archbishop: ["bless", "sermon"] } }, // two who silence: General, Director
};
const NAME = { speaker: "the Speaker", docker: "the Dockworkers' leader", second: "the General's second", senator: "the Indebted senator", journalist: "the Journalist" }, WORD = ["No", "One", "Two", "Three", "Four", "Five"];
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`found ${s.split(a).length - 1} times: ${a}`); return s.replace(a, () => b); };
function build(name, dir) {
  const v = V[name]; if (!v) throw new Error("no variant " + name);
  const f = Object.fromEntries(FILES.map(x => [x, fs.readFileSync(path.join(__dirname, x), "utf8")])); let rules = fs.readFileSync(path.join(ROOT, RULES), "utf8"), e = f["engine-37.js"], s = f["sheets-37.js"];
  if (v.revenge !== undefined) { e = once(e, "revenge: 2,", `revenge: ${v.revenge},`); rules = once(rules, "the leader counts **2 less**", `the leader counts **${v.revenge} less**`); }
  if (v.noShow !== undefined) { e = once(e, "noShow: 1,", `noShow: ${v.noShow},`); rules = v.noShow ? once(rules, "you count **1 less**, for every such leader", `you count **${v.noShow} less**, for every such leader`) : rules.replace(/- \*\*A guest who doesn't turn up pays too\.\*\*[^\n]*\n[^\n]*\n/, ""); }
  if (v.rebelGift) { e = once(e, "rebelGift: 0,", `rebelGift: ${v.rebelGift},`); rules = once(rules, "Then what you add to yourself goes to a camp you name in your envelope (`gift`):\n  best to the one you think weakest. That is a way out if you expect a no. If a leader left you out, what you add to yourself is wasted.", `Then you give **${v.rebelGift}** to a camp you name in your envelope (\`gift\`):\n  best to the one you think weakest. That is a way out if you expect a no. What rebels, and guests whom a leader left out, add to themselves is wasted.`); }
  for (const [id, a] of Object.entries(v.actions || {})) e = e.replace(new RegExp(`(const ACTIONS = \\{[^;]*?\\b${id}: )\\[[^\\]]*\\]`), (_, x) => x + JSON.stringify(a));
  if (v.pre) { e = once(e, "close: 1, rise: 2,", `close: ${v.close}, rise: ${v.rise},`); e = once(e, "guard: 3, speech: 3, pre: 0,", "guard: 3, speech: 3, pre: 1,");
    rules = once(rules, "- **They win if the three camps end close together: at most 1 between the first and the third.** It doesn't matter who rules.", `- **They win if the three camps end close together: at most ${v.close} between the first and the third, counted without the revenge.** It doesn't matter who rules.\n- **If a leader wrote your promise and you didn't turn up there, it is ${v.noShow} less for you**, for every such leader: you then need the camps at most ${v.close - v.noShow} apart.`);
    rules = once(rules, "- **It succeeds if the first and the third camp end at most 2 apart.** With help from the right guest it is 3, never more.", `- **It succeeds if the first and the third camp end at most ${v.rise} apart, counted without the revenge.** With help from the right guest it is ${v.rise + 1}, never more.`);
    s = once(s, "you win if the first and the third camp end at most ${G.NUM.close} apart, whoever rules,", "you win if the first and the third camp end at most ${G.NUM.close} apart (counted without the revenge; ${G.NUM.noShow} less for every leader who wrote your promise while you were not there), whoever rules,");
    s = once(s, "It succeeds if the first and the third camp end at most 2 apart, or at most 3 if the Mine owner helps you", `It succeeds if the first and the third camp end at most ${v.rise} apart (counted without the revenge), or at most ${v.rise + 1} if the Mine owner helps you`); }
  if (v.mineSelf) { e = once(e, "pre: 1, mineSelf: 0 }", "pre: 1, mineSelf: 1 }");
    rules = once(rules, `With help from the right guest it is ${v.rise + 1}, never more.`, `With weapons from the right guest it is ${v.rise + 1}.`);
    s = once(s, `or at most ${v.rise + 1} if the Mine owner helps you: she chooses \`r\` too, or sends weapons, or both.`, `or at most ${v.rise + 1} if the Mine owner sends weapons.`);
    s = once(s, "If you choose the rebels yourself, they already get that 1 and the weapons add nothing", "This works whether or not you choose the rebels yourself");
    s = once(s, "Everybody can choose them, but only your help widens the distance they need, by 1: your tunnels or your weapons.", "Everybody can choose them. Your weapons widen the distance an uprising needs, by 1. And if you choose the rebels yourself, your tunnels give you, and only you, 1 more: you win without a team at 1 further apart than the others."); }
  const m = { exports: {} }; new Function("module", "exports", "require", e)(m, m.exports, require); const G = m.exports, who = Object.keys(NAME).filter(i => G.ACTIONS[i].includes("publish"));
  for (const [id, a] of Object.entries(v.actions || {})) if (JSON.stringify(G.ACTIONS[id]) !== JSON.stringify(a)) throw new Error("actions of " + id);
  rules = rules.replace(/- \*\*Five guests can publish accusations, and nobody else:\*\*[^\n]*/, `- **${WORD[who.length]} guests can publish accusations, and nobody else:** ${who.map(i => NAME[i]).join(", ").replace(/, ([^,]*)$/, " and $1")}.`);
  if (!G.ACTIONS.second.includes("silence")) s = once(s, "or have you silence whoever could hurt him", "or your strength");
  f["engine-37.js"] = e; f["sheets-37.js"] = s;
  fs.mkdirSync(path.join(dir, "prototype/winterball"), { recursive: true }); fs.mkdirSync(path.join(dir, "design"), { recursive: true });
  for (const x of FILES) fs.writeFileSync(path.join(dir, "prototype/winterball", x), f[x]); fs.writeFileSync(path.join(dir, RULES), rules); fs.writeFileSync(path.join(dir, "variant.json"), JSON.stringify({ name, ...v }));
  return { G, rules, room: path.join(dir, "prototype/winterball/room-37.js") };
}
module.exports = { V, build };
if (require.main === module) { build(process.argv[2], path.resolve(process.argv[3])); console.log(V[process.argv[2]].rounds); }
