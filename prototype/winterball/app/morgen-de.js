// The morning in German, chapter by chapter, with the guests' names (same facts as dawn() in room-41.js, which stays the English master for agent games).
const G0 = require("../engine-42.js"), DE = require("./de.js"), K = require("./karten.js");
const SECRET = {
  massacre: ["Der General hat das Massaker von Hohlfurt befohlen.", "General und Oberst zählen nur je 1, und der Erzbischof wendet sich vom General ab"],
  dying: ["Der Präsident ist todkrank.", "zwei Ja-Stimmen mehr für seine Absetzung"],
  debt: ["Der Senator schuldet der Bankierin alles.", "seine Stimme zählt nicht, seine Aktion scheitert, und niemand kann ihn mehr erpressen"],
  embezzled: ["Die Bankierin hat Geld aus der Kriegskasse gestohlen.", "die Bankierin hat Stärke 0, und ihre Aktion scheitert"],
  payroll: ["Karst bezahlt den Direktor des Geheimdienstes.", "der Direktor hat Stärke 0, und seine Aktion scheitert"],
  identity: ["Die Ärztin ist der Kopf der Rebellen.", "sie hat Stärke 0, und die Rebellen können heute Nacht nicht gewinnen"],
  fakephoto: ["Der Fotograf hat ein Beweisfoto gefälscht, und ein Unschuldiger kam dafür ins Gefängnis.", "der Fotograf hat Stärke 0, und seine Aktion scheitert"],
  bribe: ["Der Zensor nimmt Bestechungsgeld.", "der Zensor hat Stärke 0, und seine Aktion scheitert"],
  affair: ["", "wer es veröffentlicht hat, zählt 0, und die Sängerin zählt, was er gezählt hätte; der Partnerin passiert nichts"],
};
const LAGER = { p: "das Lager des Präsidenten", s: "das Lager der Sprecherin", g: "das Lager des Generals", k: "Karst" };
const DEM = { p: "dem Lager des Präsidenten", s: "dem Lager der Sprecherin", g: "dem Lager des Generals", k: "Karst" };
const KURZ = { p: "Präsident", s: "Sprecherin", g: "General" };
const cap = x => x[0].toUpperCase() + x.slice(1);

