// The Winter Ball v3: resolution engine. Implements design/08-winter-ball-v3-rules.md exactly.
// Usage: node engine.js game.json   (or require() it and call resolve(game))
// game = { wren: "kettle"|"editor"|"pim", env: { <roleId>: envelope } }
// envelope = { back:"p"|"s"|"g"|"k"|"f", act:"<id>", target:"<roleId|secretId|power>",
//              vote:"yes"|"no", promises:["treaty",...], wren:{ back, act, target } }

const ROLES = {
  president:  { n: "President Dimas",   str: 2, claim: "p" },
  speaker:    { n: "Speaker Orsen",     str: 2, claim: "s", senate: true },
  kettle:     { n: "Senator Kettle",    str: 1, senate: true, cover: true },
  general:    { n: "General Varro",     str: 4, claim: "g" },
  ambassador: { n: "Ambassador Szandt", str: 3, claim: "k" },
  archbishop: { n: "Archbishop Casimir",str: 2, senate: true },
  fane:       { n: "Madame Fane",       str: 1, senate: true },
  editor:     { n: "Editor Lusk",       str: 1, cover: true },
  director:   { n: "Director Halloran", str: 2 },
  pim:        { n: "Pim",               str: 1, cover: true },
};
const POWERS = { p: "the President", s: "the Speaker", g: "the General", k: "Karst", f: "the Front" };
const ORDER = ["p", "s", "g", "k", "f"];
const PLEDGES = ["treaty", "amnesty", "elections", "mine", "church"];
const ACTIONS = {
  president: ["generosity", "decree", "dissolve"],
  speaker: ["whip", "leak"],
  kettle: ["rally", "filibuster", "accuse"],
  general: ["march", "radio", "bridge"],
  ambassador: ["invade", "extract", "expose"],
  archbishop: ["sanctuary", "excommunicate"],
  fane: ["fund", "buyvote", "flee"],
  editor: ["publish", "broadcast"],
  director: ["arrest", "burn"],
  pim: ["wine", "door"],
  wren: ["strike", "hide"],
};
const SECRETS = {
  dying:   { t: "The President is dying", eff: "Impeachment needs only 2 yes votes" },
  karstmoney: { t: "The Speaker took Karst money", eff: "Kettle's and the Archbishop's strength can't go to the Speaker" },
  hollowford: { t: "The General gave the order at Hollow Ford", eff: "The Army splits: the General's own strength is 2; the Archbishop's, Pim's and the Front's can't go to him" },
  payroll: { t: "The Director is on Karst's payroll", eff: "The Director's strength counts for Karst" },
  mine:    { t: "The mine collapse cover-up", eff: "Fane's strength and vote count 0" },
  debt:    { t: "Kettle owes Fane everything", eff: "Kettle's Rally fails" },
  daughter:{ t: "The Archbishop's daughter in Karst", eff: null },
  husband: { t: "The Ambassador's husband at the Observatory", eff: null },
  brother: { t: "Pim's brother died at Hollow Ford", eff: null },
};
// Starting secrets in each app (own secret listed first).
const START_SECRETS = {
  president: ["dying", "daughter"], speaker: ["karstmoney", "mine"], kettle: ["debt", "mine"],
  general: ["hollowford", "brother"], ambassador: ["payroll"], archbishop: ["daughter", "dying"],
  fane: ["mine", "debt"], editor: ["dying", "husband"], director: ["payroll", "hollowford", "karstmoney"],
  pim: ["brother", "husband"],
};

