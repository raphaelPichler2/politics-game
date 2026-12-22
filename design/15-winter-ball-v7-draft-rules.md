# The Winter Ball v7 draft rules (Build B, "the cornered President")

Status: DRAFT, used for live3, live4 and live5 (2026-12-22; changes marked live4/live5 below). Not decided. v6.1 stays in `11-winter-ball-v6-rules.md`.
Engine: `prototype/winterball/engine-v7.js`, router `live-v7.js`, random check `sim-v7.js`.
Proposal and reasons: `drafts/v7-proposal.html`.

Changes against v6.1, in short:

| v6.1 | v7 draft |
|---|---|
| Karst is a fourth claimant (Invade, Close the bridge) | Karst is gone as a claimant; the Ambassador is a supporter who wants the Treaty |
| President's menu: Treaty, Amnesty, mine, Church | President: Treaty and Church lands always; Generosity adds one promise from ANY menu |
| Speaker: Elections, Amnesty, mine. General: Treaty, Elections, Church | Speaker: Treaty, Amnesty, Elections, mine. General: Amnesty, Elections, mine, Church |
| Impeachment makes the President unable to rule | Soft impeachment: the Guard's 2 moves from the President to the Speaker |
| Dissolve cancels the vote | Dissolve: one more yes vote is needed |
| "Dying" held by the President and the Archbishop | Held by the General and Pim |
| All strengths public | The Ambassador's, the Archbishop's and the Director's strength are hidden; "fact" files prove them |
| All actions public | One public action per guest; the others are only on their own sheet |
| Own secret in your app | Your own weakness is on your sheet (you know how many others hold it), not in your app |
| — | The mountains rise: if the President is killed, the Front counts double. Civil war: a tie at the top after his death means nobody rules |
| Editor: any secret published, and the General doesn't rule | Editor: the Director doesn't stand behind the ruler, and at least one secret is published |
| Wren: 3 letters, two clues | Wren: 5 letters, one clue (the Archbishop's) |
| — | **live4:** conditional strength: the Ambassador, the Archbishop, Kettle and Fane only count for a claimant who promised what they want (was decided, missing in live3) |
| — | **live4:** the General can't promise Amnesty (W1): only the Speaker can buy the Front |
| — | **live4:** Pim never wins while the General rules (P1) |
| — | **live5 (A):** the President's Generosity may add Amnesty despite the Treaty; then the Ambassador's support counts for nobody, and she can't win (Karst never accepts Amnesty) |
| — | **live5 (B):** a correct Accuse unmasks Wren, but the Archbishop only wins if he also stood behind the ruler (Church lands then not needed) |
| — | **live5 (C):** Hollow Ford starts with two holders: the Director and one random other guest |
| — | **live5 (D):** publishing actions may name a fallback secret, used if the first is burned or already out |
| Hidden actions completely unknown | **iter6 (V):** a public rumour list says what secret actions exist, not who has them |

---

## The situation
Karst-on-the-River, the night of the Winter Ball. The old President Dimas still holds the Palace, but the Senate is
moving against him, the Army is restless, and the Front is in the mountains. At midnight everyone seals one envelope.
At dawn exactly one power rules: **the President, the Speaker, the General or the Front**. Promises written into the
ruler's envelope come into force.

## Who is at the ball
| Guest | Strength | What they want (public) |
|---|---|---|
| **President Dimas** | 2 (the Guard) | To still rule at dawn |
| **Speaker Orsen** | 2 | To rule at dawn |
| **General Varro** | 4 (the Army) | To rule at dawn |
| **Ambassador Szandt** (of neighbouring Karst) | hidden (1–3) | The ruler promised the **Treaty** and **not Amnesty**, and she stood behind the ruler |
| **Archbishop Casimir** (Senate seat) | hidden (1–3) | He stood behind the ruler, and the ruler promised **Church lands** or he correctly named Commander Wren tonight |
| **Senator Kettle** (Senate seat) | 1 | The ruler promised **Elections**, and he stood behind the ruler |
| **Madame Fane** (mine owner, Senate seat) | 1 | The ruler promised **the mine** stays hers, and she stood behind the ruler |
| **Editor Lusk** (the Morning Bell) | 1 | The Director does **not** stand behind the ruler, and at least one secret is published tonight |
| **Director Halloran** (the Grey House, secret police) | hidden (1–3) | He stood behind the ruler, the ruler isn't the Speaker (she'd close the Grey House), and his payroll secret isn't published |
| **Pim** (the waiter) | 1 | The General pays for Hollow Ford: that secret is published, or the General is arrested or killed; **and the General doesn't rule**; and Pim isn't arrested |
| **Commander Wren** (the Front, hidden among Kettle, Fane, the Editor and Pim) | the Front: 3 | The Front rules, or the ruler promised **Amnesty** and the Front's 3 went to that ruler; and Wren isn't unmasked, named, arrested or killed |

