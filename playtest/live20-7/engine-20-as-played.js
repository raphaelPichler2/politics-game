// The Winter Ball, version 20 (16 characters). Rules: design/21-winter-ball-20-draft-rules.md
// resolve({env, apps}) -> result. Camps: p President, s Speaker, g General, r rebels (coup), k Karst (director only).
const ROLES = {
  president: { name: "President", str: 1, team: "p" }, partner: { name: "President's partner", str: 1, team: "p" },
  speaker: { name: "Speaker", str: 2, team: "s" }, docker: { name: "Dockworkers' leader", str: 2, team: "s" },
  general: { name: "General", str: 3, team: "g" }, second: { name: "General's second", str: 2, team: "g" },
  ambassador: { name: "Ambassador", str: 3, wants: "treaty" }, archbishop: { name: "Archbishop", str: 2, wants: "church", votes: true },
  banker: { name: "Banker", str: 2, wants: "debts" }, lawyer: { name: "Star lawyer", str: 2, wants: "courts" },
  doctor: { name: "Doctor", str: 2, wants: "pardon" }, senator: { name: "Indebted senator", str: 1, wants: "elections", votes: true },
  mine: { name: "Mine owner", str: 1, wants: "mine", votes: true }, journalist: { name: "Journalist", str: 1 },
  director: { name: "Director", str: 2 }, waiter: { name: "Waiter", str: 1 },
};
const IDS = Object.keys(ROLES), CAMPS = ["p", "s", "g"]; // also the tie order
const LEADER = { p: "president", s: "speaker", g: "general" };
const ACTIONS = {
  president: ["convince", "publish", "plus1"], partner: ["extra", "protect", "plus1"], speaker: ["publish", "plus1"], docker: ["publish", "tax", "plus1"],
  general: ["defend", "plus1"], second: ["hunt", "protect", "plus1"], ambassador: ["plus1"], archbishop: ["bless", "plus1"],
  banker: ["blackmail", "plus2"], lawyer: ["protect", "help"], doctor: ["coup", "knife"], senator: ["speech", "publish", "plus1"],
  mine: ["plus2"], journalist: ["slander", "publish", "plus1"], director: ["arrest", "silence", "plus1"], waiter: ["wine", "plus1"],
};
const NEEDS_GUEST = ["protect", "hunt", "help", "knife", "slander", "arrest", "silence", "wine"];
const WINEABLE = ["director", "banker", "archbishop"];
const MENUS = { p: ["treaty", "church", "debts", "courts", "pardon", "elections", "mine"], s: ["treaty", "church", "courts", "pardon", "elections", "mine"], g: ["treaty", "church", "debts", "courts", "elections", "mine"] };
const SECRETS = { massacre: "general", dying: "president", debt: "senator", payroll: "director", identity: "doctor" }; // secret -> whom it is about; the director also has a false token, "fake"
const START_TOKENS = { waiter: ["massacre"], general: ["massacre"], archbishop: ["dying"], president: ["dying"], banker: ["debt"], senator: ["debt"], ambassador: ["payroll"], director: ["payroll", "fake"], doctor: ["identity"] };
const NUM = { coup: 5, coupBase: 3, karst: 12, defend: 3, expose: 2, slander: 2, badHunt: 1 };

