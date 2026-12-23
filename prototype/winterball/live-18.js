// Router for a live 16-18 player game (engine-18.js). Each agent sees only its own briefing and inbox.
// node live-18.js init <dir> <wren> <archbishopClueNot> [absent1,absent2]
// node live-18.js route <dir> <round>   -> reads r<round>/<id>.json, writes inbox<round+1>/<id>.md
// node live-18.js seal <dir> <round>    -> reads r<round>/<id>.json envelopes, writes game.json + result.md
const fs = require("fs"), path = require("path"), G = require("./engine-18.js");
const [cmd, dir, a1, a2, a3] = process.argv.slice(2);
const P = (...x) => path.join(path.resolve(dir), ...x);
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === "string" ? s : JSON.stringify(s, null, 2)); };
const N = id => G.ROLES[id].n;
const OWN = {}; for (const [k, s] of Object.entries(G.SECRETS)) OWN[s.about] = k;
const DAY = { archbishop: "confession", editor: "dig", director: "file", pim: "corridor" };
const BIG = ["president", "speaker", "general", "ambassador", "director", "captain", "envoy"];
const HIDDEN = {
  president: "**Dissolve** (`dissolve`): impeachment needs one more yes vote tonight. **Decree** (`decree`, target a guest): the Guard arrests that guest (fails if the General Marches or the gates are opened).",
  captain: "**Open the gates** (`opengates`): the President's protection and his Decree fail tonight.",
  speaker: "**Bodyguard** (`bodyguard`): you can't be arrested or killed tonight.",
  whip: "**Recount** (`recount`): Filibuster and Dissolve have no effect tonight.",
  general: "**Seize the radio** (`radio`): nothing is published tonight, by anyone; you count 2 instead of 3.",
  colonel: "**Take the baton** (`baton`): if the General is arrested or killed, or Hollow Ford is published, YOU become the Army's claimant: the General counts for nobody, the Army's claim and promises are yours. If you write `baton`, also write 3 `promises` from the Army's menu (they count only if you get the baton).",
  ambassador: "**Expose** (`expose`, target a secret in your app): publish it.",
  envoy: "**Embargo** (`embargo`): the Ambassador counts only 1 tonight.",
  archbishop: "**Accuse** (`accuse`, target a guest): name Commander Wren. If correct, Wren is unmasked (unless Wren Hides) and loses, and the Front counts for nobody. A correct accusation counts as your goal instead of Church lands.",
  kettle: "**Filibuster** (`filibuster`): one yes vote on impeachment is lost.",
  fane: "**Call in the debt** (`debt`): Kettle's strength (and his Rally) count for the power YOU back, whatever he wrote.",
  banker: "**Foreclose** (`foreclose`, target a guest): that guest's strength counts for nobody, unless the claimant they back promised Debts.",
  union: "**Barricade** (`barricade`, target a guest): protect them from arrest and the knife.",
  director: "**Burn** (`burn`, target any secret id): that secret can't be published tonight.",
  editor: "**Broadcast** (`broadcast`): +2 for the power you back (fails if the Bell secret is published).",
  pim: "**Note** (`note`, target a secret in your app): an unsigned note publishes it.",
  prophet: "**Miracle** (`miracle`): +2 for the power you back, if that claimant did not promise Church lands.",
  vey: "**Bury** (`bury`, target any secret id): if it is published tonight, it has no effect.",
};
const PUBLIC_ACT = { president: "generosity", captain: "hold", speaker: "leak", whip: "whip", general: "march", colonel: "holdline", ambassador: "extract", envoy: "recognise", archbishop: "sanctuary", kettle: "rally", fane: "fund", banker: "lend", union: "strike", director: "arrest", editor: "publish", pim: "wine", prophet: "preach", vey: "rumour" };
const CIRCLE = {
  president: ["captain", "speaker", "ambassador", "archbishop", "director"], captain: ["president", "speaker", "general", "director"],
  speaker: ["whip", "president", "kettle", "union", "archbishop"], whip: ["speaker", "kettle", "fane", "archbishop", "president"],
  general: ["colonel", "fane", "banker", "pim", "director"], colonel: ["general", "pim", "director", "banker"],
  ambassador: ["envoy", "president", "speaker", "archbishop"], envoy: ["ambassador", "president", "speaker", "banker"],
  archbishop: ["prophet", "president", "general", "kettle"], kettle: ["fane", "speaker", "whip", "general"],
  fane: ["kettle", "general", "president", "union"], banker: ["union", "president", "general", "envoy"],
  union: ["banker", "speaker", "general", "kettle"], director: ["editor", "president", "general", "captain"],
  editor: ["director", "vey", "speaker", "pim"], pim: ["general", "colonel", "director", "editor"],
  prophet: ["archbishop", "speaker", "general", "union"], vey: ["editor", "speaker", "pim", "director"],
};
const fileLine = f => `- **${f}**: "${G.SECRETS[f].t}". If published: ${G.SECRETS[f].eff || "nothing happens"}.`;
const RULES = path.join(__dirname, "../../design/18-winter-ball-18-public-rules.md");

