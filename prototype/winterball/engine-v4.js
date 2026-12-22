// The Winter Ball v4: resolution engine. Implements design/09-winter-ball-v4-rules.md exactly.
// Usage: node engine.js game.json   (or require() it and call resolve(game))
// game = { wren: "kettle"|"fane"|"editor"|"pim", env: { <roleId>: envelope } }
// envelope = { back:"p"|"s"|"g"|"k"|"f", act:"<id>", target:"<roleId|secretId|power>",
//              vote:"yes"|"no" (senators), promises:[...] (president/speaker/general),
//              wrenBack:"p"|... (Wren's cover only: where the Front's 3 go) }
// Wren's cover may use "strike" or "hide" as its act instead of one of its own actions.

const ROLES = {
  president:  { n: "President Dimas",    str: 2, claim: "p" },
  speaker:    { n: "Speaker Orsen",      str: 2, claim: "s", senate: true },
  kettle:     { n: "Senator Kettle",     str: 1, senate: true, cover: true },
  general:    { n: "General Varro",      str: 4, claim: "g" },
  ambassador: { n: "Ambassador Szandt",  str: 3, claim: "k" },
  archbishop: { n: "Archbishop Casimir", str: 2, senate: true },
  fane:       { n: "Madame Fane",        str: 1, senate: true, cover: true },
  editor:     { n: "Editor Lusk",        str: 1, cover: true },
  director:   { n: "Director Halloran",  str: 2 },
  pim:        { n: "Pim",                str: 1, cover: true },
};
const IDS = Object.keys(ROLES);
const COVERS = IDS.filter(id => ROLES[id].cover);
const SENATORS = IDS.filter(id => ROLES[id].senate);
const POWERS = { p: "the President", s: "the Speaker", g: "the General", k: "Karst", f: "the Front" };
const ORDER = ["p", "s", "g", "k", "f"];
const PLEDGES = ["treaty", "amnesty", "elections", "mine", "church"];
const RIVALS = [["treaty", "amnesty"], ["mine", "church"]];
const ACTIONS = {
  president: ["generosity", "decree", "dissolve"],
  speaker: ["whip", "leak"],
  kettle: ["rally", "filibuster", "accuse"],
  general: ["march", "radio", "bridge"],
  ambassador: ["invade", "extract", "expose"],
  archbishop: ["sanctuary", "excommunicate"],
  fane: ["fund", "buyvote", "debt"],
  editor: ["publish", "broadcast"],
  director: ["arrest", "burn"],
  pim: ["wine", "door"],
  wren: ["strike", "hide"],
};
const SECRETS = {
  dying:      { t: "The President is dying", about: "president", eff: "Impeachment needs only 3 votes" },
  karstmoney: { t: "The Speaker took Karst money", about: "speaker", eff: "Kettle's and the Archbishop's strength (and Rally) can't go to the Speaker" },
  hollowford: { t: "The General gave the order at Hollow Ford", about: "general", eff: "The Army counts 2; the Archbishop's, Pim's and the Front's strength can't go to the General" },
  payroll:    { t: "The Director is on Karst's payroll", about: "director", eff: "The Director's strength counts for Karst" },
  mine:       { t: "The mine collapse cover-up", about: "fane", eff: "Fane's strength, Fund and vote count 0" },
  debt:       { t: "Kettle owes Fane everything", about: "kettle", eff: "Kettle's Rally fails" },
  daughter:   { t: "The Archbishop's daughter in Karst", about: "archbishop", eff: null },
  husband:    { t: "The Ambassador's husband at the Observatory", about: "ambassador", eff: null },
  brother:    { t: "Pim's brother died at Hollow Ford", about: "pim", eff: null },
};
const START_SECRETS = {
  president: ["dying", "daughter"], speaker: ["karstmoney", "mine"], kettle: ["debt", "mine"],
  general: ["hollowford", "brother"], ambassador: ["husband", "payroll"], archbishop: ["daughter", "dying"],
  fane: ["mine", "debt"], editor: ["dying", "husband"], director: ["payroll", "hollowford", "karstmoney"],
  pim: ["brother", "husband"],
};
const TARGET = { // what each targeted action expects
  decree: "guest", arrest: "guest", wine: "guest", door: "guest", extract: "guest", sanctuary: "guest",
  accuse: "guest", strike: "guest", whip: "senator", buyvote: "senator", excommunicate: "power",
  leak: "secret", expose: "secret", publish: "secret", burn: "secret",
};

