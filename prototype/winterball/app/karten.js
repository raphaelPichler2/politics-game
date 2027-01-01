// German character cards for the app (version 41). Same facts as sheets-41.js, cut short for a phone card.
// If the rules change, change sheets-41.js (the master, English) and this file together.
const she = id => ["partner", "speaker", "docker", "ambassador", "banker", "doctor", "mine", "journalist", "singer", "bodyguard"].includes(id);
const G = require("../engine-41.js"), DE = require("./de.js"), SH = require("../sheets-41.js");

const WANT = {
  treaty: "Friedensvertrag mit Karst", church: "Land für die Kirche", debts: "Die Kriegsschulden werden bezahlt", courts: "Unabhängige Gerichte",
  elections: "Freie Wahlen", mine: "Sie behält ihre Mine", press: "Freie Presse", service: "Der Geheimdienst bleibt", inquiry: "Untersuchung des Minenunglücks",
  hospital: "Krankenhaus für die Armen", pardon: "Begnadigung der Rebellen", arms: "Waffenverträge", opera: "Die Oper öffnet wieder",
  prison: "Ein neues Gefängnis", banquet: "Die Staatsbankette", gallery: "Eine eigene Galerie", casino: "Lizenz für sein Casino",
  decree: "Die Zensurbehörde bleibt", pension: "Rente für die Wachen",
};

const BLURB = {
  president: "Er regiert das Land seit vielen Jahren und hält noch immer den Palast. Heute Nacht will er zeigen, dass er fest im Sattel sitzt.",
  partner: "Sie steht an der Seite des Präsidenten, auf jedem Ball und bei jeder Rede. Ohne sie geht im Palast keine Tür auf.",
  speaker: "Sie führt den Senat und will den alten Präsidenten absetzen lassen. Sie hält sich für die einzige anständige Wahl.",
  docker: "Sie führt die Hafenarbeiter und steht fest hinter der Sprecherin. Wenn sie pfeift, steht der Hafen still.",
  general: "Er befiehlt die Armee. Kein einzelner Gast im Saal ist stärker als er.",
  second: "Seit Jahren an der Seite des Generals, im selben Graben. Er jagt die Rebellen in den Bergen.",
  ambassador: "Sie vertritt Karst, den stärkeren Nachbarn jenseits der Grenze, und lächelt viel.",
  archbishop: "Er nimmt den Mächtigen die Beichte ab und stimmt im Senat mit. Die Kirche hält ihre Hände sauber, sagt er.",
  banker: "Ihr gehört die Bank, die den letzten Krieg bezahlt hat. Halb Karst steht bei ihr in der Kreide, sagt man.",
  lawyer: "Er hat jeden verteidigt, der genug bezahlen konnte, und fast immer gewonnen.",
  doctor: "Sie behandelt die Reichen im Palast und die Armen in der Altstadt, oft in derselben Nacht.",
  senator: "Er sitzt seit Jahren im Senat und stimmt über den Präsidenten ab. Er kennt jeden Flur im Parlament.",
  mine: "Ihr gehört die Mine, die letzten Winter eingestürzt ist. Sie nennt es einen Unfall. Sie stimmt im Senat mit.",
  journalist: "Sie schreibt für die letzte Zeitung, die noch nicht verboten ist, und hat immer einen Block dabei.",
  director: "Er leitet den Geheimdienst und weiß über fast jeden etwas. Niemand weiß, was er über ihn weiß.",
  waiter: "Er trägt die Tabletts durch den Saal und hört dabei jedes Gespräch. Niemand beachtet einen Kellner.",
  trader: "Er verkauft Waffen an jeden, der zahlt, und hat heute Abend auffallend viele Freunde.",
  singer: "Der Star der geschlossenen Oper. Heute Nacht singt sie auf dem Ball, und alle sehen hin.",
  jailer: "Er führt das Staatsgefängnis. Er kennt jeden, der je darin saß.",
  cook: "Er kocht für den ganzen Ball. In seiner Küche wird mehr geredet als im Senat.",
  photographer: "Er fotografiert jeden Ball und jeden Streik. Seine Bilder sind schon oft vor Gericht gelandet.",
  bookie: "Er nimmt Wetten auf alles an, auch auf diese Nacht. Die Quoten hat er im Kopf.",
  censor: "Er liest jede Zeitung, bevor sie gedruckt wird, und streicht, was ihm nicht gefällt.",
  bodyguard: "Sie bewacht, wer gut zahlt. Sie hat schon Präsidenten beschützt.",
};

