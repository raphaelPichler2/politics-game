// Router for a live v7 multi-agent game. Each agent only sees its own briefing and inbox.
// node live-v7.js init <dir> <wren> <archbishopClue>
// node live-v7.js route <dir> <round>   -> reads r<round>/<role>.json, writes inbox<round+1>/<role>.md
// node live-v7.js seal <dir> <round>    -> reads r<round>/<role>.json envelopes, writes game.json + result.md
const fs = require("fs"), path = require("path"), G = require("./engine-v7.js");
const [cmd, dir, a1, a2, a3] = process.argv.slice(2);
const P = (...x) => path.join(dir, ...x);
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === "string" ? s : JSON.stringify(s, null, 2)); };
const N = id => G.ROLES[id].n;
const DAY = { archbishop: "confession", editor: "dig", director: "file", pim: "corridor" };
const BIG = ["president", "speaker", "general", "ambassador", "director"];
const HIDDEN = {
  president: "**Dissolve** (`dissolve`): impeachment needs one more yes vote tonight. **Decree** (`decree`, target a guest): the Guard arrests that guest (fails if the General Marches).",
  speaker: "**Bodyguard** (`bodyguard`): you can't be arrested or killed tonight.",
  kettle: "**Filibuster** (`filibuster`): you talk until dawn; one yes vote on impeachment is lost (cancel one yes).",
  general: "**Seize the radio** (`radio`): nothing is published tonight, by anyone; but the Army counts only 3.",
  ambassador: "**Expose** (`expose`, target a secret in your app): publish it.",
  archbishop: "**Accuse** (`accuse`, target a guest): name Commander Wren. If correct, Wren is unmasked (unless Wren Hides) and loses, and the Front counts for nobody. A correct accusation also counts as your goal instead of Church lands: you win if you stood behind the ruler.",
  fane: "**Call in the debt** (`debt`): Kettle's strength (and his Rally) count for the power YOU back, whatever he wrote.",
  editor: "**Broadcast** (`broadcast`): +2 for the power you back (fails if the Bell secret is published).",
  director: "**Burn** (`burn`, target any secret id): that secret can't be published tonight, by anyone.",
  pim: "**Note** (`note`, target a secret in your app): an unsigned note publishes it.",
};
const PUBLIC_ACT = { president: "generosity", speaker: "leak", kettle: "rally", general: "march", ambassador: "extract", archbishop: "sanctuary", fane: "fund", editor: "publish", director: "arrest", pim: "wine" };
const fileLine = (f, me) => G.SECRETS[f] ? `- **${f}** (secret): "${G.SECRETS[f].t}". If published: ${G.SECRETS[f].eff || "nothing happens"}.` : `- **${f}** (fact): "${G.FACTS[f].t}". Can be Shown, not published.`;
let holders = s => G.IDS.filter(id => G.START_FILES[id].includes(s)).length;

