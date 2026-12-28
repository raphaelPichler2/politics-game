// Router for a live 16 player game on engine-20.js. Each agent sees only its own briefing and inbox.
// node live-20.js init <dir> [cast.json]    cast = { id: { temper, model } }
// node live-20.js auto <dir> [minutes]      waits for every round, routes, seals; late guests are skipped after [minutes]
// node live-20.js submit <dir> <round> <id> players: check r<round>/<id>.json and hand it in
// node live-20.js wait <dir> <round> <id>   players: block until inbox<round>/<id>.md exists, then print it (6 = the result)
const fs = require("fs"), path = require("path"), G = require("./engine-20.js"), { TEMPER } = require("./tempers.js");
const [cmd, dir, a1, a2] = require.main === module ? process.argv.slice(2) : [], P = (...x) => path.join(path.resolve(dir), ...x);
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === "string" ? s : JSON.stringify(s, null, 2)); };
const N = id => G.ROLES[id].name, CAMP = { p: "the President", s: "the Speaker", g: "the General", r: "the rebels", k: "Karst" };
const TOKEN = {
  massacre: ["The General ordered the massacre at Hollow Ford.", "the General and his second count only 1 each, and the Archbishop can't count for the General"],
  dying: ["The President is dying.", "one more yes vote for removing him"],
  debt: ["The Indebted senator owes the Banker everything.", "the senator's vote doesn't count, and nobody can blackmail him any more"],
  payroll: ["Karst pays the Director of the secret service.", "the Director's strength is 0"],
  identity: ["The Doctor is the leader of the rebels.", "the rebel leader loses, his strength is 0, a coup fails, and whoever published it counts 2 more. Whoever holds this token may also back the rebels (`r`) in a coup"],
  fake: ["The Mine owner pays the Speaker for her decisions.", "the Speaker's strength is 0"],
};
const ACT = {
  plus1: "you count 1 more", plus2: "you count 2 more", protect: "`target` can't be arrested or knifed tonight", publish: "`target` = the code of a token you have: it comes out",
  convince: "one more no vote, so you are harder to remove", extra: "`target` = a 4th promise for the President's camp, one the President didn't write (any of the seven)",
  defend: "3 more against Karst, if Karst attacks", hunt: "`target` = the guest you accuse of being the rebel leader. Right: you win, even if the General loses, and the rebel leader is finished. Wrong: the General's camp counts 1 less",
  bless: "everybody whose OWN secret you hold as a token counts 1 more, wherever they stand (not for a false token)", blackmail: "you decide the Indebted senator's vote: write it as `vote`. Fails if his debt is published",
  tax: "a port tax on the Banker. If she adds 2 to herself tonight, she only gets 1 of it and you get the other. If she does anything else, nothing happens",
  help: "`target`, somebody else, counts 1 more", coup: "you try to take power yourself, with `back`: \"r\". You count 3, plus 5 for the attack", knife: "`target` has strength 0 and can't publish; protection stops both",
  speech: "your vote counts double (if you are blackmailed, both votes are the Banker's)", slander: "`target` counts 2 less, even below 0; protection doesn't help", arrest: "`target` has strength 0; nothing else happens; protection stops it",
  silence: "`target` can't publish tonight; protection doesn't help", wine: "the action of `target` fails. You can only reach the Director, the Banker or the Archbishop",
};
const GOAL = {
  president: "You win if your camp rules. You are the only one who can promise something to everybody. You are dying; if that comes out, removing you gets easier.",
  partner: "You win if the President rules. You want him to survive this night with his power.",
  speaker: "You win if your camp rules. You think you are the only decent choice. Removing the President moves his Guard (2) to you, so you need votes.",
  docker: "You win if the Speaker rules. Your workers want better wages, and only she will listen. The Banker gets nothing from your camp and will work against it.",
  general: "You win if your camp rules. **Your secret way to win:** if Karst attacks and is only beaten because you chose `defend`, you win as the hero, whoever rules. You ordered the massacre at Hollow Ford; if it comes out, your camp collapses.",
  second: "You win if the General rules (or is the hero against Karst). **Or** you win alone by naming the rebel leader correctly. The hunt helps only you: your General would rather have your protection or your strength.",
  ambassador: "You win if the camp you back rules and wrote `treaty`. If Karst attacks and wins, you lose: preventing that was your job.",
  archbishop: "You win if the camp you back rules and wrote `church`. People confess to you: every token about a guest lets you bless that guest. You also vote on removing the President.",
  banker: "You win if the camp you back rules and wrote `debts`. The Speaker can't promise that, so you don't want her to win, and you don't want the President's Guard to move to her.",
  lawyer: "Everybody thinks you simply want `courts`. **In truth you win only if the camp you back wrote `courts` AND finishes last of the three camps.** You want to take over a beaten camp. Don't let anybody notice.",
  doctor: "**You are secretly the rebel leader.** Everybody else sees a harmless Doctor who has no strength worth mentioning and wants peace; invent the rest. Your strength of 2 are your fighters. Two ways to win:\n- **Pardon:** back p or s; you win if that camp rules and wrote `pardon`. A leader has to be talked into it, best without learning who you are.\n- **Coup:** you take power yourself if your side is stronger than every camp. Alone you count 8, camps often reach 10 to 14, so you need about two helpers. **Only guests who hold the token with your identity can back you**, and it can also ruin you. The Mine owner wins with you if she helps. Others may gain if a leader or the Director falls.\nYou lose if your identity is published or if somebody accuses you correctly. The hunter is the General's second.",
  senator: "You win if the camp you back rules and wrote `elections`. You vote on removing the President. The Banker holds your debts and can decide your vote with it. If the debt comes out you are free of the Banker, but your vote doesn't count at all.",
  mine: "You win if the camp you back rules and wrote `mine`. **Or:** if the rebels take power in a coup and you backed them, you win too (for that you need the token with their leader's identity). You vote on removing the President.",
  journalist: "You win if **a true secret is published (by anybody) AND the Director loses.** One of the two is not enough. **If you publish a false token yourself, you lose.** Your guests can't tell you whether a token is true, but the right questions can.",
  director: "You win if the camp you back rules, but never with the Speaker: she would close your service. **Your secret way to win:** Karst pays you, and if Karst attacks and wins, you win too. You may back Karst (`k`): then your strength counts for the attack. If there is no attack, it is wasted.",
  waiter: "Your brother died when the mine collapsed last winter. You blame the Mine owner. **You win if the camp you back rules and its leader did NOT write `mine`.** You serve at the General's table and overheard something: your token is worth a lot, to him as a secret and to his rivals as a weapon. If you give it away for nothing, you have nothing left to bargain with. You can't publish it yourself.",
};
// Who knows whose strength and actions, and why. A first draft (user: spread it loosely, fit the lore, change it if it causes problems).
const KNOWS = {
  president: [["partner", "you live together"], ["director", "he works for your government"], ["banker", "she paid for your war"]],
  partner: [["president", "you live together"], ["archbishop", "he visits the palace every week"], ["lawyer", "an old school friend"]],
  speaker: [["docker", "your closest ally"], ["senator", "you sit in the Senate together"], ["journalist", "she interviews you often"]],
  docker: [["speaker", "your closest ally"], ["banker", "you fight her over every wage"], ["mine", "her miners talk to your dockers"]],
  general: [["second", "years in the same trench"], ["speaker", "you have watched her for months"], ["director", "you share intelligence"]],
  second: [["general", "years in the same trench"], ["ambassador", "you negotiated a ceasefire with her"], ["banker", "she pays for your guns"]],
  ambassador: [["director", "Karst keeps a file on him"], ["president", "you have met him many times"], ["lawyer", "she drafted old treaties"]],
  archbishop: [["senator", "he confesses to you"], ["mine", "she gives a lot to the church"], ["partner", "you visit the palace every week"]],
  banker: [["senator", "he owes you everything"], ["docker", "you fight her over every wage"], ["mine", "her mine is your client"]],
  lawyer: [["speaker", "you advise the Senate"], ["director", "you defended people he arrested"], ["partner", "an old school friend"]],
  doctor: [["mine", "your fighters hide in her tunnels"], ["waiter", "he brings your people food"], ["second", "he has hunted you for years"]],
  senator: [["speaker", "you sit in the Senate together"], ["banker", "you owe her everything"], ["mine", "you sit in the Senate together"]],
  mine: [["senator", "you sit in the Senate together"], ["banker", "your bank"], ["lawyer", "she once took you to court"]],
  journalist: [["director", "you have followed him for years"], ["speaker", "you interview her often"], ["docker", "a good source"]],
  director: [["president", "you guard his secrets"], ["journalist", "you have her watched"], ["general", "you share intelligence"]], waiter: [],
};
// A few secret goals that somebody has found out.
const HEARD = {
  president: "The Director will never support the Speaker: she would close his service.", speaker: "The Journalist wants to bring down the Director. She needs a published secret for it.",
  second: "One evening the General talked too loudly about Hollow Ford at dinner. The room was not empty.", ambassador: "The Director gains if Karst attacks and wins. You lose if that happens.",
  archbishop: "The Star lawyer confessed: she wants the camp she backs to finish last, so she can take it over.", director: "The Waiter's brother died in the mine. He will never forgive the Mine owner.",
  doctor: "The Mine owner would do well under the rebels: she wins with you if she backs your coup.", docker: "The Mine owner says in private that she could live with the rebels in power.",
};
const LABEL = { plus1: "add 1", plus2: "add 2", protect: "protect", publish: "publish", convince: "win over one more senator", extra: "add a 4th promise", defend: "hold off Karst", hunt: "accuse the rebel leader", bless: "bless", blackmail: "blackmail the senator", help: "add 1 to somebody else", speech: "give a speech that doubles his vote", slander: "slander", arrest: "arrest", silence: "silence", wine: "spill wine", tax: "tax the Banker's added strength" };
// Not everybody may know everything: the blackmail is the Banker's secret (only the senator knows), and the Banker isn't told about the tax.
const hidden = (id, viewer) => a => (a === "blackmail" && viewer !== "senator") || (a === "tax" && viewer === "banker");
const can = (id, viewer) => G.ACTIONS[id].filter(a => !hidden(id, viewer)(a)).map(a => LABEL[a]).join(", ") + (G.ACTIONS[id].some(hidden(id, viewer)) ? ", perhaps more" : "");
const EXTRA = {
  president: "The Archbishop knows from confession that you are dying.", general: "At least one guest besides you knows about the massacre. You don't know who.", director: `These guests can publish: ${G.IDS.filter(i => G.ACTIONS[i].includes("publish")).map(N).join(", ")}. The Ambassador knows that Karst pays you. If Karst attacks, it has strength 12.`,
  ambassador: "If Karst attacks, it has strength 12.", journalist: "The Ambassador has something on the Director. You don't know what.", senator: "Only you and the Banker know about your debts so far.",
  waiter: `Nobody notices a waiter, so you know what the others can do at night:\n${G.IDS.filter(i => !["waiter", "doctor", "lawyer"].includes(i)).map(i => `- ${N(i)}: ${can(i, "waiter")}`).join("\n")}\n- You are not sure about the Doctor and the Star lawyer.`,
};
EXTRA.second = "You have hunted the rebels for years: they fight with a strength of 2. You don't know who leads them.";
EXTRA.mine = "The rebels hide in your old tunnels, so you know that they fight with a strength of 2. You don't know who leads them.";
EXTRA.docker = "Your people smuggle food to the rebels, so you know that they fight with a strength of 2. You don't know who leads them.";
EXTRA.general += " If Karst attacks, it has strength 12, perhaps a little more.";
const show = (st, t) => `**${st.codes[t]}**: "${TOKEN[t][0]}" If published: ${TOKEN[t][1]}.`;
const byCode = (st, c) => Object.keys(st.codes).find(t => st.codes[t] === String(c || "").trim().toUpperCase());