// [short name, one line]. `Ein Gast` is the target the guest picks in the envelope.
const ACT = {
  convince: ["Hinterbänkler überzeugen", "Ein Senator, der nicht im Saal ist, stimmt mit Nein: eine Nein-Stimme mehr, du bist schwerer abzusetzen."],
  arrest: ["Verhaften", "Ein Gast hat heute Nacht Stärke 0. Sonst passiert ihm nichts. Schutz hält es auf."],
  extra: ["Zusätzliches Versprechen", "Ein weiteres Versprechen für das Lager des Präsidenten, eines, das er nicht selbst geschrieben hat. Machen es Präsident und Partnerin beide, zählt nur seines."],
  protect: ["Schützen", "Ein anderer Gast kann heute Nacht weder verhaftet noch erstochen werden."],
  double: ["Verdoppeln", "Alles, was ein anderer Gast am Ende zählt, zählt doppelt. 0 bleibt 0. Zwei Verdopplungen desselben Gastes zählen einmal."],
  publish: ["Veröffentlichen", "Ein Gast und ein Vorwurf. Stimmt er, kommt das Geheimnis heraus. Stimmt er nicht, zählst du 1 weniger."],
  plus1: ["Kräfte sammeln", "Du zählst 1 mehr."], plus2: ["Kräfte sammeln", "Du zählst 2 mehr."], plus3: ["Kräfte sammeln", "Du zählst 3 mehr."],
  tax: ["Hafensteuer", "Sammelt die Bankierin heute Nacht Kräfte, bekommst du, was sie sich damit gibt, statt ihr. Tut sie etwas anderes, passiert nichts."],
  strike: ["Generalstreik", "Was Gäste sich heute Nacht selbst dazugeben (zum Beispiel mit „Kräfte sammeln“), zählt 0, bei Freund und Feind. Was jemand einem anderen gibt, zählt weiter. Sag es deinem Lager rechtzeitig."],
  defend: ["Verteidigen", "Greift Karst an, zählst du 4 mehr, weil das Land hinter seiner Armee steht. Ohne Angriff passiert nichts."],
  silence: ["Zum Schweigen bringen", "Ein Gast kann heute Nacht nichts veröffentlichen. Schutz hilft nicht."],
  trade: ["Handel", "Die Anführerin der Hafenarbeiter zählt 2 mehr, weil Karsts Schiffe den Hafen nutzen."],
  bless: ["Segnen", "Alle, die ein Geheimnis verbergen, zählen 1 mehr, egal wo sie stehen. Wer das ist, erfährst du erst am Morgen."],
  sermon: ["Predigt", "Gegen den Wucher: Ein Gast, auch du selbst, zählt 2 mehr. Wirkt nicht, wenn die Bankierin im selben Team ist wie er."],
  blackmail: ["Erpressen", "Du bestimmst die Stimme des Senators. Scheitert, wenn seine Schulden herauskommen."],
  insure: ["Versichern", "Wer die Abstimmung über den Präsidenten verliert, bekommt 3: der Präsident, wenn er abgesetzt wird, sonst die Sprecherin."],
  help: ["Helfen", "Ein anderer Gast zählt 1 mehr."],
  heal: ["Behandeln", "Ein anderer Gast kann heute Nacht weder verhaftet noch erstochen werden."],
  knife: ["Messer", "Ein Gast hat Stärke 0 und kann nichts veröffentlichen. Schutz hält beides auf."],
  speech: ["Rede halten", "Deine Stimme zählt dreifach."],
  arm: ["Versteck in der Mine", "Du versteckst die Rebellen in deinen Stollen. Du schreibst eine eigene Rebellenzahl, auch wenn du in einem Team bist. Gewinnen die Rebellen, gewinnst du auch, egal was mit deinem Team passiert."],
  scoop: ["Schlagzeile", "Du zählst 2 mehr, wenn heute Nacht ein echtes Geheimnis herauskommt (egal von wem) und der Direktor nicht in deinem Team ist."],
  wine: ["Wein verschütten", "Die Aktion eines anderen Gastes scheitert, egal welche."],
  twoface: ["Doppelspiel", "Du stehst hinter zwei Lagern. Haben beide Anführer „Waffenverträge“ geschrieben, bist du in beiden Teams, zählst für beide 0 und gewinnst, wenn eines regiert. Hat es nur einer geschrieben, bist du nur in seinem Team (mit 0), und der andere zahlt wie üblich die Rache."],
  deliver: ["Waffen liefern", "Ein anderer Gast zählt 3 mehr, du zählst 0."],
  song: ["Singen", "Kellner, Minenbesitzerin, Staranwalt und Erzbischof zählen je 1 mehr, egal wo sie stehen."],
  warden: ["Volle Zellen", "Du zählst 1 mehr für jeden Gast, der heute Nacht verhaftet oder erstochen wird, außer dir."],
  release: ["Zelle öffnen", "Ein Gast kann heute Nacht weder verhaftet noch erstochen werden."],
  feast: ["Für den Kellner kochen", "Der Kellner, dein Kollege in der Küche, zählt 2 mehr, egal wo er steht."],
  spit: ["Ins Essen spucken", "Botschafterin, Staranwalt, Minenbesitzerin und Waffenhändler zählen je 1 weniger, egal wo sie stehen."],
  photo: ["Alibi", "Dein Foto beweist, wo ein Gast war: Er kann heute Nacht weder verhaftet noch erstochen werden."],
  bet: ["Wette aufs Team", "Du nennst eine Zahl. Ist die Stärke deines Teams am Ende ohne diese Wette genau das, zählt dein Team 2 mehr. Nur in einem Team."],
  race: ["Wette aufs Rennen", "Liegen am Ende, ohne diese Wette, das stärkste und das schwächste Lager höchstens 2 auseinander, zählt dein Team 3 mehr. Nur in einem Team."],
  cross: ["Zahl streichen", "Du nennst eine Zahl. Eine Rebellenzahl, die genau so lautet, zählt heute Nacht nicht."],
  guard: ["Gruppe bewachen", "Gruppe 1 (Anführerin der Hafenarbeiter, Bankierin, Minenbesitzerin) oder Gruppe 2 (Stellvertreter des Generals, Direktor, Ärztin): Keiner der drei kann verhaftet oder erstochen werden."],
};
const COND = "wenn heute Nacht ein echtes Geheimnis herauskommt (egal von wem) und der Direktor nicht in deinem Team ist";
const ACT_ROLE = {
  second: { publish: ["Veröffentlichen", "Ein Gast und ein Vorwurf. Stimmt er, kommt das Geheimnis heraus. Stimmt er nicht, zählst du 2 weniger."] },
  journalist: {
    publish: ["Veröffentlichen", `Ein Gast und ein Vorwurf. Stimmt er, kommt das Geheimnis heraus. Stimmt er nicht, zählst du 1 weniger. Außerdem zählst du 1 mehr, ${COND}.`],
    double: ["Verdoppeln", `Nur ${COND}: Alles, was ein anderer Gast am Ende zählt, zählt doppelt. Sonst passiert nichts. 0 bleibt 0.`],
  },
};
const act = (id, a) => { const [name, text] = ACT_ROLE[id]?.[a] || ACT[a]; return { id: a, name, text }; };
// The same line about somebody else ("Du zählst" becomes "Sie zählt").
const third = (id, t) => { const f = she(id), E = f ? "sie" : "er", P = f ? "ihr" : "sein", cap = w => w[0].toUpperCase() + w.slice(1);
  return [[/\bDu zählst\b/g, cap(E) + " zählt"], [/\bdu zählst\b/g, E + " zählt"], [/\bzählst du\b/g, "zählt " + E], [/\bDu stehst\b/g, cap(E) + " steht"], [/\bbist du\b/g, "ist " + E],
    [/\bgewinnst du\b/g, "gewinnt " + E], [/\bDu nennst\b/g, cap(E) + " nennt"], [/\bDu bestimmst\b/g, cap(E) + " bestimmt"], [/\bDu schreibst\b/g, cap(E) + " schreibt"], [/\bDu versteckst\b/g, cap(E) + " versteckt"],
    [/\bdu selbst\b/g, E + " selbst"], [/\berfährst du\b/g, "erfährt " + E], [/Sag es deinem Lager rechtzeitig\./g, cap(P) + " Lager muss es rechtzeitig wissen."], [/\bbekommst du\b/g, "bekommt " + E], [/\baußer dir\b/g, f ? "außer ihr" : "außer ihm"], [/wenn du in einem Team bist/g, "wenn " + E + " in einem Team ist"], [/\bDu bist\b/g, cap(E) + " ist"], [/\bBist du\b/g, "Ist " + E], [/\bzählst\b/g, "zählt"], [/\bgewinnst\b/g, "gewinnt"], [/\bdeines\b/g, P + "es"], [/\bdu\b/g, E],
    [/\bDeine\b/g, cap(P) + "e"], [/\bDein\b/g, cap(P)], [/\bdeinem\b/g, P + "em"], [/\bdeinen\b/g, P + "en"], [/\bdeiner\b/g, P + "er"], [/\bdeine\b/g, P + "e"], [/\bdein\b/g, P]]
    .reduce((x, [r, w]) => x.replace(r, w), t); };
