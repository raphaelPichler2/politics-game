# The Winter Ball, v3: complete rules (draft for playtesting)

Draft 2 had contradictions, for example Impeach vs. Whip, and "learn a secret now" used as an envelope action.
v3 is a full, systematic rewrite. The engine in `prototype/winterball/engine.js` implements exactly these rules,
so any outcome can be computed.

Design checks every role must pass:
1. A clear goal that can be checked at dawn.
2. At least two night actions, and each is the best choice in some realistic situation (none is dominated).
3. Something to offer others, and something it needs from at least two others.
4. A realistic path to winning, whatever the others do.

## The situation (for the intro)
Kestrava is a small republic. President Dimas has ruled for 11 years and is throwing a ball tonight. Before dawn,
power changes hands. **Five powers can rule:** the President, the Speaker of the Senate, the General,
Karst (the big neighbouring dictatorship, via its Ambassador), and the Front (mountain guerrillas, led by
Commander Wren, who is secretly one of the guests).

## Structure of the day
| When | What |
|---|---|
| Afternoon | Talk, deal, trade secrets. Day abilities can be used (once each). |
| 21:00 | Everyone seals their envelope, except Pim and the Director. |
| 21:30 | Pim seals. (Pim may first read one sealed envelope.) |
| 22:00 | The Director seals. (He first sees the strength totals so far.) |
| Midnight | The host reads the night, step by step, from the app. |