// What a guest knows at the start. Also used by room-20.js.
function sheet(id, state) {
  const R = G.ROLES[id], apps = state.apps[id], { codes } = state;
  return `## Your goal
${GOAL[id]}

Your strength is **${R.str}**. ${id === "president" ? "The Guard adds 2 to your camp unless you are removed. " : ""}${R.team ? `It always counts for ${CAMP[R.team]}'s camp.` : R.wants ? "It counts only for a camp whose leader wrote your promise." : "It counts wherever you stand."}

## Your night actions (choose one, or none)
${G.ACTIONS[id].map(a => `- \`${a}\`: ${ACT[a]}.`).join("\n")}

## Your tokens
${apps.map(t => "- " + show(state, t)).join("\n") || "- none yet"}
${id === "director" ? `\n**${codes.fake} is false: you made it up.** It looks real to everybody else. If it is published, nothing happens to the Speaker. But if the Journalist publishes it herself, she loses, and she is after you.\n` : ""}
## What you know about others
${KNOWS[id].map(([x, why]) => `- ${N(x)} (${why}): strength ${G.ROLES[x].str}; can ${can(x, id)}.`).join("\n")}
${[HEARD[id], EXTRA[id]].filter(Boolean).join("\n")}

## Ids
${G.IDS.map(x => `\`${x}\` = ${N(x)}`).join(", ")}. Promises: ${G.MENUS.p.join(", ")}.
`;
}

if (cmd === "init") {
  const cast = a1 ? rd(a1) : {}, codes = {};
  for (const t of Object.keys(TOKEN)) { let c; do c = "T-" + (10 + Math.floor(Math.random() * 90)); while (Object.values(codes).includes(c)); codes[t] = c; }
  const state = { round: 1, codes, cast, apps: Object.fromEntries(G.IDS.map(id => [id, [...(G.START_TOKENS[id] || [])]])) }, me = path.join(__dirname, "live-20.js");
  wr(P("state.json"), state); wr(P("rules.md"), fs.readFileSync(path.join(__dirname, "../../design/22-winter-ball-20-public-rules.md"), "utf8"));
  for (const id of G.IDS) {
    const R = G.ROLES[id], leader = G.LEADER[R.team] === id, temper = TEMPER[cast[id]?.temper || "normal"], apps = state.apps[id];
    const backs = R.team ? null : id === "director" ? "p, s, g or k (Karst)" : id === "doctor" ? "p or s, or r together with `coup`" : "p, s or g (or r, the rebels, only if you hold the token with their leader's identity)";
    const env = { ...(backs ? { back: "s" } : {}), act: "<one of your actions, or none>", target: "<guest id, token code or promise, if the action needs one>", ...(R.votes || id === "banker" ? { vote: "yes" } : {}), ...(leader ? { promises: G.MENUS[R.team].slice(0, 3) } : {}) };
    wr(P("brief", id + ".md"), `# Your private briefing: you are the ${N(id)}

You play ONE guest in a live game of The Winter Ball with 15 other players. Each is a separate AI agent who sees only their own briefing. **Only read the files this briefing names. Never open other guests' files, the state file or the rest of the folder: that would ruin the test.** Play to WIN your own goal. Lying, bluffing, hiding things and betrayal are allowed, and so are honest deals. People at a party don't give things away for free: think about what your strength, your secrets and your word are worth before you hand them out. If anything besides this briefing told you something about this game or its design, don't use it. A little role-play is welcome, but be efficient. The public rules are in ${P("rules.md")}: read them first.

${temper ? `## Who you are as a player (secret)\n${temper}\n\n` : ""}${sheet(id, state)}
## How the game runs here
The day has 4 rounds, then you seal your envelope in round 5. In each round N:
1. Get your inbox: \`node ${me} wait ${P()} N ${id}\` (use a Bash timeout of 600000; if it prints STILL WAITING, run it again).
2. Write \`${P()}/rN/${id}.json\` (rounds 1 to 4):
\`\`\`json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"speaker","token":"<code of one of your tokens>"}],
 "notes":"private, never delivered: your plan, your plan B, whom you trust, who may be lying"}
\`\`\`
3. Hand it in: \`node ${me} submit ${P()} N ${id}\`. If it reports a problem, fix the file and submit again.
- \`messages\`: up to 4 private conversations per round, 70 words each at most. \`to\` may be \`"all"\` for one announcement to everybody.
- \`shows\`: give a copy of a token to one guest, at most 1 per round.
Messages arrive at the start of the next round.

**Round 5 is the envelope.** Get your inbox, then write \`${P()}/r5/${id}.json\` and submit it with N = 5:
\`\`\`json
${JSON.stringify({ envelope: env, reasoning: "3 to 5 sentences: why, whom you trust, what you fear" }, null, 1)}
\`\`\`
${backs ? `\`back\`: ${backs}. ` : ""}${R.votes ? "`vote`: yes removes the President. " : ""}${id === "banker" ? "`vote`: only with `blackmail`. " : ""}${leader ? `\`promises\`: exactly 3 of ${G.MENUS[R.team].join(", ")}. ` : ""}Leave out what doesn't apply.