const actOf = (viewer, x, a) => { const o = act(x, a); return viewer === x ? o : { ...o, text: third(x, o.text) }; };

// [victory condition, good to know]
const TEAM = "Du gewinnst, wenn dein Team regiert.";
const GOAL = {
  president: ["Du gewinnst, wenn dein Lager regiert.", ["Nur du kannst jedem etwas versprechen, und mit deiner Partnerin hast du einen Platz mehr als die anderen Anführer.", "Die Garde (3) zählt für dich, solange du nicht abgesetzt wirst."]],
  partner: ["Du gewinnst, wenn der Präsident regiert.", ["Du willst, dass er diese Nacht mit seiner Macht übersteht."]],
  speaker: ["Du gewinnst, wenn dein Lager regiert.", ["Wird der Präsident abgesetzt, zählt seine Garde (3) für dich. Dafür brauchst du Stimmen.", "Du stimmst immer mit Ja."]],
  docker: ["Du gewinnst, wenn die Sprecherin regiert.", ["Deine Arbeiter wollen bessere Löhne, und nur sie hört zu.", "Die Bankierin bekommt von eurem Lager nichts und arbeitet dagegen. Sie weiß, dass du sie besteuern kannst."]],
  general: ["Du gewinnst, wenn dein Lager regiert.", ["Deine Soldaten können auch verhaften oder jemanden zum Schweigen bringen."]],
  second: ["Du gewinnst, wenn der General regiert. Oder allein: wenn heute Nacht der Kopf der Rebellen auffliegt.", ["Veröffentlicht irgendwer, du oder jemand anderes, über den richtigen Gast den Vorwurf „Rebellenführer“, gewinnst du, auch wenn der General verliert.", "Aber ist ein Vorwurf von dir falsch, zählst du 2 weniger, nicht 1.", "Dein General hätte lieber deinen Schutz, oder dass du zum Schweigen bringst, wer ihm schaden kann."]],
  ambassador: [TEAM, ["Greift Karst an und gewinnt, verlierst du: Das zu verhindern war deine Aufgabe."]],
  archbishop: [TEAM, ["Die Leute beichten bei dir. Dein Segen hilft allen, die etwas verbergen, wer auch immer sie sind.", "Du kannst selbst nichts veröffentlichen, aber du weißt, was der Präsident dir gebeichtet hat, und andere wüssten das gern.", "Du stimmst über die Absetzung des Präsidenten ab.", "Wird deinem Anführer ein Verbrechen nachgewiesen (Mord, Bestechung, Diebstahl, Fälschung), verlässt du sein Team."]],
  banker: [TEAM, ["Die Sprecherin kann dir dein Versprechen nicht geben. Du willst nicht, dass sie gewinnt, und nicht, dass die Garde des Präsidenten zu ihr wechselt.", "Die Anführerin der Hafenarbeiter kann dich besteuern: Sammelst du Kräfte, während sie es tut, bekommt sie, was du dir gibst. Tust du etwas anderes, ist ihre Nacht verschenkt. Ihr ratet beide."]],
  lawyer: [TEAM, ["Du bist stark durch andere: Du kannst einen Freund schützen oder stärker machen, und das ist jedem Anführer etwas wert."]],
  doctor: ["Du gewinnst nur, wenn die Rebellen gewinnen. Du verlierst, wenn jemand über dich den Vorwurf „Rebellenführer“ veröffentlicht.", [
    "Du bist heimlich der Kopf der Rebellen. Alle anderen sehen eine Ärztin, die ein Krankenhaus für die Armen will. Das ist deine Tarnung.",
    "In ein Team kommst du mit „Krankenhaus“ oder mit „Begnadigung der Rebellen“. Wer die Begnadigung für dich verlangt, verrät aber, wer du bist.",
    "Du stellst dich wie alle hinter ein Lager. In deinen Umschlag schreibst du zusätzlich eine Zahl: die genaue Stärke des Lagers, das am Ende regiert. Wer sich hinter die Rebellen stellt, schreibt auch eine Zahl.",
    "Sitzt du in einem Team, raten die Rebellen gemeinsam auf dein Team: Regiert es und ist irgendeine Rebellenzahl (oder deine) genau seine Stärke, gewinnen alle Rebellen und du, statt deines Teams.",
    "Hast du kein Team, rät jeder Rebell allein auf den Sieger: Du gewinnst nur, wenn deine eigene Zahl genau die Stärke des regierenden Lagers ist.",
    "Du willst also einen Platz, die Stärken von innen kennen und die Rebellen ihre Zahlen um deine verteilen lassen. Aber verrätst du dich dem Falschen, bist du erledigt. Der Stellvertreter des Generals jagt dich seit Jahren.", "Der Zensor kann eine Zahl streichen."]],
  senator: [TEAM, ["Du stimmst über die Absetzung des Präsidenten ab.", "Die Bankierin hält deine Schulden und kann damit deine Stimme bestimmen. Kommen die Schulden heraus, bist du frei von ihr, aber deine Stimme zählt gar nicht und deine Aktion scheitert."]],
  mine: ["Du gewinnst, wenn dein Team regiert. Oder: wenn du die Rebellen in der Mine versteckst und sie gewinnen.", ["Mit „Versteck in der Mine“ schreibst du eine eigene Rebellenzahl, auch wenn du in einem Team bist. Gewinnen die Rebellen, gewinnst du auch. Dann sammelst du aber keine Kräfte.", "Du stimmst über die Absetzung des Präsidenten ab."]],
  journalist: [TEAM, ["Du lebst davon, dass echte Geheimnisse herauskommen, und du kannst nicht neben dem Direktor arbeiten: Jede deiner Aktionen wirkt nur ganz, " + COND + ".", "Du weißt, dass die Sängerin Skandale erfindet. Ein erfundener ist für dich kein echtes Geheimnis."]],
  director: ["Du gewinnst, wenn dein Team regiert. Oder: wenn Karst angreift und gewinnt.", ["Die Sprecherin würde deinen Dienst schließen, darum kannst du nicht zu ihr.", "Karst bezahlt dich. Du darfst hinter Karst stehen: Dann zählt deine Stärke für den Angriff. Greift Karst nicht an, bist du ohne Team.", "Nichts hindert dich, falsche Gerüchte zu streuen."]],
  waiter: [TEAM, ["Dein Bruder starb beim Minenunglück letzten Winter. Du gibst der Minenbesitzerin die Schuld.", "Ein Glas Wein im richtigen Moment kann einen wichtigen Gast aufhalten."]],
  trader: ["Du gewinnst, wenn dein Team regiert. Oder: wenn Karst angreift und das Land einnimmt.", ["Krieg ist ein gutes Geschäft.", "Dein Trick, den außer der Bankierin niemand kennt: das Doppelspiel. Merken die Anführer es, schreibt keiner von ihnen „Waffenverträge“.", "Oder du verschenkst deine Stärke: Waffen für einen Gast."]],
  singer: [TEAM, ["Deine Stärke ist 0, aber dein Lied macht vier Gäste stärker.", "Dein Trick: Du hast einen Skandal erfunden, dass die Partnerin des Präsidenten eine Affäre mit dir hat. Es stimmt nicht, und sie weiß nichts davon.", "Veröffentlicht jemand das über die Partnerin (Vorwurf „Affäre“), gilt es als wahr, schadet ihr aber nicht: Wer es veröffentlicht, zählt 0, und du zählst, was er gezählt hätte.", "Verkauf die Geschichte also, am besten an einen Gegner deines Teams, und erzähl ihm irgendeine Wirkung. Nur die Journalistin weiß, dass du Geschichten erfindest."]],
  jailer: [TEAM, ["Du lebst von Verhaftungen: Du willst, dass die Anführer heute Nacht viel verhaften.", "Du kannst auch eine Zelle öffnen und einen Gast schützen."]],
  cook: [TEAM, ["Du verachtest vier Gäste: Botschafterin, Staranwalt, Minenbesitzerin und Waffenhändler. Du bist lieber nicht mit ihnen im Team.", "Spuckst du ihnen ins Essen, zählen sie 1 weniger, egal wo sie stehen. Das ist jedem Anführer etwas wert, der sie gegen sich hat."]],
  photographer: [TEAM, ["Du kannst veröffentlichen oder einem Gast mit deinen Fotos ein Alibi geben."]],
  bookie: [TEAM, ["Du musst die Stärken um dich herum besser kennen als alle anderen."]],
  censor: [TEAM, ["Die Rebellen tippen auf die genaue Stärke des Lagers, das regiert. Sitzt ihr Kopf in deinem Team und regiert ihr, nimmt ein Treffer deinem Team den Sieg.", "Du willst also raten, was sie schreiben, und sie raten, was du streichst."]],
  bodyguard: [TEAM, ["Du bewachst Leute für Geld: einen Gast deiner Wahl oder eine ganze Dreiergruppe. Oder du sammelst Kräfte."]],
};
const REBEL = ["Ohne Team bist du ein Rebell: Deine Stärke zählt für niemanden. Stellst du dich gleich hinter die Rebellen, hast du keine Nachtaktion: Deine Zahl ist deine Aktion.",
  "Eine Rebellenzahl schreibst du nur, wenn du hinter den Rebellen stehst. Stehst du hinter einem Anführer, der dich nicht aufschreibt, hast du keine Zahl. Sitzt der Kopf der Rebellen in einem Team, raten alle Rebellen gemeinsam auf sein Team. Sonst rät jeder allein auf den Sieger: Wer genau seine Stärke trifft, gewinnt mit."];