// What is wrong with one character's envelope ([] = fine).
function problems(id, { env, apps = START_TOKENS }) {
  const holds = x => (apps[id] || []).includes(x), p = [], bad = m => p.push(`${id}: ${m}`), e = env[id];
  if (!e) return [`${id}: no envelope`];
  const act = e.act || "none";
  if (act !== "none" && !ACTIONS[id].includes(act)) bad(`can't do ${act}`);
  if (NEEDS_GUEST.includes(act) && (!ROLES[e.target] || e.target === id)) bad(`${act} needs another character as target`);
  if (act === "wine" && !WINEABLE.includes(e.target)) bad(`wine only reaches ${WINEABLE.join(", ")}`);
  if (act === "publish" && !holds(e.target)) bad("publish needs a token you have");
  if (act === "blackmail" && !["yes", "no"].includes(e.vote)) bad("blackmail needs a vote, yes or no");
  if (act === "coup" && e.back !== "r") bad("a coup needs back r");
  if (ROLES[id].votes && !["yes", "no"].includes(e.vote)) bad("needs a vote, yes or no");
  if (act === "extra" && (!MENUS.p.includes(e.target) || (env.president?.promises || []).includes(e.target))) bad("needs a promise the President didn't write");
  const c = ROLES[id].team;
  if (LEADER[c] === id) { const x = e.promises || []; if (x.length !== 3 || new Set(x).size !== 3 || x.some(y => !MENUS[c].includes(y))) bad(`3 different promises from: ${MENUS[c].join(", ")}`); }
  if (!c && !(CAMPS.includes(e.back) || (e.back === "k" && id === "director") || (e.back === "r" && (id === "doctor" ? act === "coup" : holds("identity"))))) bad(`can't back ${e.back}`);
  return p;
}
function validate(game) { const p = IDS.flatMap(id => problems(id, game)); if (p.length) throw new Error(p.join("\n")); }

