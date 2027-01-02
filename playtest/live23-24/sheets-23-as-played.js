// What each guest knows at the start of version 23, in words. Used by room-23.js; the numbers come from engine-23.js.
const G = require("./engine-23.js"), S = G.SECRETS;
const N = id => G.ROLES[id].name, CAMP = { p: "the President", s: "the Speaker", g: "the General", r: "the rebels", k: "Karst" };
const SECRET = { // [what is true, what happens if somebody publishes it]
  massacre: ["The General ordered the massacre at Hollow Ford.", "the General and his second count only 1 each, and the Archbishop and the Ambassador turn away from him"],
  dying: ["The President is dying.", "two more yes votes for removing him"],
  debt: ["The Indebted senator owes the Banker everything.", "the senator's vote doesn't count, and nobody can blackmail him any more"],
  payroll: ["Karst pays the Director of the secret service.", "the Director's strength is 0"],
  throws: ["The Star lawyer wants the camp she backs to finish last, so she can take it over.", "the camp she backs counts 2 more"],
  identity: ["The Doctor is the leader of the rebels.", "the rebel leader loses, his strength is 0 and a coup fails"],
};
const ACT = {
  plus1: "you count 1 more", plus2: "you count 2 more", protect: "`target` can't be arrested or knifed tonight", publish: "an accusation: `target` = a guest, `charge` = one of the charges in the public rules. True: it comes out. Wrong: you count 1 less",
  convince: "one more no vote, so you are harder to remove", extra: "`target` = a 4th promise for the President's camp, one the President didn't write (any of the seven)",
  defend: "3 more against Karst, if Karst attacks",
  bless: "everybody here who hides a secret counts 1 more, wherever they stand. You don't learn who they are before dawn", blackmail: "you decide the Indebted senator's vote: write it as `vote`. Fails if his debt is published",
  tax: "a port tax on the Banker. If she adds 2 to herself tonight, you get those 2 instead of her. If she does anything else, nothing happens",
  strike: "a general strike: everybody who adds 1 or 2 to themselves tonight counts 1 less, friends and enemies alike",
  insure: "whoever loses the vote on the President gets 2: the President if he is removed, the Speaker if he stays",
  trade: "the Dockworkers' leader counts 2 more, because Karst's ships use the harbour", arm: "weapons for the rebels: if their leader tries a coup tonight, their side counts 3 more. Without a coup nothing happens",
  help: "`target`, somebody else, counts 1 more", coup: "you try to take power yourself, with `back`: \"r\". You count 3, plus 5 for the attack", knife: "`target` has strength 0 and can't publish; protection stops both",
  speech: "your vote counts double (if you are blackmailed, both votes are the Banker's)", slander: "`target` counts 2 less, even below 0; protection doesn't help", arrest: "`target` has strength 0; nothing else happens; protection stops it",
  silence: "`target` can't publish tonight; protection doesn't help", wine: "the action of `target` fails. You can only reach the President's partner, the General's second or the Director",
};
const GOAL = {
  president: "You win if your camp rules. You are the only one who can promise something to everybody. You are dying; if that comes out, removing you gets easier.",
  partner: "You win if the President rules. You want him to survive this night with his power.",
  speaker: "You win if your camp rules. You think you are the only decent choice. Removing the President moves his Guard (2) to you, so you need votes.",
  docker: "You win if the Speaker rules. Your workers want better wages, and only she will listen. The Banker gets nothing from your camp and will work against it. She knows that you can tax her.",
  general: "You win if your camp rules. **Your secret way to win:** if Karst attacks and is only beaten because you chose `defend`, you win as the hero, whoever rules. Your soldiers can also arrest or silence a guest. You ordered the massacre at Hollow Ford; if it comes out, your camp shrinks and loses friends.",
  second: "You win if the General rules (or is the hero against Karst). **Or** you win alone if the rebel leader is exposed tonight: somebody, you or anybody else, publishes the right guest with the charge `rebel`. Then you win even if the General loses. **But if an accusation of yours is wrong, the Army counts 2 less**, not 1. Your General would rather have your protection or your strength.",
  ambassador: "You win if the camp you back rules and wrote `treaty`. If Karst attacks and wins, you lose: preventing that was your job.",
  archbishop: "You win if the camp you back rules and wrote `church`. People confess to you. Your blessing helps everybody who hides something, whoever they are. **If you publish what the President confessed to you, breaking the seal of confession costs you 2 strength.** You also vote on removing the President.",
  banker: "You win if the camp you back rules and wrote `debts`. The Speaker can't promise that, so you don't want her to win, and you don't want the President's Guard to move to her. The Dockworkers' leader can tax you: if you add 2 while she does, she gets them.",
  lawyer: "Everybody thinks you simply want `courts`. **In truth you win only if the camp you back wrote `courts` AND finishes last of the three camps.** You want to take over a beaten camp. Don't let anybody notice.",
  doctor: "**You are secretly the rebel leader.** Everybody else sees a harmless Doctor who has no strength worth mentioning and wants peace; invent the rest. Your strength of 2 are your fighters. Two ways to win:\n- **Pardon:** back p or s; you win if that camp rules and wrote `pardon`. A leader has to be talked into it, best without learning who you are.\n- **Coup:** you take power yourself if your side is stronger than every camp. Alone you count 8, camps often reach 10 to 14, so you need about two helpers. Any guest without a leader can back the rebels in the envelope, but they must believe that the coup is really coming, and nobody can prove that before dawn. Telling somebody who you are can win a helper or ruin you. The Mine owner wins with you if she helps. Others may gain if a leader or the Director falls.\nYou lose if anybody publishes you with the charge `rebel`. The General's second has hunted you for years.",
  senator: "You win if the camp you back rules and wrote `elections`. You vote on removing the President. The Banker holds your debts and can decide your vote with it. If the debt comes out you are free of the Banker, but your vote doesn't count at all.",
  mine: "You win if the camp you back rules and wrote `mine`. **Or:** if the rebels take power in a coup and you backed them, you win too. If they don't try one, your strength is wasted. You vote on removing the President.",
  journalist: "You win if **a true secret is published (by anybody) AND the Director loses.** One of the two is not enough. **If you publish an accusation yourself and it is wrong, you lose.** Nobody can prove a secret to you, but the right questions help.",
  director: "You win if the camp you back rules, but never with the Speaker: she would close your service. **Your secret way to win:** Karst pays you, and if Karst attacks and wins, you win too. You may back Karst (`k`): then your strength counts for the attack. If there is no attack, it is wasted. Nothing stops you from spreading false rumours: the Journalist is after you, and she loses if she publishes something wrong.",
  waiter: "Your brother died when the mine collapsed last winter. You blame the Mine owner. **You win if the camp you back rules and its leader did NOT write `mine`.** You overheard a phone call tonight: what you know about the Star lawyer is worth something to the leader she backs, and to her if you keep quiet. But you don't know whom she backs. If you give it away for nothing, you have nothing left to bargain with. You can't publish it yourself.",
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
  second: "A report about the fighting at Hollow Ford once went to the Senate and vanished there. The General doesn't like to talk about it.", ambassador: "The Director gains if Karst attacks and wins. You lose if that happens.",
  director: "The Waiter's brother died in the mine. He will never forgive the Mine owner.",
  doctor: "The Mine owner would do well under the rebels: she wins with you if she backs your coup.", docker: "The Mine owner says in private that she could live with the rebels in power.",
};
const LABEL = { plus1: "add 1", plus2: "add 2", protect: "protect", publish: "publish an accusation", convince: "win over one more senator", extra: "add a 4th promise", defend: "hold off Karst", bless: "bless", blackmail: "blackmail the senator", insure: "insure the loser of the vote", strike: "call a general strike against added strength", trade: "add 2 to the Dockworkers' leader", arm: "arm the rebels", help: "add 1 to somebody else", speech: "give a speech that doubles his vote", slander: "slander", arrest: "arrest", silence: "silence", wine: "spill wine", tax: "tax the Banker's added strength" };
// Not everybody may know everything: the blackmail is the Banker's secret (only the senator knows), and few know that the Mine owner could arm the rebels.
const hidden = (id, viewer) => a => (a === "blackmail" && viewer !== "senator") || (a === "arm" && !["doctor", "docker"].includes(viewer));
const can = (id, viewer) => G.ACTIONS[id].filter(a => !hidden(id, viewer)(a)).map(a => LABEL[a]).join(", ") + (G.ACTIONS[id].some(hidden(id, viewer)) ? ", perhaps more" : "");
const EXTRA = {
  president: "The Archbishop knows from confession that you are dying, and the Doctor who treats you knows it too.", general: "A report about the massacre once went to the Senate and vanished there. At least one guest must have read it. You don't know who.", director: `These guests can publish accusations: ${G.IDS.filter(i => G.ACTIONS[i].includes("publish")).map(N).join(", ")}. The Ambassador knows that Karst pays you. If Karst attacks, it has strength 12.`,
  ambassador: "If Karst attacks, it has strength 12.", journalist: "The Ambassador has something on the Director. You don't know what.", senator: "Only you and the Banker know about your debts so far. You sat in the army committee when the report about Hollow Ford vanished: you read it. The General would pay a lot for your silence, and his rivals for what you know. Once you have told somebody, you have nothing left to sell.",
  waiter: `Nobody notices a waiter, so you know what the others can do at night:\n${G.IDS.filter(i => !["waiter", "doctor", "lawyer"].includes(i)).map(i => `- ${N(i)}: ${can(i, "waiter")}`).join("\n")}\n- You are not sure about the Doctor and the Star lawyer.`,
};
EXTRA.second = "You have hunted the rebels for years: they fight with a strength of 2. You don't know who leads them.";
EXTRA.mine = "The rebels hide in your old tunnels, so you know that they fight with a strength of 2. You don't know who leads them.";
EXTRA.docker = "Your people smuggle food to the rebels, so you know that they fight with a strength of 2. You don't know who leads them.";
EXTRA.general += " If Karst attacks, it has strength 12, perhaps a little more.";
EXTRA.doctor = "The President is your patient: that is how you know. You can't publish it yourself, but his rivals would pay for it, and so might he for your silence. The Waiter can spill wine over the General's second. That would stop an accusation by them.";
EXTRA.lawyer = "You talked about your plan on the phone tonight. You are not sure that nobody heard you.";
const line = k => `- **\`${S[k].charge}\`, ${N(S[k].about)}:** ${SECRET[k][0]} If published: ${SECRET[k][1]}.`;