// [what is true, what happens if it comes out]
const SECRET = {
  massacre: ["Der General hat das Massaker von Hohlfurt befohlen.", "General und Stellvertreter zählen nur je 1, und der Erzbischof wendet sich vom General ab."],
  dying: ["Der Präsident ist todkrank.", "Zwei Ja-Stimmen mehr für seine Absetzung."],
  debt: ["Der Senator schuldet der Bankierin alles.", "Seine Stimme zählt nicht, seine Aktion scheitert, und niemand kann ihn mehr erpressen."],
  payroll: ["Karst bezahlt den Direktor des Geheimdienstes.", "Der Direktor hat Stärke 0, und seine Aktion scheitert."],
  identity: ["Die Ärztin ist der Kopf der Rebellen.", "Sie hat Stärke 0, und die Rebellen können heute Nacht nicht gewinnen."],
  fakephoto: ["Der Fotograf hat ein Beweisfoto gefälscht. Ein Unschuldiger saß deshalb beim Kerkermeister im Gefängnis.", "Der Fotograf hat Stärke 0, und seine Aktion scheitert."],
  bribe: ["Der Zensor nimmt Bestechungsgeld. Der Buchmacher hat ihn selbst bezahlt.", "Der Zensor hat Stärke 0, und seine Aktion scheitert."],
  affair: ["Erfunden: Alle sollen glauben, die Partnerin des Präsidenten habe eine Affäre mit der Sängerin. Es stimmt nicht.", "Wer es veröffentlicht, zählt 0, und die Sängerin zählt, was er gezählt hätte. Es gilt als wahr, kostet sonst nichts, und der Partnerin passiert nichts."],
};

