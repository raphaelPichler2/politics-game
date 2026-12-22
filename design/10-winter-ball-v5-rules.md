# The Winter Ball, v5: complete rules

v5 = v4 plus the fixes from the second round of agent playtests (`playtest/v4-*.md`). The engine
`prototype/winterball/engine.js` implements exactly these rules. (v3 and v4 are kept for reference.)

## What changed from v4, and why
| Problem found in v4 | v5 fix |
|---|---|
| Free riders: Fane won while arrested and doing nothing; up to 6 winners | **"Stood behind the ruler"**: anyone whose goal is a promise must also have stood behind the ruler (and not been arrested). |
| The Director decided the game and won either way | His goal now needs **"the ruler isn't the Speaker"** (she has promised to close the Grey House). |
| Pim's Wine decided games, but Pim had no path of his own | *Open a door* → **Slip a note** (Pim can publish). Goal: Hollow Ford is published **or the General is arrested or killed**. |
| Impeachment was decoration or too easy (Whip + "dying") | **Simpler Senate:** 3 of 4 yes, 2 if "dying" is published. Whip and Buy a vote are gone. The Editor no longer starts with "dying". |
| One arrest wiped out a coalition, with little defence | The Speaker gets **Bodyguard** (protect yourself). |
| When Kettle was Wren, nobody could unmask Wren | **Accuse moves to the Archbishop** (who can't be Wren). Two Wren clues (Director, Archbishop). |
| Secret consequences were hidden, so nobody could plan | **Consequences are printed on the secret.** |
| Information plumbing was undefined | Learned and Shown secrets go into your app; you can only publish secrets in your app; Shows are private. |
| March "undone" if the General was killed later | March happens in **step 4** with the arrests; what has happened, stays. |
| Radio was weak, Broadcast pointless for the Editor | Radio: the Army counts **3**. The Editor also wins if he **Broadcast for the ruler**. |
| Wiretap revealed Wren; goals' publicness unclear | **All goals are public** (only Wren's identity is hidden). The Director's day ability becomes *Open a file*. |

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
| Midnight | The host reads the night from the app, step by step. It reports what *happens*, not who wrote what. |

## What everyone knows
Every guest's card (goal, strength, actions) is public. Hidden are: who is Wren, which secrets are in whose app,
and every envelope. (The Director and the Archbishop each know one guest who is *not* Wren.)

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

## "Stood behind the ruler"
You stood behind the ruler if your envelope backed them and you weren't arrested or killed. Most goals need this:
the new government rewards only the people who stood with it.

## Secrets
- Your app holds secrets. Every secret shows **what happens if it is published**. Secrets in the app are genuine.
- **Show** (anyone, any time, privately): copy a secret from your app into another guest's app.
- Secrets you learn by a day ability also go into your app.
- **Publishing** (Leak, Expose, Publish, Slip a note) needs the secret to be in your app. Only publishing makes a secret public.
- Wren clues and "I'm not Wren" are not secrets: you can say them, never Show them.

## The night, in order
Each step happens completely before the next one. What has happened, stays. If you're arrested or killed before your
action's step, your action fails.
1. **Wine.** Pim's *Spill the wine*: one guest's night action fails. Their strength and vote still count.
2. **Protection.** Sanctuary, Extract, Bodyguard, Hide.
3. **Accusation.** The Archbishop's *Accuse*: if right, Wren is unmasked: the Front's 3 count for nobody and the Front can't rule.
4. **Arrests and the March.** March, Decree and Arrest happen together. An arrested guest stood behind nobody and doesn't vote.
5. **The knife.** Wren's *Strike*. The victim stood behind nobody, doesn't vote, and loses.
6. **The press.** Unless the General *Seized the radio*. A *burned* file can't be published.
7. **The Senate** votes on impeachment, unless the President *Dissolved* it or Kettle *Filibustered*.
   **3 yes votes are needed** (a published secret can lower this). Arrested or killed senators count as no.
   If it passes, the President can't rule, and his Guard's 2 goes to the Speaker (unless the Army marched).
8. **The count.** Strength plus Rally, Fund, Broadcast, Invasion, Call in the debt, Close the bridge.
   Arrested, killed or impeached claimants can't rule; strength behind them counts for nobody.
9. **Dawn.** Most strength rules. Ties: President, Speaker, General, Karst, Front, in that order.
10. **Fates.** Killed guests always lose.

## The roles

### President Aurel Dimas (2, could rule)
- **Goal:** you rule at dawn.
- **Night actions:** *Generosity* (make 3 promises) · *Decree* (the Guard arrests one guest; fails if the Army marches) ·
  *Dissolve the Senate* (no impeachment vote; you make only 1 promise).
- **App:** "The President is dying" (own) · "The Archbishop's daughter in Karst".

