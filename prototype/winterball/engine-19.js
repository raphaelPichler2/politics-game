// The Winter Ball v19 (tokens, Forger, Loans; design/19-tokens-forger-loans-spec.md): resolution engine for ANY cast. Copied from engine-18.js (rules 18.6).
// game = { wren, present: [roleIds] (default: all), env: { <present roleId>: envelope }, apps?, forgeries?: { <id>: { t, about, eff: "nobody"|"vote" } }, pledged?: [claims that gave the Front their signed word on Amnesty] }
// Absent roles play their stays-home line (STAY). A claimant's second takes over an empty claimant chair.
// envelope = { back:"p"|"s"|"g"|"f", act, target, target2, vote (senators), promises (claimants or the acting second), wrenBack (Wren) }

const ROLES = {
  president:  { n: "President Dimas",      str: 1, claim: "p", tier: "core" },
  captain:    { n: "Captain Brand",        str: 2, second: "p", tier: "core" },
  speaker:    { n: "Speaker Orsen",        str: 2, claim: "s", senate: true, tier: "core" },
  whip:       { n: "Senator Marsh (Whip)", str: 1, second: "s", senate: true, tier: "core" },
  general:    { n: "General Varro",        str: 3, claim: "g", tier: "core" },
  colonel:    { n: "Colonel Adler",        str: 2, second: "g", tier: "core" },
  ambassador: { n: "Ambassador Szandt",    str: 3, tier: "core" },
  archbishop: { n: "Archbishop Casimir",   str: 2, senate: true, tier: "core" },
  kettle:     { n: "Senator Kettle",       str: 1, senate: true, cover: true, tier: "core" },
  fane:       { n: "Madame Fane",          str: 1, senate: true, cover: true, tier: "core" },
  banker:     { n: "Banker Moll",          str: 2, tier: "core" },
  union:      { n: "Red Mara",             str: 2, cover: true, tier: "core" },
  director:   { n: "Director Halloran",    str: 2, tier: "spoiler" },
  editor:     { n: "Editor Lusk",          str: 1, cover: true, tier: "spoiler" },
  pim:        { n: "Pim",                  str: 1, cover: true, tier: "spoiler" },
  prophet:    { n: "Brother Anselm",       str: 1, tier: "spoiler" },
  archivist:  { n: "Archivist Quill",      str: 1, tier: "flex" },
  vey:        { n: "Vey the spy master",   str: 0, tier: "flex" },
};
const IDS = Object.keys(ROLES);
const COVERS = IDS.filter(id => ROLES[id].cover);
const POWERS = { p: "the President", s: "the Speaker", g: "the Army", f: "the Front" };
const ORDER = ["p", "s", "g", "f"];
const PLEDGES = ["treaty", "church", "elections", "mine", "debts", "wages", "amnesty"];
const RIVALS = [["treaty", "church"], ["elections", "mine"], ["debts", "wages"], ["treaty", "amnesty"]];
const MENUS = {
  p: ["treaty", "elections", "mine", "debts"], // 18-iter2: Church lands only on the Army menu (the Army had no unique pledge)
  s: ["treaty", "amnesty", "elections", "mine", "wages"],
  g: ["elections", "mine", "church", "debts", "wages"],
};
const WANTS = { ambassador: "treaty", archbishop: "church", kettle: "elections", fane: "mine", banker: "debts", union: "wages" };
// first = public, rest = hidden (rumour list)
const ACTIONS = {
  president: ["generosity", "dissolve", "decree"], captain: ["hold", "opengates"],
  speaker: ["leak", "bodyguard"], whip: ["whip", "recount"],
  general: ["march", "radio"], colonel: ["holdline", "baton"],
  ambassador: ["extract", "expose"], archbishop: ["sanctuary", "accuse"],
  kettle: ["rally", "filibuster"], fane: ["fund", "debt"],
  banker: ["loans", "foreclose"], union: ["strike", "barricade"],
  director: ["arrest", "burn"], editor: ["publish", "broadcast"], pim: ["wine", "note"], prophet: ["preach", "miracle"],
  archivist: ["authenticate", "lock"], vey: ["rumour", "bury"],
  wren: ["knife", "hide"],
};
const TARGET = {
  decree: "guest", hold: "guest", arrest: "guest", wine: "guest", extract: "guest", sanctuary: "guest", accuse: "guest", knife: "guest",
  barricade: "guest", foreclose: "guest", whip: "senator", strike: "claimant", rumour: "secret",
  leak: "secret", expose: "secret", publish: "secret", note: "secret", burn: "secret", bury: "secret", authenticate: "secret", lock: "guest", radio: "guest", loans: "three",
};
const PUBLISH = ["leak", "expose", "publish", "note", "rumour"];
const SECRETS = {
  dying:      { t: "The President is dying", about: "president", eff: "Impeachment needs one yes vote fewer" },
  karstmoney: { t: "The Speaker took Karst money", about: "speaker", eff: "Kettle's and the Archbishop's strength can't go to the Speaker" },
  hollowford: { t: "The Army gave the order at Hollow Ford", about: "general", eff: "The General and the Colonel count 1 each; the Archbishop's and Pim's strength can't go to the Army" },
  rosters:    { t: "Captain Brand sold Guard rosters to the Front", about: "captain", eff: "The Captain's strength counts for nobody" },
  forged:     { t: "The Whip forged last year's votes", about: "whip", eff: "The Whip's Whip fails" },
  payroll:    { t: "The Director is on Karst's payroll", about: "director", eff: "The Director's strength counts for nobody" },
  mine:       { t: "The mine collapse cover-up", about: "fane", eff: "Fane's strength, Fund and vote count 0" },
  debt:       { t: "Kettle owes Fane everything", about: "kettle", eff: "Kettle's Rally fails" },
  daughter:   { t: "The Archbishop's daughter in Karst", about: "archbishop", eff: "The Archbishop's strength can't go to the Army" },
  husband:    { t: "The Ambassador's husband at the Observatory", about: "ambassador", eff: "The Ambassador counts only 1" },
  bankkarst:  { t: "Moll's bank financed Karst's guns", about: "banker", eff: "The Banker's strength counts for nobody and her Loans fail" },
  strikefund: { t: "The dockers' strike fund is Karst money", about: "union", eff: "Red Mara's Strike fails" },
  son:        { t: "Brother Anselm is the Archbishop's son", about: "prophet", eff: "Anselm's Preach fails" },
  bell:       { t: "The Morning Bell is secretly paid by Karst", about: "editor", eff: "The Editor's Broadcast fails" },
  archive:    { t: "The Archivist burned the war records", about: "archivist", eff: "The Archivist's strength counts for nobody and his Authenticate fails" },
  brother:    { t: "Pim's brother died at Hollow Ford", about: "pim", eff: null },
};
// Stays-home lines: what an empty chair does.
const STAY = {
  president: { back: "p" }, captain: { back: "p" }, speaker: { back: "s" }, whip: { back: "s" },
  general: { back: "g" }, colonel: { back: "g" },
  ambassador: { back: null }, archbishop: { back: null, vote: "abstain" }, kettle: { back: null, vote: "abstain" }, fane: { back: null, vote: "abstain" },
  banker: { back: null }, union: { back: null }, director: { back: null }, editor: { back: null }, pim: { back: null }, prophet: { back: null },
  archivist: { back: null }, vey: { back: null },
};
const START_FILES = {
  president: ["daughter", "debt"], captain: ["karstmoney", "forged"], speaker: ["mine", "husband"], whip: ["rosters", "bankkarst"],
  general: ["dying", "brother"], colonel: ["strikefund", "son"], ambassador: ["karstmoney", "bell"], archbishop: ["payroll", "archive"],
  kettle: ["mine", "bell"], fane: ["debt", "rosters"], banker: ["dying", "strikefund"], union: ["bankkarst", "forged"],
  director: ["hollowford", "karstmoney"], editor: ["husband", "son"], pim: ["dying", "payroll"], prophet: ["daughter", "archive"],
  archivist: ["husband", "mine"], vey: ["hollowford", "rosters", "son", "archive", "bell"],
};
const promiseCount = act => act === "generosity" ? 4 : 3;
const okPromises = (pw, p, extra) => {
  const n = extra ? 4 : 3;
  if (p.length !== n || new Set(p).size !== n) return false;
  if (!p.slice(0, 3).every(x => MENUS[pw].includes(x)) || !p.every(x => PLEDGES.includes(x))) return false;
  return RIVALS.every(([a, b]) => !(p.includes(a) && p.includes(b)) || (pw === "p" && b === "amnesty"));
};