// How you know (same pairs as KNOWS in sheets-41.js).
const WHY = {
  president: { partner: "ihr lebt zusammen", director: "er arbeitet für deine Regierung", banker: "sie hat deinen Krieg bezahlt" },
  partner: { president: "ihr lebt zusammen", archbishop: "er kommt jede Woche in den Palast", lawyer: "ein alter Schulfreund" },
  speaker: { docker: "deine engste Verbündete", senator: "ihr sitzt zusammen im Senat", journalist: "sie interviewt dich oft" },
  docker: { speaker: "deine engste Verbündete", banker: "du streitest mit ihr um jeden Lohn", mine: "ihre Bergleute reden mit deinen Hafenarbeitern" },
  general: { trader: "er verkauft dir deine Gewehre", second: "Jahre im selben Graben", speaker: "du beobachtest sie seit Monaten", docker: "ihre Streiks haben schon deine Züge gestoppt", director: "ihr teilt Geheimdienstberichte" },
  second: { general: "Jahre im selben Graben", ambassador: "ihr habt einen Waffenstillstand verhandelt", banker: "sie bezahlt eure Gewehre" },
  ambassador: { director: "du triffst ihn auf jedem Empfang", president: "du hast ihn oft getroffen", lawyer: "er hat alte Verträge aufgesetzt" },
  archbishop: { senator: "er beichtet bei dir", mine: "sie spendet viel an die Kirche", partner: "du kommst jede Woche in den Palast" },
  banker: { trader: "du finanzierst seine Geschäfte und hast seine Rechnungen an mehr als ein Lager gesehen", senator: "er schuldet dir alles", docker: "du streitest mit ihr um jeden Lohn", mine: "ihre Mine ist deine Kundin" },
  lawyer: { speaker: "du berätst den Senat", director: "du hast Leute verteidigt, die er verhaften ließ", partner: "eine alte Schulfreundin" },
  doctor: { mine: "deine Kämpfer verstecken sich in ihren Stollen", waiter: "er bringt deinen Leuten Essen", second: "er jagt dich seit Jahren" },
  senator: { speaker: "ihr sitzt zusammen im Senat", banker: "du schuldest ihr alles", mine: "ihr sitzt zusammen im Senat" },
  mine: { senator: "ihr sitzt zusammen im Senat", banker: "deine Bank", lawyer: "er hat dich einmal verklagt" },
  journalist: { singer: "sie hat dir einmal eine erfundene Geschichte verkauft, und deine Zeitung hat sie gedruckt", director: "du verfolgst ihn seit Jahren", speaker: "du interviewst sie oft", docker: "eine gute Quelle" },
  director: { president: "du schützt ihn seit Jahren", journalist: "du lässt sie beobachten", general: "ihr teilt Geheimdienstberichte" },
  trader: { general: "dein bester Kunde", second: "er holt die Gewehre ab", president: "er kauft für die Garde" },
  singer: { partner: "du singst im Palast", journalist: "sie schreibt über dich", waiter: "ihr trefft euch hinter der Bühne" },
  jailer: { director: "er bringt dir seine Gefangenen", general: "seine Soldaten bewachen deine Tore", photographer: "wegen seines Fotos saß ein Unschuldiger bei dir" },
  cook: { waiter: "dein Kollege in der Küche", archbishop: "du kochst für seine Feste", singer: "sie isst nach jeder Vorstellung spät" },
  photographer: { journalist: "sie druckt deine Fotos", singer: "du fotografierst ihre Auftritte", docker: "du hast ihre Streiks fotografiert" },
  bookie: { censor: "du bezahlst ihn", banker: "sie verwahrt dein Geld", general: "er wettet bei dir", trader: "du kennst seine Geschäfte" },
  censor: { journalist: "du liest alles zuerst, was sie schreibt", director: "ihr teilt Akten", speaker: "sie will deine Behörde schließen" },
  bodyguard: { president: "du hast ihn einmal bewacht", ambassador: "du bewachst sie heute Nacht", lawyer: "er zahlt dir gut" },
  waiter: {},
};

