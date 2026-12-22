// The Winter Ball v7 draft (Build B, "the cornered President"): resolution engine.
// Implements design/15-winter-ball-v7-draft-rules.md. v6.1 stays in engine.js.
// game = { wren: cover id, env: { <roleId>: envelope }, apps?: { <roleId>: [fileIds] } }
// envelope = { back:"p"|"s"|"g"|"f", act, target, vote (senators), promises (claimants), wrenBack (Wren only) }

const ROLES = {
  president:  { n: "President Dimas",    str: 2, claim: "p" },
  speaker:    { n: "Speaker Orsen",      str: 2, claim: "s", senate: true },
  kettle:     { n: "Senator Kettle",     str: 1, senate: true, cover: true },
  general:    { n: "General Varro",      str: 4, claim: "g" },
  ambassador: { n: "Ambassador Szandt",  str: 3, hidden: true },
  archbishop: { n: "Archbishop Casimir", str: 2, senate: true, hidden: true },
  fane:       { n: "Madame Fane",        str: 1, senate: true, cover: true },
  editor:     { n: "Editor Lusk",        str: 1, cover: true },
  director:   { n: "Director Halloran",  str: 2, hidden: true },
  pim:        { n: "Pim",                str: 1, cover: true },
};
const IDS = Object.keys(ROLES);
const COVERS = IDS.filter(id => ROLES[id].cover);
const SENATORS = IDS.filter(id => ROLES[id].senate);
const POWERS = { p: "the President", s: "the Speaker", g: "the General", f: "the Front" };
const ORDER = ["p", "s", "g", "f"]; // tie-break order (the incumbent first)
const CLAIMANT = { p: "president", s: "speaker", g: "general" };
const PLEDGES = ["treaty", "amnesty", "elections", "mine", "church"];
const RIVALS = [["treaty", "amnesty"], ["elections", "mine"], ["treaty", "church"]]; // iter5 (R): the mine owners fear the vote
const MENUS = { president: ["treaty", "church", "elections", "mine"], speaker: ["treaty", "amnesty", "elections", "mine"], general: ["elections", "mine", "church"] }; // live4: no Amnesty for the General (W1). iter1 (I): the President also picks 2 (Generosity: a 3rd from any menu, listed last)
// first action listed = the public one; the rest are hidden (only on the role's own sheet)
const ACTIONS = {
  president: ["generosity", "dissolve", "decree"],
  speaker: ["leak", "bodyguard"],
  kettle: ["rally", "filibuster"],
  general: ["march", "radio"],
  ambassador: ["extract", "expose"],
  archbishop: ["sanctuary", "accuse"],
  fane: ["fund", "debt"],
  editor: ["publish", "broadcast"],
  director: ["arrest", "burn"],
  pim: ["wine", "note"],
  wren: ["strike", "hide"],
};
const SECRETS = {
  dying:      { t: "The President is dying", about: "president", eff: "Impeachment needs one yes vote fewer" },
  karstmoney: { t: "The Speaker took Karst money", about: "speaker", eff: "Kettle's and the Archbishop's strength (and Rally) can't go to the Speaker" },
  hollowford: { t: "The General gave the order at Hollow Ford", about: "general", eff: "The Army counts 2; the Archbishop's and Pim's strength can't go to the General" },
  payroll:    { t: "The Director is on Karst's payroll", about: "director", eff: "The Director's strength counts for nobody" },
  mine:       { t: "The mine collapse cover-up", about: "fane", eff: "Fane's strength, Fund and vote count 0" },
  debt:       { t: "Kettle owes Fane everything", about: "kettle", eff: "Kettle's Rally fails" },
  daughter:   { t: "The Archbishop's daughter in Karst", about: "archbishop", eff: "The Archbishop's strength can't go to the General" },
  husband:    { t: "The Ambassador's husband at the Observatory", about: "ambassador", eff: "The Ambassador's strength counts only 1" },
  bell:       { t: "The Morning Bell is secretly paid by Karst", about: "editor", eff: "The Editor's Broadcast fails" },
  brother:    { t: "Pim's brother died at Hollow Ford", about: "pim", eff: null },
};
const FACTS = {
  str_ambassador: { t: "Fact: the Ambassador's strength is 3" },
  str_archbishop: { t: "Fact: the Archbishop's strength is 2" },
  str_director:   { t: "Fact: the Director's strength is 2" },
};
const FILES = { ...SECRETS, ...FACTS };
const OWN = {};
for (const [k, s] of Object.entries(SECRETS)) OWN[s.about] = k;
const START_FILES = {
  president: ["daughter", "debt", "str_archbishop"],
  speaker: ["mine", "husband", "str_archbishop"],
  kettle: ["mine", "bell"],
  general: ["dying", "brother", "str_ambassador"],
  ambassador: ["karstmoney", "bell"],
  archbishop: ["payroll"],
  fane: ["debt"],
  editor: ["husband", "str_director"],
  director: ["hollowford", "karstmoney", "str_ambassador"],
  pim: ["dying", "payroll", "str_director"],
};
const TARGET = {
  decree: "guest", arrest: "guest", wine: "guest", extract: "guest", sanctuary: "guest", accuse: "guest", strike: "guest",
  leak: "secret", expose: "secret", publish: "secret", note: "secret", burn: "secret",
};
const PUBLISH = ["leak", "expose", "publish", "note"];
// Conditional strength (decided 2026-12-22): these supporters (and their Rally/Fund) only count for a claimant whose envelope promises what they want.
const WANTS = { ambassador: "treaty", archbishop: "church", kettle: "elections", fane: "mine" };

