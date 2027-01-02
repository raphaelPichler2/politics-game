// "Dein erster Schritt" on the own card, for somebody who plays for the first time (user 2027-01-02).
// [what matters for you, what to find out first]. Short; no advice for or against a camp; never who knows the guest's secret;
// no guest who may not be there yet. What stands here is not repeated under "Gut zu wissen".
const START = {
  president: ["Wirst du abgesetzt, zählt deine Garde (3) für die Sprecherin. Wer abstimmt, ist für dich darum so wichtig wie ein starker Gast.", "Wer stimmt ab, und was will er dafür, dass du bleibst?"],
  partner: ["Verdoppeln ist deine stärkste Fähigkeit, und sie bringt am meisten bei jemandem in eurem Team, der schon stark ist.", "Wer in eurem Team ist am stärksten, und könnte ihn jemand verhaften?"],
  speaker: ["Wird der Präsident abgesetzt, wechselt seine Garde (3) zu dir. Dafür braucht es mehr Ja als Nein.", "Wie wollen der Senator, die Minenbesitzerin und der Erzbischof stimmen, und was überzeugt sie?"],
  docker: ["Nur wenige Gäste können veröffentlichen, und du bist eine davon. Ein wahrer Vorwurf kann einen starken Gast ausschalten.", "Wer hier verbirgt etwas, und wer weiß davon?"],
  general: ["Wird dein Geheimnis nachts veröffentlicht, zählen du und der Oberst nur noch 1. Du kannst Mitwisser auf deine Seite holen oder nachts jemanden zum Schweigen bringen.", "Wer kennt es, und wer könnte es veröffentlichen?"],
  second: ["Du gewinnst mit dem General, oder allein, wenn veröffentlicht wird, wer die Rebellen anführt. Rate aber nicht blind: Ein falscher Vorwurf kostet dich 2.", "Wer könnte die Rebellen anführen, und wer weicht dir aus?"],
  ambassador: ["Du bist stark, darum will dich jedes Lager haben. Und darum will dich nachts vielleicht jemand verhaften.", "Wer kann dich schützen, und in welches Team geht die Bankierin?"],
  archbishop: ["Du hast drei Dinge, die andere brauchen: deine Stimme, eine Predigt, die einem Gast 2 Stärke gibt, und das Geheimnis des Präsidenten.", "Wer braucht was davon, und was bietet er dir?"],
  banker: ["Du kannst dir selbst 3 Stärke geben, mehr als jeder andere. Wird aber dein Geheimnis veröffentlicht, zählst du 0.", "Wer scheint etwas über dich zu wissen, und wer könnte es veröffentlichen?"],
  lawyer: ["Du kennst das Geheimnis der Bankierin. Wird es nachts veröffentlicht, bringt dir ein Urteil über sie 2 Stärke. Du selbst kannst aber nicht veröffentlichen.", "Wer kann veröffentlichen, und was ist ihm dein Wissen wert?"],
  doctor: ["Du brauchst die genaue Stärke deines Teams. Je mehr dir die anderen erzählen, desto besser kannst du sie ausrechnen. Lass dir nicht anmerken, warum du fragst.", "Wie stark sind die anderen, und was haben sie heute Nacht vor?"],
  senator: ["Du hast eine Stimme, kannst veröffentlichen und kennst das Geheimnis des Generals. Alle drei Lager können dich gut brauchen.", "Wer bietet dir am meisten, und glaubst du ihm?"],
  mine: ["Du stimmst über den Präsidenten ab und kannst dir selbst 2 Stärke geben. Beides kannst du einem Lager anbieten.", "Wer braucht deine Stimme, und wer schreibt dein Versprechen wirklich auf?"],
  journalist: ["Deine Fähigkeiten sind am stärksten, wenn heute Nacht ein echtes Geheimnis veröffentlicht wird und der Direktor nicht in deinem Team ist.", "Wer hier verbirgt etwas, und wer könnte es dir verraten?"],
  director: ["Du kannst verhaften, und das ist für jedes Lager wertvoll. Wird aber dein Geheimnis veröffentlicht, zählst du 0, und deine Aktion scheitert.", "Wer hat dich vielleicht gesehen, und was will er für sein Schweigen?"],
  waiter: ["Verdoppeln ist deine stärkste Fähigkeit, und sie bringt am meisten bei jemandem, der schon stark ist.", "Wer ist stark, und in welches Team will er?"],
  trader: ["Du kannst einem Gast 3 Stärke geben und zählst dafür selbst 0. Noch mehr bringt das, wenn jemand diesen Gast auch verdoppelt.", "Wem würden deine Waffen am meisten nützen, und wer kann verdoppeln?"],
  singer: ["Dein erfundener Skandal klappt nur, wenn jemand ihn glaubt und nachts veröffentlicht. Dann bekommst du die Stärke dieses Gastes.", "Wer kann veröffentlichen, ist stark und sucht noch einen Vorwurf?"],
  jailer: ["Du kannst selbst jemanden verhaften, oder du zählst 1 mehr für jeden, den andere verhaften.", "Wer will heute Nacht wen verhaften?"],
  cook: ["Dem Kellner kannst du 2 Stärke geben, vier anderen Gästen je 1 wegnehmen. Das wirkt in jedem Team.", "In welche Teams gehen diese fünf, und wem hilft das?"],
  photographer: ["Du kannst veröffentlichen, hast aber selbst ein Geheimnis. Wird es veröffentlicht, zählst du 0, und deine Aktion scheitert.", "Wer hier verbirgt etwas, und wer könnte etwas über dich wissen?"],
  bookie: ["Mit einer gewonnenen Wette gibst du deinem Team 2 oder 3 Stärke. Dafür musst du gut schätzen, wie stark die Lager am Ende sind.", "Wie stark ist dein Team, und wie knapp wird es?"],
  censor: ["Du kannst einen starken Gast verhaften oder den Rebellen eine Zahl streichen. Wird aber dein Geheimnis veröffentlicht, zählst du 0.", "Wer ist stark, und wer könnte etwas über dich wissen?"],
  bodyguard: ["Starke Gäste werden nachts gern verhaftet oder erstochen. Du kannst das verhindern, und das ist viel wert.", "Wer hat Angst vor heute Nacht, und was bietet er dir?"],
};
module.exports = { START };