// Things somebody has found out: [about whom, text]. Shown on the card of that guest and under "Gut zu wissen".
const HEARD = {
  president: ["director", "Der Direktor wird nie die Sprecherin unterstützen: Sie würde seinen Dienst schließen."],
  speaker: ["journalist", "Die Journalistin kann nicht neben dem Direktor arbeiten. In einem Team ohne ihn ist sie mehr wert."],
  second: ["general", "Ein Bericht über die Kämpfe bei Hohlfurt ging einmal an den Senat und verschwand dort. Der General spricht nicht gern darüber."],
  ambassador: ["director", "Der Direktor gewinnt, wenn Karst angreift und gewinnt. Du verlierst, wenn das passiert."],
  director: ["waiter", "Der Bruder des Kellners starb in der Mine. Er wird der Minenbesitzerin nie verzeihen."],
  doctor: ["mine", "Die Minenbesitzerin kann die Rebellen in ihrer Mine verstecken: Dann schreibt sie auch eine Rebellenzahl und gewinnt mit dir."],
  docker: ["mine", "Die Minenbesitzerin sagt unter vier Augen, dass sie mit einem Sieg der Rebellen leben könnte."],
  banker: ["trader", "Der Waffenhändler kann heimlich hinter zwei Lagern zugleich stehen (Doppelspiel): Dann ist er in beiden Teams, zählt für beide 0 und gewinnt, wenn eines regiert. Die Anführer wissen nicht, dass er das kann."],
};
const KARST = "Greift Karst an, hat es halb so viel Stärke, wie Gäste da sind (abgerundet), plus 4.";
const EXTRA = {
  president: ["Der Erzbischof weiß aus der Beichte, dass du todkrank bist, und die Ärztin, die dich behandelt, weiß es auch."],
  general: ["Ein Bericht über das Massaker ging einmal an den Senat und verschwand dort. Mindestens ein Gast muss ihn gelesen haben. Du weißt nicht, wer.", "Greift Karst an, hat es halb so viel Stärke, wie Gäste da sind (abgerundet), plus 4, vielleicht etwas mehr."],
  director: ["Vielleicht hat dich heute jemand gesehen, als du Karsts Geld genommen hast. Du weißt nicht, wer.", KARST],
  ambassador: [KARST],
  journalist: ["Der Kellner hat heute etwas über den Direktor gesehen. Du weißt nicht, was. Auch der Senator verbirgt etwas. Jemand anderes hier muss es wissen."],
  senator: ["Bisher wissen nur du und die Bankierin von deinen Schulden.", "Du saßt im Armeeausschuss, als der Bericht über Hohlfurt verschwand: Du hast ihn gelesen. Der General würde viel für dein Schweigen zahlen, seine Gegner für dein Wissen. Hast du es einmal erzählt, hast du nichts mehr zu verkaufen."],
  waiter: ["Beim Servieren hast du gesehen, wie der Direktor Geld von Karst nahm (Vorwurf „Bestechung“). Du kannst es nicht selbst veröffentlichen, aber seine Gegner und die Journalistin gäben etwas dafür, und er vielleicht für dein Schweigen. Hast du es einmal erzählt, hast du nichts mehr zu verkaufen.", "Ab Mittag: Niemand beachtet einen Kellner. Darum weißt du von mehr Gästen als die meisten, was sie nachts tun können."],
  second: ["Du jagst die Rebellen seit Jahren. Du weißt nicht, wer sie anführt."],
  mine: ["Die Rebellen verstecken sich in deinen alten Stollen. Du weißt nicht, wer sie anführt."],
  jailer: ["Ein Unschuldiger saß in deinem Gefängnis, weil der Fotograf ein Beweisfoto gefälscht hat (Vorwurf „Fälschung“). Außer euch beiden weiß das niemand hier."],
  doctor: ["Der Präsident ist dein Patient: Daher weißt du, dass er todkrank ist. Du kannst es nicht selbst veröffentlichen, aber seine Gegner würden dafür zahlen, und er vielleicht für dein Schweigen.", "Der Kellner kann einem Gast Wein überschütten. Das würde eine Veröffentlichung aufhalten."],
};