## Strength
| Guest | Strength | Senate seat | Could rule | Could be Wren |
|---|---|---|---|---|
| President Dimas | 2 (the Guard) | | yes | |
| Speaker Orsen | 2 | yes | yes | |
| General Varro | 4 (the Army) | | yes | |
| Ambassador Szandt | 3 (Karst's divisions) | | yes (for Karst) | |
| Archbishop Casimir | 2 | yes | | |
| Director Halloran | 2 (secret police) | | | |
| Madame Fane | 1 | yes | | |
| Senator Kettle | 1 | yes | | yes |
| Editor Lusk | 1 | | | yes |
| Pim, head waiter | 1 | | | yes |
| Commander Wren (hidden) | +3 (the Front) | | yes (for the Front) | |

## The envelope
- **Stand behind** one of the five powers. Your strength goes there. (Claimants may back someone else.)
- **One night action** from your card.
- **Senate vote** yes/no, if you hold a seat.
- **Promises**, if you are the President, the Speaker or the General: exactly 2 from the list
  (Treaty with Karst · Amnesty for the Front · Elections · The mine stays Fane's · Church lands untouched).
  Only the ruler's promises take effect. Karst ruling means the Treaty. The Front ruling means Amnesty.
- **Wren** additionally writes a Wren line: where the Front's 3 go, plus one Wren action.
- Last words.

## Secrets
- Each guest's app holds some secrets (about themselves and others). Secrets in the app are **genuine**.
- **Show** (anyone, any time during the day): copy one secret from your app into another guest's app. Saying a
  secret out loud proves nothing; showing it does.
- Three guests can **publish**: the Editor (Publish), the Speaker (Leak) and the Ambassador (Expose). Only
  secrets in their own app.
- A published secret has a **consequence**, which nobody knows until it is published. Some have none.

## The night, in order (what has happened, stays)
1. **Wine.** Pim's *Spill the wine* cancels all actions of one guest (including a Wren line).
2. **Protection.** Sanctuary, Extract, Hide, Flee.
3. **Accusation.** Kettle's *Accuse*: if right, Wren is unmasked. The Wren line is void and the Front can't rule.
4. **Arrests.** Decree, Arrest (simultaneous). An arrested guest's envelope is void: strength, vote and actions
   (exception: the Editor's Publish). Then Pim's *Open a door* frees one arrested guest.
5. **The knife.** Wren's *Strike*. The killed guest's envelope is void, and they lose.
6. **The press.** Unless the General *Seized the radio*, publications happen. A *burned* file can't be published.
   Consequences apply.
7. **The Senate.** The vote on impeachment **always happens** (the motion has been on the table all week), unless
   the President *Dissolved* it or Kettle *Filibustered*. 3 of the 4 seats must vote yes.
   If it passes, the President can't rule, and his Guard's 2 strength goes to the Speaker.
8. **The count.** Strength plus modifiers. Arrested, killed or impeached claimants can't rule; strength behind them
   counts for nobody.
9. **Dawn.** Most strength rules. Ties go in constitutional order: President, Speaker, General, Karst, Front.
10. **Fates.** Each guest learns whether they won. Killed guests always lose.

## The roles

### President Aurel Dimas (2, could rule)
- **Goal:** you rule at dawn.
- **Trait:** wins ties.
- **Night actions:**
  - *Generosity:* make 3 promises instead of 2.
  - *Decree:* arrest one guest. Only works if the General stands behind you.
  - *Dissolve the Senate:* no impeachment vote tonight, but you may make only 1 promise.
- **Own secret:** he is dying. **Knows:** the Archbishop has a daughter in Karst.
- **Needs:** two senators voting no (or Kettle filibustering), and buyers for his promises.
  **Offers:** the most promises of anyone.

### Speaker Livia Orsen (2, Senate seat, could rule)
- **Goal:** you rule at dawn.
- **Trait:** if impeachment passes, the President's Guard (2) is yours.
- **Night actions:**
  - *Whip:* one other senator's vote counts as yes, whatever they wrote.
  - *Leak:* publish one secret from your app.
- **Own secret:** Karst paid for her last campaign. **Knows:** Fane's mine collapsed and she bought the inquiry.
- **Needs:** one more yes vote than Kettle (or to whip it), and backers. **Offers:** promises, and impeachment
  (which helps everyone who wants the President gone).

### Senator Bram Kettle (1, Senate seat, could be Wren)
- **Goal:** the ruler promised Elections, and you're not arrested.
- **Night actions:**
  - *Rally:* +2 for whoever you stand behind.
  - *Filibuster:* no impeachment vote tonight.
  - *Accuse:* name the guest you think is Wren. If right, Wren is unmasked.
- **Own secret:** he owes Madame Fane everything. **Knows:** Fane's mine collapsed.
- **Needs:** a claimant to promise Elections. **Offers:** 3 strength (with Rally), or killing the impeachment.

### General Isak Varro (4, could rule)
- **Goal (secret):** you rule at dawn. Public line: "I defend the constitution."
- **Night actions:**
  - *March:* only if you stand behind yourself. The President's Guard won't fight: his own 2 counts 0.
  - *Seize the radio:* nothing is published tonight.
  - *Close the bridge:* all strength behind Karst counts 0.
- **Own secret:** he gave the order at Hollow Ford. **Knows:** Pim's brother died at Hollow Ford.
- **Needs:** Hollow Ford to stay buried (the Director has the file) and 4–5 more strength.
  **Offers:** promises, and protection from Karst.

### Ambassador Mirela Szandt (3, could rule for Karst)
- **Goal:** Karst rules, or the ruler promised the Treaty.
- **Night actions:**
  - *Invade:* Karst's own 3 count double. Fails if the President, Speaker or General promised the Treaty
    (and wasn't arrested or killed).
  - *Extract:* one guest is safe from arrest and the knife.
  - *Expose:* publish one secret from your app.
- **Own secret:** if the Treaty fails, she'll be recalled and disappear (no effect). **Knows:** the Director is on
  Karst's payroll.
- **Needs:** one claimant to promise the Treaty. **Offers:** 3 strength, protection, and pressure on the Director.

### Archbishop Casimir (2, Senate seat)
- **Goal:** the ruler promised Church lands untouched, and the Front doesn't rule.
- **Day ability:** *Confession:* once, learn one guest's own secret (it goes into your app).
- **Night actions:**
  - *Sanctuary:* one guest is safe from arrest and the knife.
  - *Excommunicate:* one power loses 2 strength.
- **Own secret:** a daughter in Karst (no effect). **Knows:** the President is dying.
- **Wren clue:** "Wren is not <one of the two innocent covers>."

### Madame Oriel Fane (1, Senate seat)
- **Goal:** the ruler promised that the mine stays yours.
- **Night actions:**
  - *Fund:* +2 for whoever you stand behind.
  - *Buy a vote:* one other senator's vote counts the same as yours. (If Whip and Buy target the same senator,
    neither works.)
  - *Flee:* you're safe from arrest and the knife, but your strength and vote don't count.
- **Own secret:** the mine collapse cover-up. **Knows:** Kettle owes her everything.

### Editor Teodor Lusk (1, could be Wren)
- **Goal:** a secret is published tonight and has a real consequence, and the General doesn't rule.
- **Day ability:** *Dig:* once, learn one guest's own secret.
- **Trait:** his Publish happens even if he is arrested or killed (dead man's switch; not proof against the radio).
- **Night actions:**
  - *Publish:* one secret from your app.
  - *Broadcast:* +2 for whoever you stand behind.
- **Own secret:** none. **Knows:** the President is dying; the Ambassador's husband visits the Observatory (no effect).

### Director Halloran (2, seals last)
- **Goal:** you stood behind the ruler, and your Karst payroll was not published.
- **Trait:** seals last; before sealing he sees the strength totals per power (written backing, before any action).
- **Night actions:**
  - *Arrest:* one guest.
  - *Burn a file:* name one secret; it can't be published tonight.
- **Own secret:** on Karst's payroll. **Knows:** Hollow Ford; the Speaker took Karst money.
- **Wren clue:** "Wren is not <the other innocent cover>."

### Pim, head waiter (1, could be Wren, seals at 21:30)
- **Goal:** the Hollow Ford secret is published, and you're not arrested.
- **Trait:** before sealing, read one sealed envelope.
- **Night actions:**
  - *Spill the wine:* cancel all actions of one guest.
  - *Open a door:* free one arrested guest.
- **Own secret:** his brother died at Hollow Ford (no effect). **Knows:** the Ambassador's husband (no effect).
- **Needs:** the Hollow Ford file from the Director (or the General's confession) and a publisher.

### Commander Wren (secretly Kettle, the Editor or Pim; +3)
- **Goal (replaces the cover's goal):** the Front rules, or the ruler promised Amnesty, and Wren is not unmasked,
  arrested or killed.
- **Day ability:** *Front letters:* up to 3 anonymous messages through the app.
- **Wren line:** stand behind (the Front's 3), plus one of:
  - *Strike:* kill one guest.
  - *Hide:* Wren can't be arrested or correctly accused tonight.

## Secrets and their hidden consequences
| Secret | Consequence when published | Starts with |
|---|---|---|
| The President is dying | Impeachment needs only 2 yes votes | Archbishop, Editor (and the President) |
| The Speaker took Karst money | Kettle's and the Archbishop's strength can't go to the Speaker | Director (and the Speaker) |
| The General gave the order at Hollow Ford | The Army splits: the General's own strength is 2; the Archbishop's, Pim's and the Front's can't go to him | Director (and the General) |
| The Director is on Karst's payroll | The Director's strength counts for Karst | Ambassador (and the Director) |
| The mine collapse cover-up | Fane's strength and vote count 0 | Speaker, Kettle (and Fane) |
| Kettle owes Fane everything | Kettle's Rally fails | Fane (and Kettle) |
| The Archbishop's daughter in Karst | none | President (and the Archbishop) |
| The Ambassador's husband at the Observatory | none | Editor, Pim |
| Pim's brother died at Hollow Ford | none | General (and Pim) |