const promiseCount = (id, e) => id === "president" && e.act === "generosity" ? 3 : 2;

function validate(game) {
  const errs = [], W = game.wren;
  if (!COVERS.includes(W)) errs.push(`wren must be one of ${COVERS.join(", ")}`);
  for (const id of IDS) {
    const e = game.env?.[id];
    if (!e) { errs.push(`missing envelope: ${id}`); continue; }
    if (!ORDER.includes(e.back)) errs.push(`${id}: bad back "${e.back}"`);
    const allowed = ACTIONS[id].concat(id === W ? ACTIONS.wren : []);
    if (!allowed.includes(e.act)) errs.push(`${id}: action "${e.act}" not allowed (${allowed.join(", ")})`);
    const tt = TARGET[e.act];
    if (tt === "guest" && !IDS.includes(e.target)) errs.push(`${id}: ${e.act} needs a guest target`);
    if (tt === "secret" && !SECRETS[e.target]) errs.push(`${id}: ${e.act} needs a secret id (facts can't be published)`);
    if (PUBLISH.includes(e.act) && game.apps && !(game.apps[id] || []).includes(e.target)) errs.push(`${id}: ${e.target} isn't in their app`);
    if (e.target2 != null && (!PUBLISH.includes(e.act) || !SECRETS[e.target2] || (game.apps && !(game.apps[id] || []).includes(e.target2)))) errs.push(`${id}: target2 must be a second secret in your app, only with a publishing action`);
    if (["strike", "decree", "arrest", "accuse"].includes(e.act) && e.target === id) errs.push(`${id}: can't ${e.act} yourself`);
    if (ROLES[id].senate && !["yes", "no"].includes(e.vote)) errs.push(`${id}: needs a vote`);
    if (ROLES[id].claim) {
      const n = promiseCount(id, e), p = e.promises || [];
      const okMenu = id === "president"
        ? p.slice(0, 2).every(x => MENUS.president.includes(x)) && p.every(x => PLEDGES.includes(x))
        : p.every(x => MENUS[id].includes(x));
      if (p.length !== n || new Set(p).size !== n || !okMenu) errs.push(`${id}: needs exactly ${n} distinct promises (${id === "president" ? "2 of treaty, church, elections, mine; with generosity a 3rd from any menu, listed last" : MENUS[id].join(", ")})`);
      for (const [a, b] of RIVALS) if (p.includes(a) && p.includes(b) && !(id === "president" && b === "amnesty") && !(a === "elections" && game.rivalEM === false) && !(b === "church" && game.rivalTC === false)) errs.push(`${id}: can't promise both ${a} and ${b}`); // live5 (A): the President may write Treaty + Amnesty (Karst is furious). iter9 (R2): Treaty and Church lands are rivals
    }
  }
  if (W && game.env?.[W] && !ORDER.includes(game.env[W].wrenBack)) errs.push(`${W} is Wren: needs wrenBack`);
  return errs;
}