// Common knowledge (public rules, "What can happen at night").
const PUBLIC_ACTS = {
  director: ["arrest"], general: ["defend"], president: ["extra"], partner: ["extra"], speaker: ["publish"], docker: ["publish"], second: ["publish"], senator: ["publish", "speech"], journalist: ["publish"], photographer: ["publish"],
  jailer: ["arrest", "warden"], censor: ["arrest", "cross"], bodyguard: ["protect", "guard"], cook: ["feast", "spit"], bookie: ["bet", "race"], archbishop: ["bless"], trader: ["deliver"],
};
const CAMP_OF = { p: "des Präsidenten", s: "der Sprecherin", g: "des Generals" };
const byWho = x => { const c = "psg".split("").filter(k => G.MENUS[k].includes(x)); return c.length === 3 ? "alle drei Anführer" : c.map(k => ({ p: "Präsident", s: "Sprecherin", g: "General" })[k]).join(" und "); };
const wantOf = id => { const w = id === "doctor" ? "hospital" : G.ROLES[id].wants; return w ? { id: w, name: WANT[w], by: byWho(w) } : null; };
const publicWin = id => { const R = G.ROLES[id]; if (G.LEADER[R.team] === id) return `Gewinnt, wenn ${she(id) ? "ihr" : "sein"} Lager regiert.`;
  if (R.team) return `Gewinnt, wenn das Lager ${CAMP_OF[R.team]} regiert.`; return `Gewinnt, wenn ${she(id) ? "ihr" : "sein"} Team regiert.`; };
