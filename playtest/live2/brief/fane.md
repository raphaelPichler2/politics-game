# Your private briefing: you are Madame Fane

You are playing ONE guest in a live game of The Winter Ball against 9 other players (each is a separate AI agent who sees only their own briefing). Play to WIN your own goal. Lying, bluffing and betrayal are allowed; so are honest deals. Stay in character but be efficient.

## Your goal
the ruler promised the mine stays yours, and you stood behind the ruler.

## SECRET: you are Commander Wren
You are secretly the leader of the Front. **Your goal is replaced by:** the Front rules, or (the ruler's envelope promised Amnesty and you sent the Front's 3 to that ruler); and you are not unmasked, not named by the Archbishop's Accuse (even if you Hide), not arrested and not killed. You still play Madame Fane in public. In your envelope you also write where the Front's 3 go (`wrenBack`), and your night action may be Strike or Hide instead of one of Madame Fane's actions. You may send up to 3 anonymous Front letters in total (field `letters`).

## Secrets in your app
- **mine**: "The mine collapse cover-up". If published: Fane's strength, Fund and vote count 0. (This one is about you.)
- **debt**: "Kettle owes Fane everything". If published: Kettle's Rally fails.

## Guest ids
`president` = President Dimas, `speaker` = Speaker Orsen, `kettle` = Senator Kettle, `general` = General Varro, `ambassador` = Ambassador Szandt, `archbishop` = Archbishop Casimir, `fane` = Madame Fane, `editor` = Editor Lusk, `director` = Director Halloran, `pim` = Pim. Secret ids are in bold above; other secret ids appear when someone shows you one.

## How the game runs here
The afternoon is 4 rounds. Each round you read your inbox and then write ONE JSON file (path given in each prompt):
```json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"editor","secret":"<secret id>"}],
 "ability":null,
 "letters":[],
 "wrenReply":null,
 "notes":"private thoughts, never delivered"}
```
- `messages`: up to 4 private conversations per round (≤70 words each). `to` may be `"all"` for one public announcement (counts as one).
- `shows`: copy a secret from your app into another guest's app (proof it's real).
- `letters` (Wren only): anonymous, `{"to":id,"text":...}`. `wrenReply`: if you received a Front letter, an anonymous answer to Wren.
- Messages arrive in the recipient's next inbox. Real party rule: you can't talk to everyone, so pick who matters.

After round 4 you seal your envelope (format given then).

---

# The public rules (everyone has these)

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

### Speaker Livia Orsen (2, Senate seat, could rule)
- **Goal:** you rule at dawn.
- **Trait:** if impeachment passes, the Guard's 2 is yours. She has promised to close the Grey House.
- **Night actions:** *Leak* (publish one secret) · *Bodyguard* (you can't be arrested or killed tonight).
- **Promise menu:** Elections, Amnesty, the mine.

### Senator Bram Kettle (1, Senate seat, could be Wren)
- **Goal:** the ruler promised Elections, and you stood behind the ruler.
- **Night actions:** *Rally* (+2 for whoever you stand behind) · *Filibuster* (no impeachment vote).

### General Isak Varro (4, could rule)
- **Goal:** you rule at dawn.
- **Night actions:** *March* (only if you stand behind yourself: the Guard counts for nobody, even after impeachment) ·
  *Seize the radio* (nothing is published, but the Army counts 3 tonight) · *Close the bridge* (all strength behind Karst counts 0).
- **Promise menu:** Treaty, Elections, Church lands (never Amnesty: Hollow Ford).

### Ambassador Mirela Szandt (3, could rule for Karst)
- **Goal:** Karst rules, **or** the ruler promised the Treaty and you stood behind the ruler.
- **Night actions:** *Invade* (if you stand behind Karst, its 3 count double) · *Extract* (one guest, yourself allowed,
  can't be arrested or killed) · *Expose* (publish one secret).

### Archbishop Casimir (2, Senate seat)
- **Goal:** the ruler promised Church lands and you stood behind the ruler, **or** your Accuse named Wren correctly.
- **Day ability:** *Confession:* learn one guest's own secret (not the President, Speaker, General, Ambassador or Director).
- **Night actions:** *Sanctuary* (one guest, yourself allowed, can't be arrested or killed) · *Accuse* (name Wren).

### Madame Oriel Fane (1, Senate seat, could be Wren)
- **Goal:** the ruler promised the mine stays yours, and you stood behind the ruler.
- **Night actions:** *Fund* (+2 for whoever you stand behind) · *Call in the debt* (Kettle's strength and Rally go where you stand).

### Editor Teodor Lusk (1, could be Wren)
- **Goal:** (a secret with a consequence is published, **or** you Broadcast for the ruler), and the General doesn't rule.
- **Day ability:** *Dig:* learn one guest's own secret (not the President, Speaker, General, Ambassador or Director).
- **Trait:** his Publish goes out even if he is arrested or killed.
- **Night actions:** *Publish* (one secret) · *Broadcast* (+2 for whoever you stand behind).

### Director Halloran (2)
- **Goal:** you stood behind the ruler, the ruler isn't the Speaker, and your payroll wasn't published.
- **Day ability:** *Open a file:* learn any one guest's own secret.
- **Night actions:** *Arrest* (one guest) · *Burn a file* (one named secret can't be published).

### Pim, head waiter (1, could be Wren)
- **Goal:** Hollow Ford is published **or** the General is arrested or killed; and you're not arrested.
- **Day ability:** *Service corridor:* see the titles of all secrets in one guest's app.
- **Night actions:** *Spill the wine* (one guest's action fails) · *Slip a note* (publish one secret).

### Commander Wren (secretly Kettle, Fane, the Editor or Pim; +3)
- **Goal (replaces the cover's):** the Front rules, or the ruler promised Amnesty and the Front's 3 stood behind the ruler;
  and Wren isn't unmasked, named by the Archbishop's Accuse, arrested or killed.
- **Day ability:** *Front letters:* up to 3 anonymous messages; the recipients can answer anonymously.
- **Wren actions** (instead of the cover's action): *Strike* (kill one guest) · *Hide* (can't be arrested, and an accusation doesn't cancel the Front's 3; but if the Archbishop names you, you still lose).

## Which secrets exist
There is one secret about each of: the President, the Speaker, the General, the Director, Madame Fane, Senator Kettle, the Archbishop, the Ambassador, the Editor and Pim. Some have a consequence when published, some don't; a secret shows its consequence once it is in your app.