// names: { roleId: "Jana" }; extra: how many extra roles play
function morgen(env0, r, names, extra) {
  const IDS = G0.castOf({ extra }), S = G0.secretsOf(IDS);
  const env = new Proxy(env0, { get: (t, k) => ({ act: "none", ...t[k] }) }); // who backs the rebels has no action in the envelope
  const N = i => names[i] ? `${names[i]} (${DE.ROLE[i]})` : DE.ROLE[i];
  const has = i => IDS.includes(i);
  const act = (i, a) => has(i) && env[i].act === a && i !== r.wined && !r.voided.includes(i), wine = i => i === r.wined, d = r.detail;
  const actName = (i, a) => K.act(i, a).name, W = w => K.wantName(w);
  const C = [], chapter = (title, lines) => C.push({ title, text: (lines.length ? lines : ["Nichts."]).map(x => "- " + x).join("\n") });

  // 1. the night
  const night = [];
  if (r.wined) night.push(`${N("waiter")} schüttet ${N(r.wined)} Wein über${env[r.wined].act === "none" ? ", aber es war ohnehin nichts geplant" : `: „${actName(r.wined, env[r.wined].act)}“ scheitert`}.`);
  for (const i of r.voided) if (env[i].act !== "none" && r.wined !== i) night.push(`${N(i)} verliert die Aktion, weil das Geheimnis veröffentlicht wurde. Darum scheitert „${actName(i, env[i].act)}“.`);
  if (r.fourth) night.push(`${N(r.fourth)} verspricht noch etwas: ${W(env[r.fourth].target)}.${act("president", "extra") && act("partner", "extra") ? " Beide wollten das, nur eines zählt." : ""}${r.spare ? " Das war aber schon versprochen und bringt nichts." : ""}`);
  for (const i of IDS) for (const a of G0.PROTECTS) if (act(i, a) && !wine(i)) night.push(`${N(i)} ${{ protect: "schützt", release: "öffnet eine Zelle für", photo: "gibt ein Alibi für", heal: "behandelt" }[a]} ${N(env[i].target)}.`);
  if (act("bodyguard", "guard")) night.push(`${N("bodyguard")} bewacht Gruppe ${env.bodyguard.group}: ${G0.GUARD[env.bodyguard.group].map(N).join(", ")}.`);
  for (const [i, a] of [["president", "arrest"], ["director", "arrest"], ["general", "arrest"], ["jailer", "arrest"], ["censor", "arrest"], ["doctor", "knife"]]) if (act(i, a) && !wine(i))
    night.push(r.arrested.includes(env[i].target) ? `${N(i)} ${a === "arrest" ? "verhaftet" : "sticht zu:"} ${N(env[i].target)}. Stärke 0.` : `${N(i)} will ${N(env[i].target)} ${a === "arrest" ? "verhaften" : "erstechen"}, aber jemand hat ${N(env[i].target)} geschützt.`);
  for (const i of IDS) if (act(i, "silence") && !wine(i)) night.push(`${N(i)} bringt ${N(env[i].target)} zum Schweigen${env[env[i].target].act === "publish" ? ": Die geplante Veröffentlichung fällt aus" : ""}.`);
  if (act("censor", "cross")) night.push(`${N("censor")} streicht die Zahl ${env.censor.cross}.`);
  if (act("jailer", "warden")) night.push(`${N("jailer")} zählt 1 mehr für jeden Verhafteten: ${r.jailed} mehr.`);
  if (act("cook", "feast")) night.push(`${N("cook")} kocht für ${N("waiter")}: 2 mehr.`);
  if (act("cook", "spit")) night.push(`${N("cook")} spuckt ins Essen: 1 weniger für ${G0.SPIT.filter(has).map(N).join(", ")}.`);
  const more = { plus1: 1, plus2: 2, plus3: 3 }, rest = IDS.filter(i => more[env[i].act] && act(i, env[i].act));
  if (rest.length) night.push(`Kräfte gesammelt: ${rest.map(i => `${N(i)} (+${more[env[i].act]})`).join(", ")}.`);
  if (act("general", "defend")) night.push(`${N("general")} stellt sich auf die Verteidigung ein${r.karst ? ": Karst greift an, er zählt 4 mehr" : ", aber Karst greift nicht an: keine Wirkung"}.`);
  if (act("journalist", "scoop")) night.push(`${N("journalist")} will die Schlagzeile: ${r.scoopOn ? "Ein echtes Geheimnis wurde veröffentlicht, 2 mehr" : "kein echtes Geheimnis, oder der Direktor ist in ihrem Team, keine Wirkung"}.`);
  if (r.bet) night.push(r.bet.kind === "bet" ? `${N("bookie")} wettet, dass sein Team ohne die Wette genau ${r.bet.want} hat. Es hat ${r.bet.had}: ${r.bet.won ? `gewonnen, ${r.bet.n} mehr fürs Team` : "verloren"}.` : `${N("bookie")} wettet auf ein knappes Rennen. Ohne die Wette liegen die Lager ${r.bet.gap} auseinander: ${r.bet.won ? `gewonnen, ${r.bet.n} mehr für ${LAGER[r.bet.camp].replace("das ", "das ")}` : "verloren"}.`);
  else if (["bet", "race"].some(a => act("bookie", a))) night.push(`${N("bookie")} wollte wetten, ist aber in keinem Team oder verhaftet: keine Wirkung.`);
  if (r.circle) night.push("Die Veröffentlichungen drehen sich im Kreis. Alle Geheimnisse darin gelten als veröffentlicht.");
  if (act("journalist", "double") && !r.scoopOn) night.push(`${N("journalist")} wollte ${N(env.journalist.target)} verdoppeln, aber kein echtes Geheimnis wurde veröffentlicht, oder der Direktor ist in ihrem Team: keine Wirkung.`);
  if (act("trader", "deliver")) night.push(`${N("trader")} liefert Waffen an ${N(env.trader.target)}: 3 mehr. Er selbst zählt 0.`);
  if (act("trader", "twoface")) night.push(`${N("trader")} spielt ein Doppelspiel: Er steht hinter ${DEM[d.trader.camp]} und ${DEM[env.trader.also]} zugleich und zählt für beide 0.`);
  if (act("singer", "song")) night.push(`${N("singer")} singt: 1 mehr für ${G0.SONG.filter(has).map(N).join(", ")}.`);
  for (const i of ["partner", "waiter", "journalist"]) if (act(i, "double") && (i !== "journalist" || r.scoopOn)) { const t = env[i].target;
    night.push(`${N(i)} verdoppelt ${N(t)}${/doubled/.test(d[t].why) ? (d[t].counts ? `: ${d[t].n} statt ${d[t].n / 2}` : ", aber ohne Team: keine Wirkung") : ", aber es gab nichts zu verdoppeln"}.`); }
  if (act("archbishop", "sermon")) night.push(`${N("archbishop")} predigt für ${env.archbishop.target === "archbishop" ? "sich selbst" : N(env.archbishop.target)}: ${r.sermonFor ? (d[r.sermonFor].counts ? "2 mehr" : "keine Wirkung, ohne Team") : act("docker", "strike") && env.archbishop.target === "archbishop" ? "nichts, wegen des Streiks" : "nichts, weil die Bankierin in diesem Team ist"}.`);
  if (act("archbishop", "bless")) night.push(`${N("archbishop")} segnet alle, die ein Geheimnis verbergen: ${IDS.filter(i => /blessed/.test(d[i].why)).map(N).join(", ") || "niemand"}. Je 1 mehr.`);
  if (act("docker", "tax")) night.push(r.taxed ? `${N("docker")} besteuert die Bankierin: Ihre 3 gehen an den Hafen.` : `${N("docker")} wollte die Bankierin besteuern, aber es gab nichts zu besteuern.`);
  if (act("docker", "strike")) night.push(`${N("docker")} ruft den Generalstreik aus. Was sie sich selbst geben, zählt nicht für: ${IDS.filter(i => /strike/.test(d[i].why)).map(N).join(", ") || "niemanden"}.`);
  if (act("ambassador", "trade")) night.push(`${N("ambassador")} öffnet den Hafen für Karsts Handel: 2 mehr für ${N("docker")}.`);
  if (act("banker", "insure")) night.push(`${N("banker")} versichert den Verlierer der Abstimmung: 3 mehr für ${N(r.removed ? "president" : "speaker")}.`);
  if (act("mine", "arm")) night.push(`${N("mine")} versteckt die Rebellen in der Mine: Ihre Zahl ${env.mine.number} zählt mit.`);
  for (const i of ["lawyer", "doctor", "waiter"]) if (act(i, "help")) night.push(`${N(i)} ${{ lawyer: "hilft", doctor: "gibt ein Stärkungsmittel an", waiter: "bringt eine Extraportion für" }[i]} ${N(env[i].target)}: 1 mehr.`);
  if (act("lawyer", "verdict")) night.push(`${N("lawyer")} spricht ihr Urteil über ${N(env.lawyer.target)}: ${r.judged ? "Ein echtes Geheimnis wurde veröffentlicht, 2 mehr" : "Kein echtes Geheimnis wurde veröffentlicht, keine Wirkung"}.`);
  if (act("ambassador", "pact")) night.push(`${N("ambassador")} schließt ein Geheimabkommen mit ${N(env.ambassador.target)}: ${r.pact ? "Beide zählen 2 mehr" : "keine Wirkung, sie sind nicht in zwei verschiedenen Teams"}.`);
  if (act("director", "tap")) night.push(`${N("director")} hört ${N(env.director.target)} ab: ${r.tapped ? "Jemand hat diesem Gast geholfen, 2 mehr für den Direktor" : "Niemand hat diesem Gast geholfen, keine Wirkung"}.`);
  if (act("mine", "shift")) night.push(`${N("mine")} ordnet eine Sonderschicht an: ${r.shifted.length ? `1 mehr für ${r.shifted.map(N).join(", ")}` : "keine Wirkung, niemand in ihrem Team hat genau Stärke 2"}.`);
  if (act("singer", "scandal")) night.push(`${N("singer")} verbreitet einen Skandal${r.fakeBy.length ? `, und ${r.fakeBy.map(N).join(", ")} fällt darauf herein` : ", aber niemand veröffentlicht ihn"}.`);
  chapter("Die Nacht", night);

  // 2. the newspaper
  const paper = r.publishers.map(i => { const k = r.wrong.includes(i) ? undefined : G0.truth(env[i], S), t = env[i].target, ch = DE.CHARGE[env[i].charge] || env[i].charge;
    return `${N(i)} veröffentlicht über ${t === i ? "sich selbst" : N(t)}: ${ch}. ${k && S[k].fake ? `Ein Skandal, aber die Sängerin hat ihn erfunden. Darum: ${SECRET[k][1]}.` : k ? `**Wahr!** ${SECRET[k][0]} Darum: ${SECRET[k][1]}.` : `Falsch.${i === "second" || i === "docker" ? ` ${names[i] || DE.ROLE[i]} zählt ${i === "second" ? 2 : 1} weniger.` : " Es passiert nichts."}`}`; });
  for (const i of new Set(r.silenced)) if (act(i, "publish") && !wine(i)) paper.push(`${N(i)} wollte über ${N(env[i].target)} veröffentlichen (${DE.CHARGE[env[i].charge] || env[i].charge}), war aber zum Schweigen gebracht: keine Wirkung.`);
  if (r.guilty.length && r.guilty.includes(d.archbishop.camp)) paper.push(`${N("archbishop")} wendet sich von ${DEM[d.archbishop.camp]} ab und ist ohne Team.`);
  chapter("Die Zeitung", paper);

  // 3. the vote
  const forced = act("banker", "blackmail"), sv = forced ? env.banker.vote : env.senator.vote, JN = v => v === "yes" ? "Ja" : "Nein";
  chapter("Der Senat: Wird der Präsident abgesetzt?", [`${N("speaker")}: Ja`,
    `${N("senator")}: ${r.out.includes("debt") ? "zählt nicht, die Schulden sind bekannt" : JN(sv) + (act("senator", "speech") ? ", dreifach wegen seiner Rede" : "") + (forced ? ` (erpresst von der Bankierin; er wollte ${JN(env.senator.vote)})` : "")}`,
    `${N("mine")}: ${JN(env.mine.vote)}`, `${N("archbishop")}: ${JN(env.archbishop.vote)}`,
    ...(r.out.includes("dying") ? ["Zwei Ja mehr, weil der Präsident todkrank ist"] : []), ...(act("speaker", "motion") ? ["Ein Ja mehr, durch den Eilantrag der Sprecherin"] : []), ...(act("president", "convince") ? ["Ein Nein mehr, von einem Hinterbänkler, den der Präsident überzeugt hat"] : []),
    `**${r.votes.yes} Ja, ${r.votes.no} Nein: Der Präsident ${r.removed ? "ist abgesetzt. Die Garde (3) zählt für die Sprecherin" : "bleibt, und mit ihm die Garde (3)"}.**`]);

  // 4. the promises of leaders and right hands
  const want = i => i === "doctor" ? "hospital" : G0.ROLES[i].wants;
  chapter("Die Versprechen", [...G0.CAMPS.flatMap(c => [G0.LEADER[c], G0.RIGHT[c]].map(i => `${N(i)} verspricht: ${(env[i].promises || []).map(W).join(", ") || "nichts"}${r.twice[c] && i === G0.RIGHT[c] ? ". Das steht in beiden Umschlägen, ein Platz bleibt leer." : ""}`)),
    ...IDS.filter(i => d[i].camp === "r").map(i => `${N(i)} steht bei den Rebellen: kein Team.`),
    ...IDS.filter(i => G0.ROLES[i].wants && G0.CAMPS.includes(d[i].camp) && !r.promises[d[i].camp].includes(G0.ROLES[i].wants) && !(i === "doctor" && r.promises[d[i].camp].includes("hospital"))).map(i => `${N(i)} steht hinter ${N(G0.LEADER[d[i].camp])}, aber „${W(i === "doctor" ? "hospital" : G0.ROLES[i].wants)}“ hat in diesem Lager niemand geschrieben: kein Team.${r.betrayed[d[i].camp].includes(i) ? ` ${N(G0.LEADER[d[i].camp])} zählt ${G0.NUM.revenge} weniger dafür.` : ""}`),
    ...IDS.filter(i => d[i].camp === "n").map(i => `${N(i)} steht hinter niemandem.`),
    ...Object.entries(G0.NUM.noShow ? r.noShow : {}).flatMap(([i, cs]) => cs.map(c => `${cap(LAGER[c])} hat „${W(i === "doctor" && !r.promises[c].includes("pardon") ? "hospital" : want(i))}“ versprochen, aber ${N(i)} steht nicht hinter ${DEM[c].startsWith("dem Lager") ? "diesem Lager" : c} und zählt ${G0.NUM.noShow} weniger${d[i].counts ? "" : " (ohne Wirkung, ohne Team)"}.`)),
    ...(d.director.camp === "k" ? [`${N("director")} steht hinter Karst.`] : [])]);

  // 5. the count
  chapter("Die Zählung", G0.CAMPS.map(c => `**${cap(LAGER[c])}: ${r.total[c]}** = ${[...IDS.filter(i => d[i].camp === c && d[i].counts).map(i => `${names[i] || DE.ROLE[i]} ${d[i].n}`), ...(c === (r.removed ? "s" : "p") ? ["Garde 3"] : []),
    ...Object.keys(r.gifts).filter(i => r.gifts[i].camp === c).map(i => `Geschenk von ${names[i] || DE.ROLE[i]} ${r.gifts[i].n}`), ...(act("banker", "insure") && c === (r.removed ? "p" : "s") ? ["Versicherung 3"] : []), ...(r.bet?.won && r.bet.camp === c ? [`Wette ${r.bet.n}`] : [])].join(" · ")}`)
    .concat(`Bei den Rebellen: ${r.left.filter(i => !r.stray.includes(i)).map(N).join(", ") || "niemand"}.`, ...(r.stray.length ? [`Ohne Team und ohne Rebellenzahl: ${r.stray.map(N).join(", ")}.`] : [])));

  // 6. the rebels and Karst
  const rb = r.rebels, tips = rb.tips.map(t => `${names[t.by] || DE.ROLE[t.by]} ${t.n}${t.struck ? " (gestrichen)" : ""}`).join(", ") || "keine";
  const rulerTotal = r.ruler === "k" ? "keine Stärke (Karst regiert)" : r.total[r.ruler];
  chapter("Die Rebellen und Karst", [rb.pooled
    ? `Der Kopf der Rebellen saß bei ${DEM[rb.inTeam]}. Darum raten die Rebellen gemeinsam auf dieses Lager. Ihre Zahlen: ${tips}. ${cap(LAGER[rb.camp])} hat ${r.total[rb.camp]}${r.ruler !== rb.camp ? " und regiert nicht" : ""}: ${rb.wins ? `Treffer von ${rb.hit.map(N).join(", ")}, alle Rebellen gewinnen${rb.takes ? `, statt ${DEM[rb.camp]}` : ""}` : r.exposed ? "es wurde veröffentlicht, wer die Rebellen anführt, die Rebellen verlieren" : rb.hit.length ? "ein Treffer, aber dieses Lager regiert nicht: Die Rebellen verlieren" : rb.tips.some(t => t.struck && t.n === r.total[rb.camp]) ? "der Treffer wurde vom Zensor gestrichen, die Rebellen verlieren" : "kein Treffer, die Rebellen verlieren"}.`
    : `Der Kopf der Rebellen hatte keinen Platz. Darum rät jeder Rebell allein auf den Sieger. Ihre Zahlen: ${tips}. Das regierende Lager hat ${rulerTotal}: ${r.exposed ? "es wurde veröffentlicht, wer die Rebellen anführt, die Rebellen verlieren" : rb.hit.length ? `${rb.hit.map(N).join(", ")} ${rb.hit.length > 1 ? "treffen und gewinnen" : "trifft und gewinnt"} mit` : "niemand trifft"}.`,
    r.karst ? `Niemand hat den Friedensvertrag versprochen: Karst greift mit ${r.karst.strength} gegen ${r.karst.against} an und ${r.karst.wins ? "nimmt das Land ein" : "wird zurückgeschlagen"}.` : "Karst bleibt zu Hause, weil jemand den Friedensvertrag versprochen hat."]);

  // 7. the winners
  const rebelWin = i => r.rebels.members.includes(i) && i !== "doctor" && r.win[i] && (r.rebels.pooled ? r.rebels.wins : r.rebels.hit.includes(i));
  chapter("Die Sieger", [`**${r.ruler === "k" ? "Karst regiert." : cap(LAGER[r.ruler]) + " regiert."}**`,
    ...(r.rebels.wins ? [r.rebels.takes ? "**Aber die Rebellen gewinnen statt ihm.**" : r.rebels.pooled ? "**Die Rebellen gewinnen mit.**" : "**Ein paar Rebellen haben richtig geraten und gewinnen mit.**"] : []),
    `Es gewinnen: ${IDS.filter(i => r.win[i]).map(i => N(i) + (rebelWin(i) ? " (mit den Rebellen)" : "")).join(", ") || "niemand"}.`,
    `Es verlieren: ${IDS.filter(i => !r.win[i]).map(N).join(", ") || "niemand"}.`,
    `Der Kopf der Rebellen war ${N("doctor")}.`]);
  return C;
}
module.exports = { morgen, LAGER, KURZ };
