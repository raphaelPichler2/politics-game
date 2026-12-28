// The Winter Ball, version 38 (18 characters). Rules: design/41-winter-ball-38-public-rules.md
// New since 37 (draft, 2026-12-28): the rules of the variant rebels3 are the basis, and two guests more: the Weapons trader (`arms`) and the Singer (`opera`).
// Twelve guests want a promise and there are ten seats, so at least two are without a team.
// Round 2 of the draft (user, 2026-12-28): the trader can play a double game (two teams, 0 for both, wins with either) or give his strength away (+3, he counts 0);
// the Journalist's abilities all need a real secret out tonight and no Director in her team (scoop +2, publish +1, double only then);
// the Singer has strength 0, a song for four guests, and an invented scandal about the President's partner that takes the publisher's strength.
// New since 35: a broken promise costs the leader 2, and a guest who isn't where a leader wrote their promise counts 1 less (not for the treaty).
// New since 34: the General's second and the Archbishop can silence, the Archbishop can't publish; the sermon gives 2 to any guest; everybody without a leader's team can choose the rebels (r; n is only kept as another word for it).
// New since 33: revenge. Every guest who backed a leader and isn't in that envelope takes 1 from the leader's own strength.
// New since 32: if the senator's debts come out, his action fails too.
// New since 31: dockworkers' leader strength 1, the Banker adds 3 and the tax moves 3, the strike cancels whatever guests add to themselves.
// New since 30: the insurance gives 3, nobody treats the wounded, the uprising is the doctor's action for the night.
// New since 29: the Mine owner brings the uprising 1 at most, by choice, by weapons or both; nobody else can choose the rebels. If Karst attacks, `defend` gives the General himself 4 more; no win as a hero.
// New since 28: the Ambassador stays with a guilty leader, only the Archbishop leaves.
// New since 27: the President arrests instead of publishing.
// New since 26: partner, waiter and journalist can double a guest; no slander; scoop is 2 again.
// New since 25: Guard 3, Speaker 1, triple speech, wine for everybody, a 4th promise from the President or the partner, an exposed director loses his action.
// New since 24: the doctor needs the pardon (the hospital is only a cover), an uprising instead of a coup, no gift from a guest who was left out.
// New since 23: every guest wants a promise; a promise is a seat; whoever has no seat wins if the camps end close together. n = no team by choice.
// New since 20: no tokens. Publishing is an accusation: a guest (target) and a charge. resolve({env}) -> result. Camps: p President, s Speaker, g General, r rebels, k Karst (director only).
const ROLES = {
  president: { name: "President", str: 1, team: "p" }, partner: { name: "President's partner", str: 1, team: "p" },
  speaker: { name: "Speaker", str: 1, team: "s" }, docker: { name: "Dockworkers' leader", str: 1, team: "s" },
  general: { name: "General", str: 3, team: "g" }, second: { name: "General's second", str: 2, team: "g" },
  ambassador: { name: "Ambassador", str: 3, wants: "treaty" }, archbishop: { name: "Archbishop", str: 1, wants: "church", votes: true },
  banker: { name: "Banker", str: 2, wants: "debts" }, lawyer: { name: "Star lawyer", str: 2, wants: "courts" },
  doctor: { name: "Doctor", str: 2, wants: "pardon", says: "hospital" }, senator: { name: "Indebted senator", str: 1, wants: "elections", votes: true },
  mine: { name: "Mine owner", str: 1, wants: "mine", votes: true }, journalist: { name: "Journalist", str: 1, wants: "press" },
  director: { name: "Director", str: 2, wants: "service" }, waiter: { name: "Waiter", str: 1, wants: "inquiry" },
  trader: { name: "Weapons trader", str: 2, wants: "arms" }, singer: { name: "Singer", str: 0, wants: "opera" },
};
const IDS = Object.keys(ROLES), CAMPS = ["p", "s", "g"]; // also the tie order
const LEADER = { p: "president", s: "speaker", g: "general" };
const ACTIONS = {
  president: ["convince", "arrest", "extra"], partner: ["extra", "protect", "double"], speaker: ["publish", "plus1"], docker: ["publish", "tax", "strike"],
  general: ["defend", "arrest", "silence"], second: ["publish", "protect", "silence"], ambassador: ["trade", "plus1"], archbishop: ["bless", "silence", "sermon"],
  banker: ["blackmail", "insure", "plus3"], lawyer: ["protect", "help"], doctor: ["uprising", "knife", "plus1"], senator: ["speech", "publish", "plus1"],
  mine: ["arm", "plus2"], journalist: ["double", "publish", "scoop"], director: ["arrest","plus1"], waiter: ["wine", "double", "plus1"], trader: ["twoface", "deliver", "plus1"], singer: ["song", "plus1"],
};
const NEEDS_GUEST = ["protect", "help", "knife", "double", "arrest", "silence", "wine", "deliver"];
const ANY_GUEST = [...NEEDS_GUEST, "sermon"]; // the sermon may also be for the Archbishop himself
const ADDS = ["plus1", "plus2", "plus3", "scoop"]; // what a guest adds to themselves; without a team it is a gift to a camp
const WINEABLE = IDS.filter(i => i !== "waiter");
const PROMISES = ["treaty", "church", "debts", "courts", "elections", "mine", "press", "service", "inquiry", "hospital", "pardon", "arms", "opera"];
const MENUS = { p: PROMISES, s: PROMISES.filter(x => !["debts", "service"].includes(x)), g: PROMISES.filter(x => x !== "pardon") };
const CHARGES = ["murder", "illness", "debts", "treason", "affair", "theft", "forgery", "rebel"];
const CRIMES = ["murder", "treason", "theft", "forgery"]; // if a leader is guilty, the archbishop leaves that camp
const SECRETS = { // what is true tonight, and who else knows it from the start
  massacre: { about: "general", charge: "murder", knows: ["senator"] }, dying: { about: "president", charge: "illness", knows: ["archbishop", "doctor"] }, debt: { about: "senator", charge: "debts", knows: ["banker"] },
  payroll: { about: "director", charge: "treason", knows: ["waiter"] }, identity: { about: "doctor", charge: "rebel", knows: [] },
  affair: { about: "partner", charge: "affair", knows: ["singer"], fake: true }, // invented by the Singer: the partner knows it isn't true
};
const truth = e => Object.keys(SECRETS).find(s => SECRETS[s].about === e.target && SECRETS[s].charge === e.charge);
const SONG = ["waiter", "mine", "lawyer", "archbishop"]; // they love the Singer's song: each counts 1 more if she sings
const NUM = { rebelGift: 0, revenge: 2, noShow: 2, karst: 12, defend: 4, wrong: 1, wrongSecond: 2, bless: 1, tax: 3, insure: 3, trade: 2, arm: 1, helper: 1, illness: 2, close: 2, rise: 3, special: 2, scoop: 2, guard: 3, speech: 3, pre: 1, mineSelf: 1, deliver: 3 }; // mineSelf: the Mine owner choosing r widens only her own distance, and her weapons always widen the uprising's. pre: distances are counted before revenge, and a guest without a team who didn't turn up has their distance shrunk by noShow

