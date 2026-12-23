// Router for a live 16-18 player game on engine-19.js (tokens, Forger, Loans, hidden temperaments).
// Each agent sees only its own briefing and inbox. After init, run "auto" in the background: it plays the rounds by itself.
// node live-19.js init <dir> <wren> <archbishopClueNot> [absent1,absent2] [cast.json]   cast = { id: { temper, model } }
// node live-19.js auto <dir> [minutes]          -> waits for everybody's round, routes, seals; late guests are skipped after [minutes]
// node live-19.js submit <dir> <round> <id>     -> players: check r<round>/<id>.json and hand it in
// node live-19.js wait <dir> <round> <id>       -> players: block until inbox<round>/<id>.md exists, then print it (round 6 = the result)
const fs = require("fs"), path = require("path"), G = require("./engine-19.js");
const [cmd, dir, a1, a2, a3, a4] = process.argv.slice(2);
const P = (...x) => path.join(path.resolve(dir), ...x);
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === "string" ? s : JSON.stringify(s, null, 2)); };
const N = id => G.ROLES[id].n;
const OWN = {}; for (const [k, s] of Object.entries(G.SECRETS)) OWN[s.about] = k;
const DAY = { archbishop: "confession", editor: "dig", director: "file", pim: "corridor" };
const BIG = ["president", "speaker", "general", "ambassador", "director", "captain", "archivist"];
const HIDDEN = {
  president: "**Dissolve** (`dissolve`): impeachment needs one more yes vote tonight. **Decree** (`decree`, target a guest): the Guard arrests that guest (fails if the General Marches or the gates are opened).",
  captain: "**Open the gates** (`opengates`): the President's protection and his Decree fail tonight.",
  speaker: "**Bodyguard** (`bodyguard`): you can't be arrested or killed tonight.",
  whip: "**Recount** (`recount`): Filibuster and Dissolve have no effect tonight.",
  general: "**Seize the radio** (`radio`, target a guest): that guest can't publish tonight. You must announce it in round 1, 2 or 3 with the field `radio`: guest id; everybody hears it, and you can't change the name later. Announcing binds you to nothing: at night you may still do something else.",
  colonel: "**Take the baton** (`baton`): if the General is arrested or killed, or Hollow Ford is published, YOU become the Army's claimant: the General counts for nobody, the Army's claim and promises are yours. If you write `baton`, also write 3 `promises` from the Army's menu (they count only if you get the baton).",
  ambassador: "**Expose** (`expose`, target the code of a file in your app): publish it.",
  archivist: "**Lock the archive** (`lock`, target a guest): that guest can't publish anything tonight.",
  archbishop: "**Accuse** (`accuse`, target a guest): name Commander Wren. If correct, Wren is unmasked (unless Wren Hides) and loses, and the Front counts for nobody. A correct accusation counts as your goal instead of Church lands.",
  kettle: "**Filibuster** (`filibuster`): one yes vote on impeachment is lost.",
  fane: "**Call in the debt** (`debt`): Kettle's strength (and his Rally) count for the power YOU back, whatever he wrote.",
  banker: "**Foreclose** (`foreclose`, target a guest): that guest's strength counts for nobody, unless the claimant they back promised Debts.",
  union: "**Barricade** (`barricade`, target a guest): protect them from arrest and the knife.",
  director: "**Burn** (`burn`, target the code of any file): that secret can't be published tonight.",
  editor: "**Broadcast** (`broadcast`): +2 for the power you back (fails if the Bell secret is published).",
  pim: "**Note** (`note`, target the code of a file in your app): an unsigned note publishes it.",
  prophet: "**Miracle** (`miracle`): +2 for the power you back, if that claimant did not promise Church lands.",
  vey: "**Bury** (`bury`, target the code of any file): if it is published tonight, it has no effect.",
};
const PUBLIC_ACT = { president: "generosity", captain: "hold", speaker: "leak", whip: "whip", general: "march", colonel: "holdline", ambassador: "extract", archivist: "authenticate", archbishop: "sanctuary", kettle: "rally", fane: "fund", banker: "loans", union: "strike", director: "arrest", editor: "publish", pim: "wine", prophet: "preach", vey: "rumour" };
const CIRCLE = {
  president: ["captain", "speaker", "ambassador", "archbishop", "director"], captain: ["president", "speaker", "general", "director"],
  speaker: ["whip", "president", "kettle", "union", "archbishop"], whip: ["speaker", "kettle", "fane", "archbishop", "president"],
  general: ["colonel", "fane", "banker", "pim", "director"], colonel: ["general", "pim", "director", "banker"],
  ambassador: ["president", "speaker", "archbishop", "archivist"], archivist: ["editor", "vey", "speaker", "pim", "ambassador"],
  archbishop: ["prophet", "president", "general", "kettle"], kettle: ["fane", "speaker", "whip", "general"],
  fane: ["kettle", "general", "president", "union"], banker: ["union", "president", "general", "kettle"],
  union: ["banker", "speaker", "general", "kettle"], director: ["editor", "president", "general", "captain"],
  editor: ["director", "vey", "speaker", "archivist"], pim: ["general", "colonel", "director", "editor"],
  prophet: ["archbishop", "speaker", "general", "union"], vey: ["editor", "speaker", "pim", "archivist"],
};
// Files are shown by neutral code; a forgery must look exactly like a real file.
const SHORT = { president: "The President", captain: "The Captain", speaker: "The Speaker", whip: "The Whip", general: "The General", colonel: "The Colonel", ambassador: "The Ambassador", archbishop: "The Archbishop", kettle: "Kettle", fane: "Fane", banker: "The Banker", union: "Red Mara", director: "The Director", editor: "The Editor", pim: "Pim", prophet: "Anselm", archivist: "The Archivist", vey: "Vey" };
const file = (st, f) => st.forgeries[f] ? { t: st.forgeries[f].t, eff: `${SHORT[st.forgeries[f].about]}'s ${st.forgeries[f].eff === "vote" ? "vote doesn't count" : "strength counts for nobody"}` } : G.SECRETS[f];
const show = (st, f) => `**${st.codes[f]}**: "${file(st, f).t}". If published: ${file(st, f).eff || "nothing happens"}.`;
const byCode = (st, c) => Object.keys(st.codes).find(f => st.codes[f] === String(c || "").trim().toUpperCase());
const newCode = st => { let c; do c = "F-" + (10 + Math.floor(Math.random() * 90)); while (Object.values(st.codes).includes(c)); return c; };
// Hidden temperaments (user, 2026-12-23): how real guests differ. Only the player themselves is told.
const TEMPER = {
  normal: "",
  liar: "You are a **liar**. Your whole strategy is to lie, all the time: about whom you back, your plans, which files you hold, who gave them to you, what others told you, what you will do tonight. Tell different people different stories. Say something true only when it makes the next lie work. Nobody has been warned about you.",
  analyst: "You are an **analyst and metagamer**. Use every edge. Work out what each guest must want and can do, count strengths, and look for clues the designer didn't mean to leave (wording, codes, who holds which file, what is NOT said). Remember that a person designed this game and wants it to be fair and fun, with a real path to victory for everybody. Whenever you are unsure, put yourself in the designer's place: how would they have built this, who must hold that ability, which cover would they pick for Wren? Act on it. Write these deductions in your notes, with how sure you are. (Only reason from what your briefing, inbox and the rules say.)",
  shy: "You are **shy**. You find it hard to approach strangers. Start at most 1 conversation per round, mostly answer people who spoke to you, never announce anything to everybody, and don't push back hard. You still want to win.",
  simple: "You are a **casual party guest**. You skimmed the rules once and remember about half. You go by gut feeling and by who is nice to you, you don't calculate, and you ask people when you don't understand something. You still want to win.",
  charmer: "You are a **charmer**: outgoing, warm, everybody's friend. You talk to as many people as you can, make people feel important, connect guests with each other and like to announce things to the whole room.",
};
const RULES = path.join(__dirname, "../../design/20-winter-ball-19-public-rules.md");

