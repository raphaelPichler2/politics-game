// Router for a live multi-agent game. Each agent only sees its own briefing and inbox.
// node live.js init <dir> <wren> <cluePerson>     -> writes brief/<role>.md, state.json
// node live.js route <dir> <round>                -> reads r<round>/<role>.json, writes inbox<round+1>/<role>.md
// node live.js seal <dir> <round>                 -> reads r<round>/<role>.json envelopes, writes game.json + result.md
const fs = require("fs"), path = require("path"), G = require("./engine.js");
const [cmd, dir, a1, a2] = process.argv.slice(2);
const P = (...x) => path.join(dir, ...x);
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === "string" ? s : JSON.stringify(s, null, 2)); };
const N = id => G.ROLES[id].n;
const DAY = { archbishop: "confession", editor: "dig", director: "file", pim: "corridor" };
const BIG = ["president", "speaker", "general", "ambassador", "director"];
const GOALS = {
  president: "you rule at dawn", speaker: "you rule at dawn", general: "you rule at dawn",
  ambassador: "Karst rules, or the ruler promised the Treaty and you stood behind the ruler",
  archbishop: "the ruler promised Church lands and you stood behind the ruler, or you correctly named Wren with Accuse",
  fane: "the ruler promised the mine stays yours, and you stood behind the ruler",
  kettle: "the ruler promised Elections, and you stood behind the ruler",
  editor: "(a secret with a consequence is published, or you Broadcast for the ruler), and the General doesn't rule",
  director: "you stood behind the ruler, the ruler isn't the Speaker, and your payroll wasn't published",
  pim: "Hollow Ford is published or the General is arrested or killed; and you're not arrested",
};
const secLine = (s, me) => `- **${s}**: "${G.SECRETS[s].t}". If published: ${G.SECRETS[s].eff || "nothing happens"}.` + (G.SECRETS[s].about === me ? " (This one is about you.)" : "");