function validate(game) {
  const errs = [];
  if (!["kettle", "editor", "pim"].includes(game.wren)) errs.push("wren must be kettle, editor or pim");
  for (const id of Object.keys(ROLES)) {
    const e = game.env[id];
    if (!e) { errs.push(`missing envelope: ${id}`); continue; }
    if (!ORDER.includes(e.back)) errs.push(`${id}: bad back ${e.back}`);
    if (!ACTIONS[id].includes(e.act)) errs.push(`${id}: bad action ${e.act}`);
    if (ROLES[id].senate && !["yes", "no"].includes(e.vote)) errs.push(`${id}: needs vote`);
    if (["p", "s", "g"].includes(ROLES[id].claim)) {
      const want = id === "president" && e.act === "generosity" ? 3 : id === "president" && e.act === "dissolve" ? 1 : 2;
      if (!Array.isArray(e.promises) || e.promises.length !== want || e.promises.some(p => !PLEDGES.includes(p)) || new Set(e.promises).size !== want)
        errs.push(`${id}: needs exactly ${want} distinct promises`);
    }
  }
  const w = game.env[game.wren]?.wren;
  if (!w || !ORDER.includes(w.back) || !ACTIONS.wren.includes(w.act)) errs.push("wren line missing or bad");
  return errs;
}