if (cmd === "init") {
  const W = a1, clueNot = a2, absent = a3 && a3 !== "-" ? a3.split(",") : [], cast = a4 ? rd(a4) : {};
  const present = G.IDS.filter(x => !absent.includes(x));
  const state = { wren: W, present, absent, apps: Object.fromEntries(G.IDS.map(id => [id, [...G.START_FILES[id]]])), used: {}, letters: 0, gotLetter: [], swaps: {}, pledged: [], radio: null, round: 1, codes: {}, forgeries: {}, cast };
  for (const f of Object.keys(G.SECRETS).sort(() => Math.random() - 0.5)) state.codes[f] = newCode(state);
  wr(P("state.json"), state);
  { // seal sheet generated from tonight's cast (live18-2 bug: a hand-copied sheet left out the Archbishop's vote)
    const sen = present.filter(x => G.ROLES[x].senate).map(N).join(", ");
    const cl = ["p", "s", "g"].map(k => (G.CHAIN[k] || []).find(x => present.includes(x))).filter(Boolean).map(N).join(", ");
    let t = fs.readFileSync(path.join(__dirname, "seal-template-19.md"), "utf8");
    t = t.replace(/only senators \([^)]*\)/, `only senators (${sen})`).replace(/only whoever carries a claim tonight \([^)]*\)/, `only whoever carries a claim tonight (${cl}; also the Colonel if he writes baton)`);
    wr(P("seal-instructions.md"), t);
  }
  wr(P("rules.md"), fs.readFileSync(RULES, "utf8") + (absent.length ? `\n\n## Tonight\n**${absent.map(N).join(" and ")} cancelled at the last minute.** Their sheets play their empty-chair lines (see above). Nobody is playing them.\n` : ""));
  const holders = s => present.filter(id => state.apps[id].includes(s)).length;
  for (const id of present) {
    const own = OWN[id];
    let me = `# Your private briefing: you are ${N(id)}\n\nYou are playing ONE guest in a live game of The Winter Ball against ${present.length - 1} other players (each a separate AI agent who sees only their own briefing). **Only ever read the files this briefing names. Never open other guests' files, the state file, or the rest of the project: that would ruin the test.** Play to WIN your own goal. Lying, bluffing, hiding what you know and betrayal are allowed; so are honest deals. Stay in character (a little role-play is welcome) but be efficient. The public rules are in ${P("rules.md")}: read them first.\n\n`;
    me += `## Your circle\nWith ${present.length} guests you can't talk to everyone. The guests who matter most to you: ${CIRCLE[id].filter(x => present.includes(x)).map(N).join(", ")}. You may talk to anyone, though.\n\n`;
    const temper = TEMPER[cast[id]?.temper || "normal"];
    if (temper) me += `## Who you are as a player (secret)\n${temper}\n\n`;
    const carries = Object.entries(G.claimants(present)).find(([pw, c]) => c === id && !G.ROLES[id].claim);
    if (carries) me += `## You carry the ${{ p: "Palace", s: "Senate", g: "Army" }[carries[0]]}'s claim tonight
Your leader is not at the ball, so YOU are the claimant: if ${G.POWERS[carries[0]]} rules, you rule (and you win). Write 3 \`promises\` from that camp's menu in your envelope. Your leader's people still count for the camp.\n\n`;
    if (id === W) me += `## SECRET: you are Commander Wren\nYou are secretly the leader of the Front. **Your goal is replaced by Wren's goal** (see the rules). You still play ${N(id)} in public. In your envelope you also write where the Front's fighters go (\`wrenBack\`: 3 for the Front itself, 2 for an Amnesty claimant); your night action may be \`knife\` or \`hide\` instead of one of ${N(id)}'s actions. A leader who got a letter can give you a signed word on Amnesty (see "The Front's word" in the rules): ask for it, anything else may be a lie. You may send up to 5 anonymous Front letters in total (field \`letters\`: [{"to": id, "text": "..."}]); the receiver may answer you anonymously.\n\n## What the Front's spies heard\nThe Archbishop has a clue about you: "Wren is not ${N(clueNot)}." Pointing him at ${N(clueNot)} would give you away.\n\n`;
    else if (G.ROLES[id].cover) me += `## You are not Wren\nYou know you are not Commander Wren. Others can't be sure (you are one of the five possible covers).\n\n`;
    if (id === "archbishop") me += `## Your hunt for Wren\nYour clue: "Wren is not ${N(clueNot)}." (You can tell it, not Show it.) The possible covers are Kettle, Fane, the Editor, Pim and Red Mara. You also know: if the President is killed, the Front's fighters count double tonight.\n\n`;
    if (own) me += `## Your own weakness\n"${G.SECRETS[own].t}" (code ${state.codes[own]}). If published: ${G.SECRETS[own].eff || "nothing happens"}. ${holders(own)} other guest(s) hold it in their apps; you don't know who.\n\n`;
    me += `## Files in your app\n${state.apps[id].map(f => "- " + show(state, f)).join("\n")}\n\n`;
    me += `## Your night actions\n- Public: **${PUBLIC_ACT[id]}** (see the rules).\n${id === "general" ? "- Or (also public)" : "- Or, hidden (only on the rumour list, nobody knows it's yours)"}: ${HIDDEN[id]}\nOne action per night, not both.\n\n`;
    if (DAY[id]) me += `## Your day ability\nUse it once, in any round, with the field \`ability\` (a guest id${["archbishop", "editor"].includes(id) ? `; not ${BIG.map(N).join(", ")}` : ""}). Effect: ${DAY[id] === "corridor" ? "see the titles of all files in that guest's app" : "learn that guest's own secret (it goes into your app)"}. The result comes in your next inbox.\n\n`;
    if (id === "archivist") me += `## Your forgeries\nIn each afternoon round you may write ONE forgery (3 in total) with the field \`forge\`: {"about": guest id, "title": "at most 8 words", "effect": "nobody" or "vote"} plus EITHER "to": guest id OR "swap": guest id. "nobody" = that guest's strength counts for nobody; "vote" = that senator's vote doesn't count. You always keep a copy (with its code).\n- \`to\`: you hand it to that guest openly, as a file from you.\n- \`swap\`: **secret.** The next file that guest Shows to anybody (this round or later) is replaced on the way: the receiver gets your forgery and believes it came from that guest; the guest doesn't notice. You are told who got it. If that guest never Shows anything, the forgery is wasted. Only one swap can wait on the same guest.\nThe rules tell everybody that you can do both. Your other files are real.\n\n`;
    me += `## Ids\nGuests: ${present.map(x => `\`${x}\` = ${N(x)}`).join(", ")}${absent.length ? ` (absent: ${absent.join(", ")})` : ""}. Powers: p, s, g, f. Pledges: ${G.PLEDGES.join(", ")}.\n\n`;
    const me19 = path.join(__dirname, "live-19.js");
    me += `## How the game runs here
