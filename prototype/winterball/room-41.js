// The ball as one room: everybody hears everything, unless two guests go to another room together (then all see that they went).
// Every player is a separate `claude -p` process without tools, started in an empty folder, so nobody sees the design chat.
// node room-39.js <dir> [cast.json] [rounds]     cast = { id: { temper, model } }; the extra guests in it decide how many play (18 to 24)
const fs = require("fs"), path = require("path"), cp = require("child_process"), G0 = require("./engine-41.js");
const { sheet, SECRET, N, CAMP } = require("./sheets-41.js"), { TEMPER, LIAR_IN_ROOM } = require("./tempers.js");
const CAMPS_TOTAL = r => r.ruler === "k" ? "no total (Karst rules)" : r.total[r.ruler];
const RULES = fs.readFileSync(path.join(__dirname, "../../design/44-winter-ball-41-public-rules.md"), "utf8");
let G = G0, EXTRA_N = 6;
const setCast = cast => { EXTRA_N = G0.ORDER.filter(i => cast[i]).length; G = { ...G0, IDS: G0.castOf({ extra: EXTRA_N }), problems: (id, g) => G0.problems(id, { ...g, extra: EXTRA_N }), resolve: g => G0.resolve({ ...g, extra: EXTRA_N }), truth: e => G0.truth(e, G0.secretsOf(G0.castOf({ extra: EXTRA_N }))), SECRETS: G0.secretsOf(G0.castOf({ extra: EXTRA_N })), K: G0.promisesFor({ extra: EXTRA_N }) }; };
const the = id => id === "partner" ? N(id) : "the " + N(id), The = id => id === "partner" ? N(id) : "The " + N(id);
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const cut = (t, n) => { const w = String(t || "").trim().split(/\s+/); return w.length > n ? w.slice(0, n).join(" ") + " ..." : w.join(" "); };

