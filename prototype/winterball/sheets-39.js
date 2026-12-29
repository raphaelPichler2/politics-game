// What each guest knows at the start of version 39 (18 to 24 characters, draft), in words. Used by room-39.js; the numbers come from engine-39.js.
// sheet(id, cast): only what exists with this cast (a secret about a guest who isn't there doesn't exist).
const G = require("./engine-39.js");
let S = G.SECRETS, CAST = G.IDS;
const N = id => G.ROLES[id].name, CAMP = { p: "the President", s: "the Speaker", g: "the General", r: "the rebels", k: "Karst" };
const SECRET = { // [what is true, what happens if somebody publishes it]
  massacre: ["The General ordered the massacre at Hollow Ford.", "the General and his second count only 1 each, and the Archbishop turns away from him"],
  dying: ["The President is dying.", "two more yes votes for removing him"],
  debt: ["The Indebted senator owes the Banker everything.", "his vote doesn't count, his action fails, and nobody can blackmail him any more"],
  payroll: ["Karst pays the Director of the secret service.", "the Director's strength is 0 and his action fails"],
  identity: ["The Doctor is the leader of the rebels.", "the rebel leader loses, his strength is 0 and there is no uprising"],
  spy: ["The Photographer spied for Karst years ago, and the Jailer had her in his prison for it.", "the Photographer's strength is 0 and her action fails"],
  bribe: ["The Censor takes bribes: he lets through whatever is paid for.", "the Censor's strength is 0 and his action fails"],
  affair: ["The Singer made it up: everybody is to believe that the President's partner has an affair with her. It isn't true.", "whoever published it counts 0, and the Singer counts what they would have counted. It counts as true, so it costs nothing else, and nothing happens to the President's partner"],
};
const ACT = {
  scoop: "you count 2 more if a true secret comes out tonight (whoever publishes it) and the Director is not in your team", sermon: "you preach against usury and praise `target`, any guest, or yourself: they count 2 more. It has no effect if the Banker is in the same team as `target`",
  plus1: "you count 1 more", plus2: "you count 2 more", plus3: "you count 3 more", protect: "`target` can't be arrested or knifed tonight", publish: "an accusation: `target` = a guest, `charge` = one of the charges in the public rules. True: it comes out. Wrong: you count 1 less",
  convince: "one more no vote, so you are harder to remove", extra: "`target` = a 4th promise for the President's camp, one the President didn't write in his three (any on your list). The President and his partner can both do this, but only one counts: if both go through, it is the President's",
  defend: "if Karst attacks, you count 4 more, because the country gathers behind its Army. Without an attack nothing happens",
  bless: "everybody here who hides a secret counts 1 more, wherever they stand. You don't learn who they are before dawn", blackmail: "you decide the Indebted senator's vote: write it as `vote`. Fails if his debt is published",
  tax: "a port tax on the Banker. If she adds 3 to herself tonight, you get those 3 instead of her. If she does anything else, nothing happens",
  strike: "a general strike: whatever guests add to themselves tonight counts 0, for friends and enemies alike. What somebody adds to another guest still counts. Tell your own camp in time, or it hurts them too",
  insure: "whoever loses the vote on the President gets 3: the President if he is removed, the Speaker if he stays",
  trade: "the Dockworkers' leader counts 2 more, because Karst's ships use the harbour", arm: "weapons for the rebels: if their leader calls an uprising tonight, the camps may end 1 further apart and it still succeeds. Without an uprising nothing happens. This works whether or not you choose the rebels yourself",
  twoface: "the double game: `back` one camp and `also` a second one. If both leaders wrote `arms`, you are in both teams, count 0 for both, and win if either rules. If only one wrote it, you are in that team only (still 0), and the other leader pays the revenge for you as usual",
  deliver: "`target`, somebody else, counts 3 more, and you count 0", song: "the Waiter, the Mine owner, the Star lawyer and the Archbishop each count 1 more, wherever they stand",
  help: "`target`, somebody else, counts 1 more", uprising: "only together with `back`: `r`. You call the uprising described above", knife: "`target` has strength 0 and can't publish; protection stops both",
  speech: "your vote counts three times (if you are blackmailed, all three votes are the Banker's)", double: "everything `target`, somebody else, counts at the end is taken twice. 0 stays 0, so an arrest ruins it. Two doublings of the same guest count once", arrest: "`target` has strength 0; nothing else happens; protection stops it",
  silence: "`target` can't publish tonight; protection doesn't help",
  warden: "you count 1 more for every guest arrested or knifed tonight, except yourself", release: "`target` can't be arrested or knifed tonight: you open the cell",
  feast: "the Waiter, your colleague in the kitchen, counts 2 more, wherever he stands", spit: "you spit in the food of the Ambassador, the Star lawyer, the Mine owner and the Weapons trader: each counts 1 less, wherever they stand",
  photo: "`target` can't be arrested or knifed tonight: your photo proves where they were",
  bet: "`bet` = a whole number. If your team's total at the end, without this bet, is exactly that number, your team counts 2 more. Only in a team",
  surebet: "if your team's total at the end, without this bet, is exactly SURE, your team counts 3 more. Only in a team",
  close: "you close the press: the Journalist and the Photographer can't publish tonight; protection doesn't help",
  guard: "`group` = 1 (the Dockworkers' leader, the Banker and the Doctor) or 2 (the General's second, the Director and the Doctor): all three can't be arrested or knifed tonight",
  wine: "the action of `target`, any other guest, fails, whatever it is",
};
const GOAL = {
  president: "You win if your camp rules. You are the only one who can promise something to everybody, and with your partner you have one seat more than the other leaders. You are dying; if that comes out, removing you gets easier.",
  partner: "You win if the President rules. You want him to survive this night with his power.",
  speaker: "You win if your camp rules. You think you are the only decent choice. Removing the President moves his Guard (3) to you, so you need votes.",
  docker: "You win if the Speaker rules. Your workers want better wages, and only she will listen. The Banker gets nothing from your camp and will work against it. She knows that you can tax her.",
  general: "You win if your camp rules. Your soldiers can also arrest or silence a guest. You ordered the massacre at Hollow Ford; if it comes out, your camp shrinks and loses friends.",
  second: "You win if the General rules. **Or** you win alone if the rebel leader is exposed tonight: somebody, you or anybody else, publishes the right guest with the charge `rebel`. Then you win even if the General loses. **But if an accusation of yours is wrong, the Army counts 2 less**, not 1. Your General would rather have your protection, or have you silence whoever could hurt him.",
  ambassador: "You win if your team rules. You want `treaty`. If Karst attacks and wins, you lose: preventing that was your job.",
  archbishop: "You win if your team rules. You want `church`. People confess to you. Your blessing helps everybody who hides something, whoever they are. You can't publish anything yourself, but you know what the President confessed to you, and others would like to know it too. You also vote on removing the President.",
  banker: "You win if your team rules. You want `debts`. The Speaker can't promise that, so you don't want her to win, and you don't want the President's Guard to move to her. The Dockworkers' leader can tax you, and the Speaker may know it too: if you add 3 while she does, she gets them, and they can even be doubled for her. If you do anything else, her tax takes nothing and her night is wasted. So you both try to guess right.",
  lawyer: "You win if your team rules. You want `courts`. You are strong through others: you can protect a friend or make them stronger, and that is worth something to every leader.",
  doctor: "**You are secretly the rebel leader.** Everybody else sees a Doctor who asks for a hospital for the poor. **That is only your cover: `hospital` gives you no seat. You need `pardon`, a pardon for the rebels.** Only the President and the Speaker can write it. Two ways to win:\n- **Pardon:** back p or s; you win if that team rules and its leader wrote `pardon`. You have to get a leader to write it, and it is up to you how much you tell. If somebody gives you the hospital, their seat is wasted.\n- **Uprising:** choose `back`: `r` and the action `uprising`. That is all you do tonight, so no knife and nothing for yourself. It succeeds if the first and the third camp end at most 2 apart (counted without the revenge), or at most 3 if the Mine owner sends weapons. The other guests can choose `r` too: that doesn't widen the distance, but they can help by giving strength to the weakest camp. Then the rebels rule, you and everybody without a team win, and all leaders and teams lose. So people without a seat are your natural friends, but if you tell the wrong one who you are, you are finished. If it fails, you lose with them.\nYou lose if anybody publishes you with the charge `rebel`, whatever else happens. The General's second has hunted you for years.",
  senator: "You win if your team rules. You want `elections`. You vote on removing the President. The Banker holds your debts and can decide your vote with it. If the debt comes out you are free of the Banker, but your vote doesn't count at all and your action fails.",
  mine: "You win if your team rules. You want `mine`. **Or:** choose the rebels: if their uprising succeeds, you win too. Everybody can choose them. Your weapons widen the distance an uprising needs, by 1. And if you choose the rebels yourself, your tunnels give you, and only you, 1 more: you win without a team at 1 further apart than the others. You vote on removing the President.",
  journalist: "You win if your team rules. You want `press`. You live from real secrets coming out, and you can't work next to the Director: **each of your three actions only works fully if a real secret comes out tonight (whoever publishes it) and the Director is not in your team.** Without that, a doubling does nothing at all. You know that the Singer invents scandals; an invented one is no real secret for you.",
  trader: "You win if your team rules. You want `arms`, arms contracts; all three leaders can promise them. **Your secret way to win:** war is good business. If Karst attacks and takes the country, you win too. **Your trick, which nobody but the Banker knows:** the double game (`twoface`). You back two camps at once and win if either rules, but count 0 for both, so both lose your strength, and both leaders must have written `arms`. If they find out, neither will. Or you give your strength away: weapons for one guest (`deliver`).",
  singer: "You win if your team rules. You want `opera`: the opera reopens. All three leaders can promise it. Your strength is 0, but your song makes four guests stronger. **Your trick:** you have made up a scandal: that the President's partner has an affair with you. It isn't true, and the partner knows nothing about it. If somebody publishes it (`target`: `partner`, `charge`: `affair`), it counts as true but does nothing to the partner: **whoever published it counts 0, and you count what they would have counted.** So sell it, best to a rival of your own team, and tell them whatever effect you like. Only the Journalist knows that you invent stories.",
  director: "You win if your team rules. You want `service`. The Speaker would close it, so you can't join her. **Your secret way to win:** Karst pays you, and if Karst attacks and wins, you win too. You may back Karst (`k`): then your strength counts for the attack. If there is no attack, you are without a team. Nothing stops you from spreading false rumours.",
  jailer: "You win if your team rules. You want `prison`, a new prison. You live from arrests: you can arrest a guest yourself, or count more for everybody arrested tonight, so you want the leaders to arrest a lot. You can also open a cell and keep a guest safe.",
  cook: "You win if your team rules. You want `banquet`. You cook for the whole ball. You can give the Waiter, your colleague, 2 more. **And you despise four guests**: the Ambassador, the Star lawyer, the Mine owner and the Weapons trader. You can spit in their food: each counts 1 less, wherever they stand. So you would rather not be in a team with them, and a leader may want you against a rival who has them.",
  photographer: "You win if your team rules. You want `gallery`. You can publish accusations, or give a guest an alibi with your photos so they can't be arrested. You spied for Karst years ago; the Jailer knows, because he had you in his prison.",
  bookie: "You win if your team rules. You want `casino`. You bet on your own team: guess its exact total at the end (+2 if right), or bet on exactly SURE (+3). So you need to know the strengths around you better than anybody. You know that the Censor takes bribes; you paid him yourself.",
  censor: "You win if your team rules. You want `decree`: your office stays. You can arrest a guest, silence a guest, or close the press so that the Journalist and the Photographer both can't publish. You take bribes; the Bookmaker knows, because he paid you. If that comes out, you count 0 and your action fails.",
  bodyguard: "You win if your team rules. You want `pension`. You guard people for money: protect one guest of your choice from arrest and the knife, or guard a whole group of three: group 1 is the Dockworkers' leader, the Banker and the Doctor; group 2 is the General's second, the Director and the Doctor. Or just count 1 more.",
  waiter: "Your brother died when the mine collapsed last winter. You blame the Mine owner. You win if your team rules. You want `inquiry`. You see and hear a lot, and one glass of wine at the right moment can stop an important guest.",
};
// Who knows whose strength and actions, and why. A first draft (user: spread it loosely, fit the lore, change it if it causes problems).
const KNOWS = {
  president: [["partner", "you live together"], ["director", "he works for your government"], ["banker", "she paid for your war"]],
  partner: [["president", "you live together"], ["archbishop", "he visits the palace every week"], ["lawyer", "an old school friend"]],
  speaker: [["docker", "your closest ally"], ["senator", "you sit in the Senate together"], ["journalist", "she interviews you often"]],
  docker: [["speaker", "your closest ally"], ["banker", "you fight her over every wage"], ["mine", "her miners talk to your dockers"]],
  general: [["trader", "he sells you your guns"], ["second", "years in the same trench"], ["speaker", "you have watched her for months"], ["docker", "her strikes have stopped your trains before"], ["director", "you share intelligence"]],
  second: [["general", "years in the same trench"], ["ambassador", "you negotiated a ceasefire with her"], ["banker", "she pays for your guns"]],
  ambassador: [["director", "you meet him at every reception"], ["president", "you have met him many times"], ["lawyer", "she drafted old treaties"]],
  archbishop: [["senator", "he confesses to you"], ["mine", "she gives a lot to the church"], ["partner", "you visit the palace every week"]],
  banker: [["trader", "you finance his deals, and you have seen his bills to more than one camp"], ["senator", "he owes you everything"], ["docker", "you fight her over every wage"], ["mine", "her mine is your client"]],
  lawyer: [["speaker", "you advise the Senate"], ["director", "you defended people he arrested"], ["partner", "an old school friend"]],
  doctor: [["mine", "your fighters hide in her tunnels"], ["waiter", "he brings your people food"], ["second", "he has hunted you for years"]],
  senator: [["speaker", "you sit in the Senate together"], ["banker", "you owe her everything"], ["mine", "you sit in the Senate together"]],
  mine: [["senator", "you sit in the Senate together"], ["banker", "your bank"], ["lawyer", "she once took you to court"]],
  journalist: [["singer", "she once sold you an invented story, and your paper paid for printing it"], ["director", "you have followed him for years"], ["speaker", "you interview her often"], ["docker", "a good source"]],
  director: [["president", "you guard his secrets"], ["journalist", "you have her watched"], ["general", "you share intelligence"]], waiter: [],
  trader: [["general", "your best customer"], ["second", "he collects the guns"], ["president", "he buys for the Guard"]],
  singer: [["partner", "you sing at the palace"], ["journalist", "she writes about you"], ["waiter", "you meet backstage"]],
  jailer: [["director", "he brings you his prisoners"], ["general", "his soldiers guard your gates"], ["photographer", "she was your prisoner"]],
  cook: [["waiter", "your colleague in the kitchen"], ["archbishop", "you cook for his feasts"], ["singer", "she eats late after every show"]],
  photographer: [["journalist", "she prints your photos"], ["singer", "you photograph her shows"], ["docker", "you photographed her strikes"]],
  bookie: [["censor", "you pay him"], ["banker", "she holds your money"], ["general", "he bets with you"], ["trader", "you know his deals"]],
  censor: [["journalist", "you read everything she writes first"], ["director", "you share files"], ["speaker", "she wants your office closed"]],
  bodyguard: [["president", "you once guarded him"], ["ambassador", "you guard her tonight"], ["lawyer", "she pays you well"]],
};
// A few secret goals that somebody has found out.
const HEARD = {
  president: "The Director will never support the Speaker: she would close his service.", speaker: "The Journalist can't work next to the Director. She is worth more to a team without him.",
  second: "A report about the fighting at Hollow Ford once went to the Senate and vanished there. The General doesn't like to talk about it.", ambassador: "The Director gains if Karst attacks and wins. You lose if that happens.",
  director: "The Waiter's brother died in the mine. He will never forgive the Mine owner.",
  doctor: "The Mine owner would do well under the rebels: she can send you weapons, and wins with you if she is without a team.", docker: "The Mine owner says in private that she could live with the rebels in power.",
};
const LABEL = { warden: "count more for every arrest", release: "open a cell (protect)", feast: "cook for the Waiter (+2)", spit: "spit in four guests' food (-1 each)", photo: "give a guest an alibi (protect)", bet: "bet on his team's exact total", surebet: "bet on 10", close: "close the press (silence two)", guard: "guard a group of three (protect)", twoface: "play a double game", deliver: "deliver weapons to a guest", song: "sing for four guests", uprising: "call an uprising", scoop: "make a published secret count for her", sermon: "give a guest 2 more with a sermon, if the Banker isn't in that guest's team", plus1: "add 1", plus2: "add 2", plus3: "add 3", protect: "protect", publish: "publish an accusation", convince: "win over one more senator", extra: "add a 4th promise", defend: "count 4 more if Karst attacks", bless: "bless", blackmail: "blackmail the senator", insure: "insure the loser of the vote", strike: "call a general strike against added strength", trade: "add 2 to the Dockworkers' leader", arm: "arm the rebels", help: "add 1 to somebody else", speech: "give a speech so that his vote counts three times", double: "double somebody else's strength", arrest: "arrest", silence: "silence", wine: "spill wine", tax: "tax the Banker's added strength" };
// Not everybody may know everything: the blackmail is the Banker's secret (only the senator knows), and few know that the Mine owner could arm the rebels.
const hidden = (id, viewer) => a => (a === "twoface" && viewer !== "banker") || (a === "blackmail" && viewer !== "senator") || (a === "uprising" && viewer !== "doctor") || (a === "arm" && !["doctor", "docker"].includes(viewer));
const can = (id, viewer) => G.ACTIONS[id].filter(a => !hidden(id, viewer)(a)).map(a => LABEL[a]).join(", ") + (G.ACTIONS[id].some(hidden(id, viewer)) ? ", perhaps more" : "");
const WAITER_KNOWS = ["president", "speaker", "general", "ambassador", "banker", "journalist", "director"]; // user 2026-12-28: more than average, not all; the Doctor is one of several he doesn't know
const JOURNALIST = { // her three actions and her condition: a real secret out tonight, no Director in her team
  scoop: "you count 2 more if your condition holds", publish: "an accusation: `target` = a guest, `charge` = one of the charges in the public rules. True: it comes out. Wrong: you count 1 less. If your condition holds, you also count 1 more",
  double: "only if your condition holds: everything `target`, somebody else, counts at the end is taken twice. Otherwise nothing happens. 0 stays 0. Two doublings of the same guest count once",
};
const EXTRA = {
  president: "The Archbishop knows from confession that you are dying, and the Doctor who treats you knows it too.", general: "A report about the massacre once went to the Senate and vanished there. At least one guest must have read it. You don't know who.", director: `Somebody may have seen you take Karst's money tonight. You don't know who. If Karst attacks, it has strength 12.`,
  ambassador: "If Karst attacks, it has strength 12.", journalist: "The Waiter has seen something about the Director tonight. You don't know what. The Indebted senator hides something too, and you don't know what that is either. Somebody else here must.", senator: "Only you and the Banker know about your debts so far. You sat in the army committee when the report about Hollow Ford vanished: you read it. The General would pay a lot for your silence, and his rivals for what you know. Once you have told somebody, you have nothing left to sell.",
  waiter: `While serving, you saw how the Director took money from Karst. You can't publish it yourself, but his rivals and the Journalist would give something for it, and so might he for your silence. Once you have told somebody, you have nothing left to sell. Nobody notices a waiter, so you know what more guests than most can do at night:\n${WAITER_KNOWS.map(i => `- ${N(i)}: ${can(i, "waiter")}`).join("\n")}\nAbout the others you know no more than anybody.`,
};
EXTRA.banker = "The Weapons trader can secretly back two camps at once (the double game): then he is in both teams, counts 0 for both, and wins if either rules. The leaders don't know that he can.";
EXTRA.second = "You have hunted the rebels for years: they fight with a strength of 2. You don't know who leads them.";
EXTRA.mine = "The rebels hide in your old tunnels, so you know that they fight with a strength of 2. You don't know who leads them.";
EXTRA.docker = "Your people smuggle food to the rebels, so you know that they fight with a strength of 2. You don't know who leads them.";
EXTRA.general += " If Karst attacks, it has strength 12, perhaps a little more.";
EXTRA.waiter += "\nYou also secretly bring food to the rebels' hiding place, so you know that they fight with a strength of 2. You don't know who leads them.";
EXTRA.jailer = "You had the Photographer in your prison years ago, as a spy for Karst. Nobody here knows that but you and her.";
EXTRA.doctor = "The President is your patient: that is how you know. You can't publish it yourself, but his rivals would pay for it, and so might he for your silence. The Waiter can spill wine over a guest. That would stop an accusation.";
const line = k => `- **\`${S[k].charge}\`, ${N(S[k].about)}:** ${SECRET[k][0]} If published: ${SECRET[k][1]}.`;