function resolve(game) {
  const errs = validate(game);
  if (errs.length) throw new Error("Invalid game:\n" + errs.join("\n"));
  const E = game.env, W = game.wren, log = [];
  const say = (step, s) => log.push(`[${step}] ${s}`);
  const st = {};
  for (const id of Object.keys(ROLES)) st[id] = { wined: false, prot: false, arrested: false, killed: false, fled: false };
  let wrenLine = { ...E[W].wren, on: true }, unmasked = false, hidden = false;
  const active = id => !st[id].arrested && !st[id].killed;
  const can = id => active(id) && !st[id].wined; // may still act
  const N = id => ROLES[id].n;

  // 1. Wine
  if (E.pim.act === "wine" && E.pim.target) {
    st[E.pim.target].wined = true;
    if (E.pim.target === W) wrenLine.on = false;
    say("wine", `Pim spills wine on ${N(E.pim.target)}: all their actions fail.`);
  }
  // 2. Protection
  if (can("archbishop") && E.archbishop.act === "sanctuary") { st[E.archbishop.target].prot = true; say("protect", `Sanctuary for ${N(E.archbishop.target)}.`); }
  if (can("ambassador") && E.ambassador.act === "extract") { st[E.ambassador.target].prot = true; say("protect", `The Ambassador extracts ${N(E.ambassador.target)}.`); }
  if (can("fane") && E.fane.act === "flee") { st.fane.prot = true; st.fane.fled = true; say("protect", `Madame Fane flees by ship.`); }
  if (wrenLine.on && wrenLine.act === "hide") { hidden = true; say("protect", `Wren hides.`); }
  // 3. Accusation
  if (can("kettle") && E.kettle.act === "accuse") {
    const t = E.kettle.target;
    if (t === W && !hidden) { unmasked = true; wrenLine.on = false; say("accuse", `Kettle accuses ${N(t)}: correct. Wren is unmasked.`); }
    else say("accuse", `Kettle accuses ${N(t)}: ${t === W ? "correct, but Wren was hidden" : "wrong"}.`);
  }
  // 4. Arrests (simultaneous)
  const arrests = [];
  if (can("president") && E.president.act === "decree") {
    if (E.general.back === "p") arrests.push(["President's Decree", E.president.target]);
    else say("arrest", `The President's Decree fails: the General isn't standing behind him.`);
  }
  if (can("director") && E.director.act === "arrest") arrests.push(["Director's Arrest", E.director.target]);
  for (const [src, t] of arrests) {
    if (st[t].prot || (t === W && hidden)) say("arrest", `${src} on ${N(t)} fails: protected.`);
    else { st[t].arrested = true; say("arrest", `${src}: ${N(t)} is arrested.`); }
  }
  if (E.pim.act === "door" && can("pim") && E.pim.target && st[E.pim.target].arrested) {
    st[E.pim.target].arrested = false; say("arrest", `Pim opens a door: ${N(E.pim.target)} escapes.`);
  }
  if (st[W].arrested) wrenLine.on = false;
  // 5. Knife
  if (wrenLine.on && wrenLine.act === "strike" && !st[W].wined) {
    const t = wrenLine.target;
    if (st[t].prot) say("knife", `An attempt on ${N(t)} fails.`);
    else { st[t].killed = true; say("knife", `${N(t)} is killed. The reveal doesn't say by whom.`); }
    if (st[W].killed) wrenLine.on = false;
  }
  // 6. Press
  const published = new Set();
  const radio = can("general") && E.general.act === "radio";
  const burned = can("director") && E.director.act === "burn" ? E.director.target : null;
  const pubs = [];
  if (can("speaker") && E.speaker.act === "leak") pubs.push(["Speaker's leak", E.speaker.target]);
  if (can("ambassador") && E.ambassador.act === "expose") pubs.push(["Ambassador's exposé", E.ambassador.target]);
  if (!st.editor.wined && E.editor.act === "publish") pubs.push(["Morning Bell", E.editor.target]);
  for (const [src, s] of pubs) {
    if (radio) { say("press", `${src} doesn't go out: the General holds the radio.`); continue; }
    if (s === burned) { say("press", `${src} fails: that file was burned.`); continue; }
    published.add(s);
    say("press", `${src}: "${SECRETS[s].t}." Consequence: ${SECRETS[s].eff || "none"}.`);
  }
  const pub = s => published.has(s);
  // 7. Senate
  let impeached = false;
  const senators = ["speaker", "kettle", "archbishop", "fane"];
  if (can("president") && E.president.act === "dissolve") say("senate", `The President dissolved the Senate: no vote.`);
  else if (can("kettle") && E.kettle.act === "filibuster") say("senate", `Kettle filibusters: no vote.`);
  else {
    const votes = {};
    for (const id of senators) {
      if (!active(id) || st[id].fled || (id === "fane" && pub("mine"))) continue;
      votes[id] = E[id].vote;
    }
    const whipT = can("speaker") && E.speaker.act === "whip" ? E.speaker.target : null;
    const buyT = can("fane") && !st.fane.fled && E.fane.act === "buyvote" && !pub("mine") ? E.fane.target : null;
    if (whipT && whipT === buyT) say("senate", `Whip and bought vote collide on ${N(whipT)}: neither works.`);
    else {
      if (whipT && whipT in votes) votes[whipT] = "yes";
      if (buyT && buyT in votes && "fane" in votes) votes[buyT] = votes.fane;
    }
    const yes = Object.values(votes).filter(v => v === "yes").length;
    const need = pub("dying") ? 2 : 3;
    impeached = yes >= need;
    say("senate", `Votes: ${Object.entries(votes).map(([k, v]) => `${N(k)} ${v}`).join(", ")}. ${yes} yes, ${need} needed: ${impeached ? "the President is impeached" : "impeachment fails"}.`);
  }
  // 8. Count
  const eligible = {
    p: active("president") && !impeached, s: active("speaker"), g: active("general"),
    k: active("ambassador"), f: wrenLine.on && !unmasked && active(W),
  };
  const tot = { p: 0, s: 0, g: 0, k: 0, f: 0 }, parts = { p: [], s: [], g: [], k: [], f: [] };
  const add = (pw, v, why) => { if (v) { tot[pw] += v; parts[pw].push(`${why} ${v > 0 ? "+" : ""}${v}`); } };
  for (const id of Object.keys(ROLES)) {
    if (!active(id) || st[id].fled) continue;
    let pw = E[id].back, v = ROLES[id].str;
    if (id === "director" && pub("payroll")) pw = "k";
    if (id === "fane" && pub("mine")) v = 0;
    if (pw === "s" && pub("karstmoney") && (id === "kettle" || id === "archbishop")) v = 0;
    if (pw === "g" && pub("hollowford") && (id === "archbishop" || id === "pim")) v = 0;
    if (id === "general" && pub("hollowford")) v = 2;
    if (id === "president") {
      if (impeached) { pw = "s"; }
      else if (E.general.act === "march" && can("general") && E.general.back === "g") { v = 0; say("count", `The Army marches: the Guard won't fight.`); }
    }
    add(pw, v, N(id));
  }
  if (wrenLine.on) {
    const pw = wrenLine.back;
    if (!(pw === "g" && pub("hollowford"))) add(pw, 3, "the Front");
  }
  if (can("kettle") && E.kettle.act === "rally" && !pub("debt")) add(E.kettle.back, 2, "Rally");
  if (can("fane") && E.fane.act === "fund" && !(pub("mine"))) add(E.fane.back, 2, "Fund");
  if (can("editor") && E.editor.act === "broadcast") add(E.editor.back, 2, "Broadcast");
  if (can("archbishop") && E.archbishop.act === "excommunicate") add(E.archbishop.target, -2, "Excommunication");
  if (can("ambassador") && E.ambassador.act === "invade") {
    const treaty = ["president", "speaker", "general"].some(id => active(id) && E[id].promises.includes("treaty"));
    if (treaty) say("count", `Karst's invasion is called off: someone promised the Treaty.`);
    else if (E.ambassador.back === "k") { add("k", 3, "Invasion"); say("count", `Karst invades.`); }
  }
  if (can("general") && E.general.act === "bridge") { parts.k.push(`bridge closed (was ${tot.k})`); tot.k = 0; say("count", `The bridge is closed: Karst counts 0.`); }
  for (const pw of ORDER) {
    tot[pw] = Math.max(0, tot[pw]);
    if (!eligible[pw] && tot[pw]) { parts[pw].push(`can't rule (was ${tot[pw]})`); tot[pw] = 0; }
  }
  // 9. Dawn
  let ruler = null, best = 0;
  for (const pw of ORDER) if (eligible[pw] && tot[pw] > best) { best = tot[pw]; ruler = pw; }
  const promised = ruler === "p" ? E.president.promises : ruler === "s" ? E.speaker.promises : ruler === "g" ? E.general.promises
    : ruler === "k" ? ["treaty"] : ruler === "f" ? ["amnesty"] : [];
  say("dawn", ruler ? `${POWERS[ruler]} rules, with ${best}. Promises in force: ${promised.join(", ") || "none"}.` : "Nobody can rule. Chaos.");
  // 10. Fates
  const P = p => promised.includes(p);
  const effectful = [...published].some(s => SECRETS[s].eff);
  const win = {
    president: ruler === "p", speaker: ruler === "s", general: ruler === "g",
    ambassador: ruler === "k" || P("treaty"),
    archbishop: P("church") && ruler !== "f",
    fane: P("mine"),
    kettle: P("elections") && !st.kettle.arrested,
    editor: effectful && ruler !== "g",
    director: E.director.back === ruler && !pub("payroll"),
    pim: pub("hollowford") && !st.pim.arrested,
  };
  win[W] = (ruler === "f" || P("amnesty")) && !unmasked && !st[W].arrested && !st[W].killed;
  for (const id of Object.keys(ROLES)) if (st[id].killed) win[id] = false;
  return { ruler, totals: tot, parts, impeached, published: [...published], win, log, status: st, unmasked };
}

function report(game) {
  const r = resolve(game);
  const out = [...r.log, "", "Totals:"];
  for (const pw of ORDER) out.push(`  ${POWERS[pw].padEnd(14)} ${String(r.totals[pw]).padStart(2)}   ${r.parts[pw].join(", ")}`);
  out.push("", "Fates:");
  for (const id of Object.keys(ROLES)) out.push(`  ${(ROLES[id].n + (id === game.wren ? " (Wren)" : "")).padEnd(28)} ${r.win[id] ? "WINS" : "loses"}`);
  return out.join("\n");
}

module.exports = { ROLES, POWERS, ORDER, PLEDGES, ACTIONS, SECRETS, START_SECRETS, validate, resolve, report };
if (require.main === module) {
  const fs = require("fs");
  console.log(report(JSON.parse(fs.readFileSync(process.argv[2], "utf8"))));
}