const publicCamp = id => G.ROLES[id].team ? `Lager ${CAMP_OF[G.ROLES[id].team]}` : null;
const secretsAbout = (x, S, viewer) => Object.keys(S).filter(k => (viewer === undefined ? S[k].about === x && !S[k].fake : S[k].about === x && S[k].knows.includes(viewer)))
  .map(k => ({ id: k, text: SECRET[k][0], effect: SECRET[k][1], charge: DE.CHARGE[S[k].charge] || S[k].charge }));

// Your own card: everything open.
// A leader and their right hand know each other's strength and abilities from the start, not only from noon (user 2026-12-31)
const mate = (a, b) => !!G.ROLES[a].team && G.ROLES[a].team === G.ROLES[b].team;
// a line about a role that is not in tonight's cast is left out (app playtest 2: Singer and Censor at 16 guests)
const ONLY = { "Sängerin": "singer", "Zensor": "censor", "Waffenhändler": "trader", "Kerkermeister": "jailer", "Koch": "cook", "Fotograf": "photographer", "Buchmacher": "bookie", "Leibwächterin": "bodyguard" };
const here = cast => t => !Object.entries(ONLY).some(([w, r]) => t.includes(w) && !cast.includes(r));
const { NOON } = require("./mittag");
// what `viewer` knows about `x` now: everything (leader and right hand), or the noon pieces
const facts = (viewer, x, cast, noon) => !cast.includes(x) ? [] : mate(viewer, x) ? ["all"] : noon ? (NOON[viewer] || []).filter(([y]) => y === x).map(([, f]) => f) : [];
function own(id, cast, L, noon = true) {
  const R = G.ROLES[id], S = G.secretsOf(cast);
  const known = cast.filter(x => x !== id && facts(id, x, cast, noon).length);
  const heard = HEARD[id] && cast.includes(HEARD[id][0]) ? HEARD[id] : null;
  const learn = Object.keys(S).filter(k => S[k].knows.includes(id)).map(k => S[k].about);
  const about = [...new Set([...known, ...learn, ...(heard ? [heard[0]] : [])])].filter(x => x !== id);
  return {
    id, label: L(id), role: DE.ROLE[id], str: R.str, blurb: BLURB[id], camp: publicCamp(id),
    want: id === "doctor" ? { ...wantOf("doctor"), real: WANT.pardon } : wantOf(id), // user 2026-12-31: openly the Doctor wants the hospital
    acts: G.ACTIONS[id].map(a => act(id, a)), win: GOAL[id][0], more: [...GOAL[id][1], ...(R.team || id === "doctor" ? [] : REBEL)].filter(here(cast)),
    secrets: secretsAbout(id, S), tips: [...(EXTRA[id] || [])].filter(Boolean).filter(here(cast)),
    about: about.map(x => ({ id: x, label: L(x), what: [...(f => f.includes("all") ? ["Stärke", "Fähigkeiten"] : f.map(a => a === "str" ? "Stärke" : act(x, a).name))(facts(id, x, cast, noon)), learn.includes(x) && "Geheimnis", heard?.[0] === x && "ein Gerücht"].filter(Boolean) })),
  };
}

// Another guest's card as `viewer` sees it. `mine: true` marks what only the viewer knows (gold frame).
function view(viewer, x, cast, L, noon = true) {
  const R = G.ROLES[x], S = G.secretsOf(cast);
  const f = facts(viewer, x, cast, noon), all = f.includes("all"), k = f.length > 0;
  const hidden = a => SH.hidden(x, viewer)(a);
  const pub = (PUBLIC_ACTS[x] || []).map(a => ({ ...actOf(viewer, x, a), mine: false }));
  const acts = all ? G.ACTIONS[x].filter(a => !hidden(a)).map(a => ({ ...actOf(viewer, x, a), mine: !(PUBLIC_ACTS[x] || []).includes(a) }))
    : [...pub, ...f.filter(a => a !== "str" && !(PUBLIC_ACTS[x] || []).includes(a)).map(a => ({ ...actOf(viewer, x, a), mine: true }))];
  const knowsStr = all || f.includes("str");
  const heard = HEARD[viewer]?.[0] === x ? HEARD[viewer][1] : null;
  return {
    id: x, label: L(x), role: DE.ROLE[x], blurb: BLURB[x], camp: publicCamp(x), want: wantOf(x),
    str: knowsStr || x === "general" ? R.str : null, strMine: knowsStr && x !== "general",
    why: all ? WHY[viewer]?.[x] || null : k ? (NOON[viewer] || []).find(([y]) => y === x)[2] : null,
    acts, actsMine: acts.some(a => a.mine), actsUnknown: G.ACTIONS[x].length - acts.length, // user 2027-01-01: show how many are unknown
    win: publicWin(x), heard, secrets: secretsAbout(x, S, viewer),
  };
}

module.exports = { own, view, WANT, wantName: w => WANT[w] || w, act };
