// Version 42, DRAFT (user 2027-01-01): third abilities. Judge (id lawyer) verdict; Speaker motion; Ambassador pact; Director tap; Singer scandal (her trick is an action now, no passive effect); Mine owner shift and +1 instead of +2; Doctor and Waiter give +1 to another guest. Used by the app since 2027-01-02.
// The Winter Ball, version 41 (18 to 24 characters). Draft, 2026-12-30. Based on engine-40.js. New in 41 (user, 2026-12-30): the Doctor in a team -> rebels pool their numbers and win instead of the camp she sits in if she named it, else with it; the Doctor without a team -> every rebel guesses alone, only who hits wins. Alone, a number counts against the winner's total (num.soloRuler, user 2026-12-30: B).
// Version 40 notes:
// New since 39 (user, 2026-12-29/30):
// - Rebels guess instead of hoping for close camps: everybody without a team is a rebel. The Doctor (secretly their leader, wherever she sits)
//   names a camp; she and every rebel write a number. If that camp rules and a number is exactly its total, all rebels and the Doctor win.
//   The Doctor wins only that way. No uprising, no "camps close together" win any more.
// - Mine owner: `arm` = she writes a rebel number too, even in a team, and then also wins when the rebels win.
// - Censor: arrest, `cross` (cross out one number: a rebel tip with that number doesn't count), +1. No silence, no closing the press.
// - Bookmaker: `bet` (own exact total, +2), `race` (+3 if all three camps end at most 2 apart), +1.
// - Doctor: `heal` (protect), knife, +1.
// Version 39 (user, 2026-12-29):
// - The Ambassador pays for not turning up like everybody else (already in 38 since 2026-12-29); the uprising needs at most 2 apart, 3 with weapons.
// - Six extra guests join in a fixed order when more players come: 19 Jailer, 20 Cook, 21 Photographer, 22 Bookmaker, 23 Censor, 24 Bodyguard.
//   game.extra (0 to 6, default 6) says how many are in the game. A secret about a guest who isn't in the game doesn't exist.
// - Each leader writes as few promises as possible so that at most 2 guests who want one stay out (16-17: 3, 18-20: 4, 21-23: 5, 24: 6).
// - The sure bet is on exactly 10, one more for every extra guest (24 players: 16).
// - Whoever's secret comes out and who has `voids` loses the action. The night is worked out again until nothing changes (the chain is followed
//   step by step, so a publisher who loses the action exposes nobody). Only if that goes round in a circle, everybody exposed in the circle stays exposed.
// - New secrets: the Photographer forged a photo (`fakephoto`, the Jailer knows), the Censor takes bribes (`bribe`, the Bookmaker knows). Out: counts 0, action lost.
const BASE = {
  president: { name: "President", str: 1, team: "p" }, partner: { name: "President's partner", str: 1, team: "p" },
  speaker: { name: "Speaker", str: 1, team: "s" }, docker: { name: "Dockworkers' leader", str: 1, team: "s" },
  general: { name: "General", str: 3, team: "g" }, second: { name: "General's second", str: 2, team: "g" },
  ambassador: { name: "Ambassador", str: 3, wants: "treaty" }, archbishop: { name: "Archbishop", str: 1, wants: "church", votes: true },
  banker: { name: "Banker", str: 2, wants: "debts" }, lawyer: { name: "Judge", str: 2, wants: "courts" },
  doctor: { name: "Doctor", str: 2, wants: "pardon", says: "hospital" }, senator: { name: "Indebted senator", str: 1, wants: "elections", votes: true },
  mine: { name: "Mine owner", str: 1, wants: "mine", votes: true }, journalist: { name: "Journalist", str: 1, wants: "press" },
  director: { name: "Director", str: 2, wants: "service" }, waiter: { name: "Waiter", str: 1, wants: "inquiry" },
  trader: { name: "Weapons trader", str: 2, wants: "arms" }, singer: { name: "Singer", str: 0, wants: "opera" },
};
const EXTRA = { // in the order they join
  jailer: { name: "Jailer", str: 2, wants: "prison" }, cook: { name: "Cook", str: 1, wants: "banquet" },
  photographer: { name: "Photographer", str: 2, wants: "gallery" }, bookie: { name: "Bookmaker", str: 2, wants: "casino" },
  censor: { name: "Censor", str: 2, wants: "decree" }, bodyguard: { name: "Bodyguard", str: 2, wants: "pension" },
};
const ROLES = { ...BASE, ...EXTRA }, ALL = Object.keys(ROLES), ORDER = Object.keys(EXTRA);
// 16 to 24 players (user 2026-12-31): 16 core roles; the Weapons trader (17) and the Singer (18) come first, then ORDER. extra = players - 18, so -2 to 6.
const LATE = ["trader", "singer"];
const castOf = game => { const x = game?.extra ?? ORDER.length; return [...Object.keys(BASE).filter(i => !LATE.includes(i) || LATE.indexOf(i) < 2 + Math.min(0, x)), ...ORDER.slice(0, Math.max(0, x))]; };
const IDS = ALL, CAMPS = ["p", "s", "g"]; // also the tie order
const LEADER = { p: "president", s: "speaker", g: "general" }, RIGHT = { p: "partner", s: "docker", g: "second" };
const ACTIONS = {
  president: ["convince", "arrest", "extra"], partner: ["extra", "protect", "double"], speaker: ["publish", "motion", "plus1"], docker: ["publish", "tax", "strike"],
  general: ["defend", "arrest", "silence"], second: ["publish", "protect", "silence"], ambassador: ["trade", "pact", "plus1"], archbishop: ["bless", "silence", "sermon"],
  banker: ["blackmail", "insure", "plus3"], lawyer: ["protect", "help", "verdict"], doctor: ["heal", "knife", "help"], senator: ["speech", "publish", "plus1"],
  mine: ["arm", "shift", "plus2"], journalist: ["double", "publish", "scoop"], director: ["arrest", "tap", "plus1"], waiter: ["wine", "double", "help"], trader: ["twoface", "deliver", "plus1"], singer: ["scandal", "song", "plus1"],
  jailer: ["arrest", "warden", "release"], cook: ["feast", "spit", "plus1"], photographer: ["publish", "photo", "plus1"],
  bookie: ["bet", "race", "plus1"], censor: ["arrest", "cross", "plus1"], bodyguard: ["protect", "guard", "plus1"],
};
const GUARD = { 1: ["docker", "banker", "mine"], 2: ["second", "director", "doctor"] }; // never all three in one team (user 2026-12-29); the Doctor only in one group, else she stands out (user 2026-12-31)
const PROTECTS = ["protect", "release", "photo", "heal"]; // all of them keep a guest safe from arrest and the knife
const NEEDS_GUEST = ["protect", "help", "knife", "double", "arrest", "silence", "wine", "deliver", "release", "photo", "heal", "verdict", "pact", "tap"];
const ANY_GUEST = [...NEEDS_GUEST, "sermon"]; // the sermon may also be for the Archbishop himself
const HELPERS = ["lawyer", "doctor", "waiter"]; // +1 for another guest
const ADDS = ["plus1", "plus2", "plus3", "scoop", "warden"]; // what a guest adds to themselves; without a team it is a gift to a camp
const WINEABLE = IDS.filter(i => i !== "waiter");
const PROMISES = ["treaty", "church", "debts", "courts", "elections", "mine", "press", "service", "inquiry", "hospital", "pardon", "arms", "opera", "prison", "banquet", "gallery", "casino", "decree", "pension"];
const MENUS = { p: PROMISES, s: PROMISES.filter(x => !["debts", "service"].includes(x)), g: PROMISES.filter(x => x !== "pardon") };
const CHARGES = ["murder", "illness", "debts", "bribe", "rebel", "affair", "forgery", "theft", "satanist", "bald", "illiterate"];
const CRIMES = ["murder", "bribe", "theft", "forgery"]; // if a leader is guilty, the archbishop leaves that camp
const SECRETS = { // what is true tonight, and who else knows it from the start. voids: the guest loses the action; zero: the guest counts 0
  massacre: { about: "general", charge: "murder", knows: ["senator"] }, dying: { about: "president", charge: "illness", knows: ["archbishop", "doctor"] },
  embezzled: { about: "banker", charge: "theft", knows: ["lawyer"], voids: true, zero: true }, // user 2027-01-02: a secret makes a strong guest vulnerable
  debt: { about: "senator", charge: "debts", knows: ["banker"], voids: true },
  payroll: { about: "director", charge: "bribe", knows: ["waiter"], voids: true, zero: true }, identity: { about: "doctor", charge: "rebel", knows: [] },
  affair: { about: "partner", charge: "affair", knows: ["singer"], fake: true }, // invented by the Singer: the partner knows it isn't true
  fakephoto: { about: "photographer", charge: "forgery", knows: ["jailer"], voids: true, zero: true }, bribe: { about: "censor", charge: "bribe", knows: ["bookie"], voids: true, zero: true },
};
const secretsOf = cast => Object.fromEntries(Object.entries(SECRETS).filter(([, s]) => cast.includes(s.about) && (!s.fake || s.knows.every(i => cast.includes(i)))).map(([k, s]) => [k, { ...s, knows: s.knows.filter(i => cast.includes(i)) }]));
const truth = (e, S = SECRETS) => Object.keys(S).find(s => S[s].about === e.target && S[s].charge === e.charge);
const SONG = ["waiter", "mine", "lawyer", "archbishop"]; // they love the Singer's song: each counts 1 more if she sings
const SPIT = ["ambassador", "lawyer", "mine", "trader"]; // the Cook spits in their food: each counts 1 less. They can join any camp
const NUM = { soloRuler: 1, rebelGift: 0, revenge: 2, noShow: 2, karst: 12, defend: 4, wrong: 1, wrongSecond: 2, bless: 1, tax: 3, insure: 3, trade: 2, illness: 2, special: 2, scoop: 2, pressGift: 1, guard: 3, speech: 3, deliver: 3,
  feast: 2, spit: 1, warden: 1, bet: 2, race: 3, raceGap: 2, verdict: 2, pact: 2, tap: 2 };