const alone = e => e.back === "n" || e.back === "r";
// What is wrong with one character's envelope ([] = fine).
function problems(id, { env, num }) {
  const fixed = (num?.rebelGift ?? NUM.rebelGift) > 0;
  const p = [], bad = m => p.push(`${id}: ${m}`), e = env[id];
  if (!e) return [`${id}: no envelope`];
  const act = e.act || "none";
  if (act !== "none" && !ACTIONS[id].includes(act)) bad(`can't do ${act}`);
  if (NEEDS_GUEST.includes(act) && (!ROLES[e.target] || e.target === id)) bad(`${act} needs another character as target`);
  if (act === "sermon" && !ROLES[e.target]) bad("sermon needs a guest as target");
  if (act === "wine" && !WINEABLE.includes(e.target)) bad(`wine needs another guest as target`);
  if (act === "publish" && (!ROLES[e.target] || !CHARGES.includes(e.charge))) bad(`${act} needs a guest as target and a charge from: ${CHARGES.join(", ")}`);
  if (act === "blackmail" && !["yes", "no"].includes(e.vote)) bad("blackmail needs a vote, yes or no");
  if (ROLES[id].votes && !["yes", "no"].includes(e.vote)) bad("needs a vote, yes or no");
  if (act === "extra" && (!MENUS.p.includes(e.target) || (env.president?.promises || []).includes(e.target))) bad("needs a promise the President didn't write");
  const c = ROLES[id].team;
  if (LEADER[c] === id) { const x = e.promises || []; if (x.length !== 3 || new Set(x).size !== 3 || x.some(y => !MENUS[c].includes(y))) bad(`3 different promises from: ${MENUS[c].join(", ")}`); }
  if (!c && alone(e) && (fixed || ADDS.includes(act)) && !CAMPS.includes(e.gift)) bad(`${fixed ? "back r" : "without a team, " + act} needs a gift: the camp it goes to (p, s or g)`);
  if (!c && !([...CAMPS, "n", "r"].includes(e.back) || (e.back === "k" && id === "director"))) bad(`can't back ${e.back}`);
  if (act === "uprising" && e.back !== "r") bad("act uprising needs back r");
  if (act === "twoface" && (!CAMPS.includes(e.back) || !CAMPS.includes(e.also) || e.also === e.back)) bad("twoface needs back and also: two different camps (p, s or g)");
  return p;
}
function validate(game) { const p = IDS.flatMap(id => problems(id, game)); if (p.length) throw new Error(p.join("\n")); }