// Who carries each claim tonight (a second steps in for an empty claimant chair).
// pairs sim v0.1: if a claimant AND their second cancel, the camp vanished (2% of all cancellation pairs). Stand-ins: Director for the Palace, Archbishop for the Senate; the Army has none.
const CHAIN = { p: ["president", "captain", "director"], s: ["speaker", "whip", "archbishop"], g: ["general", "colonel"] };
function claimants(present) {
  const c = {};
  for (const pw of Object.keys(CHAIN)) c[pw] = CHAIN[pw].find(x => present.includes(x)) || null;
  return c;
}

function validate(game) {
  const errs = [], present = game.present || IDS, W = game.wren, C = claimants(present);
  if (!COVERS.includes(W)) errs.push(`wren must be one of ${COVERS.join(", ")}`);
  for (const id of present) {
    const e = game.env?.[id];
    if (!e) { errs.push(`missing envelope: ${id}`); continue; }
    if (!ORDER.includes(e.back)) errs.push(`${id}: bad back "${e.back}"`);
    const allowed = ACTIONS[id].concat(id === W ? ACTIONS.wren : []);
    if (!allowed.includes(e.act)) errs.push(`${id}: action "${e.act}" not allowed (${allowed.join(", ")})`);
    const tt = TARGET[e.act];
    if (tt === "guest" && !IDS.includes(e.target)) errs.push(`${id}: ${e.act} needs a guest target`);
    if (tt === "senator" && !(ROLES[e.target]?.senate && e.target !== id)) errs.push(`${id}: ${e.act} needs another senator`);
    if (tt === "claimant" && !["p", "s", "g"].includes(e.target)) errs.push(`${id}: ${e.act} needs p, s or g`);
    if (tt === "three" && !(Array.isArray(e.targets) && e.targets.length === 3 && new Set(e.targets).size === 3 && e.targets.every(x => IDS.includes(x) && x !== id))) errs.push(`${id}: loans needs 3 different guests (not yourself) in targets`);
    if (tt === "secret" && !SECRETS[e.target] && !game.forgeries?.[e.target]) errs.push(`${id}: ${e.act} needs a secret id`);
    if (PUBLISH.includes(e.act) && game.apps && !(game.apps[id] || []).includes(e.target)) errs.push(`${id}: ${e.target} isn't in their app`);
    if (["knife", "decree", "arrest", "accuse"].includes(e.act) && e.target === id) errs.push(`${id}: can't ${e.act} yourself`);
    if (ROLES[id].senate && !["yes", "no"].includes(e.vote)) errs.push(`${id}: needs a vote`);
    const pw = Object.keys(C).find(k => C[k] === id) || (id === "colonel" && e.act === "baton" ? "g" : null);
    if (pw && !okPromises(pw, e.promises || [], id === "president" && e.act === "generosity")) errs.push(`${id}: needs ${id === "president" && e.act === "generosity" ? 4 : 3} distinct promises from ${MENUS[pw].join(", ")}, no rival pair`);
  }
  if (!present.includes(W)) { /* Wren cancelled: no Front tonight */ }
  else if (!ORDER.includes(game.env?.[W]?.wrenBack)) errs.push(`${W} is Wren: needs wrenBack`);
  return errs;
}