function resolve(game) {
  const errs = validate(game);
  if (errs.length) throw new Error("Invalid game:\n" + errs.join("\n"));
  const E = game.env, W = game.wren, log = [];
  const say = (step, s) => log.push(`[${step}] ${s}`);
  const N = id => ROLES[id].n;
  const st = {};
  for (const id of IDS) st[id] = { wined: false, prot: false, arrested: false, killed: false };
  const out = id => st[id].arrested || st[id].killed;
  const acts = (id, a) => E[id].act === a && !st[id].wined && !out(id);
  let unmasked = false, hidden = false, namedWren = false;

  // 1. Wine
  if (acts("pim", "wine")) { st[E.pim.target].wined = true; say("wine", `Pim spills wine on ${N(E.pim.target)}: their action fails.`); }
  // 2. Protection
  if (acts("archbishop", "sanctuary")) { st[E.archbishop.target].prot = true; say("protect", `Sanctuary for ${N(E.archbishop.target)}.`); }
  if (acts("ambassador", "extract")) { st[E.ambassador.target].prot = true; say("protect", `The Ambassador shelters ${N(E.ambassador.target)}.`); }
  if (acts("speaker", "bodyguard")) { st.speaker.prot = true; say("protect", `The Speaker surrounds herself with bodyguards.`); }
  if (acts(W, "hide")) { hidden = true; say("protect", `Somewhere, Wren goes to ground.`); }
  // 3. Accusation
  if (acts("archbishop", "accuse")) {
    const t = E.archbishop.target;
    if (t === W) namedWren = true;
    if (t === W && !hidden) { unmasked = true; say("accuse", `The Archbishop denounces ${N(t)} as Commander Wren: correct. Wren is unmasked.`); }
    else say("accuse", `The Archbishop denounces ${N(t)} as Commander Wren: ${t === W ? "correct, but Wren had vanished" : "wrong"}.`);
  }
  // 4. Arrests and the March
  const marching = acts("general", "march") && E.general.back === "g";
  if (marching) say("arrest", `The Army marches on the Palace. The Guard stands down.`);
  const arrests = [];
  if (acts("president", "decree")) {
    if (marching) say("arrest", `The President's Decree fails: the Guard won't move against the Army.`);
    else arrests.push(["The Guard", E.president.target]);
  }
  if (acts("director", "arrest")) arrests.push(["The Grey House", E.director.target]);
  for (const [src, t] of arrests) {
    if (st[t].prot || (t === W && hidden)) say("arrest", `${src} comes for ${N(t)}, but they are protected.`);
    else { st[t].arrested = true; say("arrest", `${src} arrests ${N(t)}.`); }
  }
  // 5. Knife
  if (acts(W, "strike")) {
    const t = E[W].target;
    if (st[t].prot) say("knife", `An attempt on ${N(t)} fails.`);
    else { st[t].killed = true; say("knife", `${N(t)} is killed. Nobody saw who did it.`); }
  }
  const presDead = st.president.killed;
  if (presDead) say("knife", `The President is dead. The mountains rise: the Front's fighters count double tonight.`);
  // 6. Press
  const published = new Set();
  const radio = acts("general", "radio");
  const burned = acts("director", "burn") ? E.director.target : null;
  const pubs = [];
  if (acts("speaker", "leak")) pubs.push(["The Speaker leaks", E.speaker.target, E.speaker.target2]);
  if (acts("ambassador", "expose")) pubs.push(["The Ambassador exposes", E.ambassador.target, E.ambassador.target2]);
  if (acts("pim", "note")) pubs.push(["An unsigned note reaches the press", E.pim.target, E.pim.target2]);
  if (acts("editor", "publish")) pubs.push(["The Morning Bell prints", E.editor.target, E.editor.target2]);
  for (let [src, s, s2] of pubs) {
    if (radio) { say("press", `${src}… but the Army holds the radio. Nothing goes out.`); continue; }
    // live5 (D): a fallback secret is used if the first is burned or already out
    if ((s === burned || published.has(s)) && s2 && s2 !== burned && !published.has(s2)) { say("press", `${src}: "${SECRETS[s].t}" is ${s === burned ? "burned" : "already out"}, so the fallback goes instead.`); s = s2; }
    if (s === burned) { say("press", `${src}… but the file has been burned.`); continue; }
    if (published.has(s)) { say("press", `${src} "${SECRETS[s].t}", but it is already out: wasted.`); continue; }
    published.add(s);
    say("press", `${src}: "${SECRETS[s].t}." Consequence: ${SECRETS[s].eff || "none"}.`);
  }
  const pub = s => published.has(s);
  // 7. Senate (soft impeachment: the Guard moves to the Speaker)
  let impeached = false;
  if (presDead) say("senate", `With the President dead, there is nothing to vote on.`);
  else if (game.senate === "old" && acts("kettle", "filibuster")) say("senate", `Kettle filibusters until dawn. No vote.`);
  else { // iter2 (J): 2 yes votes impeach; Filibuster cancels one yes vote instead of the whole vote
    const votes = {};
    for (const id of SENATORS) votes[id] = out(id) || (id === "fane" && pub("mine")) ? "no (absent)" : E[id].vote;
    const fil = game.senate !== "old" && acts("kettle", "filibuster");
    const yes = Math.max(0, Object.values(votes).filter(v => v === "yes").length - (fil ? 1 : 0));
    if (fil) say("senate", `Kettle filibusters: one yes vote is lost in the noise.`);
    const dissolve = acts("president", "dissolve");
    const need = game.senate === "old" ? 3 - (pub("dying") ? 1 : 0) + (dissolve ? 1 : 0) : Math.max(2, 2 + (dissolve ? 1 : 0) - (pub("dying") ? 1 : 0)); // iter4 J-fix: never below 2
    if (dissolve) say("senate", `The President moves to dissolve the Senate: one more yes vote is needed.`);
    impeached = yes >= need;
    say("senate", `Votes: ${Object.entries(votes).map(([k, v]) => `${N(k)} ${v}`).join(", ")}. ${yes} yes, ${need} needed: ${impeached ? "THE PRESIDENT IS IMPEACHED (the Guard goes to the Speaker)" : "impeachment fails"}.`);
  }
  // 8. Count
  const eligible = { p: !out("president"), s: !out("speaker"), g: !out("general"), f: !unmasked && !out(W) };
  const tot = { p: 0, s: 0, g: 0, f: 0 }, parts = { p: [], s: [], g: [], f: [] };
  const add = (pw, v, why) => { if (v) { tot[pw] += v; parts[pw].push(`${why} ${v > 0 ? "+" : ""}${v}`); } };
  const cond = game.conditional !== false;
  const promisesOf = pw => pw === "p" && E.president.act === "generosity" && st.president.wined ? E.president.promises.slice(0, 2) : CLAIMANT[pw] ? E[CLAIMANT[pw]].promises : [];
  const karstFurious = pw => pw === "p" && promisesOf("p").includes("amnesty"); // live5 (A)
  const counts = (id, pw) => !(id === "ambassador" && karstFurious(pw)) && (!cond || !WANTS[id] || !CLAIMANT[pw] || promisesOf(pw).includes(WANTS[id]));
  const noted = new Set();
  const skip = (id, pw) => { if (!noted.has(id)) { noted.add(id); say("count", id === "ambassador" && karstFurious(pw) ? `Karst is furious: the President promised Amnesty, so the Ambassador's support counts for nobody.` : `${N(id)}'s support doesn't count for ${POWERS[pw]}: no ${WANTS[id]} in that envelope.`); } };
  let kettleTo = E.kettle.back;
  if (acts("fane", "debt")) { kettleTo = E.fane.back; say("count", `Madame Fane calls in Kettle's debt: his strength${E.kettle.act === "rally" ? " and Rally" : ""} now count${E.kettle.act === "rally" ? "" : "s"} for ${POWERS[kettleTo]}${E.kettle.back === kettleTo ? " (where he stood anyway)" : ", not " + POWERS[E.kettle.back]}.`); }
  if (marching) { /* the Guard counts for nobody */ }
  else if (impeached) add("s", 2, "the Guard (impeachment)");
  else if (!out("president")) add(E.president.back, 2, N("president"));
  for (const id of IDS) {
    if (id === "president" || out(id)) continue;
    let pw = id === "kettle" ? kettleTo : E[id].back, v = ROLES[id].str;
    if (id === "director" && pub("payroll")) v = 0;
    if (id === "fane" && pub("mine")) v = 0;
    if (id === "ambassador" && pub("husband")) v = 1;
    if (id === "general") v = pub("hollowford") ? 2 : (radio || (marching && game.march !== "old")) ? 3 : 4; // iter4 (M): a marching Army counts 3
    if (pw === "s" && pub("karstmoney") && (id === "kettle" || id === "archbishop")) v = 0;
    if (pw === "g" && pub("hollowford") && (id === "archbishop" || id === "pim")) v = 0;
    if (pw === "g" && pub("daughter") && id === "archbishop") v = 0;
    if (!counts(id, pw)) { skip(id, pw); continue; }
    add(pw, v, N(id));
  }
  const wb = E[W].wrenBack;
  const amnestyFor = wb === "f" || (CLAIMANT[wb] && promisesOf(wb).includes("amnesty"));
  if (!out(W) && !unmasked) {
    if (amnestyFor) add(wb, presDead ? 6 : 3, presDead ? "the Front (the mountains rise)" : "the Front");
    else say("count", `The Front's fighters stay in the mountains: ${POWERS[wb]} promised no amnesty.`);
  }
  if (acts("kettle", "rally") && !pub("debt") && !(kettleTo === "s" && pub("karstmoney")) && counts("kettle", kettleTo)) add(kettleTo, 2, "Rally");
  if (acts("fane", "fund") && !pub("mine") && counts("fane", E.fane.back)) add(E.fane.back, 2, "Fund");
  if (acts("editor", "broadcast") && !pub("bell")) add(E.editor.back, 2, "Broadcast");
  for (const pw of ORDER) if (!eligible[pw] && tot[pw]) { parts[pw].push(`can't rule (was ${tot[pw]})`); tot[pw] = 0; }
  // 9. Dawn
  let ruler = null, best = 0, civilWar = false;
  for (const pw of ORDER) if (eligible[pw] && tot[pw] > best) { best = tot[pw]; ruler = pw; }
  if (presDead && ruler && ORDER.filter(pw => eligible[pw] && tot[pw] === best).length > 1) { civilWar = true; ruler = null; }
  const presP = E.president.act === "generosity" && st.president.wined ? E.president.promises.slice(0, 2) : E.president.promises;
  const promised = ruler === "p" ? presP : ruler === "s" ? E.speaker.promises : ruler === "g" ? E.general.promises : ruler === "f" ? ["amnesty"] : [];
  say("dawn", civilWar ? `A tie at the top with the President dead: civil war. Nobody rules.` : ruler ? `${POWERS[ruler]} rules, with ${best}. In force: ${promised.join(", ") || "nothing"}.` : "Nobody can rule. Chaos.");
  // 10. Fates
  const P = p => promised.includes(p);
  const behind = id => ruler && E[id].back === ruler && !out(id);
  const win = {
    president: ruler === "p", speaker: ruler === "s", general: ruler === "g",
    ambassador: P("treaty") && !P("amnesty") && behind("ambassador"), // live5 (A): Karst never accepts Amnesty
    archbishop: behind("archbishop") && (P("church") || namedWren), // live5 (B)
    fane: P("mine") && behind("fane"),
    kettle: P("elections") && behind("kettle"),
    editor: !behind("director") && published.size > 0 && !out("editor"),
    director: behind("director") && ruler !== "s" && !pub("payroll"),
    pim: (pub("hollowford") || out("general")) && ruler !== "g" && !st.pim.arrested, // live4 (P1): never while the General rules
  };
  win[W] = (ruler === "f" || (ruler && P("amnesty") && wb === ruler)) && !unmasked && !namedWren && !out(W);
  for (const id of IDS) if (st[id].killed) win[id] = false;
  return { ruler, best, totals: tot, parts, impeached, civilWar, published: [...published], win, log, status: st, unmasked, promised };
}

function report(game) {
  const r = resolve(game);
  const out = [...r.log, "", "Totals:"];
  for (const pw of ORDER) out.push(`  ${POWERS[pw].padEnd(14)} ${String(r.totals[pw]).padStart(2)}   ${r.parts[pw].join(", ")}`);
  out.push("", "Fates:");
  for (const id of IDS) out.push(`  ${(ROLES[id].n + (id === game.wren ? " (Wren)" : "")).padEnd(30)} ${r.win[id] ? "WINS" : "loses"}`);
  return out.join("\n");
}

module.exports = { MENUS, ROLES, IDS, COVERS, SENATORS, POWERS, ORDER, PLEDGES, RIVALS, ACTIONS, SECRETS, FACTS, FILES, OWN, START_FILES, TARGET, PUBLISH, promiseCount, validate, resolve, report };
if (require.main === module) {
  const fs = require("fs");
  try { console.log(report(JSON.parse(fs.readFileSync(process.argv[2], "utf8")))); }
  catch (e) { console.error(e.message); process.exit(1); }
}