// Promises per leader (user 2026-12-31): as few as possible so that at most 2 guests who want a promise stay without a team;
// if 3 would stay out, every leader gets one more seat. 16: 3, 17: 3, 18-20: 4, 21-23: 5, 24: 6.
const promisesFor = game => { if (game?.num?.promises) return game.num.promises; const w = castOf(game).filter(i => ROLES[i].wants && !ROLES[i].team).length; return Math.max(1, Math.ceil((w - 2) / CAMPS.length)); };

// user 2027-01-02: the camp has as many promises as before, but the right hand writes one of them
const seatsOf = (id, game) => { const c = ROLES[id].team; return !c ? 0 : LEADER[c] === id ? promisesFor(game) - 1 : 1; };

const alone = e => e.back === "n" || e.back === "r";
// What is wrong with one character's envelope ([] = fine).
function problems(id, game) {
  const { env, num } = game, cast = castOf(game), fixed = (num?.rebelGift ?? NUM.rebelGift) > 0;
  const p = [], bad = m => p.push(`${id}: ${m}`), e = env[id];
  if (!e) return [`${id}: no envelope`];
  const act = e.act || "none";
  if (act !== "none" && !ACTIONS[id].includes(act)) bad(`can't do ${act}`);
  if (NEEDS_GUEST.includes(act) && (!cast.includes(e.target) || e.target === id)) bad(`${act} needs another character as target`);
  if (act === "sermon" && !cast.includes(e.target)) bad("sermon needs a guest as target");
  if (act === "wine" && (!WINEABLE.includes(e.target) || !cast.includes(e.target))) bad(`wine needs another guest as target`);
  if (act === "publish" && (!cast.includes(e.target) || !CHARGES.includes(e.charge))) bad(`${act} needs a guest as target and a charge from: ${CHARGES.join(", ")}`);
  if (act === "blackmail" && !["yes", "no"].includes(e.vote)) bad("blackmail needs a vote, yes or no");
  if (act === "guard" && ![1, 2].includes(e.group)) bad("guard needs a group, 1 or 2");
  if (e.number !== undefined && e.number !== null && !Number.isInteger(e.number)) bad("number must be a whole number");
  if (id === "doctor" && !Number.isInteger(e.number)) bad("the Doctor needs a number: the rebels' guess of the exact total");
  if (act === "arm" && !Number.isInteger(e.number)) bad("arm needs a number: your guess for the total of the camp the rebels bet on");
  if (act === "cross" && !Number.isInteger(e.cross)) bad("cross needs a whole number to cross out");
  if (act === "bet" && !Number.isInteger(e.bet)) bad("bet needs a whole number: what your team will have without your bet");
  if (ROLES[id].votes && !["yes", "no"].includes(e.vote)) bad("needs a vote, yes or no");
  const menu = c => MENUS[c].filter(x => cast.some(i => ROLES[i].wants === x || (i === "doctor" && x === "hospital")));
  if (act === "extra" && (!menu("p").includes(e.target) || (e.promises || []).includes(e.target))) bad("needs a promise that is not in the own envelope yet");
  const c = ROLES[id].team, k = seatsOf(id, game);
  if (k && !(e.missed && !(e.promises || []).length)) { const x = e.promises || []; if (x.length !== k || new Set(x).size !== k || x.some(y => !menu(c).includes(y))) bad(`${k} different promises from: ${menu(c).join(", ")}`); }
  // user 2026-12-31: who backs the rebels has no night action (the number is the action) and their strength is lost
  if (!c && e.back === "r" && id !== "doctor" && !game.rebelsAct && act !== "none") bad("a rebel has no night action: writing the number is the action");
  if (!c && alone(e) && (e.back !== "r" || game.rebelsAct) && (fixed || ADDS.includes(act)) && !CAMPS.includes(e.gift)) bad(`${fixed ? "back r" : "without a team, " + act} needs a gift: the camp it goes to (p, s or g)`);
  if (!c && !([...CAMPS, "n", "r"].includes(e.back) || (e.back === "k" && id === "director"))) bad(`can't back ${e.back}`);
  if (act === "twoface" && (!CAMPS.includes(e.back) || !CAMPS.includes(e.also) || e.also === e.back)) bad("twoface needs back and also: two different camps (p, s or g)");
  return p;
}
function validate(game) { const p = castOf(game).flatMap(id => problems(id, game)); if (p.length) throw new Error(p.join("\n")); }