if (cmd === "init") {
  const W = a1, clueNot = a2;
  const rules = fs.readFileSync(path.join(__dirname, "../../design/15-winter-ball-v7-draft-rules.md"), "utf8");
  const pub = rules.slice(rules.indexOf("## The situation"));
  const state = { wren: W, apps: Object.fromEntries(G.IDS.map(id => [id, [...G.START_FILES[id]]])), used: {}, letters: 0, gotLetter: [], round: 1 };
  // live5 (C): an extra starting holder of Hollow Ford (a3 = guest id)
  if (a3) { if (!G.IDS.includes(a3)) throw new Error("bad hollowford holder"); state.apps[a3].push("hollowford"); }
  holders = s => G.IDS.filter(id => state.apps[id].includes(s)).length;
  wr(P("state.json"), state);
  for (const id of G.IDS) {
    const own = G.OWN[id];
    let me = `# Your private briefing: you are ${N(id)}\n\nYou are playing ONE guest in a live game of The Winter Ball against 9 other players (each is a separate AI agent who sees only their own briefing). Play to WIN your own goal. Lying, bluffing, hiding what you know and betrayal are allowed; so are honest deals. Stay in character (a little role-play is welcome) but be efficient.\n\n`;
    me += `## Your goal\nSee the table in the public rules (your row). It's public: everyone knows what you want.\n\n`;
    if (G.ROLES[id].hidden) me += `## Your true strength\n**${G.ROLES[id].str}.** Others only know it is between 1 and 3, unless someone Shows them a fact file. You may claim anything.\n\n`;
    if (id === W) me += `## What the Front's spies heard (iter8, W2)\nThe Archbishop has a clue about you: "Wren is not ${N(clueNot)}." He may use it to test what people tell him: pointing him at ${N(clueNot)} would give you away.\n\n`;
    if (id === W) me += `## SECRET: you are Commander Wren\nYou are secretly the leader of the Front. **Your goal is replaced by Wren's goal** (see the table): the Front rules, or the ruler promised Amnesty and you sent the Front's 3 to that ruler; and you're not unmasked, not named by an accusation (even if you Hide), not arrested and not killed. You still play ${N(id)} in public. In your envelope you also write where the Front's 3 go (\`wrenBack\`); your night action may be \`strike\` or \`hide\` instead of one of ${N(id)}'s actions. You may send up to 5 anonymous Front letters in total (field \`letters\`); whoever gets one may answer you anonymously.\n**Only you (and possibly one other guest) know:** *the mountains rise*. If the President is killed tonight, the Front's 3 count **double** (6). With your own guest's strength on the Front too, the Front alone could reach 7.\n\n`;
    else if (G.ROLES[id].cover) me += `## You are not Wren\nYou know you are not Commander Wren. Others can't be sure (you're one of the four possible covers). You can say so; you can't prove it.\n\n`;
    if (id === "archbishop") me += `## Your hunt for Wren\nYour Wren clue: "Wren is not ${N(clueNot)}." (You can tell it, not Show it.)\nYou also know what few do: *the mountains rise*. If the President is killed, the Front's fighters count double tonight.\n\n`;
    if (id === "president") me += `## What you know about your own illness\nYou are dying. Exactly 2 other guests hold the doctor's letter ("dying") in their apps. You don't know who.\n\n`;
    else if (own) me += `## Your own weakness\n"${G.SECRETS[own].t}" (id ${own}). If published: ${G.SECRETS[own].eff || "nothing happens"}. ${holders(own)} other guest(s) hold it in their apps at the start; you don't know who.\n\n`;
    me += `## Files in your app\n${state.apps[id].map(f => fileLine(f, id)).join("\n")}\n\n`;
    me += `## Your night actions\n- Public: **${PUBLIC_ACT[id]}** (see the rules).\n- Hidden (nobody else knows you have it): ${HIDDEN[id]}\n\n`;
    if (DAY[id]) me += `## Your day ability\nUse it once, in any round, with the field \`ability\` (target a guest id${["archbishop", "editor"].includes(id) ? "; not president/speaker/general/ambassador/director" : ""}). Effect: ${{ confession: "learn that guest's own secret (it goes into your app)", dig: "learn that guest's own secret (it goes into your app)", file: "learn that guest's own secret (it goes into your app)", corridor: "see the titles of all files in that guest's app" }[DAY[id]]}. The result comes in your next inbox. Others don't know you have this ability.\n\n`;
    me += `## Guest ids\n${G.IDS.map(x => `\`${x}\` = ${N(x)}`).join(", ")}. Secret ids: ${Object.keys(G.SECRETS).join(", ")}. Fact ids: ${Object.keys(G.FACTS).join(", ")}.\n\n`;
    me += `## How the game runs here\nThe afternoon is 4 rounds. Each round you read your inbox and then write ONE JSON file (path given in each prompt):\n\`\`\`json\n{"messages":[{"to":"general","text":"..."}],\n "shows":[{"to":"editor","file":"<file id>"}],\n "ability":null,\n "letters":[],\n "wrenReply":null,\n "notes":"private thoughts, never delivered"}\n\`\`\`\n- \`messages\`: up to 4 private conversations per round (≤70 words each). \`to\` may be \`"all"\` for one public announcement (counts as one).\n- \`shows\`: copy a file from your app into another guest's app (proof it's real). Up to 2 per round.\n- \`letters\` (Wren only): anonymous, \`{"to":id,"text":...}\`. \`wrenReply\`: if you ever received a Front letter, an anonymous answer to Wren.\n- Messages arrive in the recipient's next inbox. Real party rule: you can't talk to everyone, so pick who matters.\n\nAfter round 4 you seal your envelope (format given then).\n\n---\n\n# The public rules (everyone has these)\n\n${pub}`;
    wr(P("brief", id + ".md"), me);
  }
  console.log("ok: briefs written");
}