function resolve(game) {
  validate(game);
  const { env, apps = START_TOKENS } = game, N = { ...NUM, ...game.num };
  const wined = env.waiter.act === "wine" ? env.waiter.target : null;
  const does = (id, act) => env[id].act === act && id !== wined;
  const back = id => ROLES[id].team || env[id].back;
  // protection, arrest, silence, knife
  const safe = ["partner", "second", "lawyer"].filter(i => does(i, "protect")).map(i => env[i].target);
  const arrested = [], silenced = [];
  if (does("director", "arrest") && !safe.includes(env.director.target)) arrested.push(env.director.target);
  if (does("director", "silence")) silenced.push(env.director.target);
  if (does("doctor", "knife") && !safe.includes(env.doctor.target)) { arrested.push(env.doctor.target); silenced.push(env.doctor.target); }
  // secrets and the hunt
  const publishers = IDS.filter(i => does(i, "publish") && !silenced.includes(i));
  const fakeBy = publishers.filter(i => env[i].target === "fake");
  const out = [...new Set(publishers.map(i => env[i].target))].filter(s => s !== "fake"), isOut = s => out.includes(s);
  const caught = does("second", "hunt") && env.second.target === "doctor", badHunt = does("second", "hunt") && !caught;
  const exposed = caught || isOut("identity"), coup = does("doctor", "coup") && !exposed && !arrested.includes("doctor");
  // promises
  const promises = Object.fromEntries(CAMPS.map(c => [c, [...env[LEADER[c]].promises]]));
  if (does("partner", "extra")) promises.p.push(env.partner.target);
  const served = (c, w) => CAMPS.includes(c) && promises[c].includes(w);
  // senate
  const votes = { yes: 1 + (isOut("dying") ? 1 : 0), no: does("president", "convince") ? 1 : 0 };
  for (const id of ["mine", "archbishop"]) votes[env[id].vote]++;
  if (!isOut("debt")) votes[does("banker", "blackmail") ? env.banker.vote : env.senator.vote] += does("senator", "speech") ? 2 : 1;
  const removed = votes.yes > votes.no;
  // strength
  const blessed = does("archbishop", "bless") ? Object.keys(SECRETS).filter(s => (apps.archbishop || []).includes(s)).map(s => SECRETS[s]) : [];
  const taxed = does("docker", "tax") && does("banker", "plus2");
  const why = {}; // the same steps in words, for the dawn
  const strength = id => {
    let n = game.str?.[id] ?? ROLES[id].str; const w = why[id] = [];
    w.push(String(n));
    if (isOut("massacre") && ROLES[id].team === "g") { n = 1; w.push("only 1 because of the massacre"); }
    if (id === "doctor" && coup) { n = N.coupBase + N.coup; w.push(`${n} in the coup`); }
    if (does(id, "plus1")) { n += 1; w.push("+1 own action"); }
    if (does(id, "plus2")) { n += 2; w.push("+2 own action"); }
    if (taxed && id === "banker") { n -= 1; w.push("-1 taxed"); }
    if (taxed && id === "docker") { n += 1; w.push("+1 from the tax"); }
    if (does("lawyer", "help") && env.lawyer.target === id) { n += 1; w.push("+1 from the Star lawyer"); }
    if (blessed.includes(id)) { n += 1; w.push("+1 blessed"); }
    if (publishers.includes(id) && env[id].target === "identity") { n += N.expose; w.push(`+${N.expose} for exposing the rebel leader`); }
    if (arrested.includes(id) || (id === "director" && isOut("payroll")) || (id === "doctor" && exposed)) { n = 0; w.push(arrested.includes(id) ? "0, arrested or knifed" : "0, exposed"); }
    if (does("journalist", "slander") && env.journalist.target === id) { n -= N.slander; w.push(`-${N.slander} slandered`); }
    return n;
  };
  const counts = id => {
    const c = back(id), w = ROLES[id].wants;
    if (c === "k") return false;
    if (c === "r") return coup;
    if (id === "archbishop" && c === "g" && isOut("massacre")) return false;
    return !w || served(c, w);
  };
  const total = { p: 0, s: 0, g: 0, r: 0 }, parts = { p: [], s: [], g: [], r: [] };
  const add = (c, label, n) => { total[c] += n; parts[c].push(`${label} ${n}`); };
  for (const id of IDS) if (counts(id)) add(back(id), ROLES[id].name, strength(id));
  add(removed ? "s" : "p", "Guard", 2);
  if (badHunt) add("g", "wrong hunt", -N.badHunt);
  const detail = Object.fromEntries(IDS.map(id => [id, { camp: back(id), counts: counts(id), n: strength(id), why: why[id].join(", ") }]));
  // ruler and Karst
  const rank = [...CAMPS].sort((a, b) => total[b] - total[a]), top = total[rank[0]];
  let ruler = coup && total.r > top ? "r" : rank[0], karst = null, hero = false;
  if (!CAMPS.some(c => promises[c].includes("treaty"))) {
    const strongest = Math.max(top, total.r), str = N.karst + (back("director") === "k" ? strength("director") : 0), def = does("general", "defend") ? N.defend : 0;
    karst = { strength: str, against: strongest + def, wins: str > strongest + def }; hero = !karst.wins && str > strongest;
    if (karst.wins) ruler = "k";
  }
  // winners
  const win = Object.fromEntries(IDS.map(i => [i, false]));
  if (ruler === "k") win.director = true;
  else {
    for (const id of IDS) if (ROLES[id].team) win[id] = ROLES[id].team === ruler || (hero && ROLES[id].team === "g");
    if (caught) win.second = true;
    for (const id of IDS) if (ROLES[id].wants && id !== "lawyer") win[id] = back(id) === ruler && served(ruler, ROLES[id].wants);
    win.lawyer = back("lawyer") === rank[2] && served(rank[2], "courts");
    if (ruler === "r") { win.doctor = true; win.mine = back("mine") === "r"; }
    if (exposed) win.doctor = false;
    win.director = back("director") === ruler && ruler !== "s";
    win.journalist = out.length > 0 && !win.director && !fakeBy.includes("journalist");
    win.waiter = back("waiter") === ruler && CAMPS.includes(ruler) && !promises[ruler].includes("mine");
  }
  return { ruler, total, parts, rank, promises, votes, removed, out, fakeBy, publishers, arrested, silenced, exposed, caught, coup, karst, hero, win, detail, wined, taxed };
}
module.exports = { ROLES, IDS, CAMPS, LEADER, ACTIONS, NEEDS_GUEST, WINEABLE, MENUS, SECRETS, START_TOKENS, NUM, problems, validate, resolve };