### Speaker Livia Orsen (2, Senate seat, could rule)
- **Goal:** you rule at dawn.
- **Trait:** if impeachment passes, the Guard's 2 is yours. She has promised to close the Grey House.
- **Night actions:** *Leak* (publish one secret) · *Bodyguard* (you can't be arrested or killed tonight).
- **App:** "The Speaker took Karst money" (own) · "The mine cover-up".

### Senator Bram Kettle (1, Senate seat, could be Wren)
- **Goal:** the ruler promised Elections, and you stood behind the ruler.
- **Night actions:** *Rally* (+2 for whoever you stand behind) · *Filibuster* (no impeachment vote).
- **App:** "Kettle owes Fane everything" (own) · "The mine cover-up".

### General Isak Varro (4, could rule)
- **Goal:** you rule at dawn.
- **Night actions:** *March* (only if you stand behind yourself: the Guard counts for nobody, even after impeachment) ·
  *Seize the radio* (nothing is published, but the Army counts 3 tonight) · *Close the bridge* (all strength behind Karst counts 0).
- **App:** "Hollow Ford" (own) · "Pim's brother died at Hollow Ford".

### Ambassador Mirela Szandt (3, could rule for Karst)
- **Goal:** Karst rules, **or** the ruler promised the Treaty and you stood behind the ruler.
- **Night actions:** *Invade* (if you stand behind Karst, its 3 count double) · *Extract* (one guest, yourself allowed,
  can't be arrested or killed) · *Expose* (publish one secret).
- **App:** "The Director's Karst payroll" · "The Ambassador's husband" (own).

### Archbishop Casimir (2, Senate seat)
- **Goal:** the ruler promised Church lands and you stood behind the ruler, **or** you unmasked Wren.
- **Day ability:** *Confession:* learn one guest's own secret (not the President, Speaker, General or Ambassador).
- **Night actions:** *Sanctuary* (one guest, yourself allowed, can't be arrested or killed) · *Accuse* (name Wren).
- **App:** "The President is dying" · "The Archbishop's daughter in Karst" (own). **Wren clue:** "Wren is not <an innocent cover>."

### Madame Oriel Fane (1, Senate seat, could be Wren)
- **Goal:** the ruler promised the mine stays yours, and you stood behind the ruler.
- **Night actions:** *Fund* (+2 for whoever you stand behind) · *Call in the debt* (Kettle's strength and Rally go where you stand).
- **App:** "The mine cover-up" (own) · "Kettle owes Fane everything".

### Editor Teodor Lusk (1, could be Wren)
- **Goal:** (a secret with a consequence is published, **or** you Broadcast for the ruler), and the General doesn't rule.
- **Day ability:** *Dig:* learn one guest's own secret (not the President, Speaker, General or Ambassador).
- **Trait:** his Publish goes out even if he is arrested or killed.
- **Night actions:** *Publish* (one secret) · *Broadcast* (+2 for whoever you stand behind).
- **App:** "The Ambassador's husband".

### Director Halloran (2)
- **Goal:** you stood behind the ruler, the ruler isn't the Speaker, and your payroll wasn't published.
- **Day ability:** *Open a file:* learn any one guest's own secret.
- **Night actions:** *Arrest* (one guest) · *Burn a file* (one named secret can't be published).
- **App:** "The Director's Karst payroll" (own) · "Hollow Ford" · "The Speaker took Karst money".
  **Wren clue:** "Wren is not <another innocent cover>."

### Pim, head waiter (1, could be Wren)
- **Goal:** Hollow Ford is published **or** the General is arrested or killed; and you're not arrested.
- **Day ability:** *Service corridor:* see the titles of all secrets in one guest's app.
- **Night actions:** *Spill the wine* (one guest's action fails) · *Slip a note* (publish one secret).
- **App:** "Pim's brother died at Hollow Ford" (own) · "The Ambassador's husband".

### Commander Wren (secretly Kettle, Fane, the Editor or Pim; +3)
- **Goal (replaces the cover's):** the Front rules, or the ruler promised Amnesty and the Front's 3 stood behind the ruler;
  and Wren isn't unmasked, arrested or killed.
- **Day ability:** *Front letters:* up to 3 anonymous messages; the recipients can answer anonymously.
- **Wren actions** (instead of the cover's action): *Strike* (kill one guest) · *Hide* (can't be arrested or unmasked).

## Secrets
| Secret | If published | Starts in the app of |
|---|---|---|
| The President is dying | Impeachment needs only 2 votes | President, Archbishop |
| The Speaker took Karst money | Kettle's and the Archbishop's strength (and Rally) can't go to the Speaker | Speaker, Director |
| Hollow Ford | The Army counts 2; the Archbishop's, Pim's and the Front's strength can't go to the General | General, Director |
| The Director's Karst payroll | The Director's strength counts for Karst | Director, Ambassador |
| The mine cover-up | Fane's strength, Fund and vote count 0 | Fane, Speaker, Kettle |
| Kettle owes Fane everything | Kettle's Rally fails | Kettle, Fane |
| The Archbishop's daughter in Karst | nothing | Archbishop, President |
| The Ambassador's husband | nothing | Ambassador, Editor, Pim |
| Pim's brother died at Hollow Ford | nothing | Pim, General |