if (cmd === "init") {
  const W = a1, clueNot = a2, absent = a3 ? a3.split(",") : [];
  const present = G.IDS.filter(x => !absent.includes(x));
  const state = { wren: W, present, absent, apps: Object.fromEntries(G.IDS.map(id => [id, [...G.START_FILES[id]]])), used: {}, letters: 0, gotLetter: [], round: 1 };
  wr(P("state.json"), state);
  { // seal sheet generated from tonight's cast (live18-2 bug: a hand-copied sheet left out the Archbishop's vote)
    const sen = present.filter(x => G.ROLES[x].senate).map(N).join(", ");
    const cl = ["p", "s", "g"].map(k => (G.CHAIN[k] || []).find(x => present.includes(x))).filter(Boolean).map(N).join(", ");
    let t = fs.readFileSync(path.join(__dirname, "seal-template-18.md"), "utf8");
    t = t.replace(/only senators \([^)]*\)/, `only senators (${sen})`).replace(/only whoever carries a claim tonight \([^)]*\)/, `only whoever carries a claim tonight (${cl}; also the Colonel if he writes baton)`);
    wr(P("seal-instructions.md"), t);
  }
  wr(P("rules.md"), fs.readFileSync(RULES, "utf8") + (absent.length ? `\n\n## Tonight\n**${absent.map(N).join(" and ")} cancelled at the last minute.** Their sheets play their empty-chair lines (see above). Nobody is playing them.\n` : ""));
  const holders = s => present.filter(id => state.apps[id].includes(s)).length;
  for (const id of present) {
    const own = OWN[id];
    let me = `# Your private briefing: you are ${N(id)}\n\nYou are playing ONE guest in a live game of The Winter Ball against ${present.length - 1} other players (each a separate AI agent who sees only their own briefing). Play to WIN your own goal. Lying, bluffing, hiding what you know and betrayal are allowed; so are honest deals. Stay in character (a little role-play is welcome) but be efficient. The public rules are in ${P("rules.md")}: read them first.\n\n`;
    me += `## Your circle\nWith ${present.length} guests you can't talk to everyone. The guests who matter most to you: ${CIRCLE[id].filter(x => present.includes(x)).map(N).join(", ")}. You may talk to anyone, though.\n\n`;
    const carries = Object.entries(G.claimants(present)).find(([pw, c]) => c === id && !G.ROLES[id].claim);
    if (carries) me += `## You carry the ${{ p: "Palace", s: "Senate", g: "Army" }[carries[0]]}'s claim tonight
Your leader is not at the ball, so YOU are the claimant: if ${G.POWERS[carries[0]]} rules, you rule (and you win). Write 3 \`promises\` from that camp's menu in your envelope. Your leader's people still count for the camp.\n\n`;
    if (id === W) me += `## SECRET: you are Commander Wren\nYou are secretly the leader of the Front. **Your goal is replaced by Wren's goal** (see the rules). You still play ${N(id)} in public. In your envelope you also write where the Front's fighters go (\`wrenBack\`: 3 for the Front itself, 2 for an Amnesty claimant); your night action may be \`knife\` or \`hide\` instead of one of ${N(id)}'s actions. You may send up to 5 anonymous Front letters in total (field \`letters\`: [{"to": id, "text": "..."}]); the receiver may answer you anonymously.\n\n## What the Front's spies heard\nThe Archbishop has a clue about you: "Wren is not ${N(clueNot)}." Pointing him at ${N(clueNot)} would give you away.\n\n`;
    else if (G.ROLES[id].cover) me += `## You are not Wren\nYou know you are not Commander Wren. Others can't be sure (you are one of the five possible covers).\n\n`;
    if (id === "archbishop") me += `## Your hunt for Wren\nYour clue: "Wren is not ${N(clueNot)}." (You can tell it, not Show it.) The possible covers are Kettle, Fane, the Editor, Pim and Red Mara. You also know: if the President is killed, the Front's fighters count double tonight.\n\n`;
    if (own) me += `## Your own weakness\n"${G.SECRETS[own].t}" (id ${own}). If published: ${G.SECRETS[own].eff || "nothing happens"}. ${holders(own)} other guest(s) hold it in their apps; you don't know who.\n\n`;
    me += `## Files in your app\n${state.apps[id].map(fileLine).join("\n")}\n\n`;
    me += `## Your night actions\n- Public: **${PUBLIC_ACT[id]}** (see the rules).\n- Hidden (only on the rumour list, nobody knows it's yours): ${HIDDEN[id]}\n\n`;
    if (DAY[id]) me += `## Your day ability\nUse it once, in any round, with the field \`ability\` (a guest id${["archbishop", "editor"].includes(id) ? `; not ${BIG.map(N).join(", ")}` : ""}). Effect: ${DAY[id] === "corridor" ? "see the titles of all files in that guest's app" : "learn that guest's own secret (it goes into your app)"}. The result comes in your next inbox.\n\n`;
    me += `## Ids\nGuests: ${present.map(x => `\`${x}\` = ${N(x)}`).join(", ")}${absent.length ? ` (absent: ${absent.join(", ")})` : ""}. Secrets: ${Object.keys(G.SECRETS).join(", ")}. Powers: p, s, g, f. Pledges: ${G.PLEDGES.join(", ")}.\n\n`;
    me += `## How the game runs here\nThe afternoon is 4 rounds. Each round you read your inbox and write ONE JSON file (path given in each prompt):\n\`\`\`json\n{"messages":[{"to":"general","text":"..."}],\n "shows":[{"to":"editor","file":"<secret id>"}],\n "ability":null,\n "letters":[],\n "wrenReply":null,\n "notes":"private thoughts, never delivered"}\n\`\`\`\n- \`messages\`: up to 4 private conversations per round (≤70 words each). \`to\` may be \`"all"\` for one public announcement (counts as one).\n- \`shows\`: copy a file from your app into another guest's app (proof it's real). Up to ${id === "vey" ? 2 : 1} per round. Once Shown, they hold it too and can publish it.\n- \`ability\`, \`letters\`, \`wrenReply\`: only if your briefing gives you that.\nMessages arrive at the start of the next round. After round 4 you seal your envelope (instructions then).\n`;
    wr(P("brief", id + ".md"), me);
  }
  wr(P("inbox1", "_note.md"), "Round 1: nothing yet.");
  console.log("ok: briefs for", present.length, "guests; absent:", absent.join(",") || "none");
}