function promiseCount(id, e) {
  if (id !== "president") return 2;
  return e.act === "generosity" ? 3 : e.act === "dissolve" ? 1 : 2;
}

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
    if (tt === "senator" && (!SENATORS.includes(e.target) || e.target === id)) errs.push(`${id}: ${e.act} needs another senator`);
    if (tt === "power" && !ORDER.includes(e.target)) errs.push(`${id}: ${e.act} needs a power (p/s/g/k/f)`);
    if (tt === "secret" && !SECRETS[e.target]) errs.push(`${id}: ${e.act} needs a secret id`);
    if (["strike", "decree", "arrest", "accuse"].includes(e.act) && e.target === id) errs.push(`${id}: can't ${e.act} yourself`);
    if (ROLES[id].senate && !["yes", "no"].includes(e.vote)) errs.push(`${id}: needs a vote`);
    if (["p", "s", "g"].includes(ROLES[id].claim)) {
      const n = promiseCount(id, e), p = e.promises || [];
      if (p.length !== n || new Set(p).size !== n || p.some(x => !PLEDGES.includes(x))) errs.push(`${id}: needs exactly ${n} distinct promises`);
      for (const [a, b] of RIVALS) if (p.includes(a) && p.includes(b)) errs.push(`${id}: can't promise both ${a} and ${b}`);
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
  const out = id => st[id].arrested || st[id].killed;      // envelope void
  const acts = (id, a) => E[id].act === a && !st[id].wined && !out(id);
  let unmasked = false, hidden = false;

  // 1. Wine
  if (acts("pim", "wine")) { st[E.pim.target].wined = true; say("wine", `Pim spills wine on ${N(E.pim.target)}: their action fails.`); }
  // 2. Protection
  if (acts("archbishop", "sanctuary")) { st[E.archbishop.target].prot = true; say("protect", `Sanctuary for ${N(E.archbishop.target)}.`); }
  if (acts("ambassador", "extract")) { st[E.ambassador.target].prot = true; say("protect", `The Ambassador extracts ${N(E.ambassador.target)}.`); }
  if (acts(W, "hide")) { hidden = true; say("protect", `Somewhere, Wren hides.`); }
  // 3. Accusation
  if (acts("kettle", "accuse")) {
    const t = E.kettle.target;
    if (t === W && !hidden) { unmasked = true; say("accuse", `Kettle accuses ${N(t)}: correct. Wren is unmasked.`); }
    else say("accuse", `Kettle accuses ${N(t)}: ${t === W ? "but Wren had vanished" : "wrong"}.`);
  }
  // 4. Arrests (simultaneous)
  const arrests = [];
  if (acts("president", "decree")) {
    if (acts("general", "march") && E.general.back === "g") say("arrest", `The President's Decree fails: the Guard won't move against the marching Army.`);
    else arrests.push(["The Guard", E.president.target]);
  }
  if (acts("director", "arrest")) arrests.push(["The Grey House", E.director.target]);
  for (const [src, t] of arrests) {
    if (st[t].prot || (t === W && hidden)) say("arrest", `${src} comes for ${N(t)}, but they are protected.`);
    else { st[t].arrested = true; say("arrest", `${src} arrests ${N(t)}.`); }
  }
  if (acts("pim", "door") && st[E.pim.target].arrested) { st[E.pim.target].arrested = false; say("arrest", `A door is left open: ${N(E.pim.target)} escapes.`); }
  // 5. Knife
  if (acts(W, "strike")) {
    const t = E[W].target;
    if (st[t].prot) say("knife", `An attempt on ${N(t)} fails.`);
    else { st[t].killed = true; say("knife", `${N(t)} is killed. Nobody saw who did it.`); }
  }
  // 6. Press
  const published = new Set();
  const radio = acts("general", "radio");
  const burned = acts("director", "burn") ? E.director.target : null;
  const pubs = [];
  if (acts("speaker", "leak")) pubs.push(["The Speaker leaks", E.speaker.target]);
  if (acts("ambassador", "expose")) pubs.push(["The Ambassador exposes", E.ambassador.target]);
  if (E.editor.act === "publish" && !st.editor.wined) pubs.push(["The Morning Bell prints", E.editor.target]);
  for (const [src, s] of pubs) {
    if (radio) { say("press", `${src}… but the Army holds the radio. Nothing goes out.`); continue; }
    if (s === burned) { say("press", `${src}… but the file has been burned.`); continue; }
    if (published.has(s)) continue;
    published.add(s);
    say("press", `${src}: "${SECRETS[s].t}." Consequence: ${SECRETS[s].eff || "none"}.`);
  }
  const pub = s => published.has(s);
  // 7. Senate
  let impeached = false;
  if (acts("president", "dissolve")) say("senate", `The President has dissolved the Senate. No vote.`);
  else if (acts("kettle", "filibuster")) say("senate", `Kettle filibusters until dawn. No vote.`);
  else {
    const votes = {};
    for (const id of SENATORS) if (!out(id) && !(id === "fane" && pub("mine"))) votes[id] = E[id].vote;
    const whipT = acts("speaker", "whip") ? E.speaker.target : null;
    const buyT = acts("fane", "buyvote") && !pub("mine") ? E.fane.target : null;
    if (whipT && whipT === buyT) say("senate", `The Speaker and Madame Fane both lean on ${N(whipT)}, who votes as written.`);
    else {
      if (buyT && buyT in votes) votes[buyT] = E.fane.vote;
      if (whipT && whipT in votes) votes[whipT] = "yes";
    }
    const yes = Object.values(votes).filter(v => v === "yes").length;
    const need = pub("dying") ? 3 : 4;
    impeached = yes >= need;
    say("senate", `Votes: ${Object.entries(votes).map(([k, v]) => `${N(k)} ${v}`).join(", ")}. ${yes} yes, ${need} needed: ${impeached ? "THE PRESIDENT IS IMPEACHED" : "impeachment fails"}.`);
  }
  // 8. Count
  const marching = acts("general", "march") && E.general.back === "g";
  const eligible = { p: !out("president") && !impeached, s: !out("speaker"), g: !out("general"), k: !out("ambassador"), f: !unmasked && !out(W) };
  const tot = { p: 0, s: 0, g: 0, k: 0, f: 0 }, parts = { p: [], s: [], g: [], k: [], f: [] };
  const add = (pw, v, why) => { if (v) { tot[pw] += v; parts[pw].push(`${why} ${v > 0 ? "+" : ""}${v}`); } };
  let kettleTo = E.kettle.back;
  if (acts("fane", "debt")) { kettleTo = E.fane.back; say("count", `Madame Fane calls in Kettle's debt.`); }
  // the Guard
  if (marching) say("count", `The Army marches. The Guard won't fight.`);
  else if (impeached) add("s", 2, "the Guard (impeachment)");
  else if (!out("president")) add(E.president.back, 2, N("president"));
  for (const id of IDS) {
    if (id === "president" || out(id)) continue;
    let pw = id === "kettle" ? kettleTo : E[id].back, v = ROLES[id].str;
    if (id === "director" && pub("payroll")) pw = "k";
    if (id === "fane" && pub("mine")) v = 0;
    if (id === "general" && (pub("hollowford") || radio)) v = 2;
    if (pw === "s" && pub("karstmoney") && (id === "kettle" || id === "archbishop")) v = 0;
    if (pw === "g" && pub("hollowford") && (id === "archbishop" || id === "pim")) v = 0;
    add(pw, v, N(id));
  }
  if (!out(W) && !unmasked && !(E[W].wrenBack === "g" && pub("hollowford"))) add(E[W].wrenBack, 3, "the Front");
  if (acts("kettle", "rally") && !pub("debt") && !(kettleTo === "s" && pub("karstmoney"))) add(kettleTo, 2, "Rally");
  if (acts("fane", "fund") && !pub("mine")) add(E.fane.back, 2, "Fund");
  if (acts("editor", "broadcast")) add(E.editor.back, 2, "Broadcast");
  if (acts("ambassador", "invade") && E.ambassador.back === "k") { add("k", 3, "Invasion"); say("count", `Karst's divisions cross the river.`); }
  if (acts("archbishop", "excommunicate")) add(E.archbishop.target, -2, "Excommunication");
  if (acts("general", "bridge")) { if (tot.k) parts.k.push(`bridge closed (was ${tot.k})`); tot.k = 0; say("count", `The Army closes the Iron Bridge: Karst counts 0.`); }
  for (const pw of ORDER) {
    tot[pw] = Math.max(0, tot[pw]);
    if (!eligible[pw] && tot[pw]) { parts[pw].push(`can't rule (was ${tot[pw]})`); tot[pw] = 0; }
  }
  // 9. Dawn
  let ruler = null, best = 0;
  for (const pw of ORDER) if (eligible[pw] && tot[pw] > best) { best = tot[pw]; ruler = pw; }
  const promised = ruler === "p" ? E.president.promises : ruler === "s" ? E.speaker.promises : ruler === "g" ? E.general.promises
    : ruler === "k" ? ["treaty"] : ruler === "f" ? ["amnesty"] : [];
  say("dawn", ruler ? `${POWERS[ruler]} rules, with ${best}. In force: ${promised.join(", ") || "nothing"}.` : "Nobody can rule. Chaos.");
  // 10. Fates
  const P = p => promised.includes(p);
  const effectful = [...published].some(s => SECRETS[s].eff);
  const win = {
    president: ruler === "p", speaker: ruler === "s", general: ruler === "g",
    ambassador: ruler === "k" || (P("treaty") && E.ambassador.back === ruler && !out("ambassador")),
    archbishop: P("church") && ruler !== "f",
    fane: P("mine"),
    kettle: (P("elections") && !st.kettle.arrested) || (unmasked && E.kettle.act === "accuse"),
    editor: effectful && ruler !== "g",
    director: E.director.back === ruler && !out("director") && !pub("payroll"),
    pim: pub("hollowford") && !st.pim.arrested,
  };
  win[W] = (ruler === "f" || P("amnesty")) && !unmasked && !out(W);
  for (const id of IDS) if (st[id].killed) win[id] = false;
  return { ruler, best, totals: tot, parts, impeached, published: [...published], win, log, status: st, unmasked, promised };
}

function report(game) {
  const r = resolve(game);
  const out = [...r.log, "", "Totals:"];
  for (const pw of ORDER) out.push(`  ${POWERS[pw].padEnd(14)} ${String(r.totals[pw]).padStart(2)}   ${r.parts[pw].join(", ")}`);
  out.push("", "Fates:");
  for (const id of IDS) out.push(`  ${(ROLES[id].n + (id === game.wren ? " (Wren)" : "")).padEnd(30)} ${r.win[id] ? "WINS" : "loses"}`);
  return out.join("\n");
}

module.exports = { ROLES, IDS, COVERS, SENATORS, POWERS, ORDER, PLEDGES, RIVALS, ACTIONS, SECRETS, START_SECRETS, TARGET, promiseCount, validate, resolve, report };
if (require.main === module) {
  const fs = require("fs");
  try { console.log(report(JSON.parse(fs.readFileSync(process.argv[2], "utf8")))); }
  catch (e) { console.error(e.message); process.exit(1); }
}