**Round 6 is the result:** \`wait\` prints it. Then write your debrief as described in \`${P("debrief-instructions.md")}\`.
Keep going by yourself from round 1 to the debrief. Don't stop in between.
`);
    wr(P("inbox1", id + ".md"), "# Round 1\n\nThe ball begins. Nothing in your inbox yet.\n");
  }
  wr(P("debrief-instructions.md"), `# Debrief (out of character now)
Write to ${P("debrief")}/<your id>.md, at most 300 words, honestly, as a playtester:
1. **Feel:** best and worst moment. Would a real person at a party enjoy this role?
2. **Decisions:** which choices were hard? Which were obvious or on rails?
3. **Negotiation:** which deals did you make, keep or break? Did talking change what you did?
4. **Lies:** who lied to you, did you notice, and when? Did your own lies work?
5. **Tokens:** which did you get or give away, and did you trust them? Why?
6. **Reading the designer:** what did you deduce that nobody told you (also: who is the rebel leader), how sure were you?
7. **Fairness:** did you always have a real way to win? Did the ending feel earned or random?
8. **Blind test:** did you know anything about the game or its design that did not come from your briefing, the rules or your inbox? What exactly?
9. **Rules:** anything unclear, broken, too strong or pointless? One change you would make.
`);
  console.log("ok: 16 briefs");
}
function check(state, r, id, o) {
  const p = [];
  if (r === 5) {
    if (!o.envelope) return ["no envelope"];
    const env = { [id]: translate(state, o.envelope) };
    return G.problems(id, { env, apps: state.apps });
  }
  if ((o.messages || []).length > 4) p.push("more than 4 messages");
  for (const m of o.messages || []) if (m.to !== "all" && (!G.IDS.includes(m.to) || m.to === id)) p.push(`message to unknown guest "${m.to}"`);
  if ((o.shows || []).length > 1) p.push("only 1 token per round");
  for (const s of o.shows || []) { if (!state.apps[id].includes(byCode(state, s.token))) p.push(`you don't have token ${s.token}`); if (!G.IDS.includes(s.to) || s.to === id) p.push(`unknown guest "${s.to}"`); }
  return p;
}
const translate = (state, e) => e.act === "publish" ? { ...e, target: byCode(state, e.target) || e.target } : e;
function route(r) {
  const state = rd(P("state.json")), inbox = Object.fromEntries(G.IDS.map(id => [id, []]));
  let msgs = 0, shows = 0;
  for (const id of G.IDS) {
    let o = {}; try { o = rd(P(`r${r}`, id + ".json")); if (check(state, r, id, o).length) throw new Error("invalid"); } catch (e) { o = {}; inbox[id].push(`(Your round ${r} was missing or invalid.)`); }
    for (const m of o.messages || []) { msgs++; if (m.to === "all") G.IDS.filter(x => x !== id).forEach(x => inbox[x].push(`**${N(id)} to everybody:** ${m.text}`)); else inbox[m.to].push(`**${N(id)} to you:** ${m.text}`); }
    for (const s of o.shows || []) { shows++; const t = byCode(state, s.token); inbox[s.to].push(`**${N(id)} gave you a token:** ${show(state, t)}`); (state.given = state.given || []).push([r, id, s.to, t]); }
  }
  for (const [rr, , to, t] of state.given || []) if (rr === r && !state.apps[to].includes(t)) state.apps[to].push(t);
  state.round = r + 1; wr(P("state.json"), state);
  for (const id of G.IDS) wr(P(`inbox${r + 1}`, id + ".md"), `# Inbox after round ${r} (${N(id)})\n\n${inbox[id].map(x => "- " + x).join("\n") || "- (nothing)"}\n\nYour tokens: ${state.apps[id].map(t => `${state.codes[t]} ("${TOKEN[t][0]}")`).join("; ") || "none"}.\n${r === 4 ? "\n**Now seal your envelope** (round 5, see your briefing).\n" : ""}`);
  console.log("routed round", r, "messages", msgs, "tokens", shows);
}
function seal() {
  const state = rd(P("state.json")), env = {}, late = [];
  for (const id of G.IDS) {
    try { env[id] = translate(state, rd(P("r5", id + ".json")).envelope); if (G.problems(id, { env: { [id]: env[id] }, apps: state.apps }).length) throw 0; }
    catch (e) { late.push(id); const R = G.ROLES[id]; env[id] = { act: "none", back: R.team ? undefined : "p", vote: R.votes ? "no" : undefined, promises: G.LEADER[R.team] === id ? G.MENUS[R.team].slice(0, 3) : undefined }; }
  }
  if (env.partner.act === "extra" && env.president.promises.includes(env.partner.target)) { env.partner.act = "none"; late.push("partner (the extra promise was already written)"); }
  const game = { env, apps: state.apps }, r = G.resolve(game); wr(P("game.json"), game);
  const camp = c => `- ${CAMP[c]}: **${r.total[c]}** (${r.parts[c].join(", ") || "nobody"})`;
  const txt = `# Dawn

**${{ p: "The President rules", s: "The Speaker rules", g: "The General rules", r: "The rebels rule: their leader was the Doctor", k: "Karst rules: the country has fallen" }[r.ruler]}.**

## The count
${["p", "s", "g"].map(camp).join("\n")}${r.coup ? "\n" + camp("r") : ""}

- Promises written: ${G.CAMPS.map(c => `${CAMP[c]}: ${r.promises[c].join(", ")}`).join("; ")}.
- Votes: Speaker: yes; Indebted senator: ${r.out.includes("debt") ? "doesn't count, his debt is public" : (env.banker.act === "blackmail" && !(env.waiter.act === "wine" && env.waiter.target === "banker") ? env.banker.vote + " (blackmailed by the Banker, he wanted " + env.senator.vote + ")" : env.senator.vote) + (env.senator.act === "speech" ? ", counted twice because of his speech" : "")}; Mine owner: ${env.mine.vote}; Archbishop: ${env.archbishop.vote}${r.out.includes("dying") ? "; one more yes, because everybody knows the President is dying" : ""}${env.president.act === "convince" ? "; one more no, a senator the President won over" : ""}.
- Vote result: ${r.votes.yes} yes, ${r.votes.no} no. The President ${r.removed ? "is removed" : "stays in office"}.
- Published: ${r.out.map(t => `"${TOKEN[t][0]}"`).join(" ") || "no true secret"}${r.fakeBy.length ? ` False token published by: ${r.fakeBy.map(N).join(", ")}.` : ""}
- Arrested or knifed: ${r.arrested.map(N).join(", ") || "nobody"}. Silenced: ${r.silenced.map(N).join(", ") || "nobody"}.
- Karst: ${r.karst ? `attacked with ${r.karst.strength} against ${r.karst.against} and ${r.karst.wins ? "won" : "was beaten"}${r.hero ? "; the General is the hero" : ""}` : "no attack, somebody wrote the treaty"}.
- The rebel leader was the Doctor${r.caught ? ", and the General's second found him" : ""}.
${late.length ? `- No valid envelope: ${late.join(", ")}.\n` : ""}
## Winners
${G.IDS.filter(i => r.win[i]).map(N).join(", ") || "nobody"}

## Every envelope
${G.IDS.map(id => `- ${N(id)}: ${JSON.stringify(env[id])}`).join("\n")}
`;
  wr(P("result.md"), txt); wr(P("resolved.json"), r);
  for (const id of G.IDS) wr(P("inbox6", id + ".md"), `**You ${r.win[id] ? "WIN" : "LOSE"}.**\n\n${txt}\nNow write your debrief: ${P("debrief-instructions.md")}\n`);
  console.log(txt);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (cmd === "route") route(+a1);
if (cmd === "seal") seal();
if (cmd === "submit") {
  if (!/^[1-5]$/.test(a1) || !G.IDS.includes(a2)) { console.log("NOT ACCEPTED: round must be 1 to 5 (the envelope is round 5) and the id your own."); process.exit(1); }
  let p; try { p = check(rd(P("state.json")), +a1, a2, rd(P(`r${a1}`, a2 + ".json"))); } catch (e) { p = ["can't read your file: " + e.message]; }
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
    const missing = () => G.IDS.filter(id => !fs.existsSync(P(`r${r}`, id + ".ok")));
    let waited = 0; while (missing().length && waited < limit) { await sleep(1500); waited += 1500; } // counts only time awake
    if (missing().length) console.log(`round ${r}: went on without ${missing().join(", ")}`);
    if (r < 5) route(r); else seal();
  }
})();
module.exports = { sheet, show, byCode, TOKEN, N, CAMP };
