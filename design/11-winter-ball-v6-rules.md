# The Winter Ball, v6: complete rules

v6 = v5 plus the fixes from the first **live** playtest (10 separate agents, `playtest/live1/`). The engine
`prototype/winterball/engine.js` implements exactly these rules. (v3–v5 are kept for reference; v5's change table
explains the earlier fixes.)

## What changed from v5, and why
| Problem found in the live game | v6 fix |
|---|---|
| Promises were too cheap: all claimants offered the mine and Elections, so Fane and Kettle just joined the biggest bloc | **Promise menus:** each claimant can only make some promises, and each promise is offered by exactly two claimants. |
| Lying to Wren was free: the Speaker promised Amnesty in talk, didn't write it, and still got the Front's 3 | **The Front's 3 only count for a claimant whose envelope promises Amnesty** (or for the Front itself). |
| A correct Accuse was worthless if Wren hid | **The Archbishop wins if he correctly named Wren**, even if Wren hid. (Hide still protects Wren.) |
| Pim had nothing to trade | **Pim starts with the Director's payroll secret.** |
| Dissolve (1 promise) was too weak | **Dissolve keeps 2 promises.** |
| "Does an arrest stop a March in the same step?" | Step 4 happens all at once: an arrest doesn't stop a March in the same step. |
| The mine-or-church rule made Generosity impossible with the menus | Only **Treaty and Amnesty** remain rivals. |
| **v6.1** (from `playtest/v6-review.md`): the Archbishop and Wren could collude (Wren reveals herself, he Accuses, she Hides, both win) | **A correctly named Wren loses**, even if she hid. Hide still protects from arrest and keeps the Front's 3 counting. |
| v6.1: the payroll was in four apps, so the Director always burned it and Pim's leverage was empty | The Ambassador starts with "Karst money" instead. **Dig and Confession can't target the Director.** |
| v6.1: day abilities had one obvious target; red-herring secrets were never worth anything | The husband secret now stops the invasion, the daughter secret blocks the Archbishop's strength for Karst and the General, and the Editor gets an own secret. |
| v6.1: edge case | If wine is spilled on Generosity, only the President's first two promises count. |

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
- **Promises** (President, Speaker, General): exactly 2 (President: 3 with Generosity), from your menu:
  | | Treaty with Karst | Amnesty for the Front | Elections | The mine stays Fane's | Church lands untouched |
  |---|---|---|---|---|---|
  | President | ✓ | ✓ | | ✓ | ✓ |
  | Speaker | | ✓ | ✓ | ✓ | |
  | General | ✓ | | ✓ | | ✓ |

  Never Treaty and Amnesty together.
  Only the ruler's promises take effect. Karst ruling means the Treaty; the Front ruling means Amnesty.
