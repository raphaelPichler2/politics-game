// German words for the app (user 2026-12-30: the app is in German). The role sheets themselves are still English (sheets-41.js) until the texts are stable.
const ROLE = {
  president: "Präsident", partner: "Partnerin des Präsidenten", speaker: "Sprecherin", docker: "Anführerin der Hafenarbeiter",
  general: "General", second: "Oberst", ambassador: "Botschafterin", archbishop: "Erzbischof", banker: "Bankierin",
  lawyer: "Richterin", doctor: "Ärztin", senator: "Senator", mine: "Minenbesitzerin", journalist: "Journalistin",
  director: "Direktor des Geheimdienstes", waiter: "Kellner", trader: "Waffenhändler", singer: "Sängerin", jailer: "Kerkermeister",
  cook: "Koch", photographer: "Fotograf", bookie: "Buchmacher", censor: "Zensor", bodyguard: "Leibwächterin",
};
// Titles that go in front of the name ("Präsident Raffi"); all others read "Raffi, der Koch".
const FRONT = { president: "Präsident", general: "General", doctor: "Ärztin", senator: "Senator", archbishop: "Erzbischof" };
const ARTICLE = { lawyer: "die", partner: "die", speaker: "die", docker: "die", ambassador: "die", banker: "die", doctor: "die", mine: "die", journalist: "die", singer: "die", bodyguard: "die" };
const CAMP = { p: "Präsident", s: "Sprecherin", g: "General", r: "Rebellen (kein Team)", n: "niemand", k: "Karst" };
const ACT = {
  verdict: "ein Urteil sprechen", motion: "Eilantrag (ein Ja mehr)", pact: "ein Geheimabkommen schließen", tap: "einen Gast abhören", shift: "eine Sonderschicht anordnen", scandal: "einen Skandal verbreiten",
  none: "nichts", convince: "einen Hinterbänkler überzeugen (ein Nein mehr)", arrest: "verhaften", extra: "ein zusätzliches Versprechen", protect: "schützen",
  double: "Stärke eines Gastes verdoppeln", publish: "einen Vorwurf veröffentlichen", plus1: "Kräfte sammeln (+1)", plus2: "Kräfte sammeln (+2)", plus3: "Kräfte sammeln (+3)",
  tax: "die Bankierin besteuern", strike: "Generalstreik", defend: "+4, falls Karst angreift", silence: "zum Schweigen bringen",
  trade: "+2 für die Anführerin der Hafenarbeiter", bless: "segnen", sermon: "Predigt: +2 für einen Gast", blackmail: "den Senator erpressen",
  insure: "den Verlierer der Abstimmung versichern", help: "+1 für einen anderen Gast", heal: "einen Gast behandeln (schützen)", knife: "Messer",
  speech: "Rede: deine Stimme zählt dreifach", arm: "den Rebellen ein Versteck in der Mine geben", scoop: "ein veröffentlichtes Geheimnis zählt für dich",
  wine: "Wein verschütten", twoface: "Doppelspiel", deliver: "Waffen an einen Gast liefern", song: "für vier Gäste singen",
  warden: "+1 für jede Verhaftung", release: "eine Zelle öffnen (schützen)", feast: "für den Kellner kochen (+2)", spit: "in das Essen von vier Gästen spucken",
  photo: "einem Gast ein Alibi geben (schützen)", bet: "auf die genaue Stärke deines Teams wetten", race: "auf ein knappes Rennen wetten",
  cross: "eine Rebellenzahl streichen", guard: "eine Dreiergruppe bewachen",
};
const CHARGE = { murder: "Mord", illness: "Krankheit", debts: "Schulden", bribe: "Bestechung", rebel: "Rebellenführer", affair: "Affäre", forgery: "Fälschung", theft: "Diebstahl", satanist: "Satanist", bald: "Glatze", illiterate: "Analphabet" };
// shown under each charge in the envelope; the same words as in regeln-de.md (a test checks it)
const CHARGE_TEXT = {
  murder: "hat Menschen töten lassen (das Minenunglück war ein Unfall, kein Mord)", illness: "ist schwer krank und verbirgt es", debts: "schuldet einem anderen Gast so viel, dass der ihn in der Hand hat",
  bribe: "lässt sich heimlich bezahlen, egal von wem", rebel: "führt heimlich alle Rebellen an (wer nur hinter den Rebellen steht, ist nicht gemeint)", affair: "hat eine heimliche Affäre",
  forgery: "hat Dokumente oder Beweise gefälscht", theft: "hat Geld oder Besitz gestohlen", satanist: "betet heimlich den Teufel an", bald: "trägt heimlich eine Perücke", illiterate: "kann nicht lesen und verbirgt es",
};
const label = (id, name) => `${name} (${ROLE[id]})`; // one form for everybody (app playtest 2)
const THEM = { president: "dem Präsidenten", partner: "deiner Partnerin", speaker: "der Sprecherin", docker: "der Anführerin der Hafenarbeiter", general: "dem General", second: "dem Oberst" }; // for the promise step
module.exports = { THEM, ROLE, CAMP, ACT, CHARGE, CHARGE_TEXT, label };