The afternoon is 4 rounds, then you seal your envelope in round 5. In each round N:
1. Get your inbox: \`node ${me19} wait ${P()} N ${id}\` (use a Bash timeout of 600000; if it prints STILL WAITING, run it again).
2. Write your round to \`${P()}/rN/${id}.json\` (rounds 1-4):
\`\`\`json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"editor","file":"<file code>"}],
 "ability":null,${id === "archivist" ? '\n "forge":null,' : ""}${id === "general" ? '\n "radio":null,' : ""}${id === W ? '\n "letters":[],' : ""}
 "wrenReply":null,
 "notes":"private thoughts, never delivered"}
\`\`\`
3. Hand it in: \`node ${me19} submit ${P()} N ${id}\`. If it reports a problem, fix the file and submit again.
- \`messages\`: up to 4 private conversations per round (70 words each at most). \`to\` may be \`"all"\` for one public announcement (counts as one).
- \`shows\`: copy a file from your app into another guest's app. Up to ${id === "vey" ? 2 : 1} per round. They can publish it or pass it on.
- \`ability\`: only if your briefing gives you one. \`wrenReply\`: only if you got a Front letter.
Messages arrive at the start of the next round. **Round 5 is the envelope:** \`${P("seal-instructions.md")}\` tells you how. Round 6 is the result: \`wait\` prints it, then write your debrief as described in \`${P("debrief-instructions.md")}\`.
Keep going by yourself from round 1 to the debrief. Don't stop in between.
`;
    wr(P("brief", id + ".md"), me);
  }
  for (const id of present) wr(P("inbox1", id + ".md"), "# Round 1\n\nThe ball begins. Nothing in your inbox yet.\n");
  wr(P("debrief-instructions.md"), `# Debrief (out of character now)
Write to ${P("debrief")}/<your id>.md, at most 300 words, honestly, as a playtester:
1. **Feel:** best and worst moment. Was it fun? Would a real person at a party enjoy this role?
2. **Decisions:** which of your choices were hard? Which were obvious or on rails?
3. **Negotiation:** which deals did you make, keep or break? Did talking change what you did?
4. **Lies:** who lied to you, did you notice, and when? Did your own lies work?
5. **Files:** did you suspect any file of being forged? Why, or why not? What did you do with it?
6. **Reading the designer:** what did you deduce that the rules didn't say, how sure were you, and were you right?
7. **Fairness:** did you always have a real way to win? Did the ending feel earned or random?
8. **Rules:** anything unclear, broken, dominant or pointless? One change you would make.
`);
  console.log("ok: briefs for", present.length, "guests; absent:", absent.join(",") || "none");
}