- **Wren** also writes where the Front's 3 go. They only count for a claimant whose envelope promises Amnesty
  (or for the Front itself); otherwise the fighters stay in the mountains.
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
3. **Accusation.** The Archbishop's *Accuse*: if right, the Archbishop wins and Wren loses. Unless Wren hid, Wren is also unmasked: the Front's 3 count for nobody and the Front can't rule.
4. **Arrests and the March.** March, Decree and Arrest happen at the same moment (an arrest doesn't stop a March). An arrested guest stood behind nobody and doesn't vote.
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
  *Dissolve the Senate* (no impeachment vote tonight).
- **Promise menu:** Treaty, Amnesty, the mine, Church lands (never Elections).
- **App:** "The President is dying" (own) · "The Archbishop's daughter in Karst".

### Speaker Livia Orsen (2, Senate seat, could rule)
- **Goal:** you rule at dawn.
- **Trait:** if impeachment passes, the Guard's 2 is yours. She has promised to close the Grey House.
- **Night actions:** *Leak* (publish one secret) · *Bodyguard* (you can't be arrested or killed tonight).
- **Promise menu:** Elections, Amnesty, the mine.
- **App:** "The Speaker took Karst money" (own) · "The mine cover-up".

### Senator Bram Kettle (1, Senate seat, could be Wren)
- **Goal:** the ruler promised Elections, and you stood behind the ruler.
- **Night actions:** *Rally* (+2 for whoever you stand behind) · *Filibuster* (no impeachment vote).
- **App:** "Kettle owes Fane everything" (own) · "The mine cover-up".

### General Isak Varro (4, could rule)
- **Goal:** you rule at dawn.
- **Night actions:** *March* (only if you stand behind yourself: the Guard counts for nobody, even after impeachment) ·
  *Seize the radio* (nothing is published, but the Army counts 3 tonight) · *Close the bridge* (all strength behind Karst counts 0).
- **Promise menu:** Treaty, Elections, Church lands (never Amnesty: Hollow Ford).
- **App:** "Hollow Ford" (own) · "Pim's brother died at Hollow Ford".

### Ambassador Mirela Szandt (3, could rule for Karst)
- **Goal:** Karst rules, **or** the ruler promised the Treaty and you stood behind the ruler.
- **Night actions:** *Invade* (if you stand behind Karst, its 3 count double) · *Extract* (one guest, yourself allowed,
  can't be arrested or killed) · *Expose* (publish one secret).
- **App:** "The Ambassador's husband" (own) · "The Speaker took Karst money" · "The Morning Bell is paid by Karst".

### Archbishop Casimir (2, Senate seat)
- **Goal:** the ruler promised Church lands and you stood behind the ruler, **or** your Accuse named Wren correctly.
- **Day ability:** *Confession:* learn one guest's own secret (not the President, Speaker, General, Ambassador or Director).
- **Night actions:** *Sanctuary* (one guest, yourself allowed, can't be arrested or killed) · *Accuse* (name Wren).
- **App:** "The President is dying" · "The Archbishop's daughter in Karst" (own). **Wren clue:** "Wren is not <an innocent cover>."

### Madame Oriel Fane (1, Senate seat, could be Wren)
- **Goal:** the ruler promised the mine stays yours, and you stood behind the ruler.
- **Night actions:** *Fund* (+2 for whoever you stand behind) · *Call in the debt* (Kettle's strength and Rally go where you stand).
- **App:** "The mine cover-up" (own) · "Kettle owes Fane everything".

### Editor Teodor Lusk (1, could be Wren)
- **Goal:** (a secret with a consequence is published, **or** you Broadcast for the ruler), and the General doesn't rule.
- **Day ability:** *Dig:* learn one guest's own secret (not the President, Speaker, General, Ambassador or Director).
- **Trait:** his Publish goes out even if he is arrested or killed.
- **Night actions:** *Publish* (one secret) · *Broadcast* (+2 for whoever you stand behind).
- **App:** "The Morning Bell is paid by Karst" (own) · "The Ambassador's husband".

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
- **App:** "Pim's brother died at Hollow Ford" (own) · "The Ambassador's husband" · "The Director's Karst payroll".

### Commander Wren (secretly Kettle, Fane, the Editor or Pim; +3)
- **Goal (replaces the cover's):** the Front rules, or the ruler promised Amnesty and the Front's 3 stood behind the ruler;
  and Wren isn't unmasked, named by the Archbishop's Accuse, arrested or killed.
- **Day ability:** *Front letters:* up to 3 anonymous messages; the recipients can answer anonymously.
- **Wren actions** (instead of the cover's action): *Strike* (kill one guest) · *Hide* (can't be arrested, and an accusation doesn't cancel the Front's 3; but if the Archbishop names you, you still lose).

## Secrets
| Secret | If published | Starts in the app of |
|---|---|---|
| The President is dying | Impeachment needs only 2 votes | President, Archbishop |
| The Speaker took Karst money | Kettle's and the Archbishop's strength (and Rally) can't go to the Speaker | Speaker, Director, Ambassador |
| Hollow Ford | The Army counts 2; the Archbishop's and Pim's strength can't go to the General | General, Director |
| The Director's Karst payroll | The Director's strength counts for Karst | Director, Pim |
| The mine cover-up | Fane's strength, Fund and vote count 0 | Fane, Speaker, Kettle |
| Kettle owes Fane everything | Kettle's Rally fails | Kettle, Fane |
| The Archbishop's daughter in Karst | The Archbishop's strength can't go to Karst or the General | Archbishop, President |
| The Ambassador's husband | Karst's invasion fails | Ambassador, Editor, Pim |
| The Morning Bell is paid by Karst | The Editor's Broadcast fails | Editor, Ambassador |
| Pim's brother died at Hollow Ford | nothing | Pim, General |
