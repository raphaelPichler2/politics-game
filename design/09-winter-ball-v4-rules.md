# The Winter Ball, v4: complete rules

v4 = v3 plus fixes from the first agent playtests (`playtest/v3-*.md`). The engine `prototype/winterball/engine.js`
implements exactly these rules (v3 is kept in `engine-v3.js` and `08-winter-ball-v3-rules.md`).

## What changed from v3, and why
| Problem found in v3 | v4 fix |
|---|---|
| The Director saw the totals and sealed last, so he picked the ruler; Pim's 21:30 peek decided games alone | **Everyone seals at 21:00.** No peeks. Both get day abilities instead. |
| Invade failed if anyone promised the Treaty, so everyone promised it, Karst was never a threat, and the Ambassador won almost every game | **Invade always works** (only the bridge stops it). The Ambassador wins on the Treaty only if she **stood behind** the ruler. |
| One claimant could buy everyone (the General bought Karst + the Front) and Fane was happy with anyone | **Rival promises:** Treaty *or* Amnesty, never both. The mine *or* Church lands, never both (the mine sits on church land). |
| Impeachment was too easy (Speaker + Whip + one), so the President had no path | Impeachment needs **all 4 votes** (3 once "the President is dying" is published). Decree works unless the General marches. |
| Seize the radio was always right, March and Bridge were dead | Radio costs: **the Army counts 2 that night**. Bridge matters again (Invade is real). March also stops an impeached Guard from going to the Speaker. |
| Wren was found in one conversation (two clues named Wren exactly; innocents know they're innocent) | **Four possible covers** (Kettle, Editor, Pim, Fane). One clue only. Clues and innocence can be **told, never Shown**. |
| Wren-as-Pim had two night actions plus a peek | The **Wren action replaces the cover's night action** (Wren still places the Front's 3). |
| Publishing was blind | **The subject of a secret knows its consequence.** |
| Accuse was pointless for Kettle; Flee was pointless for Fane | Kettle **also wins if he unmasks Wren**. Fane's Flee becomes **Call in the debt**. |
| Dig/Confession on the General always found Hollow Ford | Dig and Confession **can't target the four big players** (President, Speaker, General, Ambassador). |

## The situation
Kestrava is a small republic. President Dimas has ruled for eleven years and is throwing a ball tonight. Before dawn,
power changes hands. **Five powers can rule:** the President, the Speaker of the Senate, the General, Karst (the big
neighbouring dictatorship, through its Ambassador), and the Front (mountain guerrillas; their leader, Commander Wren,
is secretly one of the guests).

## The day
| When | What |
|---|---|
| Afternoon | Talk, deal, Show secrets, lie. Each day ability can be used once. |
| 21:00 | **Everyone seals at the same time.** Talking may go on; envelopes are locked. |
| Midnight | The host reads the night from the app, step by step. The reveal reports what *happens*, not who wrote what. |