// Karst (user 2026-12-31, second decision): Karst attacks when NONE of the three leaders wrote the treaty (the ruling-camp variant
// made the General's defence too easy). Karst grows with the guests: half as many as there are guests, rounded down, plus 4
// (16: 12, 18: 13, 20: 14, 24: 16), plus the Director if he backs Karst. game.karstRule: "ruler" = the tried variant, "none" = fixed 12.
function resolve(game) {
  if (game.karstRule !== "ruler") return resolveWith(game, null);
  const quiet = resolveWith(game, false);
  return quiet.promises[quiet.rank[0]].includes("treaty") ? quiet : resolveWith(game, true);
}
function resolveWith(game, attacks) {
  validate(game);
  const { env } = game, N = { ...NUM, ...game.num }, IDS = castOf(game), S = secretsOf(IDS), has = id => IDS.includes(id), tr = e => { const s = truth(e, S); return s && S[s].fake && !does("singer", "scandal") ? undefined : s; }; // the invented scandal only works if she spreads it tonight
  const wined = env.waiter.act === "wine" ? env.waiter.target : null;
  let voided = [];
  const does = (id, act) => has(id) && env[id].act === act && id !== wined && !voided.includes(id) && !(env[id].back === "r" && id !== "doctor" && !game.rebelsAct);
  const back = id => ROLES[id].team || env[id].back;
  const also = () => does("trader", "twoface") && CAMPS.includes(env.trader.also) && env.trader.also !== back("trader") ? env.trader.also : null; // the trader's second camp
  // 1 protection, 2 arrest and silence (and the knife), 3 publishing
  let safe, arrested, silenced, publishers;
  const night = () => {
    safe = IDS.filter(i => PROTECTS.some(a => does(i, a))).map(i => env[i].target).concat(does("bodyguard", "guard") ? GUARD[env.bodyguard.group] : []); arrested = []; silenced = [];
    for (const i of IDS) {
      if (does(i, "arrest") && !safe.includes(env[i].target)) arrested.push(env[i].target);
      if (does(i, "silence")) silenced.push(env[i].target);
    }
    if (does("doctor", "knife") && !safe.includes(env.doctor.target)) { arrested.push(env.doctor.target); silenced.push(env.doctor.target); }
    publishers = IDS.filter(i => does(i, "publish") && !silenced.includes(i));
  };
  // 4 whoever is exposed and has `voids` loses the action; work the night out again until nothing changes. Naming your own secret doesn't count.
  const exposedNow = () => Object.keys(S).filter(s => S[s].voids && publishers.some(i => i !== S[s].about && tr(env[i]) === s)).map(s => S[s].about).sort();
  const seen = [], key = v => v.join(",");
  let forced = [], circle = false;
  night();
  for (;;) {
    const next = exposedNow();
    if (key(next) === key(voided)) break;
    const at = seen.indexOf(key(next));
    if (at >= 0 || seen.length > 40) { // a circle: everybody exposed somewhere in it stays exposed
      circle = true; voided = [...new Set([...seen.slice(Math.max(at, 0)), key(voided)].flatMap(k => k ? k.split(",") : []))].sort(); night();
      forced = Object.keys(S).filter(s => S[s].voids && voided.includes(S[s].about)); break;
    }
    seen.push(key(voided)); voided = next; night();
  }
  // accusations
  const wrong = publishers.filter(i => !tr(env[i]));
  const out = [...new Set([...publishers.map(i => tr(env[i])).filter(Boolean), ...forced])], isOut = s => out.includes(s);
  const zeroed = id => Object.keys(S).some(s => S[s].zero && S[s].about === id && isOut(s));
  const exposed = isOut("identity");
  const guilty = CAMPS.filter(c => out.some(s => S[s].about === LEADER[c] && CRIMES.includes(S[s].charge)));
  // promises
  const promises = Object.fromEntries(CAMPS.map(c => [c, [...new Set([...env[LEADER[c]].promises, ...env[RIGHT[c]].promises])]])); // the same one twice: a wasted seat
  const twice = Object.fromEntries(CAMPS.flatMap(c => env[RIGHT[c]].promises.filter(x => env[LEADER[c]].promises.includes(x)).map(x => [c, x])));
  const fourth = ["president", "partner"].find(i => does(i, "extra")); const spare = !!fourth && promises.p.includes(env[fourth].target); if (fourth && !spare) promises.p.push(env[fourth].target);
  const served = (c, w) => CAMPS.includes(c) && promises[c].includes(w);
  // left out by the leader they backed; whoever got the hospital was written into the envelope, even if it isn't what the doctor needs
  const betrayed = Object.fromEntries(CAMPS.map(c => [c, IDS.filter(i => ROLES[i].wants && (back(i) === c || (i === "trader" && also() === c)) && !served(c, ROLES[i].wants) && !(i === "doctor" && served(c, "hospital")))]));
  // which other leaders wrote a promise for this guest
  const noShow = Object.fromEntries(IDS.filter(i => ROLES[i].wants).map(i => [i, CAMPS.filter(c => c !== back(i) && !(i === "trader" && c === also()) && (served(c, ROLES[i].wants) || (i === "doctor" && served(c, "hospital"))))]));
  // senate
  const votes = { yes: 1 + (does("speaker", "motion") ? 1 : 0) + (isOut("dying") ? N.illness : 0), no: does("president", "convince") ? 1 : 0 };
  for (const id of ["mine", "archbishop"]) votes[env[id].vote]++;
  if (!isOut("debt")) votes[does("banker", "blackmail") ? env.banker.vote : env.senator.vote] += does("senator", "speech") ? N.speech : 1;
  const removed = votes.yes > votes.no;
  // who is in a team, and where the strength somebody adds to themselves goes
  const counts = id => {
    const c = back(id), w = ROLES[id].wants;
    if (!CAMPS.includes(c)) return false;
    if (id === "archbishop" && guilty.includes(c)) return false;
    return !w || served(c, w) || (id === "doctor" && !game.doctorNames && served(c, "hospital")); // user 2026-12-31: the hospital is the Doctor's public promise and lets her into a team
  };
  const goesTo = id => counts(id) ? back(id) : alone(env[id]) && (env[id].back !== "r" || game.rebelsAct) ? env[id].gift : null; // left out: wasted
  const apart = (id, other) => !(counts(other) && back(other) === goesTo(id));
  const scoopOn = out.some(s => !S[s].fake) && apart("journalist", "director"); // the Journalist's condition: a real secret came out, and the Director is not in her team
  const jailed = [...new Set(arrested)].filter(i => i !== "jailer").length;
  const judged = () => does("lawyer", "verdict") && out.some(x => !S[x].fake && S[x].about === env.lawyer.target); // a real secret about the guest she named came out
  const adds = id => does(id, "verdict") ? (judged() ? N.verdict : 0) : does(id, "tap") ? (receives(env.director.target) ? N.tap : 0) : does(id, "plus1") ? 1 : does(id, "plus2") ? 2 : does(id, "plus3") ? 3 : does(id, "scoop") && scoopOn ? N.scoop : id === "journalist" && does(id, "publish") && !silenced.includes(id) && scoopOn ? N.pressGift : does(id, "warden") ? N.warden * jailed : 0;
  // strength
  const attack = attacks ?? !CAMPS.some(c => promises[c].includes("treaty")); // null: the old rule (only if nobody wrote it)
  const blessed = does("archbishop", "bless") ? Object.values(S).filter(x => !x.fake).map(x => x.about) : [];
  const taxed = does("docker", "tax") && does("banker", "plus3");
  const heard = env.archbishop.target, sermonFor = does("archbishop", "sermon") && !(heard === "archbishop" && does("docker", "strike")) && !(counts("banker") && counts(heard) && back("banker") === back(heard)) ? heard : null;
  const why = {}; // the same steps in words, for the dawn
  const fakeBy = publishers.filter(i => S[tr(env[i])]?.fake); // who published the Singer's invented scandal
  const pact = does("ambassador", "pact") && counts("ambassador") && counts(env.ambassador.target) && back("ambassador") !== back(env.ambassador.target);
  const shifted = id => id !== "mine" && does("mine", "shift") && counts("mine") && counts(id) && back(id) === back("mine") && ROLES[id].str === 2;
  const doubles = i => does(i, "double") && (i !== "journalist" || scoopOn);
  const receives = t => HELPERS.some(h => does(h, "help") && env[h].target === t) || IDS.some(i => doubles(i) && env[i].target === t) || (sermonFor === t && t !== "archbishop") || (does("ambassador", "trade") && t === "docker")
    || (does("trader", "deliver") && env.trader.target === t) || (does("singer", "song") && SONG.includes(t)) || (does("cook", "feast") && t === "waiter") || (pact && t === env.ambassador.target) || shifted(t); // somebody else gives the guest strength
  const strength = (id, raw) => {
    let n = game.str?.[id] ?? ROLES[id].str; const w = raw ? [] : (why[id] = []);
    w.push(String(n));
    if (isOut("massacre") && ROLES[id].team === "g") { n = 1; w.push("only 1 because of the massacre"); }
    if (adds(id)) { n += adds(id); w.push(`+${adds(id)} own action`); }
    if (id === "general" && attack && does("general", "defend")) { n += N.defend; w.push(`+${N.defend} defence against Karst`); }
    if (taxed && id === "banker") { n -= N.tax; w.push(`-${N.tax} taxed`); }
    if (taxed && id === "docker") { n += N.tax; w.push(`+${N.tax} from the tax`); }
    if (does("docker", "strike") && adds(id)) { n -= adds(id); w.push(`-${adds(id)} from the strike`); }
    if (does("ambassador", "trade") && id === "docker") { n += N.trade; w.push(`+${N.trade} from the Ambassador`); }
    for (const h of HELPERS) if (does(h, "help") && env[h].target === id) { n += 1; w.push(`+1 from the ${ROLES[h].name}`); }
    if (pact && (id === "ambassador" || id === env.ambassador.target)) { n += N.pact; w.push(`+${N.pact} from the secret pact`); }
    if (shifted(id)) { n += 1; w.push("+1 from the Mine owner's extra shift"); }
    if (does("trader", "deliver") && env.trader.target === id) { n += N.deliver; w.push(`+${N.deliver} weapons from the Weapons trader`); }
    if (does("singer", "song") && SONG.includes(id)) { n += 1; w.push("+1 for the Singer's song"); }
    if (does("cook", "feast") && id === "waiter") { n += N.feast; w.push(`+${N.feast} from the Cook's feast`); }
    if (does("cook", "spit") && SPIT.includes(id)) { n -= N.spit; w.push(`-${N.spit}, the Cook spat in the food`); }
    if (id === "journalist" && does(id, "publish") && !silenced.includes(id) && scoopOn) { n += 1; w.push("+1 for her story"); }
    if (id === "trader" && (does("trader", "deliver") || also())) { n = 0; w.push(also() ? "0, playing a double game" : "0, gave his weapons away"); }
    if (sermonFor === id) { n += N.special; w.push(`+${N.special} from the Archbishop's sermon`); }
    if (blessed.includes(id)) { n += N.bless; w.push(`+${N.bless} blessed`); }
    if (arrested.includes(id) || zeroed(id) || (id === "doctor" && exposed)) { n = 0; w.push(arrested.includes(id) ? "0, arrested or knifed" : "0, exposed"); }
    if (wrong.includes(id)) { const x = id === "second" ? N.wrongSecond : id === "docker" ? N.wrong : 0; n -= x; if (x) w.push(`-${x} for a wrong accusation`); /* user 2027-01-02: only these two pay */ }
    if (LEADER[ROLES[id].team] === id && N.revenge) for (const i of betrayed[ROLES[id].team]) { n -= N.revenge; w.push(`-${N.revenge} for a broken promise to the ${ROLES[i].name}`); }
    if (N.noShow) for (const c of noShow[id] || []) { n -= N.noShow; w.push(`-${N.noShow} for not turning up with the ${ROLES[LEADER[c]].name}`); }
    if (raw) return n;
    if (fakeBy.includes(id) && n > 0) { w.push(`0, the scandal was invented: ${n} goes to the Singer`); n = 0; }
    if (id === "singer") for (const p of fakeBy) { const x = Math.max(0, strength(p, true)); if (x) { n += x; w.push(`+${x} taken from the ${ROLES[p].name}, who published her invented scandal`); } }
    if (n > 0 && IDS.some(i => does(i, "double") && env[i].target === id && (i !== "journalist" || scoopOn))) { n *= 2; w.push("doubled"); } // last of all, and only once
    return n;
  };
  const total = { p: 0, s: 0, g: 0 }, parts = { p: [], s: [], g: [] };
  const add = (c, label, n) => { total[c] += n; parts[c].push(`${label} ${n}`); };
  for (const id of IDS) if (counts(id)) add(back(id), ROLES[id].name, strength(id));
  add(removed ? "s" : "p", "Guard", N.guard);
  const gifts = {}; // without a team only the added strength counts, for the camp they chose
  for (const id of IDS) if (!counts(id) && CAMPS.includes(goesTo(id)) && (N.rebelGift || adds(id))) {
    const n = arrested.includes(id) || zeroed(id) || (id === "doctor" && exposed) ? 0 : N.rebelGift || adds(id) - (taxed && id === "banker" ? N.tax : 0) - (does("docker", "strike") ? adds(id) : 0);
    gifts[id] = { camp: goesTo(id), n }; add(goesTo(id), `gift of ${ROLES[id].name}`, n);
  }
  if (does("banker", "insure")) add(removed ? "p" : "s", "insurance", N.insure);
  // the Bookmaker's bet looks at his team's total so far, without the bet itself; only in a team
  let bet = null;
  if (has("bookie") && counts("bookie") && (does("bookie", "bet") || does("bookie", "race")) && !arrested.includes("bookie")) {
    const c = back("bookie"), gap = Math.max(total.p, total.s, total.g) - Math.min(total.p, total.s, total.g);
    bet = does("bookie", "bet") ? { kind: "bet", camp: c, want: env.bookie.bet, had: total[c], won: total[c] === env.bookie.bet, n: N.bet } : { kind: "race", camp: c, gap, won: gap <= N.raceGap, n: N.race };
    if (bet.won) add(c, "Bookmaker's bet", bet.n);
  }
  const by = () => [...CAMPS].sort((a, b) => total[b] - total[a]);
  const detail = Object.fromEntries(IDS.map(id => [id, { camp: back(id), counts: counts(id), n: strength(id), why: why[id].join(", ") }]));
  // ruler and Karst
  const rank = by(), top = total[rank[0]], distance = total[rank[0]] - total[rank[2]];
  let ruler = rank[0], karst = null;
  if (attack) {
    const str = (game.karstRule === "none" ? N.karst : game.karstRule === "ruler" ? Math.floor(IDS.length / 2) : Math.floor(IDS.length / 2) + 4) + (back("director") === "k" ? strength("director") : 0);
    karst = { strength: str, against: top, wins: str > top };
    if (karst.wins) ruler = "k";
  }
  const left = IDS.filter(i => !ROLES[i].team && !counts(i));
  // the rebels: everybody without a team, the Doctor wherever she sits, the Mine owner if she armed them
  // user 2026-12-31: only who chose the rebels writes a number; a guest left out by the leader they backed has none (but still wins with a pooled rebel win)
  const tips_ = i => game.anyTip || env[i].back === "r", stray = left.filter(i => i !== "doctor" && !tips_(i));
  const tippers = [...new Set([...left.filter(i => tips_(i) && Number.isInteger(env[i].number)), "doctor", ...(does("mine", "arm") ? ["mine"] : [])])];
  const struck = does("censor", "cross") ? env.censor.cross : null;
  const tips = tippers.map(i => ({ by: i, n: env[i].number, struck: env[i].number === struck }));
  // v41: the Doctor in a team -> the rebels pool their numbers (and take the win if she sits in the camp she named);
  // the Doctor without a team -> every rebel guesses alone and only those who hit win
  const docIn = counts("doctor") && CAMPS.includes(back("doctor")) ? back("doctor") : null;
  // user 2026-12-31: the Doctor doesn't name a camp; joining a team is her choice. In a team, the rebels bet on that camp and win instead of it
  const camp = game.doctorNames ? env.doctor.camp : docIn;
  const against = !docIn && N.soloRuler && CAMPS.includes(ruler) ? ruler : camp;
  const hit = tips.filter(t => !t.struck && CAMPS.includes(against) && t.n === total[against]).map(t => t.by);
  const rebels = { camp, tips, struck, hit, members: [...new Set([...left, "doctor", ...(does("mine", "arm") ? ["mine"] : [])])], wins: false, inTeam: docIn, pooled: !!docIn, takes: false, against };
  // winners
  const win = Object.fromEntries(IDS.map(i => [i, false]));
  if (ruler === "k") { win.director = true; win.trader = true; }
  else {
    for (const id of IDS) if (ROLES[id].team) win[id] = ROLES[id].team === ruler;
    if (exposed) win.second = true;
    for (const id of IDS) if (ROLES[id].wants) win[id] = counts(id) && back(id) === ruler && CAMPS.includes(ruler);
    if (counts("banker") && back("banker") === back("ambassador")) win.ambassador = false; // her secret condition (user 2027-01-02): she doesn't share a victory with the Banker
    rebels.wins = !exposed && ruler === against && hit.length > 0;
    win.doctor = false;
    if (rebels.wins && docIn) {
      rebels.takes = docIn === camp;
      if (rebels.takes) for (const id of IDS) win[id] = false; // the rebels win instead of the camp that took the Doctor in
      for (const id of rebels.members) win[id] = true;
    } else if (rebels.wins) for (const id of hit) win[id] = true; // alone: only who hit
    if (also() && served(also(), "arms") && also() === ruler && !rebels.takes) win.trader = true; // the double game wins with either camp
  }
  return { twice, spare, judged: judged(), tapped: does("director", "tap") && receives(env.director.target), pact, shifted: IDS.filter(shifted), cast: IDS, ruler, apart: distance, also: also(), fakeBy, scoopOn, total, parts, rank, promises, votes, removed, out, wrong, publishers, arrested, silenced, exposed, guilty, rebels, stray, karst, win, detail, wined, voided, circle, bet, jailed, fourth: fourth || null, taxed, left, gifts, betrayed, noShow, sermonFor };
}
module.exports = { LATE, SONG, SPIT, ROLES, BASE, EXTRA, ORDER, IDS, CAMPS, LEADER, RIGHT, ACTIONS, PROTECTS, GUARD, NEEDS_GUEST, ANY_GUEST, ADDS, WINEABLE, PROMISES, MENUS, CHARGES, CRIMES, SECRETS, NUM, castOf, secretsOf, promisesFor, seatsOf, truth, problems, validate, resolve };