function resolve(game) {
  const errs = validate(game);
  if (errs.length) throw new Error("Invalid game:\n" + errs.join("\n"));
  const present = game.present || IDS, here = id => present.includes(id), W = game.wren, log = [];
  const E = {};
  for (const id of IDS) E[id] = here(id) ? game.env[id] : { ...STAY[id], act: null, absent: true };
  const say = (step, s) => log.push(`[${step}] ${s}`);
  const N = id => ROLES[id].n;
  // pairs sim v0.2: an absent price supporter's people count for the one claimant who promised their pledge (if exactly one did).
  // Without it, the Banker cancelling handed the Speaker +13% (only P and G can promise Debts).
  for (const id of IDS) if (!here(id) && WANTS[id]) {
    const who = ["p", "s", "g"].filter(pw => { const c = claimants(present)[pw]; return c && (game.env[c].promises || []).includes(WANTS[id]); });
    if (who.length === 1) E[id].back = who[0];
  }
  // pairs sim v0.3: an absent claimant or second counts for their camp, unless the camp is down to its stand-in (Director/Archbishop):
  // then their people go home (otherwise the Director ruled the Palace 50% of the time).
  { const C0 = claimants(present); for (const id of IDS) { const camp = ROLES[id].claim || ROLES[id].second; if (camp && !here(id) && CHAIN[camp].indexOf(C0[camp]) >= 2) E[id].back = null; } }
  for (const id of IDS) if (!here(id)) say("absent", `${N(id)} stays home: ${E[id].back ? "counts for " + POWERS[E[id].back] : "counts for nobody"}.`);
  const st = {};
  for (const id of IDS) st[id] = { wined: false, prot: false, arrested: false, killed: false };
  const out = id => !here(id) || st[id].arrested || st[id].killed;
  const acts = (id, a) => here(id) && E[id].act === a && !st[id].wined && !st[id].arrested && !st[id].killed;
  let unmasked = false, hidden = false, namedWren = false;
  const C = claimants(present);

  // 1. Wine
  if (acts("pim", "wine")) { st[E.pim.target].wined = true; say("wine", `Pim spills wine on ${N(E.pim.target)}: their action fails.`); }
  // 2. Protection
  for (const [id, a, w] of [["archbishop", "sanctuary", "Sanctuary for"], ["ambassador", "extract", "The Ambassador shelters"], ["captain", "hold", "The Guard holds the gates for"], ["union", "barricade", "The dockers barricade"]])
    if (acts(id, a)) { st[E[id].target].prot = true; say("protect", `${w} ${N(E[id].target)}.`); }
  if (acts("speaker", "bodyguard")) { st.speaker.prot = true; say("protect", `The Speaker surrounds herself with bodyguards.`); }
  if (here(W) && acts(W, "hide")) { hidden = true; say("protect", `Somewhere, Wren goes to ground.`); }
  const gatesOpen = acts("captain", "opengates");
  if (gatesOpen) { st.president.prot = false; say("protect", `The Captain quietly opens the Palace gates: the President is unprotected.`); }
  // 3. Accusation
  if (acts("archbishop", "accuse")) {
    const t = E.archbishop.target;
    if (t === W && here(W)) namedWren = true;
    if (namedWren && !hidden) { unmasked = true; say("accuse", `The Archbishop denounces ${N(t)} as Commander Wren: correct. Wren is unmasked.`); }
    else say("accuse", `The Archbishop denounces ${N(t)} as Commander Wren: ${namedWren ? "correct, but Wren had vanished" : "wrong"}.`);
  }
  // 4. Arrests and the March
  const marching = acts("general", "march") && E.general.back === "g";
  if (marching) say("arrest", `The Army marches on the Palace. The Guard stands down.`);
  const arrests = [];
  if (acts("president", "decree")) {
    if (marching || gatesOpen) say("arrest", `The President's Decree fails: the Guard won't move.`);
    else arrests.push(["The Guard", E.president.target]);
  }
  if (acts("director", "arrest")) arrests.push(["The Grey House", E.director.target]);
  for (const [src, t] of arrests) {
    if (!here(t)) { say("arrest", `${src} comes for ${N(t)}, who never came to the ball.`); continue; }
    if (st[t].prot || (t === W && hidden)) say("arrest", `${src} comes for ${N(t)}, but they are protected.`);
    else { st[t].arrested = true; say("arrest", `${src} arrests ${N(t)}.`); }
  }
  // 5. Knife
  if (here(W) && acts(W, "knife")) {
    const t = E[W].target;
    if (!here(t) || st[t].prot) say("knife", `An attempt on ${N(t)} fails.`);
    else { st[t].killed = true; say("knife", `${N(t)} is killed. Nobody saw who did it.`); }
  }
  const presDead = st.president.killed;
  // 6. Press
  const pubBy = {};
  const F = game.forgeries || {}, title = s => (SECRETS[s] || F[s]).t;
  const locked = acts("archivist", "lock") ? E.archivist.target : null, forgedOut = {};
  const published = new Set(), buried = acts("vey", "bury") ? E.vey.target : null;
  const radio = acts("general", "radio") ? E.general.target : null; // 19-iter2: one named guest, announced in the afternoon (19-2: the invisible "first publication" decided the game)
  const burned = acts("director", "burn") ? E.director.target : null;
  const pubs = [];
  for (const [id, a, w] of [["speaker", "leak", "The Speaker leaks"], ["ambassador", "expose", "The Ambassador exposes"], ["pim", "note", "An unsigned note reaches the press"], ["editor", "publish", "The Morning Bell prints"], ["vey", "rumour", "A rumour sweeps the ballroom"]])
    if (acts(id, a)) pubs.push([w, E[id].target, E[id].target2, id]);
  for (let [src, s, s2, by] of pubs) {
    if (by === locked) { say("press", `${src}… but the archive is locked for ${N(by)}. Nothing goes out.`); continue; }
    if (by === radio) { say("press", `${src}… but the Army holds the radio and silences ${N(by)}, as announced.`); continue; }
    if ((s === burned || published.has(s)) && s2 && s2 !== burned && !published.has(s2)) s = s2;
    if (s === burned) { say("press", `${src}… but the file has been burned.`); continue; }
    if (published.has(s)) { say("press", `${src} "${title(s)}", already out: wasted.`); continue; }
    published.add(s); pubBy[s] = by;
    if (F[s]) { forgedOut[s] = by; say("press", `${src}: "${title(s)}."`); continue; }
    say("press", `${src}: "${SECRETS[s].t}." ${s === buried ? "Vey had it buried: no effect." : s === "hollowford" && acts("colonel", "holdline") ? "Colonel Adler holds the line: Hollow Ford does nothing to the Army." : "Consequence: " + (SECRETS[s].eff || "none") + "."}`);
  }
  const pub = s => published.has(s) && s !== buried;
  // Forgeries, once every print is known: Authenticate makes one count as real, the others disgrace whoever published them.
  const stamped = acts("archivist", "authenticate") && !pub("archive") ? E.archivist.target : null, disgraced = [], voided = {};
  for (const [s, by] of Object.entries(forgedOut)) {
    if (s === stamped) {
      if (s !== buried) voided[F[s].about] = [...(voided[F[s].about] || []), F[s].eff];
      say("press", `The archive confirms "${title(s)}". ${s === buried ? "Vey had it buried: no effect." : `Consequence: ${N(F[s].about)}'s ${F[s].eff === "vote" ? "vote doesn't count" : "strength counts for nobody"}.`}`);
    } else { published.delete(s); disgraced.push(by); say("press", `"${title(s)}" is a FORGERY. ${N(by)} is disgraced: counts for nobody and can't win.`); }
  }
  const isVoid = (id, eff) => (voided[id] || []).includes(eff);
  let batonTaken = false;
  // Baton: the Colonel takes the Army's claim
  if (acts("colonel", "baton") && (out("general") || pub("hollowford")) && !out("colonel")) { C.g = "colonel"; batonTaken = true; say("arrest", `Colonel Adler takes the baton: the Army follows him now.`); }
  // 7. Senate
  let impeached = false;
  if (presDead || out("president") && !C.p) say("senate", `There is no President to impeach.`);
  else {
    const votes = {};
    for (const id of IDS.filter(x => ROLES[x].senate)) votes[id] = out(id) || (id === "fane" && pub("mine")) || isVoid(id, "vote") ? "absent" : E[id].vote;
    if (acts("whip", "whip") && !pub("forged") && votes[E.whip.target] !== "absent") { votes[E.whip.target] = votes.whip === "absent" ? votes[E.whip.target] : votes.whip; say("senate", `The Whip leans on ${N(E.whip.target)}: their vote follows hers.`); }
    const recount = acts("whip", "recount");
    const fil = acts("kettle", "filibuster") && !recount;
    const yes = Math.max(0, Object.values(votes).filter(v => v === "yes").length - (fil ? 1 : 0));
    const dissolve = acts("president", "dissolve") && !recount;
    if (fil) say("senate", `Kettle filibusters: one yes vote is lost in the noise.`);
    if (dissolve) say("senate", `The President moves to dissolve the Senate: one more yes vote is needed.`);
    if (recount && (E.kettle.act === "filibuster" || E.president.act === "dissolve")) say("senate", `The Whip demands a recount: tricks with the vote don't count.`);
    const need = Math.max(2, 3 + (dissolve ? 1 : 0) - (pub("dying") ? 1 : 0));
    impeached = yes >= need;
    say("senate", `Votes: ${Object.entries(votes).map(([k, v]) => `${N(k)} ${v}`).join(", ")}. ${yes} yes, ${need} needed: ${impeached ? "THE PRESIDENT IS IMPEACHED (the Guard stands down; the Palace loses 2 more; he can still rule)" : "impeachment fails"}.`);
  }
  // 8. Count
  const promisesOf = pw => {
    const c = C[pw]; if (!c) return pw === "f" ? ["amnesty"] : [];
    const p = E[c].promises || [];
    return c === "president" && E.president.act === "generosity" && st.president.wined ? p.slice(0, 3) : p;
  };
  const eligible = { p: !!C.p && !out(C.p), s: !!C.s && !out(C.s), g: !!C.g && !out(C.g), f: here(W) && !unmasked && !out(W) };
  const tot = { p: 0, s: 0, g: 0, f: 0 }, parts = { p: [], s: [], g: [], f: [] };
  const add = (pw, v, why) => { if (v && pw) { tot[pw] += v; parts[pw].push(`${why} ${v > 0 ? "+" : ""}${v}`); } };
  const karstFurious = pw => pw === "p" && promisesOf("p").includes("amnesty");
  const counts = (id, pw) => !(id === "ambassador" && karstFurious(pw)) && (!WANTS[id] || pw === "f" || promisesOf(pw).includes(WANTS[id]) || (id === "kettle" && debtCalled));
  const foreclosed = acts("banker", "foreclose") && !pub("bankkarst") ? E.banker.target : null;
  const loans = acts("banker", "loans") && !pub("bankkarst") ? E.banker.targets : [];
  if (loans.length) say("count", `The bank lends to ${loans.map(N).join(", ")}: each counts +1.`);
  let kettleTo = E.kettle.back, debtCalled = false;
  // 18-iter7 fix: a called debt moves Kettle whatever his price (sheet: "whatever he wrote"); was still gated on Elections, a rival of Fane's own mine
  if (acts("fane", "debt") && here("kettle") && !out("kettle")) { kettleTo = E.fane.back; debtCalled = true; say("count", `Madame Fane calls in Kettle's debt: he counts for ${POWERS[kettleTo]}, whatever was promised.`); }
  for (const id of IDS) {
    if (out(id) && !(here(id) === false && E[id].back)) continue;
    if (here(id) && out(id)) continue;
    let pw = id === "kettle" ? kettleTo : E[id].back, v = ROLES[id].str;
    if (id === "captain" && impeached) continue; // 18-iter5: an impeached President's Guard stands down (was: goes to the Speaker, a 4-point swing that decided 18-1 and 18-2)
    if (id === "captain" && (marching || pub("rosters"))) v = 0;
    if (id === "president" && impeached) { /* the man keeps his own vote */ }
    if (id === "director" && pub("payroll")) v = 0;
    if (id === "fane" && pub("mine")) v = 0;
    if (id === "banker" && pub("bankkarst")) v = 0;
    if (id === "archivist" && pub("archive")) v = 0;
    if (id === "ambassador" && pub("husband")) v = Math.min(v, 1);
    const hf = pub("hollowford") && !acts("colonel", "holdline"); // 18-iter8: Hold the line shields the whole Army from Hollow Ford (printed in all three 18-player games, 5-6 points)
    if (id === "general") v = hf ? 1 : marching ? 2 : 3; // 18-iter3: General 3 (Army weakest in sim and live 18-1)
    if (id === "general" && batonTaken) v = 0; // live18-1 fix: only when the baton is taken, not when the Colonel stands in for an absent General
    if (id === "colonel" && hf) v = 1;
    if (id === "archbishop" && acts("prophet", "preach") && !pub("son")) v = 0;
    if (pw === "s" && pub("karstmoney") && (id === "kettle" || id === "archbishop")) v = 0;
    if (pw === "g" && hf && (id === "archbishop" || id === "pim")) v = 0;
    if (pw === "g" && pub("daughter") && id === "archbishop") v = 0;
    if (id === foreclosed && !promisesOf(pw).includes("debts")) v = 0;
    if (disgraced.includes(id) || isVoid(id, "nobody")) v = 0;
    if (!pw || !counts(id, pw)) continue;
    // Loans: +1 wherever the guest counts, but no reviving strength that was wiped out (Vey has 0 by nature, so he can be lent to)
    if (loans.includes(id) && (v > 0 || ROLES[id].str === 0) && !disgraced.includes(id) && !isVoid(id, "nobody")) add(pw, 1, `loan to ${N(id)}`);
    add(pw, v, N(id));
  }
  if (here(W) && !out(W) && !unmasked) {
    const wb = E[W].wrenBack;
    // 18-iter7: the Front lends an Amnesty claimant 2 (its own claim still 3); live 18-3: Amnesty was the Senate's unblockable +3
    if (wb === "f") add(wb, presDead ? 6 : 3, "the Front");
    else if (promisesOf(wb).includes("amnesty")) add(wb, presDead ? 4 : 2, "the Front");
  }
  if (acts("kettle", "rally") && !pub("debt") && !(kettleTo === "s" && pub("karstmoney")) && counts("kettle", kettleTo)) add(kettleTo, 2, "Rally");
  if (acts("fane", "fund") && !pub("mine") && counts("fane", E.fane.back)) add(E.fane.back, 2, "Fund");
  if (acts("editor", "broadcast") && !pub("bell")) add(E.editor.back, 2, "Broadcast");
  if (acts("prophet", "miracle") && !promisesOf(E.prophet.back).includes("church")) add(E.prophet.back, 2, "Miracle") /* 18-iter3: +3 decided live 18-1; hidden swings capped at 2 */;
  if (acts("union", "strike") && !pub("strikefund") && !promisesOf(E.union.target).includes("wages")) add(E.union.target, -2, "the dockers' strike");
  if (impeached) add("p", -2, "impeached"); // 19-iter2: 19-2, impeached 5 to 4 and ruled anyway
  if (here(W) && !out(W) && !unmasked) for (const pw of game.pledged || []) if (!promisesOf(pw).includes("amnesty")) { add(pw, -2, "the Front's revenge"); say("count", `${POWERS[pw]} gave the Front a signed word on Amnesty and broke it: the Front takes revenge.`); }
  for (const pw of ORDER) if (!eligible[pw] && tot[pw]) { parts[pw].push(`can't rule (was ${tot[pw]})`); tot[pw] = 0; }
  // 9. Dawn
  let ruler = null, best = 0, civilWar = false;
  for (const pw of ORDER) if (eligible[pw] && tot[pw] > best) { best = tot[pw]; ruler = pw; }
  if (presDead && ruler && ORDER.filter(pw => eligible[pw] && tot[pw] === best).length > 1) { civilWar = true; ruler = null; }
  const promised = ruler ? promisesOf(ruler) : [];
  const rulerId = ruler === "f" ? W : ruler ? C[ruler] : null;
  say("dawn", civilWar ? `A tie at the top with the President dead: civil war.` : ruler ? `${POWERS[ruler]} rules (${N(rulerId)}), with ${best}. In force: ${promised.join(", ") || "nothing"}.` : "Nobody can rule. Chaos.");
  // 10. Fates (only present guests can win)
  const P = p => promised.includes(p);
  const behind = id => ruler && here(id) && E[id].back === ruler && !out(id);
  const win = {
    president: rulerId === "president", director_rules: rulerId === "director", archbishop_rules: rulerId === "archbishop",
    speaker: rulerId === "speaker",
    general: rulerId === "general",
    captain: rulerId === "captain" || (behind("captain") && !impeached && !st.president.arrested && !st.president.killed && !marching), // 18-iter5: Dimas must also survive the vote (18-2: free switch to the Senate)
    whip: rulerId === "whip" || (behind("whip") && (impeached || (ruler === "s" && !P("amnesty")))),
    colonel: rulerId === "colonel" || (ruler === "g" && behind("colonel")), // sim v0.1: "or backs any ruler while Varro loses" made him a 55% follower
    ambassador: P("treaty") && !P("amnesty") && behind("ambassador"),
    archivist: Object.keys(forgedOut).length > 0 && !out("archivist"),
    archbishop: behind("archbishop") && (P("church") || namedWren),
    kettle: P("elections") && behind("kettle"),
    fane: P("mine") && behind("fane"),
    banker: P("debts") && behind("banker"),
    union: P("wages") && behind("union"),
    editor: !behind("director") && [...published].some(s => SECRETS[s] && pubBy[s] === "editor" || START_FILES.editor.includes(s)) && !out("editor"), // 18-iter4: his own print or one of his own files (secrets flooded every app)
    director: behind("director") && ruler !== "s" && !pub("payroll"),
    pim: (pub("hollowford") || out("general") && here("general")) && ruler !== "g" && !out("pim"),
    prophet: !P("church") && behind("prophet") && !(behind("archbishop") && (P("church") || namedWren)), // sim v0.1: without "backs the ruler" he won 54%
    vey: [...published].filter(s => SECRETS[s]).length >= 2 && [...published].some(s => SECRETS[s] && pubBy[s] === "vey" || START_FILES.vey.includes(s)) && !out("vey"), // 18-iter4: at least one must be his // pairs sim v0.1: 3 was impossible when 2 of the 4 publishers cancel
  };
  if (win.director_rules) win.director = true; if (win.archbishop_rules) win.archbishop = true; delete win.director_rules; delete win.archbishop_rules;
  if (here(W)) win[W] = (ruler === "f" || (ruler && P("amnesty") && E[W].wrenBack === ruler)) && !unmasked && !namedWren && !out(W);
  for (const id of disgraced) win[id] = false;
  for (const id of IDS) if (!here(id) || st[id].killed) win[id] = false;
  return { ruler, rulerId, best, totals: tot, parts, impeached, civilWar, published: [...published], disgraced, win, log, status: st, unmasked, promised, claimants: C };
}

function report(game) {
  const r = resolve(game), present = game.present || IDS;
  const out = [...r.log, "", "Totals:"];
  for (const pw of ORDER) out.push(`  ${POWERS[pw].padEnd(14)} ${String(r.totals[pw]).padStart(2)}   ${r.parts[pw].join(", ")}`);
  out.push("", "Fates:");
  for (const id of present) out.push(`  ${(ROLES[id].n + (id === game.wren ? " (Wren)" : "")).padEnd(32)} ${r.win[id] ? "WINS" : "loses"}`);
  return out.join("\n");
}

module.exports = { CHAIN, ROLES, IDS, COVERS, POWERS, ORDER, PLEDGES, RIVALS, MENUS, WANTS, ACTIONS, TARGET, PUBLISH, SECRETS, STAY, START_FILES, claimants, okPromises, promiseCount, validate, resolve, report };
if (require.main === module) {
  const fs = require("fs");
  try { console.log(report(JSON.parse(fs.readFileSync(process.argv[2], "utf8")))); }
  catch (e) { console.error(e.message); process.exit(1); }
}