## Your envelope
- **Back** one power (President, Speaker, General or Front). Your strength counts for it.
  - **Support has a price.** The Ambassador, the Archbishop, Kettle and Fane only count (strength, and Rally or Fund)
    for a claimant whose envelope promises what they want (Treaty, Church lands, Elections, the mine). Back a claimant
    who didn't write it, and your support counts for nobody.
  - **The Speaker, the General and the Director count wherever they stand.** So do the Editor, Pim and the Front's 3
    (but the Front's 3 only for a claimant who promised Amnesty, or for the Front itself).
- **One night action** (see below).
- **Senators** (the Speaker, Kettle, the Archbishop, Fane) also vote yes or no on impeaching the President. Votes are
  separate from backing: you can back the General and vote yes.
- **Claimants** also write promises:
  - **President:** 2 of Treaty, Church lands, Elections, the mine. With Generosity, a third promise from any menu (written last; if Pim's Wine stops Generosity, only the first two count). *(Iteration 1, variant I: was "always Treaty and Church lands".)*
  - **Speaker:** 2 of Treaty, Amnesty, Elections, the mine.
  - **General:** 2 of Elections, the mine, Church lands. (The Army will never pardon the Front.)
  - **Nobody writes Elections and the mine together** (the mine owners fear the vote). **Nobody writes the Treaty and Church lands together** (Karst's treaty hands the border monasteries to Karst). *(Iteration 9, R2.)* The Speaker can never write Treaty and Amnesty together. **The President can** (with Generosity, Amnesty as the third promise), but then Karst is furious: the Ambassador's support counts for nobody, and she can't win.
  - **Kettle's debt:** if Fane calls it in, Kettle's strength and Rally go where Fane stands, but still only count if that claimant wrote Elections.
  - **An unmasked Wren:** the Front's 3 count for nobody.

## Night actions (one each; the public ones)
Every guest has a public action, listed here. Some guests have more actions on their private sheet that nobody else knows about.
| Guest | Public action |
|---|---|
| President | **Generosity:** write one more promise, from any claimant's menu |
| Speaker | **Leak:** publish a secret from her app |
| General | **March:** if he backs himself, the Guard counts for nobody, and the President's Decree fails. A marching Army counts 3 instead of 4 |
| Ambassador | **Extract:** protect one guest from arrest and the knife |
| Archbishop | **Sanctuary:** protect one guest from arrest and the knife |
| Kettle | **Rally:** +2 for the power he backs |
| Fane | **Fund:** +2 for the power she backs |
| Editor | **Publish:** print a secret from his app |

Every publishing action (Leak, Publish, and any hidden ones) may name a **fallback secret** from your app: it goes out instead if your first secret is burned or already published tonight. Without a fallback, a secret published twice wastes the second action.
| Director | **Arrest:** one guest is arrested (no strength, no action, no vote) unless protected |
| Pim | **Wine:** one guest's action fails |
| Wren | **Strike:** kill one guest unless protected. Or **Hide**: can't be arrested, and an accusation doesn't unmask Wren |

## Rumours of the night (everyone knows these exist; nobody is told who can do them)
Besides the public actions, some guests have secret ones. The ballroom whispers what is possible, never who:
- Someone can make **nothing be published tonight**.
- Someone can make **one secret unpublishable** tonight.
- Someone can **publish a secret unsigned**, and someone else can publish one through a diplomatic channel.
- Someone can **move Kettle's support** to a different power.
- Someone can **cancel one yes vote** on impeachment, and someone can make impeachment **need one more yes**.
- Someone can **have a guest arrested** by another route than the Grey House.
- Someone can **make themselves safe** from arrest and the knife.
- Someone can **name Commander Wren**; if right, Wren is unmasked.
- Someone can add **+2** to the power they back by other means than Rally or Fund.
- During the day, some guests can secretly **learn another guest's secret** or **see the titles in someone's app**.
- A **knife** may be out tonight (Wren's Strike).

## The Senate: impeachment
- 4 senators. **2 yes votes impeach the President.** *(Iteration 2, variant J: was 3.)*
- If "The President is dying" is published tonight: one yes fewer is needed. The President's hidden Dissolve: one more. Never fewer than 2.
- Kettle's hidden **Filibuster** cancels one yes vote (it no longer stops the whole vote).
- **Soft impeachment:** an impeached President **loses the Guard**: his 2 goes to the Speaker instead. He can still rule
  with everyone else who backs him. (If the General Marches, the Guard counts for nobody.)

## Midnight: the order things happen in
1. Wine. 2. Protection. 3. Accusations. 4. Arrests and the March. 5. The knife. 6. The press (publishing).
7. The Senate. 8. Counting. 9. Dawn: the highest total rules. Ties go to the President, then the Speaker, then the General.
   **But if the President was killed and the top is tied: civil war. Nobody rules.**

## Secrets and files (how the app works)
- Your app holds **files**. **A file is always true.** Talk is not: anything you *say* can be a lie.
- **Secrets** are files about a guest. Published, a secret has a consequence. There is one secret about each guest:
  the President, the Speaker, the General, the Director, Fane, Kettle, the Archbishop, the Ambassador, the Editor and
  Pim. You see a secret's consequence once it is in your app.
- **Facts** are files that prove a hidden strength (e.g. "the Ambassador's strength is 3"). They can't be published.
- **Show:** copy a file into another guest's app. That's proof. You keep your copy.
- **Publishing** happens only at night (Leak, Publish, and any hidden publishing actions), and only with a secret in your app.
- Your **own** secret is on your sheet, not in your app. You know how many others hold it, not who.
- **Wren clues** ("Wren is not X") are not files: they can be told, never proven.

## Commander Wren
One of the four small guests (Kettle, Fane, the Editor, Pim) is secretly Commander Wren. *(Iteration 8, W2: Wren knows the Archbishop's clue, so Wren can avoid pointing him at the cleared guest. Iteration 8, H: only the Director starts with Hollow Ford.)* Wren plays that guest in
public, and in the envelope also says where the Front's 3 go. Wren can send a few anonymous Front letters.