const castNote = () => { const x = G.ORDER.filter(i => !CAST.includes(i)); return x.length ? ` Not here tonight: ${x.map(N).join(", ")}.` : ""; };
function sheet(id, cast = G.IDS) {
  CAST = cast; S = G.secretsOf(cast);
  const R = G.ROLES[id], own = Object.keys(S).filter(k => S[k].about === id && !S[k].fake), others = Object.keys(S).filter(k => S[k].knows.includes(id));
  return (`## Your goal
${GOAL[id]}

Your strength is **${R.str}**. ${id === "president" ? "The Guard adds 3 to your camp unless you are removed. " : ""}${R.team ? `It always counts for ${CAMP[R.team]}'s camp.` : "It counts only in a team, so only if the leader you back wrote your promise."}${R.team ? "" : `\n\n**Without a team** (your leader didn't write \`${R.wants}\`, or you chose the rebels with \`back\`: \`r\`) you win if the first and the third camp end at most ${G.NUM.close} apart (counted without the revenge; ${G.NUM.noShow} less for every leader who wrote your promise while you were not there), whoever rules, or if an uprising of the rebels succeeds. ${G.NUM.rebelGift ? `If you choose the rebels, you give ${G.NUM.rebelGift} to a camp you name, whatever you do at night; what you would add to yourself is wasted, everything else works all the same.` : G.ACTIONS[id].some(a => G.ADDS.includes(a)) ? "If you choose the rebels, what you would add to yourself goes to a camp you name; otherwise it is wasted." : "Your night action works all the same."} That is harder than winning with a team.`}

## Your night actions (choose one, or none)
${G.ACTIONS[id].map(a => `- \`${a}\`: ${id === "second" ? ACT[a].replace("Wrong: you count 1 less", "Wrong: the Army counts 2 less") : id === "journalist" ? JOURNALIST[a] || ACT[a] : ACT[a]}.`).join("\n")}

## Secrets
${own.length ? "Your own:\n" + own.map(line).join("\n") : "You have no secret that could be published."}
${others.length ? "\nThat you know about somebody else:\n" + others.map(line).join("\n") : "\nYou know no secret about anybody else for certain."}

## What you know about others
${KNOWS[id].filter(([x]) => cast.includes(x)).map(([x, why]) => `- ${N(x)} (${why}): strength ${G.ROLES[x].str}; can ${can(x, id)}.`).join("\n")}
${[HEARD[id], EXTRA[id]].filter(Boolean).join("\n")}

## Ids
${cast.map(x => `\`${x}\` = ${N(x)}`).join(", ")}.${castNote()} Promises: ${G.MENUS.p.filter(x => x === "hospital" || cast.some(i => G.ROLES[i].wants === x)).join(", ")}.
`).replaceAll("exactly SURE", "exactly " + (G.NUM.sure + cast.length - 18));
}
module.exports = { sheet, SECRET, N, CAMP };
