// The story texts (user 2027-01-02). Lore never states a rule, and a guest without a secret gets no story that sounds like one of the charges.
// No story of a guest who looks for a team speaks for or against one of the three leaders: that is for the players to decide.
// The night itself is told in regeln-de.md, section "Die Geschichte"; the app shows that section once after joining.

// only the guest reads their own story
const STORY = {
  president: "Du wolltest das Amt für ein Jahr. Dann kam der Krieg, und danach fand sich immer ein Grund zu bleiben. Dein Porträt hängt in jeder Schule. Der Maler hat dich freundlicher gemacht, als du bist.",
  partner: "Die Zeitungen schreiben über deine Kleider. Keine schreibt, dass du jede Rede zuerst hörst und ihm sagst, was niemand sonst sich traut. Du merkst dir jeden Namen in diesem Saal, auch die der Kellner.",
  speaker: "Sieben Jahre hast du einen Senat geleitet, der nichts entscheiden durfte. Du hast trotzdem jede Sitzung pünktlich eröffnet. Heute Nacht soll es sich gelohnt haben.",
  docker: "Mit vierzehn hast du Kisten geschleppt, mit zwanzig den ersten Streik angeführt. Auf Bällen weißt du nie, wohin mit den Händen. Die Schwielen gehen nicht weg, und das ist dir recht.",
  general: "Sieben Jahre hast du die Front gehalten. Jetzt reden alle vom Frieden, am lautesten die, die nie dort waren. Von Hohlfurt redet niemand. Du schläfst seitdem bei Licht.",
  second: "Der General hat dich bei Schnee zwei Kilometer weit getragen. Seitdem widersprichst du ihm nur unter vier Augen. Die Waffenruhe für heute hast du selbst ausgehandelt. Schlafen wirst du trotzdem nicht.",
  ambassador: "Als Kind warst du im Internat in Valden, und die Bankierin war deine beste Freundin. Nach dem Abschied hast du ihr zwei Jahre lang geschrieben. Sie hat nie geantwortet. Heute Abend hat sie sich dir vorgestellt. Zum dritten Mal.",
  archbishop: "Die halbe Stadt kniet vor dir und flüstert. Du vergibst allen. Vergessen kannst du leider nichts.",
  banker: "Du hast den Krieg bezahlt, und niemand hat dir je gedankt. Also hast du dir den Dank selbst genommen, in kleinen Beträgen. Es waren sehr viele kleine Beträge.",
  lawyer: "Du hast über Diebe, Minister und einmal über einen Papagei geurteilt. Alle sagten danach, du seist streng, aber gerecht. Nur der Papagei hat Berufung eingelegt. Eine Akte hast du nie schließen können, und ihre Hauptfigur steht heute Abend am Buffet.",
  doctor: "Nachts in der Altstadt hast du Kinder sterben sehen, denen ein Löffel Medizin gefehlt hat. Irgendwann reichte dir das Heilen nicht mehr. In den Bergen kennen sie deine Stimme, aber kaum jemand dein Gesicht.",
  senator: "Erst waren es die Pferde, dann die Karten, dann der Versuch, beides zurückzugewinnen. Die Bankierin hat alles übernommen, ohne ein Wort. Seitdem grüßt sie dich besonders freundlich.",
  mine: "Dein Großvater hat den ersten Stollen selbst gegraben. Du warst noch nie unten, der Staub ruiniert die Schuhe. Nach dem Einsturz hast du Kränze geschickt, alle gleich groß. Warum die Familien dich nicht mehr grüßen, verstehst du bis heute nicht.",
  journalist: "Deine Zeitung hatte einmal vierzig Leute. Heute seid ihr zu dritt, und einer davon ist der Drucker. Du hast dir für heute Abend einen neuen Block gekauft. Du hoffst, dass er nicht reicht.",
  director: "Du hast über jeden hier eine Akte. Deine eigene hast du verbrannt. Dein zweiter Auftraggeber sitzt in Karst und zahlt pünktlich. Das kann man vom ersten nicht sagen.",
  waiter: "Dein Bruder war neunzehn, als der Stollen einbrach. Drei Tage hast du am Schacht gewartet, dann haben sie aufgehört zu graben. Heute schenkst du der Frau Wein ein, der die Mine gehört. Sie hat dich nicht erkannt.",
  trader: "Andere beten für den Frieden, du rechnest ihn durch. Es sieht nicht gut aus. Dabei mögen dich heute Abend alle, sogar die, auf die man mit deiner Ware gezielt hat.",
  singer: "Seit die Oper geschlossen ist, singst du auf Empfängen, zwischen Suppe und Fisch. Man klatscht höflich. Du hast beschlossen, dass heute wieder jeder über dich spricht. Es muss ja nicht stimmen.",
  jailer: "Deine Gäste bleiben länger als die im Palast und beschweren sich weniger. Einer saß zwei Jahre, obwohl er nichts getan hatte. Zum Abschied hast du ihm deinen Mantel geschenkt.",
  cook: "Siebzig Teller, drei Öfen, kein Dank. Vier Gäste haben dein Essen schon einmal zurückgehen lassen. Du weißt noch genau, welche.",
  photographer: "Ein gutes Bild zeigt die Wahrheit, ein sehr gutes macht sie. Das hast du einmal für ein Gericht bewiesen. Seitdem fotografierst du lieber Hochzeiten.",
  bookie: "Du nimmst Wetten auf Pferde, Boxer und Regierungen an. Regierungen sind am leichtesten: Man muss nur wissen, wer wen kennt. Heute Abend kennst du fast alle.",
  censor: "Du hast elftausend Artikel gestrichen und jeden davon gelesen. Niemand im Land ist besser informiert. Manche zahlen dafür, dass du einmal schlecht liest.",
  bodyguard: "Du stehst seit zwanzig Jahren neben wichtigen Leuten und schaust in die andere Richtung. Noch nie hat dich jemand gefragt, was du denkst. Heute stehst du selbst auf der Gästeliste.",
};