if (cmd === "route") {
  const r = +a1, state = rd(P("state.json")), W = state.wren;
  const inbox = Object.fromEntries(G.IDS.map(id => [id, []]));
  const outs = {};
  for (const id of G.IDS) { try { outs[id] = rd(P(`r${r}`, id + ".json")); } catch (e) { outs[id] = {}; inbox[id].push(`(Your round ${r} file was missing or invalid: ${e.message.split("\n")[0]})`); } }
  for (const id of G.IDS) {
    const o = outs[id];
    for (const m of (o.messages || []).slice(0, 4)) {
      if (m.to === "all") G.IDS.filter(x => x !== id).forEach(x => inbox[x].push(`**Public, from ${N(id)}:** ${m.text}`));
      else if (inbox[m.to]) inbox[m.to].push(`**${N(id)} to you:** ${m.text}`);
    }
    for (const s of (o.shows || []).slice(0, 2)) {
      const f = s.file || s.secret;
      if (!state.apps[id].includes(f) || !inbox[s.to]) { inbox[id].push(`(Show of "${f}" to ${s.to} failed: not in your app or bad target.)`); continue; }
      if (!state.apps[s.to].includes(f)) state.apps[s.to].push(f);
      inbox[s.to].push(`**${N(id)} Showed you a file:** "${G.FILES[f].t}" (id ${f}, now in your app${G.SECRETS[f] ? `; if published: ${G.SECRETS[f].eff || "nothing happens"}` : ""}).`);
    }
    if (o.ability && DAY[id] && !state.used[id]) {
      const t = typeof o.ability === "string" ? o.ability : o.ability.target; state.used[id] = true;
      if (!G.IDS.includes(t) || (["confession", "dig"].includes(DAY[id]) && BIG.includes(t))) inbox[id].push(`(Day ability failed: bad target ${t}. It is used up.)`);
      else if (DAY[id] === "corridor") inbox[id].push(`**Service corridor:** ${N(t)}'s app holds: ${state.apps[t].map(f => `"${G.FILES[f].t}"`).join("; ")}.`);
      else { const own = G.OWN[t]; if (!state.apps[id].includes(own)) state.apps[id].push(own); inbox[id].push(`**Result:** ${N(t)}'s own secret: "${G.SECRETS[own].t}" (id ${own}, now in your app). If published: ${G.SECRETS[own].eff || "nothing happens"}.`); }
    }
    if (id === W) for (const l of (o.letters || [])) { if (state.letters >= 5 || !inbox[l.to]) continue; state.letters++; if (!state.gotLetter.includes(l.to)) state.gotLetter.push(l.to); inbox[l.to].push(`**An anonymous Front letter (from Commander Wren):** ${l.text} (You may answer Wren anonymously with \`wrenReply\`.)`); }
    if (o.wrenReply && id !== W && state.gotLetter.includes(id)) inbox[W].push(`**Anonymous reply to your Front letter, from ${N(id)}:** ${o.wrenReply}`);
  }
  state.round = r + 1; wr(P("state.json"), state);
  for (const id of G.IDS) wr(P(`inbox${r + 1}`, id + ".md"), `# Inbox after round ${r} (${N(id)})\n\n${inbox[id].length ? inbox[id].map(x => "- " + x).join("\n") : "- (nothing)"}\n\nYour app now holds: ${state.apps[id].map(f => `${f} ("${G.FILES[f].t}")`).join("; ")}.\n${DAY[id] ? `Day ability ${state.used[id] ? "used" : "not used yet"}.` : ""}${id === W ? ` Front letters left: ${5 - state.letters}.` : ""}\n`);
  console.log("routed round", r, Object.fromEntries(G.IDS.map(id => [id, inbox[id].length])));
}

if (cmd === "seal") {
  const r = +a1, state = rd(P("state.json")), env = {}, errs = [];
  for (const id of G.IDS) { try { env[id] = rd(P(`r${r}`, id + ".json")).envelope; } catch (e) { errs.push(id + ": " + e.message); } }
  const game = { wren: state.wren, env, apps: state.apps };
  errs.push(...G.validate(game));
  wr(P("game.json"), game);
  if (errs.length) { console.log("ERRORS:\n" + errs.join("\n")); process.exit(1); }
  const rep = G.report(game); wr(P("result.md"), "```\n" + rep + "\n```\n"); console.log(rep);
}