const half = rounds => Math.ceil(rounds / 2); // when guests who had no leader to themselves yet get one
function briefing(id, cast, rounds) {
  const t = cast[id]?.temper || "normal", temper = t === "liar" ? LIAR_IN_ROOM : TEMPER[t];
  return `This is a playtest of a fictional party game about hidden roles and bluffing, similar to Werewolf. The country, the people and the events are all invented.

You are the ${N(id)}, one of ${G.IDS.length} guests in a live game of The Winter Ball. Every guest is a different player who sees only their own sheet. Play to WIN your own goal. Lying, bluffing, keeping secrets and betrayal are allowed, and so are honest deals. You have no tools; answer every message with exactly one JSON object and nothing else.

${RULES}

# Your private sheet: the ${N(id)}
${temper ? `## Who you are as a player (secret)\n${temper}\n\n` : ""}${sheet(id, G.IDS)}
# How the evening runs
- Before round 1 each leader talks alone with their second. Everybody knows that.
- After round ${half(rounds)} every guest who hasn't been alone with a leader yet may talk to one of the three alone; no leader can refuse.
- After the last round each leader has a last word alone with their second. Nobody else can talk to anybody any more.
- There are ${rounds} rounds, then everybody seals an envelope.
- **Everything you say in the room is heard by ALL guests.** Speak to one person or to everybody, but remember who else is listening.
- **Two guests can go to another room together.** Nobody hears them there, but everybody sees that these two talked in secret. Each guest can do this once per round, and only if both want to.

# How to play
- Talk like a guest at a party: short and natural, usually one point at a time. No lists, no speeches. You may stay silent.
- Listen. Compare what people say with what they or others said before, and notice who goes out with whom.
- **If you catch somebody lying or contradicting themselves, believe them less from then on, about everything,** and let that count when you decide whom to back. You can confront them, tell others or keep it to yourself.
- Stay sensible. Sympathy and anger may colour your tone, but never do something pointless or harmful to your own chances out of emotion. In the end choose what you honestly believe gives you the best chance to win.
- What you tell, hint at, keep back or invent is up to you. Your strength, secrets and word are worth something: think before you give them away.
`;
}
// Never ask players for private notes or reasoning: the model's safeguards rightly refuse that (game 20-3). The debrief is feedback about the game.
const TALK = 2; // how often each of two guests speaks in the other room
const ASK = {
  room: (r, n) => `**Round ${r} of ${n}, in the room.** Reply: {"say": "what you say aloud to everybody, at most 60 words, or empty", "aside": "id of ONE guest you ask to go to another room with you, or empty"}`,
  invited: (who, own) => `${who.map(The).join(" and ")} asked you to go to another room together.${own ? ` You asked ${the(own)} yourself; whoever says yes first goes.` : ""} You can go with one of them or refuse. Reply: {"go": "id, or empty to stay"}`,
  audience: `**You haven't been alone with a leader yet.** Now you can talk to one of them alone, and they can't refuse. Everybody will see that you went. Reply: {"leader": "president, speaker or general, or empty if you don't want to"}`,
  aside: (other, left, last) => `**You are alone with ${the(other)}.** Nobody else hears this. ${last ? "This is your last talk before midnight: agree on what you both do tonight. " : ""}${left ? `You speak ${left} more time${left > 1 ? "s" : ""} after this.` : "This is the last thing you say in here."} Reply: {"say": "at most 70 words"}`,
  envelope: id => {
    const R = G.ROLES[id], leader = G.LEADER[R.team] === id;
    const f = [...(R.team ? [] : [`"back": "p, s, g${id === "director" ? ", k (Karst)" : ""} or r (the rebels: no team)"`, ...(G.NUM.rebelGift ? [`"gift": "only with back r: p, s or g, the camp that gets your ${G.NUM.rebelGift}"`] : G.ACTIONS[id].some(a => G.ADDS.includes(a)) ? [`"gift": "only with back r and ${G.ACTIONS[id].filter(a => G.ADDS.includes(a)).join(" or ")}: p, s or g, the camp that gets it"`] : [])]), `"act": "one of ${G.ACTIONS[id].join(", ")}, or none"`, ...(G.ACTIONS[id].includes("twoface") ? [`"also": "only with twoface: your second camp, p, s or g"`] : []), ...(G.ACTIONS[id].includes("guard") ? [`"group": "only with guard: 1 or 2"`] : []), ...(G.ACTIONS[id].includes("bet") ? [`"bet": "only with bet: a whole number, your team's total without the bet"`] : []), ...(G.ACTIONS[id].includes("cross") ? [`"cross": "only with cross: the rebel number you cross out"`] : []), ...(id === "doctor" ? [`"camp": "p, s or g: the camp you bet will rule"`, `"number": "your guess for that camp's exact total"`] : id === "mine" ? [`"number": "your rebel number: counts if you end without a team, or with arm even in a team"`] : !R.team ? [`"number": "your rebel number: counts only if you end without a team"`] : []), `"target": "guest id${["president", "partner"].includes(id) ? " or promise" : ""}, if the action needs one"`, ...(G.ACTIONS[id].some(a => a === "publish") ? [`"charge": "only with ${G.ACTIONS[id].find(a => a === "publish")}: ${G.CHARGES.join(", ")}"`] : []),
      ...(R.votes ? [`"vote": "yes or no (yes removes the President)"`] : id === "banker" ? [`"vote": "yes or no, only with blackmail"`] : []), ...(leader ? [`"promises": ["exactly ${G.K} of ${G.MENUS[R.team].filter(x => x === "hospital" || G.IDS.some(i => G.ROLES[i].wants === x)).join(", ")}"]`] : [])];
    return `**Midnight. Seal your envelope.** Nobody can change anything after this. Reply: {"envelope": {${f.join(", ")}}}`;
  },
  debrief: `The game is over; you are out of character now. Reply: {"debrief": "at most 250 words, honestly, as a playtester: best and worst moment; which decisions were hard; whom you caught lying, how, and what it changed; what you would only say in the other room; whether you always had a real way to win; how you got your seat in a team or why not, and whether standing without a team was attractive; whom you took for the rebel leader and why; whether you knew anything about this game that is not in your sheet, the rules or the conversation; what was unclear; one change you would make", "opinion": "at most 80 words, to the designer: is being without a team (a rebel betting on the winner) fun and worth playing for, or is it a dead end; did the rebels and their leader manage to find each other; is there too much or too little publishing and silencing; was the evening too short, right or too long", "scores": {"fun": "1 to 10", "could_win": "1 to 10: how much you felt that you could really win", "mattered": "1 to 10: how much your own decisions mattered", "fair": "1 to 10"}}`,
};

async function play({ dir, cast = {}, ask, rounds = 5, log = () => {} }) {
  setCast(cast);
  const state = { cast, pairs: [] };
  const events = [], seen = Object.fromEntries(G.IDS.map(id => [id, 0])), pairs = state.pairs, sys = {};
  const save = (f, x) => fs.writeFileSync(path.join(dir, f), typeof x === "string" ? x : JSON.stringify(x, null, 1));
  fs.mkdirSync(dir, { recursive: true });
  for (const id of G.IDS) { sys[id] = briefing(id, cast, rounds); fs.mkdirSync(path.join(dir, "brief"), { recursive: true }); save(`brief/${id}.md`, sys[id]); }
  const tell = (text, to = null, by = null, round = 0) => { events.push({ round, by, to, text }); save("events.json", events); };
  const news = id => { const x = events.slice(seen[id]).filter(e => e.by !== id && (!e.to || e.to.includes(id))).map(e => "- " + e.text); seen[id] = events.length; return x.join("\n") || "- (nothing new)"; };
  const turn = async (id, text, kind, r) => {
    const o = await ask(id, sys[id], `Since your last turn:\n${news(id)}\n\n${text}`, kind, r) || {};
    return o;
  };
  const alone = async (a, b, r, more = {}) => {
    for (let i = 0; i < 2 * TALK; i++) { const id = i % 2 ? b : a, o = await turn(id, ASK.aside(i % 2 ? a : b, TALK - 1 - (i >> 1), more.last), "aside", r); if (o.say) tell(`${N(id)}, to you alone: ${cut(o.say, 90)}`, [a, b], id, r); }
    pairs.push({ round: r, pair: [a, b], ...more });
  };
  // Before round 1 each leader has a word with the second, as they would before a real party.
  const couples = (r, more) => Promise.all(G.CAMPS.map(c => alone(G.LEADER[c], G.IDS.find(i => G.ROLES[i].team === c && i !== G.LEADER[c]), r, more)));
  await couples(0);
  for (let r = 1; r <= rounds; r++) {
    const wants = {}, order = shuffle(G.IDS), size = Math.ceil(order.length / 3);
    // Three groups speak one after the other, so people can answer each other within a round.
    for (let i = 0; i < order.length; i += size) {
      const group = order.slice(i, i + size), said = await Promise.all(group.map(id => turn(id, ASK.room(r, rounds), "room", r)));
      group.forEach((id, k) => { const o = said[k]; if (o.say) tell(`${N(id)}: ${cut(o.say, 80)}`, null, id, r); if (G.IDS.includes(o.aside) && o.aside !== id) wants[id] = o.aside; });
    }
    const busy = new Set(), now = [], go = (a, b) => { if (busy.has(a) || busy.has(b)) return; busy.add(a).add(b); now.push([a, b]); };
    for (const a of order) if (wants[wants[a]] === a) go(a, wants[a]);
    const asked = id => order.filter(x => wants[x] === id && !busy.has(x)), hosts = order.filter(id => !busy.has(id) && asked(id).length);
    const answers = await Promise.all(hosts.map(id => turn(id, ASK.invited(asked(id), wants[id]), "invited", r)));
    hosts.forEach((id, k) => { if (wants[answers[k].go] === id) go(answers[k].go, id); }); // who asked speaks first
    for (const a of order) if (wants[a] && !busy.has(a)) tell(`${The(a)} asked ${the(wants[a])} to go to another room; ${busy.has(wants[a]) ? `${the(wants[a])} went out with somebody else` : `${the(wants[a])} stayed in the room`}.`, null, null, r);
    for (const [a, b] of now) tell(`${The(a)} and ${the(b)} went to another room together. Nobody else heard what they said.`, null, null, r);
    await Promise.all(now.map(([a, b]) => alone(a, b, r)));
    if (r === half(rounds)) {
      const leaders = Object.values(G.LEADER), late = order.filter(id => !G.ROLES[id].team && !pairs.some(p => p.pair.includes(id) && p.pair.some(x => leaders.includes(x))));
      const to = await Promise.all(late.map(id => turn(id, ASK.audience, "audience", r))), visits = late.map((id, k) => [id, to[k].leader]).filter(([, l]) => leaders.includes(l));
      for (const [id, l] of visits) tell(`${The(id)} and ${the(l)} went to another room together. Nobody else heard what they said.`, null, null, r);
      await Promise.all(leaders.map(async l => { for (const [id, x] of visits) if (x === l) await alone(id, l, r, { audience: true }); })); // a leader sees one after the other
    }
    save("state.json", state); log(`round ${r}: ${events.filter(e => e.round === r && !e.to && e.by).length} said, pairs: ${now.map(p => p.map(N).join(" + ")).join("; ") || "none"}`);
  }
  await couples(rounds + 1, { last: true }); save("state.json", state);
  const env = {}, late = [];
  await Promise.all(G.IDS.map(async id => {
    let p = ["no answer"];
    for (let i = 0; i < 3 && p.length; i++) { const o = await turn(id, (i ? `Your envelope is not valid: ${p.join("; ")}.\n` : "") + ASK.envelope(id), "envelope", rounds + 1); env[id] = o.envelope; p = env[id] ? G.problems(id, { env: { [id]: env[id] } }) : ["no envelope"]; }
    if (p.length) { late.push(id); const R = G.ROLES[id]; env[id] = { act: "none", back: R.team ? undefined : "p", ...(id === "doctor" ? { camp: "p", number: 0 } : {}), vote: R.votes ? "no" : undefined, promises: G.LEADER[R.team] === id ? G.MENUS[R.team].filter(x => x === "hospital" || G.IDS.some(i => G.ROLES[i].wants === x)).slice(0, G.K) : undefined }; }
  }));
  if (env.partner.act === "extra" && env.president.promises.includes(env.partner.target)) { env.partner = { act: "none" }; late.push("partner (extra promise was already written)"); }
  const r = G.resolve({ env }), text = dawn(env, r);
  save("game.json", { env }); save("resolved.json", r); save("result.md", text + (late.length ? `\n(No valid envelope: ${late.join(", ")})\n` : ""));
  const talk = []; let last = -1; for (const e of events) { if (e.round !== last) talk.push(`\n## Round ${last = e.round}`); talk.push((e.to ? `[only ${e.to.map(N).join(", ")}] ${e.by ? "from " + N(e.by) + ": " : ""}` : "") + e.text); } save("talk.md", talk.join("\n"));
  const deb = {}, opinions = {}; await Promise.all(G.IDS.map(async id => { const x = await turn(id, `**You ${r.win[id] ? "WIN" : "LOSE"}.**\n\n${text}\n\n${ASK.debrief}`, "debrief", rounds + 2); deb[id] = x.debrief; opinions[id] = { opinion: x.opinion, scores: x.scores }; })); save("debriefs.json", deb); save("opinions.json", opinions);
  return { state, pairs, env, late, result: r, text, events };
}

