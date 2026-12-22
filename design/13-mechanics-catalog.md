# 13 — Mechanics catalog (lore stripped off)

Status: **reference + idea pool, nothing decided** (2026-12-21).
Purpose: look at the game as *building blocks*, not as characters. For each block: what exactly it does,
what choice it creates, which incentive it puts on players, how it went in tests, and which lore can carry it.
Part A is the exact inventory of v6.1 (source of truth: `design/11-winter-ball-v6-rules.md` + `prototype/winterball/engine.js`).
Part B lists new blocks with exact rules. Part C says what fits together.
Role/setting ideas live in `design/12-ideas-pool.md`.

---

## 0. The incentives we want (the "levers")

Every mechanic should pull at least one of these. Codes are used in the tables below.

| Code | Incentive | Why (user constraint) |
|---|---|---|
| **COOP** | You can't reach your goal alone; you need specific other people | alliances emerge organically, talking pays |
| **PD** | Keeping a deal is good, breaking it is tempting (prisoner's dilemma) | pacts as PD, not oaths |
| **INFO** | Information is valuable, tradeable and can be faked or withheld | asymmetric info, deduction |
| **GUESS** | A mind game where reading people beats calculation | "randomness that feels like choice" |
| **ANTI** | Joining the biggest bloc is *not* automatically safe | "most friends wins" must not dominate |
| **PATH** | Every player keeps a real path to win, and losers don't pick the winner | no kingmaking |
| **DEF** | You can pre-emptively protect yourself against being snaked | round 5 |
| **TALK** | Something you can only learn or arrange by talking during the day | party format |

---

## Part A — What v6.1 contains, exactly

### A1. Core

| # | Block | Exact rule | Choice it creates | Levers | Observed |
|---|---|---|---|---|---|
| A1.1 | **Strength & backing** | Each guest has fixed strength (1–4: General 4, Ambassador 3, President/Speaker/Archbishop/Director 2, others 1). The envelope names one of 5 powers to "stand behind". At the count each guest's strength is added to that power. | Whom to back | COOP | Works, but drives bandwagoning to the favourite (live 2: 6 backers, 6 winners) |
| A1.2 | **Claimants** | 5 powers can rule: President, Speaker, General (players), Karst (through the Ambassador), the Front (through hidden Wren). Most strength rules. Ties: President > Speaker > General > Karst > Front. A claimant who is arrested, killed, impeached (President) or unmasked (Front) can't rule; strength behind them counts for nobody. | — | — | Karst never ruled in live games (sim: 20%) |
| A1.3 | **Promises (menus)** | President, Speaker, General each write exactly 2 promises (President 3 with Generosity) from their own menu. 5 promises exist; each is on exactly 2 menus: Treaty (P, G), Amnesty (P, S), Elections (S, G), the mine (P, S), Church lands (P, G). Treaty + Amnesty never together. Only the ruler's promises take effect; Karst ruling = Treaty, the Front ruling = Amnesty. Sealed: what you say ≠ what you write. | Which 2 of 3–4; whom to lie to | COOP, PD | Strong. Live 2: the President promised Fane the mine aloud and didn't write it |
| A1.4 | **"Stood behind the ruler"** | You backed the ruling power and weren't arrested or killed. Most non-claimant goals require it. | — | COOP | Main cause of the bandwagon: the safest way to satisfy it is to back the favourite |
| A1.5 | **Day / seal / night** | Day: talk, Show, day abilities (once each). 21:00 everyone seals at once. Night: steps 1–10 in fixed order; a step completes before the next; if you're out (arrested/killed) before your action's step, the action fails. Step 4 (arrests + March) is simultaneous. | When to commit info | TALK | Works; order is learnable from the app |
| A1.6 | **Winning** | Every guest has an own goal; several can win; killed guests always lose. | — | PATH | Average 2.0 winners in sim, but 6 in live 2 |

### A2. Information

| # | Block | Exact rule | Choice | Levers | Observed |
|---|---|---|---|---|---|
| A2.1 | **Secrets** | A secret = title + "about whom" + effect if published. Starts in 2–3 apps. Everything in an app is genuine. Only *publishing* triggers the effect (table A5). | Whom to tell, when to publish | INFO | 4 of 10 secrets decided games; payroll, daughter, brother never mattered |
| A2.2 | **Show** | Any time, privately, copy a secret from your app into another guest's app. Free, unlimited, you keep it. | Whom to give it to | INFO, TALK | Copying is free, so secrets spread fast and lose value |
| A2.3 | **Publish actions** (night, step 6) | Leak (Speaker), Expose (Ambassador), Publish (Editor, still goes out if he's arrested/killed), Slip a note (Pim). Secret must be in your app. A second publication of the same secret adds nothing. All blocked by *Seize the radio*; one named secret blocked by *Burn a file*. | Which secret | INFO | Fine. Many publishers = low value per publisher |
| A2.4 | **Learn (day abilities)** | Open a file (Director): any guest's own secret. Dig (Editor) / Confession (Archbishop): one guest's own secret, not President, Speaker, General, Ambassador, Director. Service corridor (Pim): titles of all secrets in one guest's app. | Whom to probe | INFO, TALK | All worked in live 2; each had one obvious target |
| A2.5 | **Hidden identity** | Wren is secretly one of 4 covers (Kettle, Fane, Editor, Pim; random). Director and Archbishop each know one innocent cover. Clues and "I'm not Wren" can be said, never Shown. | Whom to trust | INFO, GUESS | Too easy: 2 clues pooled → 50/50 |
| A2.6 | **Anonymous channel** | Wren (day): up to 3 anonymous messages; recipients may answer anonymously. | Whom to contact | TALK | Too few/slow; Wren had to lobby openly |
| A2.7 | **Accuse** (step 3) | Archbishop names a guest. Correct: Archbishop wins, Wren loses (even if hidden); unless Wren hid, Wren is unmasked (Front's 3 count for nobody, the Front can't rule). Wrong: nothing. | Whom to name | GUESS | Costs nothing → free-rider win |

### A3. Night actions, grouped by function

| Function | Action (who) | Step | Exact effect | Counter-play |
|---|---|---|---|---|
| **Block** | Spill the wine (Pim) | 1 | Target's night action fails; strength and vote still count. On Generosity: only the first 2 promises count | none (it's first) |
| **Protect** | Sanctuary (Archbishop), Extract (Ambassador) | 2 | One guest (self allowed) can't be arrested or killed | Wine on the protector |
| | Bodyguard (Speaker) | 2 | Self only, same | Wine |
| | Hide (Wren) | 2 | Wren can't be arrested; an accusation doesn't cancel the Front's 3; a named Wren still loses | Wine |
| **Remove** | Decree (President) | 4 | Arrest one guest; fails if the Army marches | Protection, March |
| | Arrest (Director) | 4 | Arrest one guest | Protection |
| | Strike (Wren) | 5 | Kill one guest (they back nobody, don't vote, lose) | Protection; arresting Wren first |
| **Boost** | Rally (Kettle), Fund (Fane), Broadcast (Editor) | 8 | +2 to the power you back | A secret: debt / mine / bell published |
| | Invade (Ambassador) | 8 | Only if backing Karst: +3 (Karst's 3 count double) | husband published; Close the bridge |
| | Generosity (President) | — | Write 3 promises instead of 2 | Wine |
| **Redirect** | Call in the debt (Fane) | 8 | Kettle's strength and Rally go where Fane backs | Wine |
| **Nullify** | March (General) | 4 | Only if backing himself: the Guard's 2 counts for nobody (even after impeachment); Decree fails | Wine; arrest doesn't stop it (simultaneous) |
| | Close the bridge (General) | 8 | Karst's total = 0 | Wine |
| | Seize the radio (General) | 6 | Nothing is published; Army counts 3 instead of 4 | Wine |
| | Burn a file (Director) | 6 | One named secret can't be published | Wine |
| **Veto** | Dissolve (President) | 7 | No impeachment vote | **none** (problem) |
| | Filibuster (Kettle) | 7 | No impeachment vote | Wine; redundant with Dissolve |
| **Deduce** | Accuse (Archbishop) | 3 | See A2.7 | Hide (partly) |

Observed: weak actions in sim (rarely the only winning choice): Sanctuary, Expose, Seize the radio. Dead in live games:
Close the bridge, Filibuster. Unanswerable: Dissolve.

### A4. Voting

| Block | Exact rule | Observed |
|---|---|---|
| **Impeachment** (step 7) | Senators: Speaker, Kettle, Archbishop, Fane, each votes yes/no in the envelope. 3 yes needed (2 if "The President is dying" was published). Arrested/killed senators count as no; Fane counts as no if the mine cover-up was published. If it passes: the President can't rule and his Guard's 2 goes to the Speaker (unless the Army marched). Cancelled by Dissolve or Filibuster. | The Speaker's whole route depends on it, and Dissolve deletes it |

### A5. Secret effects (exact)

| Secret | Effect if published | Mechanic type | Starts with | Mattered? |
|---|---|---|---|---|
| The President is dying | Impeachment needs 2 yes instead of 3 | threshold change | President, Archbishop | sometimes |
| The Speaker took Karst money | Kettle's and the Archbishop's strength (and Rally) can't go to the Speaker | backing ban | Speaker, Director, Ambassador | sometimes |
| Hollow Ford | Army counts 2 (not 4); Archbishop's and Pim's strength can't go to the General | strength −2 + backing ban | General, Director | yes (live 2) |
| The Director's Karst payroll | The Director's strength counts for Karst; also breaks his goal | redirect | Director, Pim | no |
| The mine cover-up | Fane's strength, Fund and vote count 0 | silence a player | Fane, Speaker, Kettle | sometimes |
| Kettle owes Fane everything | Kettle's Rally fails | cancel an action | Kettle, Fane | rarely |
| The Archbishop's daughter in Karst | Archbishop's strength can't go to Karst or the General | backing ban | Archbishop, President | no |
| The Ambassador's husband | Karst's Invasion fails | cancel an action | Ambassador, Editor, Pim | rarely |
| The Morning Bell is paid by Karst | Editor's Broadcast fails | cancel an action | Editor, Ambassador | rarely |
| Pim's brother died at Hollow Ford | nothing (red herring; motive for Pim) | — | Pim, General | — |

So v6.1 uses 5 kinds of secret effect: **threshold change, backing ban, strength reduction, redirect, cancel an action**.

### A6. Goal types

| Type | Exact form | Who | Problem in tests |
|---|---|---|---|
| G1 **Rule** | Your power rules at dawn | President, Speaker, General, (Ambassador: Karst rules) | — |
| G2 **Contract** | The ruler promised X **and** you stood behind the ruler | Kettle (Elections), Fane (mine), Archbishop (Church), Ambassador (Treaty), Wren (Amnesty + Front's 3 behind the ruler) | Pushes everyone into the favourite's bloc |
| G3 **Event** | Something happened, no matter who did it | Editor (any secret with an effect published), Pim (Hollow Ford published or General out) | Free riding |
| G4 **Negative condition** | Something didn't happen | Director (ruler ≠ Speaker, payroll unpublished), Editor (General doesn't rule), Pim (not arrested) | Makes the General the scripted villain |
| G5 **Deduction** | You guessed right | Archbishop (named Wren) | Costless |
| G6 **Survival** | Not arrested / killed / unmasked | Wren, Pim; killed = lose for everyone | — |

**Diagnosis:** G2 + G3 + G4 all point the same way (towards the favourite, against the General). No v6.1 goal
*rewards* staying out of the big bloc. That's the core of problem 1.

---

## Part B — New building blocks (exact rules, options)

Template: **Rule** (exact) · **Choice** · **Levers** · **Fixes** (problem from live 2) · **Risks** · **Lore skins**.

### B1. Attack / Fortify (two fronts)  *(the user's idea)*
- **Rule:** There are 2 fronts (e.g. North pass, South port). The attacker writes *Attack North* or *Attack South*;
  the defender writes *Fortify North* or *Fortify South*.
  - Same front → attack repelled: defender +2 strength tonight, attacker −1.
  - Different front → breakthrough: attacker +2 and **takes that front's location**, which has a fixed effect
    (e.g. *port taken*: Karst's Invasion can't land; *pass taken*: the March can't be stopped).
- **Information layer** (pick 0–2):
  - *Supply:* the attack only gets its +2 if the Quartermaster (another player) writes *Supply* for the same front →
    the attacker must tell someone → that person can sell it.
  - *Early orders:* the attacker seals his front at 18:00 instead of 21:00; a spy's day ability can read it.
  - *Scout:* a day ability that reveals "which front the attacker's staff has been told" (may be a lie the attacker planted).
- **Choice:** a pure 50/50 for the two generals, *but* information can turn it into 100/0 → buying and faking info pays.
- **Levers:** GUESS, INFO, TALK, PD (the Quartermaster).
- **Fixes:** "the General is a scripted villain" (now he has a real duel); "Close the bridge does nothing" (replace it).
- **Risks:** it's a mini-contest (round 5 said no battle mini-game; this one is one line in the envelope, no rules overhead).
- **Lore:** two generals; the General vs. the Front; the General vs. Karst; a naval admiral vs. a smuggler.
- **Variant:** 3 fronts (1/3 guess); a *Feint* option (no attack: attacker 0, defender's Fortify wasted, attacker keeps his action for something else).

### B2. Conspiracy (joint action with a threshold)
- **Rule:** Any guest may write *Conspire against X*. If **2 or more** guests did, X is killed in step 5 (unless protected).
  If **exactly 1** did, that guest is caught: arrested.
- **Choice:** commit or not; your partner may chicken out and leave you hanging.
- **Levers:** PD, COOP, TALK.
- **Fixes:** non-claimants get a real weapon against the favourite (ANTI); Strike isn't Wren-only anymore.
- **Risks:** more deaths; "killed = lose" becomes common; maybe raise the threshold to 3 at 14+ players.
- **Lore:** the Ides of March, a palace plot, a board of directors vote of no confidence.

### B3. Succession (right-hand man)
- **Rule:** A *Successor* is tied to one claimant X. If X is out at the count (arrested, killed, impeached) and the
  Successor isn't, all strength behind X counts for the Successor, who rules in X's place; X's promises stay in force.
  Successor night actions: *Guard* (X can't be arrested or killed) or *Open the door* (X's protection fails tonight).
- **Goal (one option):** you rule as Successor (**alone**), **or** X rules and you stood behind X (**shared** win).
- **Choice:** stay loyal (safe, shared) or betray (solo, needs someone else to remove X).
- **Levers:** PD, COOP (the traitor needs a killer/arrester), ANTI (the leader's closest ally is the danger).
- **Fixes:** grand coalition; adds players to a faction without a new claimant.
- **Risks:** the boss must be able to suspect it (a clue: the boss knows *one* of two people is his Successor?).
- **Lore:** vice president, chief of staff, consigliere, the adopted heir, the first officer.

### B4. Cabinet / inner circle (crowded throne)
- **Rule:** The ruler's envelope names **exactly 3 guests** as cabinet. "Stood behind the ruler" now means: backed the
  ruler **and** is in the cabinet.
- **Choice:** the ruler promises cabinet seats to 5 people and writes 3 → lying about seats; backers decide whether
  they're the 4th wheel.
- **Levers:** ANTI, PD, TALK.
- **Fixes:** 6 winners directly (max ruler + 3 + event goals).
- **Risks:** the ruler picks winners, but the ruler is a winner, so it's not kingmaking by a loser. More to write.
- **Lore:** cabinet posts, a seat at the table, the inner council, the family.

### B5. Pivotal / kingmaker reward
- **Rule:** A goal of the form "you stood behind the ruler **and were pivotal**": without your strength (and boost
  action) the ruler wouldn't have ruled. The engine computes it.
- **Choice:** you want a *close* win where you matter, not a landslide → you back the side that needs you.
- **Levers:** ANTI, GUESS.
- **Fixes:** bandwagon; Karst never ruling (the Ambassador would rather swing a close race).
- **Risks:** hard to see at the party ("am I pivotal?"); a count helper in the app would be needed.
- **Lore:** the swing voter, the mercenary captain, the banker who wants a debtor in power.

### B6. Balance goal
- **Rule:** You win if the ruler's total exceeds the runner-up's by **at most 2**.
- **Choice:** always help the underdog; hedge.
- **Levers:** ANTI, PATH (keeps the loser side in the game).
- **Fixes:** bandwagon; gives the losing side a natural ally.
- **Risks:** this player shifts outcomes without caring who wins. That's kingmaking-adjacent, but they win or lose
  by it, so it's allowed.
- **Lore:** a foreign power wants a weak neighbour; the arms dealer; the Church wants nobody too strong.

### B7. Blackmail (leverage)
- **Rule:** Night action *Blackmail X with S* (S in your app, S is about X): at the count X's strength goes where you
  back, **unless S was published by anyone this night** (then the blackmail fails).
- **Choice:** blackmail or publish; others choose whether to publish *your* secret to defuse it.
- **Levers:** INFO, PD.
- **Fixes:** dead secrets (payroll, daughter) gain a use; makes the Editor and the blackmailer natural enemies.
- **Lore:** a mafia boss, a spymaster, the Director.

### B8. Dead man's switch
- **Rule:** At sealing everyone may name one secret from their app. If you're arrested or killed tonight, it's
  published in step 6 (radio and Burn still block it).
- **Choice:** which secret; whether to announce it at the party ("if anything happens to me...").
- **Levers:** DEF, TALK, INFO.
- **Fixes:** arrests are cheap; gives small players deterrence. Could be a **shared core** rule for everyone.
- **Lore:** a letter at the lawyer's; a sealed file with a friend.

### B9. Hideouts (guess a location)
- **Rule:** *Hide* now names one of 3 places (e.g. catacombs, lighthouse, embassy). *Raid X* (an arrest action)
  names a place; whoever is hidden there is arrested, Hide or not.
- **Choice:** a guess on both sides; whispers about places become information.
- **Levers:** GUESS, INFO.
- **Fixes:** Hide is a safe choice; it gives the map positions that matter.
- **Lore:** safehouses; sectors of a space station; boltholes in a palace.

### B10. Forgery
- **Rule:** The Forger starts with 2 forged secrets (title + a fake effect) that look genuine in any app. If a forgery
  is published, it has no effect and the publisher's own strength counts 0 tonight.
- **Choice:** trust a Show or verify it (two independent sources, Service corridor).
- **Levers:** INFO, PD.
- **Fixes:** Show is too reliable and too cheap.
- **Risks:** breaks the simple rule "everything in your app is genuine"; must be visible on the Forger's card.
- **Lore:** a forger, a disinformation office, an AI that fakes logs.

### B11. Money (physical coins)
- **Rule:** Real coins at the party. Each coin handed in with your envelope = +1 for the power you back (max 3 per
  envelope). Starting coins vary (the Banker 6, the Oligarch 4, most 0–1). Coins change hands freely during the day.
- **Banker add-on:** a loan = coins + a signed debt note. Night action *Call in X*: X's coins count for the Banker's
  power instead.
- **Choice:** pay first or deliver first; whom to fund.
- **Levers:** PD, COOP, TALK.
- **Fixes:** small players have nothing to trade but their vote; coins make bribes visible and countable.
- **Risks:** bookkeeping; rich get richer. Cap needed.
- **Lore:** bankers, merchants, oligarchs, a guild.

### B12. Switch (a contested state independent of who rules)
- **Rule:** A public binary state, e.g. *the trade route is open*. It's open unless someone writes *Blockade* and
  nobody writes *Escort*. Some goals need it open (Merchant), some closed (Smuggler). The state can also change
  strength (closed: Karst's Invasion +1; open: Fund +1).
- **Choice:** a second axis beside "who rules".
- **Levers:** ANTI (**the bloc has no shared position on the switch**, so it splits), COOP across blocs.
- **Fixes:** grand coalition; gives map places real meaning.
- **Lore:** a trade route, a port, a dam, a pipeline, a hyperspace gate.

### B13. Early sealing / staggered timing
- **Rule:** Some roles seal at 18:00 (e.g. the attacker in B1, or Karst's orders from home). Certain day abilities
  can read one line of an early envelope.
- **Choice:** timing becomes a resource; spies pay off.
- **Levers:** INFO, TALK.
- **Lore:** orders from the capital; the army's march schedule; a courier.

### B14. Conditional line
- **Rule:** One line of your envelope may be "if [a public event from an earlier step], then A, else B"
  (e.g. "if the President is impeached, back the Speaker, else the General").
- **Choice:** hedging instead of early commitment.
- **Levers:** ANTI (less need to join the bloc early), DEF.
- **Risks:** complexity; better as one role's special ("the Diplomat").
- **Lore:** sealed instructions to an aide.

### B15. Counter to Dissolve (veto counter)
- **Rule (option 1):** *Convene*: if 4 yes votes are written, the vote happens even after Dissolve.
- **Rule (option 2):** Filibuster becomes *Point of order*: Dissolve fails.
- **Fixes:** Dissolve unanswerable; Filibuster dead.

### Parked (conflicts with a standing rule)
- **Marriage / bond** (two players write each other, share a win): it's a pact keyword, and round 3 says
  "no alliance/pact keyword in the rules". Could only work as a *role's* goal ("the person you marry rules").
- **Hostages / oaths:** parked in round 2.

---

## Part C — What fits together

### C1. Which block pulls which lever

| Block | COOP | PD | INFO | GUESS | ANTI | PATH | DEF | TALK |
|---|---|---|---|---|---|---|---|---|
| B1 Attack/Fortify | | ○ | ● | ● | | | | ● |
| B2 Conspiracy | ● | ● | | | ● | | | ● |
| B3 Succession | ● | ● | | | ● | | | |
| B4 Cabinet | | ● | | | ● | | | ● |
| B5 Pivotal | | | | ● | ● | | | |
| B6 Balance goal | | | | | ● | ● | | |
| B7 Blackmail | | ● | ● | | | | | |
| B8 Dead man's switch | | | ○ | | | | ● | ● |
| B9 Hideouts | | | ● | ● | | | | |
| B10 Forgery | | ● | ● | | | | | |
| B11 Money | ● | ● | | | | | | ● |
| B12 Switch | ● | | | | ● | | | |
| B13 Early sealing | | | ● | | | | | ● |
| B14 Conditional line | | | | | ○ | | ● | |

● strong, ○ some.

### C2. Bundles that work well together

| Bundle | Blocks | Why together | Fits setting |
|---|---|---|---|
| **Anti-bloc** | B4 Cabinet + B5 Pivotal + B6 Balance | Three different reasons not to join the landslide | any |
| **War** | B1 Attack/Fortify + B13 Early sealing + B11 Merchant as Quartermaster + B9 Hideouts | The front decision creates info that leaks through the supply and spies | Winter Ball, Caesar, sci-fi |
| **Money** | B11 Coins + Banker's Call in + B12 Trade route switch | The trade route decides who earns, coins decide who's strong | Medici, Habsburg, mafia |
| **Intrigue** | B3 Succession + B2 Conspiracy + B8 Dead man's switch | Betrayal from inside, with a deterrent against it | Caesar, Medici, court |
| **Information** | B7 Blackmail + B10 Forgery + B9 Hideouts | Secrets become ambiguous: worth more unpublished, possibly fake | Winter Ball, sci-fi station |

### C3. Clashes to watch
- B2 Conspiracy + Wren's Strike → too many kills; pick one or raise the threshold.
- B10 Forgery makes every Show doubtful → the INFO economy slows down; maybe only with 12+ players.
- B4 Cabinet + many G2 contract goals → a lot to write for the ruler (3 promises + 3 names). Keep promises at 2.
- B5 Pivotal needs a count helper in the app, otherwise nobody knows if they're pivotal.
- B1 with no information layer is a coin flip; it needs at least one of Supply / Early orders / Scout.

### C4. Mapping to the live-2 problems

| Live-2 problem | Candidate blocks |
|---|---|
| 1. Grand coalition, 6 winners | B4, B5, B6, B3, B12, B2 |
| 2. General as scripted villain; Close the bridge useless | B1 (replaces Bridge), rewrite G4 goals |
| 3. Dissolve unanswerable, Filibuster dead | B15 |
| 4. Free-rider goals (Editor, Pim, Accuse) | B7 (Editor vs. blackmailer), Accuse costs the action *and* a wrong accusation costs strength |
| 5. Wren too easy | B9 Hideouts, more covers, B10 Forgery (fake clues) |
| 6. Karst never rules | B5 Pivotal or B6 Balance for the Ambassador, B1 with Karst as attacker |
| 7. Dead secrets | B7 Blackmail, B8 Dead man's switch |

---

## Part D — Real-world parallels (inspiration)

Visual version with all examples: `drafts/mechanics-catalog.html` (artifact "Winter Ball mechanics catalog",
https://claude.ai/artifact/GJ8H1jMs7zN8CM29f2KzUF).

| Block | History that ran the same mechanism |
|---|---|
| B1 Attack/Fortify | Operation Fortitude 1944 (a fake army made Germany fortify Calais); Midway 1942 ("AF is short of water" ruse) |
| B2 Conspiracy | Ides of March 44 BC (60+ conspirators, shared guilt); Pazzi conspiracy 1478 (half success); 20 July 1944 |
| B3 Succession | Sejanus AD 31; Caligula killed by his own guard AD 41; Beria arrested 1953 |
| B4 Cabinet | Riker's size principle (1962); Second Triumvirate proscriptions 43 BC; selectorate theory |
| B5 Pivotal | The Stanleys at Bosworth 1485; Warwick the Kingmaker 1470; FDP switch 1982 |
| B6 Balance | Britain's balance-of-power policy; Richelieu paying Protestant Sweden 1631 |
| B7 Blackmail | J. Edgar Hoover's files; Fouché |
| B8 Dead man's switch | WikiLeaks insurance file 2010 |
| B9 Hideouts | Priest holes (Nicholas Owen); Charles II in the Boscobel oak 1651 |
| B10 Forgery | Hitler diaries 1983 (the publisher pays); Zinoviev letter 1924; Dreyfus forgery |
| B11 Money | Charles V's election 1519 (Fugger loans buy electors); Bardi and Peruzzi vs. Edward III |
| B12 Switch | "Baptists and bootleggers" (Yandle); Danish Sound Dues 1429–1857 |
| B13 Early sealing | Zimmermann telegram 1917 |
| B14 Conditional line | UK letters of last resort; Talleyrand and Fouché's succession plan 1808 |
| B15 Dissolve counter | Long Parliament's act against dissolution without its consent, 1641; Moscow 1993 |
| Existing: promise menus | Sykes–Picot, McMahon, Balfour 1915–17 |
| Existing: impeachment | Andrew Johnson acquitted by one vote, 1868 |
| Existing: hidden identity | Kim Philby, the "Third Man" |
| Existing: anonymous channel | Deep Throat |
| Open idea: bloc purges | Salami tactics (Rákosi; Stalin vs. Trotsky, then Zinoviev/Kamenev, then Bukharin) |
| Open idea: costly accusation | McCarthy censured 1954 |

Games to study for single mechanics (not to copy): Junta, Republic of Rome, Two Rooms and a Boom, Blood on the Clocktower,
Diplomacy, Cosmic Encounter.