function sheet(id) {
  const R = G.ROLES[id], own = Object.keys(S).filter(k => S[k].about === id), others = Object.keys(S).filter(k => S[k].knows.includes(id));
  return `## Your goal
${GOAL[id]}

Your strength is **${R.str}**. ${id === "president" ? "The Guard adds 2 to your camp unless you are removed. " : ""}${R.team ? `It always counts for ${CAMP[R.team]}'s camp.` : R.wants ? "It counts only for a camp whose leader wrote your promise." : "It counts wherever you stand."}

## Your night actions (choose one, or none)
${G.ACTIONS[id].map(a => `- \`${a}\`: ${id === "second" ? ACT[a].replace("Wrong: you count 1 less", "Wrong: the Army counts 2 less") : ACT[a]}.`).join("\n")}

## Secrets
${own.length ? "Your own:\n" + own.map(line).join("\n") : "You have no secret that could be published."}
${others.length ? "\nThat you know about somebody else:\n" + others.map(line).join("\n") : "\nYou know no secret about anybody else for certain."}

## What you know about others
${KNOWS[id].map(([x, why]) => `- ${N(x)} (${why}): strength ${G.ROLES[x].str}; can ${can(x, id)}.`).join("\n")}
${[HEARD[id], EXTRA[id]].filter(Boolean).join("\n")}

## Ids
${G.IDS.map(x => `\`${x}\` = ${N(x)}`).join(", ")}. Promises: ${G.MENUS.p.join(", ")}.
`;
}
module.exports = { sheet, SECRET, N, CAMP };