## Strength and seats
| Guest | Strength | Senate seat | Could rule | Could be Wren |
|---|---|---|---|---|
| President Dimas | 2 (the Guard) | | yes | |
| Speaker Orsen | 2 | yes | yes | |
| General Varro | 4 (the Army) | | yes | |
| Ambassador Szandt | 3 (Karst's divisions) | | for Karst | |
| Archbishop Casimir | 2 | yes | | |
| Director Halloran | 2 (secret police) | | | |
| Madame Fane | 1 | yes | | yes |
| Senator Kettle | 1 | yes | | yes |
| Editor Lusk | 1 | | | yes |
| Pim, head waiter | 1 | | | yes |
| Commander Wren (hidden) | +3 (the Front) | | for the Front | |

## The envelope
- **Stand behind** one power. Your strength goes there.
- **One night action** from your card. (Wren: from the cover's card *or* Wren's card.)
- **Senate vote** yes/no, if you hold a seat.
- **Promises** (President, Speaker, General): exactly 2 (President: 3 with Generosity, 1 with Dissolve).
  The list: **Treaty with Karst · Amnesty for the Front · Elections · The mine stays Fane's · Church lands untouched.**
  Never Treaty and Amnesty together. Never the mine and Church lands together.
  Only the ruler's promises take effect. Karst ruling means the Treaty; the Front ruling means Amnesty.
- **Wren** also writes where the Front's 3 go.
- Last words.

## Secrets
- Your app holds some secrets. Secrets in the app are genuine.
- **Show** (anyone, any time): copy a secret from your app into another guest's app.
- The **subject** of a secret knows what happens if it is published. Everyone else finds out when it is.
- Wren clues and "I'm not Wren" are not secrets: you can say them, never Show them.
- Three guests can publish: the Editor (Publish), the Speaker (Leak), the Ambassador (Expose).

## The night, in order (what has happened, stays)
1. **Wine.** Pim's *Spill the wine*: one guest's night action fails. Their strength and vote still count.
2. **Protection.** Sanctuary and Extract (yourself allowed), Wren's Hide.
3. **Accusation.** Kettle's *Accuse*: if right, Wren is unmasked. The Front's 3 count for nobody and the Front can't rule.
4. **Arrests.** Decree and Arrest, at the same time. An arrested guest's strength, vote and action don't count
   (exception: the Editor's Publish). Then Pim's *Open a door* frees one arrested guest.
5. **The knife.** Wren's *Strike*. The victim's strength, vote and action don't count (exception: the Editor's Publish),
   and they lose.
6. **The press.** Unless the General *Seized the radio*. A *burned* file can't be published. Consequences apply.
7. **The Senate** votes on impeachment, unless the President *Dissolved* it or Kettle *Filibustered*.
   **All 4 seats must vote yes** (a published secret can lower this). Arrested and killed senators don't vote,
   but the bar stays the same. If it passes, the President can't rule and his Guard's 2 goes to the Speaker.
8. **The count.** Arrested, killed or impeached claimants can't rule; strength behind them counts for nobody.
9. **Dawn.** Most strength rules. Ties: President, Speaker, General, Karst, Front, in that order.
10. **Fates.** Killed guests always lose. Arrested guests can still win unless their goal says otherwise.

## The roles

### President Aurel Dimas (2, could rule)
- **Goal:** you rule at dawn.
- **Night actions:**
  - *Generosity:* make 3 promises.
  - *Decree:* the Guard arrests one guest. Fails if the General Marches.
  - *Dissolve the Senate:* no impeachment vote, but you make only 1 promise.
- **Own secret:** dying (consequence: impeachment needs only 3). **Knows:** the Archbishop's daughter in Karst.

### Speaker Livia Orsen (2, Senate seat, could rule)
- **Goal:** you rule at dawn.
- **Trait:** if impeachment passes, the Guard's 2 is yours.
- **Night actions:**
  - *Whip:* one other senator's vote counts as yes.
  - *Leak:* publish one secret from your app.
- **Own secret:** Karst money. **Knows:** the mine cover-up.

### Senator Bram Kettle (1, Senate seat, could be Wren)
- **Goal:** the ruler promised Elections and you're not arrested, **or** you correctly unmasked Wren.
- **Night actions:** *Rally* (+2 for whoever you stand behind) · *Filibuster* (no impeachment vote) · *Accuse* (name Wren).
- **Own secret:** owes Fane everything. **Knows:** the mine cover-up.

### General Isak Varro (4, could rule)
- **Goal (secret):** you rule at dawn.
- **Night actions:**
  - *March* (only if you stand behind yourself): the Guard counts for nobody, even if the President is impeached.
  - *Seize the radio:* nothing is published, but the Army counts only 2 tonight.
  - *Close the bridge:* all strength behind Karst counts 0.
- **Own secret:** Hollow Ford. **Knows:** Pim's brother died at Hollow Ford.

### Ambassador Mirela Szandt (3, could rule for Karst)
- **Goal:** Karst rules, **or** you stood behind the ruler and the ruler promised the Treaty.
- **Night actions:** *Invade* (if you stand behind Karst, its 3 count double) · *Extract* (one guest safe from arrest and the
  knife) · *Expose* (publish one secret).
- **Own secret:** recall if the Treaty fails (no effect). **Knows:** the Director's Karst payroll.

### Archbishop Casimir (2, Senate seat)
- **Goal:** the ruler promised Church lands, and the Front doesn't rule.
- **Day ability:** *Confession:* learn one guest's own secret (not the four big players).
- **Night actions:** *Sanctuary* (one guest safe from arrest and the knife) · *Excommunicate* (one power −2).
- **Own secret:** daughter in Karst (no effect). **Knows:** the President is dying.

### Madame Oriel Fane (1, Senate seat, could be Wren)
- **Goal:** the ruler promised the mine stays yours.
- **Night actions:** *Fund* (+2 for whoever you stand behind) · *Buy a vote* (one other senator votes as you wrote) ·
  *Call in the debt* (Kettle's strength and Rally go where you stand).
- **Own secret:** the mine cover-up. **Knows:** Kettle's debt.

### Editor Teodor Lusk (1, could be Wren)
- **Goal:** a secret with a consequence is published tonight, and the General doesn't rule.
- **Day ability:** *Dig:* learn one guest's own secret (not the four big players).
- **Trait:** his Publish happens even if he's arrested or killed.
- **Night actions:** *Publish* · *Broadcast* (+2 for whoever you stand behind).
- **Knows:** the President is dying; the Ambassador's husband.

### Director Halloran (2)
- **Goal:** you stood behind the ruler (and weren't arrested), and your payroll wasn't published.
- **Day ability:** *Wiretap:* learn one guest's goal.
- **Night actions:** *Arrest* (one guest) · *Burn a file* (one named secret can't be published).
- **Own secret:** Karst payroll. **Knows:** Hollow Ford; the Speaker's Karst money.
- **Wren clue:** "Wren is not <one innocent cover>." (Can be told, not Shown.)

### Pim, head waiter (1, could be Wren)
- **Goal:** Hollow Ford is published, and you're not arrested.
- **Day ability:** *Service corridor:* see the list of secrets in one guest's app (titles only).
- **Night actions:** *Spill the wine* (one guest's action fails) · *Open a door* (free one arrested guest).
- **Own secret:** brother died at Hollow Ford (no effect). **Knows:** the Ambassador's husband.

### Commander Wren (secretly Kettle, Fane, the Editor or Pim; +3)
- **Goal (replaces the cover's):** the Front rules, or the ruler promised Amnesty; and Wren isn't unmasked, arrested or killed.
- **Day ability:** *Front letters:* up to 3 anonymous messages; the recipients can answer anonymously.
- **Wren actions** (instead of the cover's action): *Strike* (kill one guest) · *Hide* (can't be arrested or unmasked).

## Secrets
| Secret | Consequence when published | Starts in the app of |
|---|---|---|
| The President is dying | Impeachment needs only 3 votes | President, Archbishop, Editor |
| The Speaker took Karst money | Kettle's and the Archbishop's strength (and Rally) can't go to the Speaker | Speaker, Director |
| Hollow Ford | The Army counts 2; the Archbishop's, Pim's and the Front's strength can't go to the General | General, Director |
| The Director's Karst payroll | The Director's strength counts for Karst | Director, Ambassador |
| The mine cover-up | Fane's strength, Fund and vote count 0 | Fane, Speaker, Kettle |
| Kettle owes Fane | Kettle's Rally fails | Kettle, Fane |
| The Archbishop's daughter in Karst | none | Archbishop, President |
| The Ambassador's husband | none | Editor, Pim |
| Pim's brother | none | Pim, General |