// Everything is laid open, in the order in which it happened (user, 2026-12-25).
function dawn(env, r) {
  const act = (i, a) => env[i].act === a && i !== r.wined && !r.voided.includes(i), wine = i => i === r.wined, d = r.detail, L = [], camp = c => CAMP[c];
  const step = (n, t, lines) => L.push(`## ${n}. ${t}`, ...(lines.length ? lines : ["Nothing."]).map(x => "- " + x), "");
  const night = [];
  if (r.wined) night.push(`The Waiter spilled wine over ${the(r.wined)}${env[r.wined].act === "none" ? ", who had nothing planned" : `, so that action (${env[r.wined].act}) failed`}.`);
  for (const i of r.voided) if (env[i].act !== "none" && r.wined !== i) night.push(`${The(i)} was exposed, so that action (${env[i].act}) failed.`);
  if (r.fourth) night.push(`${The(r.fourth)} promised one thing more: ${env[r.fourth].target}.${act("president", "extra") && act("partner", "extra") ? " Both of them wanted to; only one counts." : ""}`);
  for (const i of G.IDS) for (const a of G.PROTECTS) if (act(i, a) && !wine(i)) night.push(`${The(i)} ${{ protect: "protected", release: "opened a cell for", photo: "gave an alibi to" }[a]} ${the(env[i].target)}.`);
  if (act("bodyguard", "guard") && !wine("bodyguard")) night.push(`The Bodyguard guarded group ${env.bodyguard.group}: ${G.GUARD[env.bodyguard.group].map(the).join(", ")}.`);
  for (const [i, a, w] of [["president", "arrest", "arrest"], ["director", "arrest", "arrest"], ["general", "arrest", "arrest"], ["jailer", "arrest", "arrest"], ["doctor", "knife", "knife"]].filter(([i]) => G.IDS.includes(i))) if (act(i, a) && !wine(i)) night.push(r.arrested.includes(env[i].target) ? `${The(i)} ${a === "arrest" ? "arrested" : "knifed"} ${the(env[i].target)}, whose strength is 0.` : `${The(i)} tried to ${w} ${the(env[i].target)}, but the target was protected.`);
  for (const i of G.IDS) if (act(i, "silence") && !wine(i)) night.push(`${The(i)} silenced ${the(env[i].target)}${env[env[i].target].act === "publish" ? ", who wanted to publish something and couldn't" : ", who wanted to publish nothing"}.`);
  if (act("censor", "cross")) night.push(`The Censor crossed out the number ${env.censor.cross}.`);
  if (act("jailer", "warden")) night.push(`The Jailer counts 1 more for every guest arrested tonight: ${r.jailed} more.`);
  if (act("cook", "feast")) night.push("The Cook cooked for the Waiter: 2 more.");
  if (act("cook", "spit")) night.push(`The Cook spat in the food: 1 less for ${G0.SPIT.map(the).join(", ")}.`);
  if (r.bet) night.push(r.bet.kind === "bet" ? `The Bookmaker bet that ${camp(r.bet.camp)}'s team would have exactly ${r.bet.want} without his bet. It had ${r.bet.had}: ${r.bet.won ? `he won, ${r.bet.n} more for the team` : "he lost"}.` : `The Bookmaker bet on a close race (all three camps at most 2 apart). Without his bet they were ${r.bet.gap} apart: ${r.bet.won ? `he won, ${r.bet.n} more for ${camp(r.bet.camp)}'s team` : "he lost"}.`);
  else if (["bet", "race"].some(a => act("bookie", a))) night.push("The Bookmaker wanted to bet, but he is in no team or was arrested: no effect.");
  if (r.circle) night.push("The accusations went round in a circle; everybody exposed in it stays exposed.");
  if (act("journalist", "double") && !r.scoopOn) night.push(`The Journalist wanted to double ${the(env.journalist.target)}, but no real secret came out, or the Director is in her team: no effect.`);
  if (act("trader", "deliver")) night.push(`The Weapons trader delivered weapons to ${the(env.trader.target)}: 3 more, and he counts 0 himself.`);
  if (act("trader", "twoface")) night.push(`The Weapons trader played a double game: he backed ${camp(d.trader.camp)} and ${camp(env.trader.also)} at once, and counts 0 for both.`);
  if (act("singer", "song")) night.push(`The Singer sang: 1 more for ${G.SONG.map(the).join(", ")}.`);
  for (const i of ["partner", "waiter", "journalist"]) if (act(i, "double") && (i !== "journalist" || r.scoopOn)) { const t = env[i].target; night.push(`${The(i)} doubled ${the(t)}${/doubled/.test(d[t].why) ? (d[t].counts ? `: ${d[t].n} instead of ${d[t].n / 2}` : ", who is without a team: no effect") : ", but there was nothing to double"}.`); }
  if (act("archbishop", "sermon")) night.push(`The Archbishop preached for ${env.archbishop.target === "archbishop" ? "himself" : the(env.archbishop.target)}: ${r.sermonFor ? (d[r.sermonFor].counts ? "2 more" : "no effect, because that guest is without a team") : act("docker", "strike") && env.archbishop.target === "archbishop" ? "nothing, because of the strike" : "nothing, because the Banker is in that team"}.`);
  if (act("archbishop", "bless")) night.push(`The Archbishop blessed everybody who hides a secret: ${G.IDS.filter(i => /blessed/.test(d[i].why)).map(the).join(", ")}. Each counts 1 more.`);
  if (act("docker", "tax")) night.push(r.taxed ? "The Dockworkers' leader taxed the Banker: her 3 extra strength goes to the docks." : "The Dockworkers' leader wanted to tax the Banker, but there was nothing to tax.");
  if (act("docker", "strike")) night.push(`The Dockworkers' leader called a general strike. Nothing they added counts for: ${G.IDS.filter(i => /strike/.test(d[i].why)).map(the).join(", ") || "nobody"}.`);
  if (act("ambassador", "trade")) night.push("The Ambassador opened Karst's trade to the harbour: 2 more for the Dockworkers' leader.");
  if (act("banker", "insure")) night.push(`The Banker insured the loser of the vote: 3 more for ${the(r.removed ? "president" : "speaker")}.`);
  if (act("mine", "arm")) night.push(`The Mine owner sent weapons to the rebels: her number ${env.mine.number} counts with theirs.`);
  if (act("lawyer", "help")) night.push(`The Star lawyer helped ${the(env.lawyer.target)}: 1 more.`);
  step(1, "The night", night);
  const paper = r.publishers.map(i => { const k = G.truth(env[i]), t = env[i].target; return `${The(i)} accused ${t === i ? "themselves" : the(t)} of ${env[i].charge}: ${k && G.SECRETS[k].fake ? `it came out as a scandal, but the Singer had invented it. So: ${SECRET[k][1]}.` : k ? `true! ${SECRET[k][0]} So: ${SECRET[k][1]}.` : `wrong. ${i === "second" ? "The Army counts 2 less" : "The accuser counts 1 less"}${i === "journalist" ? ", and the Journalist loses" : ""}.`}`; });
  for (const i of new Set(r.silenced)) if (act(i, "publish") && !wine(i)) paper.push(`${The(i)} wanted to accuse ${env[i].target === i ? "themselves" : the(env[i].target)} of ${env[i].charge}, but was silenced: no effect.`);
  if (r.guilty.length) for (const i of ["archbishop"]) if (r.guilty.includes(d[i].camp)) paper.push(`${The(i)} turns away from ${camp(d[i].camp)} and is without a team.`);
  step(2, "The newspaper", paper);
  const forced = act("banker", "blackmail"), sv = forced ? env.banker.vote : env.senator.vote;
  step(3, "The Senate: is the President removed?", ["Speaker: yes", `Indebted senator: ${r.out.includes("debt") ? "doesn't count, the debt is public" : sv + (act("senator", "speech") ? ", three times because of a speech" : "") + (forced ? ` (forced by the Banker; the senator wanted ${env.senator.vote})` : "")}`, `Mine owner: ${env.mine.vote}`, `Archbishop: ${env.archbishop.vote}`,
    ...(r.out.includes("dying") ? ["Two more yes, because the President is dying"] : []), ...(act("president", "convince") ? ["One more no, from a senator the President won over"] : []),
    `**${r.votes.yes} yes, ${r.votes.no} no: the President ${r.removed ? "is removed. The Guard (3) goes to the Speaker" : "stays, and so does the Guard (3)"}.**`]);
  step(4, "The leaders' envelopes", [...G.CAMPS.map(c => `${camp(c)[0].toUpperCase() + camp(c).slice(1)} promised: ${r.promises[c].join(", ")}`),
    ...G.IDS.filter(i => d[i].camp === "r").map(i => `${The(i)} stood with the rebels: no team.`), ...G.IDS.filter(i => G.ROLES[i].wants && G.CAMPS.includes(d[i].camp) && !r.promises[d[i].camp].includes(G.ROLES[i].wants)).map(i => `${The(i)} stood with ${camp(d[i].camp)}, but \`${G.ROLES[i].wants}\` is not in that envelope: no team.${r.betrayed[d[i].camp].includes(i) ? ` ${The(G.LEADER[d[i].camp])} counts ${G.NUM.revenge} less for it.` : ""}`), ...G.IDS.filter(i => d[i].camp === "n").map(i => `${The(i)} stood alone.`), ...Object.entries(G.NUM.noShow ? r.noShow : {}).flatMap(([i, cs]) => cs.map(c => `${The(G.LEADER[c])} wrote \`${i === "doctor" && !r.promises[c].includes("pardon") ? "hospital" : G.ROLES[i].wants}\`, but ${the(i)} didn't turn up and counts ${G.NUM.noShow} less${d[i].counts ? "" : " (no effect, without a team)"}.`)), ...(d.director.camp === "k" ? ["The Director stood with Karst."] : [])]);
  const line = i => `${N(i)} ${d[i].n} (${d[i].why})`, sides = G.CAMPS;
  step(5, "The count", sides.map(c => `**${camp(c)}: ${r.total[c]}** = ${[...G.IDS.filter(i => d[i].camp === c && d[i].counts).map(line), ...(c === (r.removed ? "s" : "p") ? ["Guard 3"] : []), ...Object.keys(r.gifts).filter(i => r.gifts[i].camp === c).map(i => `gift of ${the(i)} ${r.gifts[i].n}`), ...(act("banker", "insure") && c === (r.removed ? "p" : "s") ? ["insurance 3"] : [])].join("; ")}`).concat(`Without a team, so rebels: ${r.left.map(the).join(", ") || "nobody"}.`));
  const cap = x => x[0].toUpperCase() + x.slice(1), rb = r.rebels, tipLine = rb.tips.map(t => `${the(t.by)} ${t.n}${t.struck ? " (crossed out)" : ""}`).join(", ");
  step(6, "The rebels and Karst", [rb.pooled ? `The rebels' leader sat with ${camp(rb.inTeam)} and named ${camp(rb.camp)}'s camp, so the rebels guessed together. Their numbers: ${tipLine}. ${cap(camp(rb.camp))}'s camp had ${r.total[rb.camp]}${r.ruler !== rb.camp ? ` but doesn't rule` : ""}: ${rb.wins ? `a hit by ${rb.hit.map(the).join(", ")}, all rebels win${rb.takes ? `, instead of ${camp(rb.camp)}'s camp` : ""}` : r.exposed ? "the rebel leader was exposed, so the rebels lose" : rb.hit.length ? "a hit, but that camp doesn't rule: the rebels lose" : rb.tips.some(t => t.struck && t.n === r.total[rb.camp]) ? "the hit was crossed out by the Censor, the rebels lose" : "no hit, the rebels lose"}.` : `The rebels' leader had no seat, so every rebel guessed the winner alone. Their numbers: ${tipLine}. The ruling camp had ${CAMPS_TOTAL(r)}: ${r.exposed ? "the rebel leader was exposed, so the rebels lose" : rb.hit.length ? `${rb.hit.map(the).join(", ")} hit it and win${rb.hit.length > 1 ? "" : "s"} too` : "nobody hit it"}.`, r.karst ? `Nobody promised the treaty: Karst attacked with ${r.karst.strength} against ${r.karst.against} and ${r.karst.wins ? "won" : "was beaten"}.` : "Karst stayed at home, because somebody promised the treaty."]);
  const wish = i => { const w = G.ROLES[i].wants, c = d[i].camp; return (c === "n" ? "stood alone" : `stood with ${camp(c)}`) + (w && G.CAMPS.includes(c) ? `, \`${w}\` was ${r.promises[c].includes(w) ? "" : "not "}promised` : "") + (r.left.includes(i) ? "; without a team" : ""); };
  const extra = { doctor: "was the rebel leader" }; for (const i of r.rebels.members) if (i !== "doctor" && r.win[i] && (r.rebels.pooled ? r.rebels.wins : r.rebels.hit.includes(i))) extra[i] = (extra[i] ? extra[i] + "; " : "") + "won with the rebels";
  step(7, "The winners", [`**${{ p: "The President rules", s: "The Speaker rules", g: "The General rules", k: "Karst rules" }[r.ruler]}.**`, ...(r.rebels.wins ? [r.rebels.takes ? "**But the rebels win instead of them.**" : r.rebels.pooled ? "**The rebels win too.**" : "**Some rebels guessed right and win too.**"] : []), ...G.IDS.filter(i => r.win[i]).concat(G.IDS.filter(i => !r.win[i])).map(i => `${r.win[i] ? "WINS" : "loses"}: ${N(i)}${G.ROLES[i].team ? "" : ` (${wish(i)}${extra[i] ? "; " + extra[i] : ""})`}`), "The leader of the rebels was the Doctor."]);
  return "# Dawn\n\n" + L.join("\n");
}

// On Windows `claude` is a .cmd starter that spawn() can't run, so use the exe behind it.
const CLAUDE_BIN = process.env.CLAUDE_BIN || (() => { const x = process.platform === "win32" && path.join(process.env.APPDATA || "", "npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe"); return x && fs.existsSync(x) ? x : "claude"; })();
function claude(dir, cast) { // one lasting conversation per guest
  const cwd = path.join(dir, "table"), sid = {}; fs.mkdirSync(cwd, { recursive: true }); let running = 0; const queue = [], usage = { calls: 0, failed: 0, seconds: 0, blocked: [] };
  const once = (id, system, text) => new Promise((ok, no) => {
    const t0 = Date.now(), p = cp.spawn(CLAUDE_BIN, ["-p", "--model", cast[id]?.model || "sonnet", "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands", "--tools", "", "--system-prompt", system, "--output-format", "json", ...(sid[id] ? ["--resume", sid[id]] : [])], { cwd, stdio: ["pipe", "pipe", "pipe"], timeout: 240000 });
    let out = "", err = ""; p.stdout.on("data", x => out += x); p.stderr.on("data", x => err += x); p.on("error", no);
    p.on("close", () => { usage.calls++; usage.seconds += (Date.now() - t0) / 1000; try { const j = JSON.parse(out); if (j.is_error) throw new Error(j.result); sid[id] = j.session_id; const s = j.result; ok(JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1))); } catch (e) { no(new Error(`${id}: ${e.message} ${err.slice(0, 200)}`)); } });
    p.stdin.end(text);
  });
  const slot = async f => { if (running >= 8) await new Promise(r => queue.push(r)); running++; try { return await f(); } finally { running--; queue.shift()?.(); } };
  // A turn blocked by the safeguards is not sent again: that guest says nothing, and the block is reported at the end.
  const ask = async (id, system, text, kind, round) => { for (let i = 0; i < 3; i++) { try { return await slot(() => once(id, system, i ? text + "\n\n(Answer with one valid JSON object only.)" : text)); } catch (e) { if (/safeguards flagged/.test(e.message)) { usage.blocked.push(`${id}: ${kind} ${round}`); return {}; } usage.failed++; console.log("retry", e.message.slice(0, 200)); await new Promise(r => setTimeout(r, 3000 * (i + 1))); } } return {}; };
  return { ask, usage };
}
if (require.main === module) (async () => {
  const [d, c, n] = process.argv.slice(2), dir = path.resolve(d), cast = c ? JSON.parse(fs.readFileSync(c, "utf8")) : {}, { ask, usage } = claude(dir, cast), t0 = Date.now();
  const o = await play({ dir, cast, ask, rounds: +n || 5, log: console.log });
  console.log(o.text, "\n", JSON.stringify({ ...usage, minutes: ((Date.now() - t0) / 60000).toFixed(1), late: o.late }));
})();
module.exports = { play, dawn, briefing, setCast };
