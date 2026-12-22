# The Winter Ball v3: rules-lawyer review

I reviewed `design/08-winter-ball-v3-rules.md` against `prototype/winterball/engine.js`. Test scenarios are in
the scratchpad (`sc.js`, `sc2.js`, `sc3.js`). Issues are in priority order, the ones that hurt the game most first.
Each issue has a short fix. Fixes marked **(option)** are suggestions; none of them is decided yet.

---

## Top problems (game-breaking or close to it)

### 1. The Director chooses the ruler, and wins nearly every time
He seals last, sees the totals and can arrest anyone, claimants included. His goal is simply "stand behind the
ruler". So at 22:00 he picks the result. I brute-forced his options (every back, action and target) in three
realistic General-vs-Speaker setups (`sc3.js`). In **every** setup he had a winning envelope, and usually he could
choose between two rulers. For example, *Arrest Kettle* removes Kettle's 3 strength and his yes vote, so
impeachment fails and the result flips. The afternoon turns into "court the Director". That is just
"most friends wins" with a single friend who matters.
- **Fix A (minimal):** keep "seals last", drop "sees the totals". He then knows only what people tell him, and what
  Pim chooses to sell him from the envelope Pim read. Late sealing stays a privilege, not omniscience.
- **Fix B (option):** keep the peek, but *Arrest* can't target a claimant or a senator.
- **Fix C (option):** keep the peek, but make his goal harder: "you stood behind the ruler **and** your Hollow Ford
  file was published or burned". He then has to spend his action on the file, not only on arrests.

### 2. Karst and the General: Invade defeats itself, so Bridge and March are dead and Radio dominates
- *Invade* fails if **any** claimant promised the Treaty. Promising the Treaty is also how claimants buy the
  Ambassador's 3. So every serious claimant promises it, Invade never works, Karst is never a threat, and
  **Close the bridge is useless**. (In `sc.js` #8, even a no-Treaty Karst push with the Director and the Front on
  board only ties at 11.)
- The **Ambassador wins in almost every game** (in 7 of the 9 scenarios I tested). Any likely ruler with the Treaty
  is enough, and she doesn't even need to back them.