if (cmd === "route") {
  const r = +a1, state = rd(P("state.json")), W = state.wren, ids = state.present;
  const inbox = Object.fromEntries(ids.map(id => [id, []])), outs = {};
  for (const id of ids) { try { outs[id] = rd(P(`r${r}`, id + ".json")); } catch (e) { outs[id] = {}; inbox[id].push(`(Your round ${r} file was missing or invalid: ${e.message.split("\n")[0]})`); } }
  for (const id of ids) {
    const o = outs[id];
    for (const m of (o.messages || []).slice(0, 4)) {
      if (m.to === "all") ids.filter(x => x !== id).forEach(x => inbox[x].push(`**Public, from ${N(id)}:** ${m.text}`));
      else if (inbox[m.to]) inbox[m.to].push(`**${N(id)} to you:** ${m.text}`);
      else inbox[id].push(`(Message to ${m.to} not delivered: not at the ball.)`);
    }
    for (const s of (o.shows || []).slice(0, id === "vey" ? 2 : 1)) {
      const f = s.file || s.secret;
      if (!state.apps[id].includes(f) || !inbox[s.to]) { inbox[id].push(`(Show of "${f}" to ${s.to} failed.)`); continue; }
      if (!state.apps[s.to].includes(f)) state.apps[s.to].push(f);
      inbox[s.to].push(`**${N(id)} Showed you a file:** "${G.SECRETS[f].t}" (id ${f}, now in your app; if published: ${G.SECRETS[f].eff || "nothing happens"}).`);
    }
    if (o.ability && DAY[id] && !state.used[id]) {
      const t = typeof o.ability === "string" ? o.ability : o.ability.target; state.used[id] = true;
      if (!ids.includes(t) || (["confession", "dig"].includes(DAY[id]) && BIG.includes(t))) inbox[id].push(`(Day ability failed: bad target ${t}. It is used up.)`);
      else if (DAY[id] === "corridor") inbox[id].push(`**Service corridor:** ${N(t)}'s app holds: ${state.apps[t].map(f => `"${G.SECRETS[f].t}"`).join("; ")}.`);
      else if (!OWN[t]) inbox[id].push(`**Result:** ${N(t)} has no weakness of their own in the files.`); else { const own = OWN[t]; if (!state.apps[id].includes(own)) state.apps[id].push(own); inbox[id].push(`**Result:** ${N(t)}'s own secret: "${G.SECRETS[own].t}" (id ${own}, now in your app). If published: ${G.SECRETS[own].eff || "nothing happens"}.`); }
    }
    if (id === W) for (const l of (o.letters || [])) { if (state.letters >= 5 || !inbox[l.to]) continue; state.letters++; if (!state.gotLetter.includes(l.to)) state.gotLetter.push(l.to); inbox[l.to].push(`**An anonymous Front letter (from Commander Wren):** ${l.text} (You may answer anonymously with \`wrenReply\`.)`); }
    if (o.wrenReply && id !== W && state.gotLetter.includes(id)) inbox[W].push(`**Anonymous reply to your Front letter, from ${N(id)}:** ${o.wrenReply}`);
  }
  state.round = r + 1; wr(P("state.json"), state);
  for (const id of ids) wr(P(`inbox${r + 1}`, id + ".md"), `# Inbox after round ${r} (${N(id)})\n\n${inbox[id].length ? inbox[id].map(x => "- " + x).join("\n") : "- (nothing)"}\n\nYour app now holds: ${state.apps[id].map(f => `${f} ("${G.SECRETS[f].t}")`).join("; ")}.\n${DAY[id] ? `Day ability ${state.used[id] ? "used" : "not used yet"}.` : ""}${id === W ? ` Front letters left: ${5 - state.letters}.` : ""}\n`);
  console.log("routed round", r, Object.fromEntries(ids.map(id => [id, inbox[id].length])));
}

if (cmd === "seal") {
  const r = +a1, state = rd(P("state.json")), env = {}, errs = [];
  for (const id of state.present) { try { env[id] = rd(P(`r${r}`, id + ".json")).envelope; } catch (e) { errs.push(id + ": " + e.message); } }
  const game = { wren: state.wren, present: state.present, env, apps: state.apps };
  errs.push(...G.validate(game));
  wr(P("game.json"), game);
  if (errs.length) { console.log("ERRORS:\n" + errs.join("\n")); process.exit(1); }
  const rep = G.report(game); wr(P("result.md"), "```\n" + rep + "\n```\n"); console.log(rep);
}
