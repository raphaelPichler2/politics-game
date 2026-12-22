# The Winter Ball v6: review + simulated game

Reviewed `design/11-winter-ball-v6-rules.md` against `prototype/winterball/engine.js`. Scratch scripts are in
`C:\Users\rukip\AppData\Local\Temp\claude\s\411655071852\scratchpad\v6\` (`coal.js`, `coal2.js`: coalitions;
`game.json`: the simulated game; `whatif.js`: variants). Every fix below is a proposal, nothing is decided.

**Short verdict.** The engine matches the rules: I found no real mismatch, only edge cases the text doesn't cover
yet. The menus work: every claimant, Karst included, has a coalition that wins some realistic matchups. The new
Front rule is about right. Two v6 changes cause new problems: **the "correct Accuse wins even if Wren hid" rule
lets the Archbishop and Wren collude**, and **the payroll is in too many hands**, so Pim's new leverage is empty and
the Director just Burns it every game. Two of the four day abilities also have only one sensible target.

---

## A. Rules lawyer

### Problems by priority

| # | Problem | Damage | Fix (short) |
|---|---|---|---|
| 1 | **Accuse + Hide collusion.** Wren proves who she is to the Archbishop with a Front letter ("at 15:00 I'll send you the word *cucumber*"). He Accuses her, she Hides: he has a guaranteed win and she loses nothing (W2 below: both win). Even without collusion Accuse beats Sanctuary: it's a second, independent way to win (a 50% guess once the two clues are pooled), and he can still back a Church claimant. Random-play count of "this was the only winning action": Accuse 177, Sanctuary 2. So the protection service disappears, and an Archbishop who has already won spends his 2 strength and vote as he likes. That is kingmaking. | High | **"If the Archbishop names Wren correctly, he wins and Wren loses, even if she hid. Hide still protects from arrest and keeps the Front's 3 counting."** Wren then never wants to be named, so there's no collusion. **(option)** Also: "A wrong Accuse: you lose." Accuse becomes a real gamble against the Church path. |
| 2 | **The payroll is in too many hands.** At the start it's in 3 apps (Director, Ambassador, Pim), and Dig and Confession can both get it from the Director. In my game 4 guests held it by 16:00, so the Director had to Burn it. Pim's threat ("Show me Hollow Ford or I print your payroll") was empty: *"Three of you have it. I'm burning it anyway."* Side effect: the Director's Arrest, one of the three ways to take out a claimant, is rarely used. | High | Take the payroll **out of the Ambassador's app** (give her "The Speaker took Karst money" instead: Karst paid her, so it fits the story, and Expose gets a real target). Add the **Director to the guests that Dig and Confession can't reach**. Pim is then the only outside holder, and "or I Show it to the Editor" becomes a real threat. |
| 3 | **Day abilities with one obvious target.** *Open a file:* "The President is dying" is the only new secret with a consequence (the Director already holds Hollow Ford and the Karst money; the rest repeat or do nothing). *Confession:* only the payroll is worth having, and after fix 2 nothing is. Three secrets (daughter, husband, brother) do nothing, so they are dead picks. *Dig* has 3 real options, and *Service corridor* is good (see B). | Medium | Give the two dead secrets small consequences, so the abilities become real choices: **husband: "Invade fails"**, **daughter: "the Archbishop's strength can't go to Karst or the General"**. Keep "Pim's brother" as the single red herring. Give the **Editor an own secret** ("the Bell is Karst-funded: Broadcast counts for Karst"). That also answers "what does Confession on the Editor give?". |
| 4 | **Patron pairs repeat.** The Archbishop and the Ambassador both have P/G as patrons, Fane and Wren both have P/S, and Kettle has S/G. With Generosity the President can buy from both pairs. The General is structurally short of friends: the Editor, Pim and the Front can't or won't back him, and he loses every tie. | Low (watch) | His base of 4 and March make up for it: he won my game, and he wins `coal2` B. Don't change anything yet. If live games show the General starving: **(option)** move the General up to second in the tie order. |
| 5 | **Text gaps** (the engine already decides each one). | Low | Write them down: (a) Generosity that gets wine spilled on it still makes 3 promises. (b) A President who is impeached *and* arrested: the Guard still goes to the Speaker. (c) Kettle still "stood behind" the power he wrote, even when Fane calls in the debt. (d) Dig or Confession on the Editor gives nothing (unless fix 3). (e) The Editor's goal counts a published consequence even if it changed nothing (e.g. "dying" printed when the Senate was dissolved). (f) An arrested Director's Burn fails (step 4 comes before step 6); put a step number on each action. |
| 6 | **Clutter.** Hollow Ford's "the Front's strength can't go to the General" can never matter, because the General can't promise Amnesty. "Never Treaty and Amnesty together" only applies to the President. | Low | Cut the Front clause. Move the Treaty/Amnesty rule onto the President's card. |
| 7 | **Weak actions.** *Filibuster* only ever helps the President, and Kettle's patrons are S and G, so he has almost no reason to use it. *Decree* is blocked by March, Bodyguard and Extract. The Speaker's *Leak* has nothing safe to leak at the start (her own secret, or the mine, which betrays Fane). | Low | Leak is fine: it pushes the Speaker to get Shown things. **(option)** Filibuster → *Whip* ("one senator's vote counts as yours"), so Kettle has a second Senate-side action. |

### Rules vs engine
I checked these, and they match: the Front's 3 only count for a claimant who promised Amnesty (and stay home for
Karst); a correct Accuse on a hidden Wren (the Archbishop wins, Wren isn't unmasked); step 4 all at once (an arrested
General's March still cancels the Guard and the Decree); the Editor's Publish goes out after an arrest or a kill, but
not after wine; Fane is absent from the vote after the mine is published; the Karst money and Hollow Ford filters;
the debt redirecting Kettle's 1 and Rally; the Bridge before the eligibility check; the tie order. There are no
arithmetic bugs. Engine cosmetics: secret titles differ from the rules' table ("The General gave the order at
Hollow Ford" vs "Hollow Ford").

### The promise market
Each pledge has exactly two sellers, and no claimant is left without a coalition:

| Coalition (engine, Wren = Pim) | Total | Beats |
|---|---|---|
| **Senate:** Speaker [Elections+Mine] Bodyguard; Kettle Rally; Fane Fund; Editor Broadcast; Pim | 12 (14 with the Guard if impeached and no March) | Army 11 (`coal` 1) |
| **Army:** General [Treaty+Church] March; Ambassador Extract; Archbishop; Director | 11 | Palace-Amnesty 9 and a split Senate 8 (`coal2` B) |
| **Palace:** President Generosity [Treaty+Mine+Church]; Ambassador; Archbishop; Fane; Director | 10–12 | Senate+Front 9, General+Kettle 7 (`coal2` A) |
| **Palace-Amnesty:** President [Amnesty+Church] with the Front, the Archbishop, Fane via the debt | 10 | the Army, 9 (my game, W2) |
| **Karst:** Invade; Director; Editor Broadcast | 11 | wins if the General Marches instead of closing the Bridge (`coal` 5) |

The swing votes are Fane (the mine is on both the President's and the Speaker's menus, and her debt swings 6), the
Archbishop (P or G), and the Front (P or S). That's healthy. Generosity is now a real power move (3 supporters), and
its counter is the dying → Leak chain (W3).

### Is the new Front rule right for Wren?
**About right.** Wren's 3 are now a real prisoner's dilemma: a claimant gives up a menu slot for an anonymous 3 that
might go elsewhere. The President's **Treaty or Amnesty** choice (a visible 3 against a hidden 3) was the best
dilemma of my game. When nobody writes Amnesty, Wren can only Strike: that's less kingmaking than in v4, but still
some. Wren is not too strong: in every variant the Front's 3 decided the result only when the race was within 3.
Watch one thing: the obvious Senate deal (Elections+Mine) leaves the President as Wren's only buyer.

### What casual guests will trip on
- That Fane's debt moves Kettle's strength but not his "stood behind". Print that on both cards.
- Why arresting the Editor doesn't stop his Publish, while arresting the Director does stop his Burn. Fix: step numbers on the cards.
- "Service corridor" shows titles only: nothing gets copied.

---

## B. Simulated game (Wren = Pim)
Clues: the Director's says "Wren is not Fane", the Archbishop's says "Wren is not Kettle". Pooled, they leave the Editor or Pim.

1. **13:00 Read-aloud.** The Speaker goes straight to Kettle and Fane: "Elections and the mine: the Senate deal."
   The President goes to the Ambassador (Treaty) and the Archbishop (Church). The General stands near the
   Ambassador and says little.
2. **13:20 Front letters (Pim).** Letter 1 to the Speaker and letter 2 to the President: "Write Amnesty and the
   Front's 3 are yours." Letter 3 to the Editor: "The Front will make sure there's a story at midnight." The Speaker
   answers anonymously: "Elections and the mine are taken. Prove you're worth a slot." The President answers:
   "Possibly."
3. **13:45 Confession (the Archbishop → the Director).** He gets the payroll and offers a trade: "Your clue for my
   silence." The Director gives "not Fane". The Archbishop now has a 50/50 between the Editor and Pim. The Director
   answers: "Show it and I'll arrest you." Each side has a threat, and neither can publish.
4. **14:10 Open a file (the Director → the President).** He gets "The President is dying", the only file worth
   opening. He tells nobody yet.
5. **14:30 Dig (the Editor → the Director).** The Editor also gets the payroll: "Show me Hollow Ford and I'll print
   that instead." The Director refuses. The General is his best ally against the Speaker.
6. **14:50 Pim, in character as Pim, tries his payroll leverage.** "Hollow Ford, or your payroll goes out." The
   Director laughs: "The Ambassador, the Archbishop and the Editor all have it. I'll burn it." *(Problem 2: the new
   leverage is worth nothing.)*
7. **15:10 Service corridor (Pim → the Director).** Titles: payroll, Hollow Ford, Karst money, **The President is
   dying**. Now Pim knows the Director opened the President's file. That's the best information play of the day.
8. **15:30 Pim sells it to the President** ("the Director holds your dying secret"). The President realises
   Generosity is a trap: if "dying" is leaked, 2 votes impeach him. He drops Generosity for Dissolve and, trusting the
   letter, swaps the Treaty for **Amnesty**: [Amnesty+Mine].
9. **15:50 The Ambassador hears the Treaty is gone from the Palace** and goes to the General. He offers
   Treaty+Church; she'll Extract him.
10. **16:10 The Director plays the dying card.** He backs the General, so a dead President helps him. He Shows
    "dying" to the Speaker: "Leak it and the Senate does the rest." The Speaker takes it and switches from Bodyguard
    to Leak. She has no idea the President will Dissolve.
11. **16:30 Fane counts the offers.** The mine is on both menus. The Palace has the Front plus the Guard; the
    Senate has Kettle and the Editor. She tells the Speaker she's loyal, then goes with the President and **Calls in
    Kettle's debt**.
12. **17:00 The Archbishop decides.** The President dropped Church for the mine; the General offers Church. He goes
    with the General, because 4 plus the Ambassador looks like the winner. Then he weighs the Accuse. Pim pushed
    Amnesty and knew about the Director's file, which is a waiter who knows a lot. He decides to Accuse Pim: the
    Church path is still open, so the Accuse costs him nothing. *(Problem 1.)*
13. **17:30 The Editor.** He has the payroll (the Director will burn it) and the husband (does nothing). Pim urges
    a Broadcast for the President. The Editor doesn't trust a waiter and stays with the Speaker, Publishing the
    payroll.
14. **18:00 Pim's choice.** He could spill wine on the General (stopping the March saves the Guard's 2) or Hide.
    The Archbishop has been asking guests about "the staff". Pim Hides.
15. **21:00 Seal.**

**Envelopes:** President p, Dissolve, [Amnesty, Mine] · Speaker s, Leak "dying", yes, [Elections, Mine] · Kettle s,
Rally, yes · General g, March, [Treaty, Church] · Ambassador g, Extract General · Archbishop g, Accuse Pim, no ·
Fane p, Call in the debt, no · Editor s, Publish payroll · Director g, Burn payroll · Pim p, Hide, Front → p.

**The night (engine):** the Ambassador shelters the General → Wren goes to ground → the Archbishop names Pim
(correct, but Wren had vanished) → the Army marches, and the Guard stands down → the Speaker leaks "The President is
dying" → the Bell's payroll story has been burned → the Senate is dissolved → Fane calls in Kettle's debt →
**the General rules, 11** (President 8: Kettle 1 + Rally 2 + Fane 1 + Pim 1 + the Front 3; Speaker 3).
**Winners:** General, Ambassador, Archbishop, Director (4 of 10). Fane's betrayal moved 3 points, but toward a loser.

**What-ifs (engine):**
1. **The Archbishop backs the President, and the President writes Church instead of the mine:** the President rules
   10–9. Winners: President, Archbishop (Church *and* a correct Accuse), Editor ("dying" was printed), Pim/Wren (he
   hid). The Archbishop accused his own coalition's Wren and they both won. That is the collusion in problem 1.
2. **The President keeps Generosity [Amnesty+Mine+Church] with the Archbishop:** the Speaker's leak makes 2 votes
   enough, Speaker and Kettle impeach him, and the General rules 9–3. The Director's Open a file → Show → Leak chain
   decides the game, and Pim's Service corridor was the only warning. This is the information game working.
3. **The Editor Broadcasts for the President** (Pim's request in scene 13): 11–11, and **the President rules on the
   tie** with 5 winners (President, Archbishop, Fane, Editor, Pim). If Pim had also spilled the wine instead of
   Hiding, he would have been unmasked, the Front's 3 would have counted for nobody, and the General would have won.
   Hide was right, and only because the Archbishop's Accuse was coming.

**Information game verdict.** Shows and Service corridor produced the best moments (scenes 7, 8, 10). Open a file
was decisive but had only one sensible target. Confession only fed a clue trade. The new payroll leverage did
nothing. Wren deduction is clue-pooling only: no ability touches it, which is acceptable once fix 1 removes the
collusion.