function resolve(game) {
  validate(game);
  const { env } = game, N = { ...NUM, ...game.num };
  const wined = env.waiter.act === "wine" ? env.waiter.target : null;
  const voided = [];
  const does = (id, act) => env[id].act === act && id !== wined && !voided.includes(id);
  const back = id => ROLES[id].team || env[id].back;
  const also = () => does("trader", "twoface") && CAMPS.includes(env.trader.also) && env.trader.also !== back("trader") ? env.trader.also : null; // the trader's second camp
  // protection, arrest, silence, knife
  const safe = ["partner", "second", "lawyer"].filter(i => does(i, "protect")).map(i => env[i].target);
  let arrested, silenced, publishers; // an exposed director loses his action, so the night is worked out again without it
  const night = () => {
    arrested = []; silenced = [];
    for (const i of IDS) {
      if (does(i, "arrest") && !safe.includes(env[i].target)) arrested.push(env[i].target);
      if (does(i, "silence")) silenced.push(env[i].target);
    }
    if (does("doctor", "knife") && !safe.includes(env.doctor.target)) { arrested.push(env.doctor.target); silenced.push(env.doctor.target); }
    publishers = IDS.filter(i => does(i, "publish") && !silenced.includes(i));
  };
  // Who is exposed loses the action, and the night is worked out again without it. The senator only loses it if somebody else names his debts,
  // and not if his own accusation is what exposed the Director and so made that possible: two exposed guests never undo each other.
  const told = (s, not) => publishers.some(i => i !== not && truth(env[i]) === s), lose = id => { voided.push(id); night(); };
  night(); if (told("debt", "senator")) lose("senator");
  if (told("payroll")) { const byOther = told("payroll", "senator"); lose("director"); if (!voided.includes("senator") && byOther && told("debt", "senator")) lose("senator"); }
  // accusations
  const wrong = publishers.filter(i => !truth(env[i]));
  const out = [...new Set(publishers.map(i => truth(env[i])).filter(Boolean))], isOut = s => out.includes(s);
  const exposed = isOut("identity"), rising = does("doctor", "uprising") && !exposed && !arrested.includes("doctor");
  const guilty = CAMPS.filter(c => out.some(s => SECRETS[s].about === LEADER[c] && CRIMES.includes(SECRETS[s].charge)));
  // promises
  const promises = Object.fromEntries(CAMPS.map(c => [c, [...env[LEADER[c]].promises]]));
  const fourth = ["president", "partner"].find(i => does(i, "extra")); if (fourth) promises.p.push(env[fourth].target);
  const served = (c, w) => CAMPS.includes(c) && promises[c].includes(w);
  // left out by the leader they backed; whoever got the hospital was written into the envelope, even if it isn't what the doctor needs
  const betrayed = Object.fromEntries(CAMPS.map(c => [c, IDS.filter(i => ROLES[i].wants && (back(i) === c || (i === "trader" && also() === c)) && !served(c, ROLES[i].wants) && !(i === "doctor" && served(c, "hospital")))]));
  // which other leaders wrote a promise for this guest; the treaty is needed against Karst, so it costs the Ambassador nothing
  const noShow = Object.fromEntries(IDS.filter(i => ROLES[i].wants).map(i => [i, i === "ambassador" ? [] : CAMPS.filter(c => c !== back(i) && !(i === "trader" && c === also()) && (served(c, ROLES[i].wants) || (i === "doctor" && served(c, "hospital"))))]));
  // senate
  const votes = { yes: 1 + (isOut("dying") ? N.illness : 0), no: does("president", "convince") ? 1 : 0 };
  for (const id of ["mine", "archbishop"]) votes[env[id].vote]++;
  if (!isOut("debt")) votes[does("banker", "blackmail") ? env.banker.vote : env.senator.vote] += does("senator", "speech") ? N.speech : 1;
  const removed = votes.yes > votes.no;
  // who is in a team, and where the strength somebody adds to themselves goes
  const counts = id => {
    const c = back(id), w = ROLES[id].wants;
    if (!CAMPS.includes(c)) return false;
    if (id === "archbishop" && guilty.includes(c)) return false;
    return !w || served(c, w);
  };
  const goesTo = id => counts(id) ? back(id) : alone(env[id]) ? env[id].gift : null; // left out: wasted
  const apart = (id, other) => !(counts(other) && back(other) === goesTo(id));
  const scoopOn = out.some(s => !SECRETS[s].fake) && apart("journalist", "director"); // the Journalist's condition: a real secret came out, and the Director is not in her team
  const adds = id => does(id, "plus1") ? 1 : does(id, "plus2") ? 2 : does(id, "plus3") ? 3 : does(id, "scoop") && scoopOn ? N.scoop : 0;
  // strength
  const attack = !CAMPS.some(c => promises[c].includes("treaty"));
  const blessed = does("archbishop", "bless") ? Object.values(SECRETS).filter(x => !x.fake).map(x => x.about) : [];
  const taxed = does("docker", "tax") && does("banker", "plus3");
  const heard = env.archbishop.target, sermonFor = does("archbishop", "sermon") && !(heard === "archbishop" && does("docker", "strike")) && !(counts("banker") && counts(heard) && back("banker") === back(heard)) ? heard : null;
  const why = {}; // the same steps in words, for the dawn
  const fakeBy = publishers.filter(i => SECRETS[truth(env[i])]?.fake); // who published the Singer's invented scandal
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
    if (does("lawyer", "help") && env.lawyer.target === id) { n += 1; w.push("+1 from the Star lawyer"); }
    if (does("trader", "deliver") && env.trader.target === id) { n += N.deliver; w.push(`+${N.deliver} weapons from the Weapons trader`); }
    if (does("singer", "song") && SONG.includes(id)) { n += 1; w.push("+1 for the Singer's song"); }
    if (id === "journalist" && does(id, "publish") && !silenced.includes(id) && scoopOn) { n += 1; w.push("+1 for her story"); }
    if (id === "trader" && (does("trader", "deliver") || also())) { n = 0; w.push(also() ? "0, playing a double game" : "0, gave his weapons away"); }
    if (sermonFor === id) { n += N.special; w.push(`+${N.special} from the Archbishop's sermon`); }
    if (blessed.includes(id)) { n += N.bless; w.push(`+${N.bless} blessed`); }
    if (arrested.includes(id) || (id === "director" && isOut("payroll")) || (id === "doctor" && exposed)) { n = 0; w.push(arrested.includes(id) ? "0, arrested or knifed" : "0, exposed"); }
    if (wrong.includes(id)) { const x = id === "second" ? N.wrongSecond : N.wrong; n -= x; w.push(`-${x} for a wrong accusation`); }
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
    const n = arrested.includes(id) || (id === "director" && isOut("payroll")) || (id === "doctor" && exposed) ? 0 : N.rebelGift || adds(id) - (taxed && id === "banker" ? N.tax : 0) - (does("docker", "strike") ? adds(id) : 0);
    gifts[id] = { camp: goesTo(id), n }; add(goesTo(id), `gift of ${ROLES[id].name}`, n);
  }
  if (does("banker", "insure")) add(removed ? "p" : "s", "insurance", N.insure);
  const by = () => [...CAMPS].sort((a, b) => total[b] - total[a]);
  const detail = Object.fromEntries(IDS.map(id => [id, { camp: back(id), counts: counts(id), n: strength(id), why: why[id].join(", ") }]));
  // ruler and Karst
  const rank = by(), top = total[rank[0]], base = N.pre && N.revenge ? resolve({ ...game, num: { ...game.num, revenge: 0, pre: 0 } }).total : total, sorted = CAMPS.map(c => base[c]).sort((a, b) => b - a), distance = sorted[0] - sorted[2], helpers = back("mine") === "r" && !N.mineSelf ? ["mine"] : [], limit = N.rise + N.helper * helpers.length + (does("mine", "arm") && !helpers.includes("mine") ? N.arm : 0);
  const uprising = rising ? { limit, distance, helpers, wins: distance <= limit } : null;
  let ruler = uprising?.wins ? "r" : rank[0], karst = null;
  if (attack) {
    const str = N.karst + (back("director") === "k" ? strength("director") : 0);
    karst = { strength: str, against: top, wins: str > top };
    if (karst.wins) ruler = "k";
  }
  const left = IDS.filter(i => !ROLES[i].team && !counts(i)), close = distance <= N.close;
  // winners
  const win = Object.fromEntries(IDS.map(i => [i, false]));
  if (ruler === "k") { win.director = true; win.trader = true; }
  else {
    for (const id of IDS) if (ROLES[id].team) win[id] = ROLES[id].team === ruler;
    if (exposed) win.second = true;
    for (const id of IDS) if (ROLES[id].wants) win[id] = counts(id) ? back(id) === ruler && CAMPS.includes(ruler) : (N.pre ? distance <= N.close + (N.mineSelf && id === "mine" && back(id) === "r" ? N.helper : 0) - N.noShow * (noShow[id]?.length || 0) : close) || ruler === "r";
    if (exposed) win.doctor = false;
    if (also() && served(also(), "arms") && also() === ruler) win.trader = true; // the double game wins with either camp
  }
  return { ruler, apart: distance, also: also(), fakeBy, scoopOn, total, parts, rank, promises, votes, removed, out, wrong, publishers, arrested, silenced, exposed, guilty, uprising, karst, win, detail, wined, voided, fourth: fourth || null, taxed, left, close, gifts, betrayed, noShow, sermonFor };
}
module.exports = { SONG, ROLES, IDS, CAMPS, LEADER, ACTIONS, NEEDS_GUEST, ANY_GUEST, ADDS, WINEABLE, PROMISES, MENUS, CHARGES, CRIMES, SECRETS, NUM, truth, problems, validate, resolve };