- Hollow Ford is the General's *own secret*, so the Editor's **Dig** (or the Archbishop's Confession) gets it
  without the Director. It is then always publishable. That makes **Seize the radio** almost always right for the
  General: published, Hollow Ford costs him 2 to 7 strength. Radio also kills every other publication, so the
  Editor and Pim lose by default. *March* only takes 2 from a President who is usually impeached anyway.
- **Fix:** drop the Treaty clause from Invade ("Karst's own 3 count double. That's all."). Karst then threatens
  6 to 9 strength in every game. The General faces a real dilemma: **Bridge** (stop Karst) or **Radio** (bury Hollow
  Ford). The Ambassador faces one too: gamble on *Invade*, or back a Treaty claimant with *Extract*/*Expose*.
- **Fix:** Ambassador's goal becomes "Karst rules, or **you stood behind the ruler** and the ruler promised the Treaty."
- **Fix (option):** Dig and Confession can't target claimants. The Hollow Ford file is then really the
  Director's to trade, which also gives him something to do besides arresting.

### 3. Hidden consequences make planning blind
"Nobody knows the consequence until it is published." So the Editor (who holds *dying* and *husband*) is
choosing almost blindly, and the President doesn't know why he fears *dying*. Yet the role cards already hint at
consequences ("Needs: Hollow Ford to stay buried"). Either players plan with knowledge the rules say they don't
have, or the press is a lottery.
- **Fix:** "The subject of a secret knows its consequence. Others learn it only when it's published, or if the
  subject tells them." This adds blackmail and bluffing, and players can plan.

### 4. Wren's identity is trivially deduced
Kettle knows he isn't Wren, so it's one of two. Either Wren clue ("Wren is not X") settles it, and so does one
innocent cover saying "not me". If clues can be **Shown** (the rules don't say), the deduction is certain within an
hour. Then *Accuse* always hits unless Wren hides, and the hidden-identity layer collapses.
- **Fix:** "Wren clues and your own innocence are not secrets: they can be told, never Shown." Kettle's guess then
  depends on whom he trusts. Also say that Dig and Confession never reveal Wren.
- **Fix (option):** add a fourth possible cover (Fane) so a single clue doesn't settle it.

---

## Dominated actions and roles without a real decision

| Role | Problem | Fix |
|---|---|---|
| President | *Decree* needs the General behind him, but the General's goal is to rule himself, so it never happens (and if it did, that's a General who can't win making a king). His real options are only Generosity or Dissolve. He is the weakest claimant: Speaker + Kettle + Whip = 3 yes votes automatically once the Speaker promises Elections. His path does exist: with Kettle's filibuster and 3 promises he won with 13 in `sc.js` #7. | *Decree:* "The Guard arrests one guest. Fails if the General Marches." This also gives *March* a purpose. |
| General | *March* and *Bridge* are dominated by *Radio* (see #2). | Covered by #2 and the Decree fix. |
| Madame Fane | *Flee* is dominated. Her goal doesn't care whether she's arrested, and Flee voids her strength and vote anyway. It only helps against the knife, and Wren rarely targets her. | Replace it with *Call in the debt:* "Kettle's strength and Rally go where you stand." The debt secret's consequence becomes "Fane can't call in the debt". This creates Fane–Kettle tension. |
| Kettle | *Accuse* doesn't help his own goal (Elections). It is purely a service to others (the Archbishop, claimants afraid of the knife). That's fine as a trade good, but after fix #4 it is also a real gamble. | OK after fix #4. **(option)** Kettle's goal adds "...or you correctly accused Wren". |
| Archbishop | "The Front doesn't rule" is almost always true, so it adds nothing. | **(option)** "...and Karst doesn't rule". This matters once Invade is real (#2), and fits his daughter in Karst. |
| Pim (not Wren) | Fine once the Radio–Wine–Burn triangle exists: wine the General (beats Radio) or wine the Director (beats Burn). But if Hollow Ford can't reach a publisher, he knows by 21:30 that he has lost, and he still holds Wine and a read envelope. That's the kingmaking risk. | Keep Dig on the General (or the Director holding the file after fix #2) so the route always exists. **(option)** Pim's goal: "Hollow Ford is published **or** the General is arrested or killed". |
| Wren | The Front ruling is not realistic, since nobody else gains from it, so Amnesty is the only path. That's acceptable: Front letters plus the knife threat make "promise Amnesty or else" a good extortion line. | None needed. Make sure the intro says the Front can buy a promise anonymously. |

Coalition totals with the engine (all with an active Wren):
- General (mine + church) with Fane Fund, Archbishop, Director: **11**. Speaker (elections + treaty) with Kettle Rally,
  Ambassador, Editor Broadcast, Pim, plus impeachment: **14**. The Speaker wins; winners: Speaker, Ambassador, Kettle (3).
- If Fane uses *Buy a vote* on Kettle instead of Fund: impeachment fails, Speaker 12, General 9, President 5. The
  Speaker still wins.
- President (Generosity: elections, mine, church) with Kettle *Filibuster*, Fane, Archbishop *Excommunicate*,
  Director: **13**, and he rules. Winners: President, Archbishop, Fane, Kettle, Director (5).
- Winner counts across 9 scenarios: 3 to 5. **Good.** But the Speaker is structurally favoured: impeachment swings
  4 strength and removes a rival. Watch for this in playtests.

---

## Ambiguities: rules text vs engine (and engine bugs)

1. **Whip vs. Buy order.** "Counts the same as yours": Fane's vote as written, or as whipped? The engine applies
   the Whip first, so if the Speaker whips Fane, Fane's bought vote becomes **yes** (her Buy backfires; tested).
   *Fix:* "Buy copies the vote you **wrote**."
2. **Arrested Director still wins.** The engine checks his written backing even when he is arrested. The rules say
   an arrested envelope is void. *Fix (engine):* `director: active("director") && ...`.
3. **Kettle's Rally under "Karst money".** The secret says Kettle's *strength* can't go to the Speaker. The engine
   blocks his 1 but lets Rally's +2 through (tested). *Fix:* say "Kettle's and the Archbishop's **support**
   (including Rally)" and block it in the engine, or state that Rally still counts.
4. **Impeached President who is arrested.** The engine doesn't move the Guard to the Speaker (Speaker 12 instead of
   14, tested). Rules: "his Guard's 2 goes to the Speaker." *Fix:* "The Guard goes to the Speaker even if the President
   is arrested or killed" (the Guard belongs to the office), and change the engine to match.
5. **March vs. impeachment.** The engine gives an impeached Guard to the Speaker even when the General Marches.
   Rules are silent. *Fix:* one line: "If impeached, the Guard follows the Speaker; March doesn't affect it."
6. **Wine on Wren removes the Front's 3** (the engine turns the whole Wren line off). Wine on anyone else leaves
   their strength. *Fix:* say it explicitly: "Wine on Wren also stops the Front's 3." Or let the 3 still count.
7. **Decree "General stands behind you".** The engine checks the written envelope, even if the General is arrested
   by a simultaneous Arrest. *Fix:* "as written".
8. **Door on yourself.** The engine says Pim can't free himself (he can't act once arrested). But Wine still works
   if Pim is arrested ("what has happened stays"). *Fix:* "Pim can't open his own door."
9. **Editor under Wine.** "Happens even if arrested or killed" but Wine cancels it (engine). Consistent with Wine's
   rule. *Fix:* add "but not if wined" to the Editor's card.
10. **"Real consequence"** (Editor's goal). The engine reads this as "a secret whose consequence isn't 'none'", even
    if it changes nothing (for example *mine* when Fane fled). *Fix:* "a secret with a listed consequence".
11. **Showing a Wren clue / Digging a cover.** Is a clue a secret? Does Dig on Wren reveal Wren? (See #4.)
12. **Engine doesn't validate targets.** A bad Excommunicate target makes totals NaN, a bad Strike target crashes,
    and Whip/Buy/Excommunicate accept self or non-senator targets silently. *Fix:* validate targets per action.
13. Small point: the President's "wins ties" trait repeats the tie order. Harmless, but one of them can go.

---

## Information and timing problems

- **After 21:00:** can sealed guests still talk to, or *Show* to, Pim and the Director? This decides whether Pim
  can sell what he read to the Director, and whether a sealed Ambassador can push the payroll file. *Fix:* "After you
  seal you may talk, but no more Show or day abilities." That keeps the 21:00–22:00 whisper drama.
- **Pim's read:** does it include the Wren line? If yes, reading a cover's envelope unmasks Wren to Pim. Both are
  fine, but it must be stated. *Recommendation:* the Wren line is a separate sheet that Pim can't read.
- **Director's totals** (if kept): do they include the Front's 3, Rally, Fund, Broadcast, Invade, impeachment?
  "Written backing" suggests base strength plus the Front. State it: "base strength of written backing, including
  the Front's 3". That also tells him where the Front went, a strong clue about Amnesty deals.
- **Show is unlimited copying.** Any secret can reach all three publishers within minutes. That's fine because Burn
  covers every copy, but say "Burn stops every copy".
- **Day abilities "once each":** say whether Confession and Dig can target someone whose own secret is "none" (the
  Editor), and that they return nothing then.

---

## Short list of edits, in order
1. Director: no totals peek (or no arresting claimants or senators).
2. Invade: drop the Treaty clause. Ambassador's Treaty win also needs "you stood behind the ruler".
3. Secret consequences: known to the subject.
4. Wren clues and innocence can be told, never Shown.
5. Decree: "The Guard arrests one guest; fails if the General Marches."
6. Fane: replace Flee with *Call in the debt*.
7. Clarify the 13 ambiguities above. Fix the engine: Director arrested, Guard transfer, Rally under Karst money,
   target validation.