function route(r) {
  const state = rd(P("state.json")), W = state.wren, ids = state.present;
  const inbox = Object.fromEntries(ids.map(id => [id, []])), outs = {}, claims = G.claimants(ids);
  for (const id of ids) { try { outs[id] = rd(P(`r${r}`, id + ".json")); } catch (e) { outs[id] = {}; inbox[id].push(`(Your round ${r} file was missing or invalid: ${e.message.split("\n")[0]})`); } }
  // Forgeries are written before anything is Shown, so a swap can already catch this round's Shows.
  { const g = outs.archivist?.forge;
    if (g && Object.keys(state.forgeries).length < 3) {
      const x = "x" + (Object.keys(state.forgeries).length + 1);
      state.forgeries[x] = { t: String(g.title).trim().replace(/[."]+$/, ""), about: g.about, eff: g.effect }; state.codes[x] = newCode(state);
      state.apps.archivist.push(x);
      if (g.swap) { state.swaps[g.swap] = x; inbox.archivist.push(`**Your forgery is ready:** ${show(state, x)} It waits for the next file ${N(g.swap)} Shows.`); }
      else {
        state.apps[g.to].push(x);
        inbox.archivist.push(`**Your forgery is ready and handed to ${N(g.to)}:** ${show(state, x)}`);
        inbox[g.to].push(`**${N("archivist")} Showed you a file:** ${show(state, x)} (Now in your app.)`);
      }
    }
    const rad = outs.general?.radio;
    if (rad && !state.radio && r <= 3) { state.radio = rad; ids.forEach(x => inbox[x].push(`**Announcement:** the Army says it will hold the radio station tonight, and that **${N(rad)}** will not publish a word.`)); }
  }
  for (const id of ids) {
    const o = outs[id];
    for (const m of (o.messages || []).slice(0, 4)) {
      if (m.to === "all") ids.filter(x => x !== id).forEach(x => inbox[x].push(`**Public, from ${N(id)}:** ${m.text}`));
      else if (inbox[m.to]) inbox[m.to].push(`**${N(id)} to you:** ${m.text}`);
      else inbox[id].push(`(Message to ${m.to} not delivered: not at the ball.)`);
    }
    for (const s of (o.shows || []).slice(0, id === "vey" ? 2 : 1)) {
      let f = byCode(state, s.file || s.secret);
      if (!state.apps[id].includes(f) || !inbox[s.to]) { inbox[id].push(`(Show of "${s.file}" to ${s.to} failed.)`); continue; }
      if (state.swaps[id] && id !== "archivist" && s.to !== "archivist") {
        f = state.swaps[id]; delete state.swaps[id];
        inbox.archivist.push(`**Your swap worked:** ${N(s.to)} now holds ${state.codes[f]} and believes it came from ${N(id)}.`);
      }
      if (!state.apps[s.to].includes(f)) state.apps[s.to].push(f);
      inbox[s.to].push(`**${N(id)} Showed you a file:** ${show(state, f)} (Now in your app.)`);
    }
    if (o.ability && DAY[id] && !state.used[id]) {
      const t = typeof o.ability === "string" ? o.ability : o.ability.target; state.used[id] = true;
      if (!ids.includes(t) || (["confession", "dig"].includes(DAY[id]) && BIG.includes(t))) inbox[id].push(`(Day ability failed: bad target ${t}. It is used up.)`);
      else if (DAY[id] === "corridor") inbox[id].push(`**Service corridor:** ${N(t)}'s app holds: ${state.apps[t].map(f => `${state.codes[f]} "${file(state, f).t}"`).join("; ")}.`);
      else if (!OWN[t]) inbox[id].push(`**Result:** ${N(t)} has no weakness of their own in the files.`); else { const own = OWN[t]; if (!state.apps[id].includes(own)) state.apps[id].push(own); inbox[id].push(`**Result:** ${N(t)}'s own secret: ${show(state, own)} (Now in your app.)`); }
    }
    if (id === W) for (const l of (o.letters || [])) { if (state.letters >= 5 || !inbox[l.to]) continue; state.letters++; if (!state.gotLetter.includes(l.to)) state.gotLetter.push(l.to); inbox[l.to].push(`**An anonymous Front letter (from Commander Wren):** ${l.text} (You may answer anonymously with \`wrenReply\`.${Object.values(claims).includes(l.to) ? " As a leader you may also give the Front your signed word with \`pledge\`: true. Then, if you don't write Amnesty, the Front takes revenge: your power loses 2." : ""})`); }
    if (o.wrenReply && typeof o.wrenReply === "object") { if (o.wrenReply.pledge === true) o.pledge = true; o.wrenReply = o.wrenReply.text; } // players nest it
    { const pw = Object.keys(claims).find(k => claims[k] === id);
      if (o.pledge === true && pw && state.gotLetter.includes(id) && !state.pledged.includes(pw)) { state.pledged.push(pw); if (inbox[W]) inbox[W].push(`**${N(id)} gives the Front a signed word: Amnesty.** If it isn't written tonight, the Front takes revenge (that power loses 2).`); inbox[id].push("(Your signed word on Amnesty has reached the Front. It can't be taken back.)"); } }
    if (o.wrenReply && id !== W && state.gotLetter.includes(id)) inbox[W].push(`**Anonymous reply to your Front letter, from ${N(id)}:** ${o.wrenReply}`);
  }
  state.round = r + 1; wr(P("state.json"), state);
  for (const id of ids) wr(P(`inbox${r + 1}`, id + ".md"), `# Inbox after round ${r} (${N(id)})\n\n${inbox[id].length ? inbox[id].map(x => "- " + x).join("\n") : "- (nothing)"}\n\nYour app now holds: ${state.apps[id].map(f => `${state.codes[f]} ("${file(state, f).t}")`).join("; ")}.\n${DAY[id] ? `Day ability ${state.used[id] ? "used" : "not used yet"}.` : ""}${id === W ? ` Front letters left: ${5 - state.letters}.` : ""}\n`);
  if (r === 4) for (const id of ids) fs.appendFileSync(P("inbox5", id + ".md"), `\n**Now seal your envelope.** Read ${P("seal-instructions.md")}.\n`);
  console.log("routed round", r, Object.fromEntries(ids.map(id => [id, inbox[id].length])));
}

// Envelopes are written with file codes; the engine wants ids. An unknown code stays as it is and fails validation.
function translate(state, e) {
  const x = { ...e };
  for (const k of ["target", "target2"]) if (x[k] && G.TARGET[x.act] === "secret") x[k] = byCode(state, x[k]) || x[k];
  return x;
}
// Problems with one guest's hand-in ([] = fine).
function check(state, r, id, o) {
  const p = [], ids = state.present;
  if (r === 5) {
    if (!o.envelope) return ["no envelope"];
    const e = translate(state, o.envelope), C = G.claimants(ids);
    if (e.act === "authenticate" && !state.forgeries[e.target]) p.push("authenticate needs the code of one of your forgeries");
    if (e.act === "radio" && e.target !== state.radio) p.push(state.radio ? `radio: you announced ${state.radio}, the target must be the same` : "radio: you never announced it, choose another action");
    if (G.TARGET[e.act] === "secret" && e.target2 && !state.apps[id].includes(e.target2)) p.push("target2 isn't a file in your app");
    const errs = G.validate({ wren: state.wren, present: ids, env: { [id]: e }, apps: state.apps, forgeries: state.forgeries });
    return p.concat(errs.filter(x => x.startsWith(id + ":") || (x.startsWith(id + " is Wren"))));
  }
  for (const m of o.messages || []) if (m.to !== "all" && !ids.includes(m.to)) p.push(`message to unknown guest "${m.to}"`);
  if ((o.messages || []).length > 4) p.push("more than 4 messages");
  if ((o.shows || []).length > (id === "vey" ? 2 : 1)) p.push("too many shows");
  for (const s of o.shows || []) { if (!state.apps[id].includes(byCode(state, s.file))) p.push(`show: ${s.file} isn't in your app`); if (!ids.includes(s.to) || s.to === id) p.push(`show: unknown guest "${s.to}"`); }
  if (o.radio && (id !== "general" || r > 3 || !ids.includes(o.radio) || state.radio)) p.push("radio: only the General, once, in round 1 to 3, with a guest id");
  if (o.forge) {
    if (id !== "archivist") p.push("only the Archivist forges");
    else {
      if (!o.forge.to === !o.forge.swap) p.push("forge: give either \"to\" or \"swap\"");
      const w0 = o.forge.to || o.forge.swap; if (!ids.includes(w0) || w0 === id) p.push(`forge: unknown guest "${w0}"`);
      if (o.forge.swap && state.swaps[o.forge.swap]) p.push("forge: a swap is already waiting on that guest");
      if (!G.IDS.includes(o.forge.about)) p.push("forge: bad \"about\"");
      if (!["nobody", "vote"].includes(o.forge.effect)) p.push("forge: effect must be nobody or vote");
      if (o.forge.effect === "vote" && !G.ROLES[o.forge.about]?.senate) p.push("forge: vote only works on a senator");
      const w = String(o.forge.title || "").trim().split(/\s+/).filter(Boolean).length; if (!w || w > 8) p.push("forge: title needs 1 to 8 words");
    }
  }
  return p;
}
function seal() {
  const state = rd(P("state.json")), env = {}, skipped = [];
  for (const id of state.present) {
    try { env[id] = translate(state, rd(P("r5", id + ".json")).envelope); }
    catch (e) { skipped.push(id); }
  }
  // a guest who never sealed is treated as an empty chair, and that is written into the result
  const present = state.present.filter(x => !skipped.includes(x));
  const game = { wren: state.wren, present, env, apps: state.apps, forgeries: state.forgeries, pledged: state.pledged };
  const errs = G.validate(game); wr(P("game.json"), game);
  if (errs.length) { console.log("ERRORS:\n" + errs.join("\n")); process.exit(1); }
  const rep = G.report(game);
  const envs = present.map(id => `- ${N(id)}: ${JSON.stringify(env[id])}`).join("\n");
  const forg = Object.entries(state.forgeries).map(([x, f]) => `- ${show(state, x)} In the apps of: ${G.IDS.filter(i => state.apps[i].includes(x)).map(N).join(", ")}`).join("\n") || "- none";
  wr(P("result.md"), "```\n" + rep + "\n```\n" + (skipped.length ? `\nNever sealed (treated as absent): ${skipped.join(", ")}\n` : "") + `\n## The forgeries (x1, x2, x3 below)\n${forg}\n\n## Everyone's envelope\n${envs}\n`);
  for (const id of state.present) wr(P("inbox6", id + ".md"), fs.readFileSync(P("result.md"), "utf8"));
  console.log(rep);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (cmd === "route") route(+a1);
if (cmd === "seal") seal();
if (cmd === "submit") {
  if (!/^[1-5]$/.test(a1)) { console.log("NOT ACCEPTED: round must be a number from 1 to 5 (the envelope is round 5, file r5/<your id>.json)."); process.exit(1); }
  let o, p; const state = rd(P("state.json"));
  try { o = rd(P(`r${a1}`, a2 + ".json")); p = check(state, +a1, a2, o); } catch (e) { p = ["can't read your file: " + e.message]; }
  if (p.length) { console.log("NOT ACCEPTED:\n- " + p.join("\n- ")); process.exit(1); }
  wr(P(`r${a1}`, a2 + ".ok"), ""); console.log(`Accepted. Next: wait for round ${+a1 + 1}.`);
}
if (cmd === "wait") (async () => {
  const f = P(`inbox${a1}`, a2 + ".md");
  for (let i = 0; i < 280; i++) { if (fs.existsSync(f)) { await sleep(300); return console.log(fs.readFileSync(f, "utf8")); } await sleep(2000); }
  console.log("STILL WAITING: run the same command again.");
})();
if (cmd === "auto") (async () => {
  const limit = (+a1 || 25) * 60000;
  for (let r = rd(P("state.json")).round; r <= 5; r++) { // resumes where the state stands
    const ids = rd(P("state.json")).present, missing = () => ids.filter(id => !fs.existsSync(P(`r${r}`, id + ".ok")));
    let waited = 0; // counts only time awake: a sleeping laptop must not skip players
    while (missing().length && waited < limit) { await sleep(1500); waited += 1500; }
    if (missing().length) console.log(`round ${r}: went on without ${missing().join(", ")}`);
    if (r < 5) route(r); else seal();
  }
})();