if (cmd === "init") {
  const W = a1, clueNot = a2, clue2 = process.argv[6];
  const rules = fs.readFileSync(path.join(__dirname, "../../design/11-winter-ball-v6-rules.md"), "utf8");
  let pub = rules.slice(rules.indexOf("## The situation"));
  pub = pub.split("\n").filter(l => !/^(- |  )\*\*(Own secret|Knows|Wren clue|App):/.test(l)).join("\n");
  pub = pub.slice(0, pub.lastIndexOf("## Secrets\n| Secret")) +
    "## Which secrets exist\nThere is one secret about each of: the President, the Speaker, the General, the Director, Madame Fane, Senator Kettle, the Archbishop, the Ambassador, the Editor and Pim. Some have a consequence when published, some don't; a secret shows its consequence once it is in your app.\n";
  const state = { wren: W, apps: Object.fromEntries(G.IDS.map(id => [id, [...G.START_SECRETS[id]]])), used: {}, letters: 0, round: 1 };
  wr(P("state.json"), state);
  for (const id of G.IDS) {
    let me = `# Your private briefing: you are ${N(id)}\n\nYou are playing ONE guest in a live game of The Winter Ball against 9 other players (each is a separate AI agent who sees only their own briefing). Play to WIN your own goal. Lying, bluffing and betrayal are allowed; so are honest deals. Stay in character but be efficient.\n\n`;
    me += `## Your goal\n${GOALS[id]}.\n\n`;
    if (id === W) me += `## SECRET: you are Commander Wren\nYou are secretly the leader of the Front. **Your goal is replaced by:** the Front rules, or (the ruler's envelope promised Amnesty and you sent the Front's 3 to that ruler); and you are not unmasked, not named by the Archbishop's Accuse (even if you Hide), not arrested and not killed. You still play ${N(id)} in public. In your envelope you also write where the Front's 3 go (\`wrenBack\`), and your night action may be Strike or Hide instead of one of ${N(id)}'s actions. You may send up to 3 anonymous Front letters in total (field \`letters\`).\n\n`;
    else if (G.ROLES[id].cover) me += `## You are not Wren\nYou know you are not Commander Wren. Others can't be sure (you're one of the four possible covers). You can say so; you can't prove it.\n\n`;
    me += `## Secrets in your app\n${state.apps[id].map(s => secLine(s, id)).join("\n")}\n\n`;
    if (id === "director") me += `## Your Wren clue\n"Wren is not ${N(clueNot)}." (You can tell it, not Show it.)\n\n`;
    if (id === "archbishop") me += `## Your Wren clue\n"Wren is not ${N(clue2)}." (You can tell it, not Show it.)\n\n`;
    if (DAY[id]) me += `## Your day ability\nUse it once, in any round, with the field \`ability\` (target a guest id${["archbishop", "editor"].includes(id) ? "; not president/speaker/general/ambassador/director" : ""}. Effect: ${{confession:"learn that guest's own secret (goes into your app)",dig:"learn that guest's own secret (goes into your app)",file:"learn that guest's own secret (goes into your app)",corridor:"see the titles of all secrets in that guest's app"}[DAY[id]]}). The result comes in your next inbox.\n\n`;
    me += `## Guest ids\n${G.IDS.map(x => `\`${x}\` = ${N(x)}`).join(", ")}. Secret ids are in bold above; other secret ids appear when someone shows you one.\n\n`;
    me += `## How the game runs here\nThe afternoon is 4 rounds. Each round you read your inbox and then write ONE JSON file (path given in each prompt):\n\`\`\`json\n{"messages":[{"to":"general","text":"..."}],\n "shows":[{"to":"editor","secret":"<secret id>"}],\n "ability":null,\n "letters":[],\n "wrenReply":null,\n "notes":"private thoughts, never delivered"}\n\`\`\`\n- \`messages\`: up to 4 private conversations per round (≤70 words each). \`to\` may be \`"all"\` for one public announcement (counts as one).\n- \`shows\`: copy a secret from your app into another guest's app (proof it's real).\n- \`letters\` (Wren only): anonymous, \`{"to":id,"text":...}\`. \`wrenReply\`: if you received a Front letter, an anonymous answer to Wren.\n- Messages arrive in the recipient's next inbox. Real party rule: you can't talk to everyone, so pick who matters.\n\nAfter round 4 you seal your envelope (format given then).\n\n---\n\n# The public rules (everyone has these)\n\n${pub}`;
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
    for (const s of o.shows || []) {
      if (!state.apps[id].includes(s.secret) || !inbox[s.to]) { inbox[id].push(`(Show of "${s.secret}" to ${s.to} failed: not in your app or bad target.)`); continue; }
      if (!state.apps[s.to].includes(s.secret)) state.apps[s.to].push(s.secret);
      inbox[s.to].push(`**${N(id)} Showed you a secret:** "${G.SECRETS[s.secret].t}" (id ${s.secret}, now in your app; if published: ${G.SECRETS[s.secret].eff || "nothing happens"}).`);
    }
    if (o.ability && DAY[id] && !state.used[id]) {
      const t = typeof o.ability === "string" ? o.ability : o.ability.target; state.used[id] = true;
      if (!G.IDS.includes(t) || (["confession", "dig"].includes(DAY[id]) && BIG.includes(t))) inbox[id].push(`(Day ability failed: bad target ${t}. It is used up.)`);
      else if (DAY[id] === "corridor") inbox[id].push(`**Service corridor:** ${N(t)}'s app holds: ${state.apps[t].map(s => `"${G.SECRETS[s].t}"`).join("; ")}.`);
      else { const own = G.OWN[t]; if (!own) inbox[id].push(`**Result:** ${N(t)} has no secret of their own.`); else { if (!state.apps[id].includes(own)) state.apps[id].push(own); inbox[id].push(`**Result:** ${N(t)}'s own secret: "${G.SECRETS[own].t}" (id ${own}, now in your app). If published: ${G.SECRETS[own].eff || "nothing happens"}.`); } }
    }
    if (id === W) for (const l of (o.letters || [])) { if (state.letters >= 3 || !inbox[l.to]) continue; state.letters++; inbox[l.to].push(`**An anonymous Front letter (from Commander Wren):** ${l.text} (You may answer Wren anonymously with \`wrenReply\`.)`); }
    if (o.wrenReply) inbox[W].push(`**Anonymous reply to your Front letter, from ${id === W ? "yourself" : "a guest"}:** ${o.wrenReply}`);
  }
  // track who received letters so wrenReply is only from them? kept simple: anyone may reply.
  state.round = r + 1; wr(P("state.json"), state);
  for (const id of G.IDS) wr(P(`inbox${r + 1}`, id + ".md"), `# Inbox after round ${r} (${N(id)})\n\n${inbox[id].length ? inbox[id].map(x => "- " + x).join("\n") : "- (nothing)"}\n\nYour app now holds: ${state.apps[id].map(s => `${s} ("${G.SECRETS[s].t}")`).join("; ")}.\n${DAY[id] ? `Day ability ${state.used[id] ? "used" : "not used yet"}.` : ""}${id === W ? ` Front letters left: ${3 - state.letters}.` : ""}\n`);
  console.log("routed round", r, Object.fromEntries(G.IDS.map(id => [id, inbox[id].length])));
}

if (cmd === "seal") {
  const r = +a1, state = rd(P("state.json")), env = {}, errs = [];
  for (const id of G.IDS) {
    try { env[id] = rd(P(`r${r}`, id + ".json")).envelope; } catch (e) { errs.push(id + ": " + e.message); continue; }
    const tt = G.TARGET[env[id]?.act];
    if (tt === "secret" && !state.apps[id].includes(env[id].target)) errs.push(`${id}: secret ${env[id].target} not in app`);
  }
  const game = { wren: state.wren, env, apps: state.apps };
  errs.push(...G.validate(game));
  wr(P("game.json"), game);
  if (errs.length) { console.log("ERRORS:\n" + errs.join("\n")); process.exit(1); }
  const rep = G.report(game); wr(P("result.md"), "```\n" + rep + "\n```\n"); console.log(rep);
}