// how a secret came about: read by whoever knows it
const SECRET_STORY = {
  massacre: "Hohlfurt war ein Dorf mit vierzig Häusern. Man sagte ihm, dort schliefen Rebellen. Er gab den Befehl, bevor jemand nachgesehen hatte.",
  dying: "Man gab ihm noch den Herbst, er hat sich den Winter dazugenommen. In seinen Reden macht er jetzt lange Pausen. Alle halten es für Würde.",
  debt: "Erst Pferde, dann Karten, dann Pferde und Karten. Am Ende lag bei der Bankierin ein Stapel Schuldscheine, so dick wie das Gesetzbuch.",
  payroll: "Einmal im Monat steckt ein Umschlag ohne Absender in seinem Mantel. Er zählt nie nach. Karst hat sich noch nie verrechnet.",
  identity: "Am Tag verbindet sie Wunden, in der Nacht schickt sie Befehle in die Berge. Ihre Leute kennen nur eine Stimme und eine Handschrift.",
  embezzled: "In der Kriegskasse fehlte jeden Monat ein wenig. Nie genug, um aufzufallen, nur genug für ein Haus am See. Einmal gab es eine Akte darüber. Am nächsten Morgen war sie verschwunden, und niemand wusste, wer sie geholt hatte.",
  fakephoto: "Vor Gericht fehlte ein Beweis, also hat er einen entwickelt. Der Mann auf dem Bild war an dem Abend zu Hause. Er saß zwei Jahre.",
  bribe: "Manche Artikel verschwinden, andere rutschen durch. Es kommt darauf an, was zwischen den Seiten liegt, wenn man sie ihm reicht.",
  affair: "Es gab einen Ball, einen Handkuss und zu viel Sekt. Mehr war nicht. Der Rest ist erfunden, und er klingt besser als die Wahrheit.",
};
module.exports = { STORY, SECRET_STORY };
