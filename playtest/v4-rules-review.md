# The Winter Ball v4: rules-lawyer review

I reviewed `design/09-winter-ball-v4-rules.md` against `prototype/winterball/engine.js`. Test scripts are in the
scratchpad (`...\scratchpad\v4\`):
- `lib.js`: a deviation analyser (every legal envelope for one player) and a lock-breaker (outsiders search jointly).
- `sc1.js`, `sc2.js`: coalition scenarios. `match.js`: head-to-head coalition totals. `edge.js`: rule edge cases.
- `smart.js`, `smart3.js`: 20,000 games of "sensible" heuristic play, plus which action was the only one that won.

Everything below is a proposal. Fixes marked **(option)** are alternatives. Nothing is decided.

**Short verdict.** v4 is much healthier than v3. No coalition I built is a lock. Every claimant, Karst included, has
a viable coalition. Sensible play gives **3.35 winners per game** (mostly 3 or 4, 15% of games have only 2). There
are 4 real problems left: **Pim has no path of his own** (so he is a kingmaker), the **impeachment fix is mostly
undone** by the Editor's starting app, **Wren is a kingmaker when nobody promises Amnesty**, and there are
**rules/engine mismatches**. There are also several weak actions.

---

## 1. Fixes by priority

| # | Problem | Damage | Fix (short) |
|---|---|---|---|
| 1 | **Pim can't act on his own goal.** Hollow Ford is only in the General's and the Director's apps. Pim can't publish, and Dig/Confession can't reach the General. Pim wins only if the Director Shows Hollow Ford to a publisher *and* that publisher spends their action on it. In random play Pim wins **0%**, in sensible play **7%**. Meanwhile his Wine decides the ruler in most scenarios I ran (see §3). He is the textbook kingmaker. *Open a door* was never the only winning action (0 of 1,500 games). | High | Replace *Open a door* with **Slip a note:** publish one secret from your app. Pim then needs only the Director's Show, not a second guest's action. **(option)** Widen the goal instead: "Hollow Ford is published **or the General is arrested**, and you're not arrested". That gives him a reason to court the Director and the President. |
| 2 | **The 4-vote impeachment is v3 again.** The Editor *starts* with "the President is dying". Publishing it is his cheapest win (it has a consequence). So by default the bar is 3: Speaker + Whip + one yes, exactly the v3 problem. Sensible play: impeachment passes 38% of the time when "dying" is out, 9% when it isn't. | High | Take "dying" **out of the Editor's starting app**. The President and the Archbishop keep it, so the Archbishop's Show becomes a real bargaining chip. The Editor then needs Dig (Fane → mine, Kettle → debt, Director → payroll) for material with a consequence, which also gives Dig a purpose. |
| 3 | **Wren without Amnesty is a kingmaker.** The Front ruling needs about 10 strength, which is unrealistic. If no claimant promises Amnesty, Wren can't win but still swings 3 strength and a Strike. Example: in Speaker vs General, the Front's 3 alone decides it (General 11–10, or Speaker 13–11). | Medium-high | The one-shot seal softens this: nobody *knows* the promises. **(option A)** Add a bandwagon fallback: "…or the Front's 3 went to the ruler" (Wren then trades her 3 the way the Director does). **(option B)** Lower the bar for the Front: Front ties beat everyone, or Wren's Hide also gives +2. |
| 4 | **Rules/engine mismatches** (§2). | Medium | Write the engine's choices into the rules (cheapest), or change the engine. |
| 5 | **Kettle is too comfortable.** Elections has no rival promise, so it fits into almost every promise pair. *Accuse* is a free lottery (1 in 3 blind, better with the Director's clue) that wins whoever rules. He has the highest win rate in sensible play (41%), and Rally gets skipped. | Medium | **(option A)** Give the **Director** "…and Elections wasn't promised" (secret police fear elections). Claimants get something to offer the Director, and Kettle gets a rival. **(option B)** Make Elections a rival of the Treaty ("Karst won't deal with an elected government"). |
| 6 | **Weak actions.** Only-winning-action counts over 1,500 sensible games: Radio 5 (March 60), Broadcast 12 (Publish 303), Buy a vote 8, Filibuster 4, Door 0, Generosity 0, and Wren's Hide 0 when Kettle is Wren. Generosity is purely social, so a counterfactual can't measure it. That's fine. | Medium | **Radio:** the Army counts **3**, not 2. Hollow Ford still costs 2, so Radio is the insurance against a Director who switches sides. **Editor:** goal "(a secret with a consequence is published **or you Broadcast for the ruler**), and the General doesn't rule". **Door:** see #1. Buy and Filibuster are niche but they are the only anti-impeachment tools senators have. Keep them. |
| 7 | **Decapitation is huge and nobody is told.** One unprotected arrest of a claimant voids everyone behind them. A single Decree on the Speaker wiped out a 7-guest coalition with 15 strength (`one.js`). This is good: it beats "most friends wins" and makes protection matter. But a casual guest won't see it coming. | Medium (clarity) | Print on every claimant card: "**If you are arrested or killed, everyone behind you is wasted.** Get Sanctuary or an Extraction." Print on the Archbishop's and the Ambassador's cards: "Claimants need your protection." |
| 8 | Wording gaps a guest will trip on (§5). | Low-medium | See §5. |

---

## 2. Rules vs engine (each confirmed in `edge.js`)

1. **Whip and Buy a vote on the same senator.** The engine says "they vote as written". The rules say nothing.
   Fix: write it into the Speaker's and Fane's cards ("If the Speaker and Fane lean on the same senator, they cancel").
2. **Buy a vote after the mine is published.** The engine turns Buy a vote off. The rules only say "Fane's strength,
   Fund and **vote** count 0". Fix: the consequence should say "Fane's strength, Fund, vote and **Buy a vote** count 0".
3. **An arrested Ambassador can't win through the Treaty** in the engine (`!out("ambassador")`). The rules' step 10
   says "Arrested guests can still win unless their goal says otherwise", and her goal doesn't say so (E4).
   Fix, and also a simplification: one general rule, "**An arrested guest stood behind nobody.**" That covers the
   Ambassador and the Director, so "(and weren't arrested)" can go from the Director's goal.
4. **Decree vs. a March that never happens.** If the Director arrests the marching General, the engine still has the
   Decree fail "against the marching Army", yet counts the Guard for the President because the March didn't happen
   (E1). Fix: "Decree fails if the General Marches **and isn't arrested**". In the engine, run the arrests first, then
   cancel the Decree if the March is still standing. **(option)** Simpler: "March: the Guard counts for nobody", and
   drop the Decree interaction.
5. **Wine on Generosity or Dissolve.** The engine fixes the number of promises by what was *written*: a spilled
   Generosity still makes 3 promises, a spilled Dissolve still makes only 1 (and the Senate votes) (E3). The rules
   don't say. Fix: "Your number of promises is what you wrote, even if wine is spilled."
6. **Arrested *and* impeached President.** The engine sends the Guard to the Speaker. That contradicts "an arrested
   guest's strength doesn't count" (E5). Pick one and write it down. I suggest the engine's version ("the Guard
   follows the impeachment").
7. **"Claimant" for the Ambassador and Wren.** The engine bars Karst from ruling if the Ambassador is arrested, and
   the Front if Wren is arrested. It also drops the Front's 3 when Wren is arrested. The rules only say "arrested
   claimants". Fix: "If the Ambassador is arrested, Karst can't rule. If Wren is arrested, the Front's 3 count for
   nobody and the Front can't rule."
8. **Publishing from your app.** Only Leak says "from your app". Expose and Publish say nothing, and the engine
   checks no app at all. Fix: all three say "a secret in your app". The host app must enforce this.
9. **Timing for arrested players.** The engine follows "what has happened, stays": an arrested Kettle still Accuses,
   an arrested Archbishop's Sanctuary holds, an arrested Pim's Wine works but his Door doesn't. That matches the
   order list, but the role text "an arrested guest's … action doesn't count" contradicts it. Fix: print a step
   number on each action ("happens at step 2") plus the line "arrest stops only what comes later".
10. `sim.js` draws publishers' targets only from their starting secrets, so Pim never wins there. That is a symptom
    of #1, not a sim bug.

There are no arithmetic bugs. I checked the tie order, the bridge applying after excommunication, the clamp at 0,
the redirect of Kettle's 1 + Rally by the debt, and the karstmoney and Hollow Ford filters.

---

## 3. Coalitions (engine totals, `match.js`)

The natural blocs, given goals and the rival promises (Treaty ✕ Amnesty, mine ✕ church):

| Bloc | Members and actions | Raw total |
|---|---|---|
| **Senate (S)** | Speaker [Mine + Elections] Whip; Fane Fund; Kettle Rally; Editor Publish dying; Pim. +2 Guard if impeachment passes | 10 (12) |
| **Army (G)** | General [Treaty + Church] March; Ambassador Extract General; Archbishop Sanctuary General; Director Arrest Speaker | 11 |
| **Army-alt (Gm)** | General [Mine + Elections] March; Fane; Kettle; Director | 12 |
| **Palace (P)** | President *Generosity* [Treaty + Church + Elections]; Ambassador Extract; Archbishop Sanctuary; Kettle *Filibuster*; Director *Burn* "dying" | 10 |
| **Palace-decree (Pd)** | President Decree Speaker [Treaty + Church]; Ambassador; Archbishop; Director | 9 |
| **Invasion (K)** | Ambassador Invade; Director; Pim; Editor Broadcast | 12 (0 if the General Bridges) |

Selected head-to-heads (Wren's 3 varied over 4 covers and destinations):

| Matchup | Typical result | Who swings it |
|---|---|---|
| S vs G (President Dissolves) | G 11 – S 10; S wins 13–11 if the Front backs S; G 14 if it backs G | **Wren** (no Amnesty offered: kingmaking) |
| S vs P | P 8 – S 7; S 10 if the Front backs S | Wren, Kettle (Filibuster vs Rally) |
| S vs Pd | S always (impeachment passes, Decree on the Speaker blocked by Pim's Door) | Pim |
| Gm vs Pd | G 10 – P 9; P 12 if the Front backs P | Wren |
| S or Gm vs K, General Marches | **Karst 12** wins | the General's Bridge vs March guess |
| One Decree on an unprotected Speaker (`one.js`) | a 15-strength Senate bloc goes to 0, General rules on 9 | the President, the Director |

**Lock check.** For S, G, Gm, P, Pd and K, I let all outsiders search jointly for a counter-plan in which some
outsider wins (`breakLock2`). **Every bloc was breakable**, usually by one arrest of an unprotected claimant, a March,
or the Front's 3. There is no lock, and each claimant (President, Speaker, General, Karst) has at least one bloc that
wins some realistic matchups. The President is weakest (24% in sensible play) but viable through Generosity +
Filibuster/Burn, or Decree.

**Pivotal players**:
- **The Director** is the most pivotal. His Arrest is one of 3 decapitations (with Decree and Strike), and he also
  has the only Wren clue and Wiretap. He has a stake (stand behind the ruler), so this is bandwagoning, not
  kingmaking. But claimants have nothing to *offer* him except "I'll win" and silence about his payroll. Fix #5A
  gives him a promise to bargain for.
- **The Archbishop** is pivotal as a **protector** (Sanctuary is the main counter to decapitation) and through
  Excommunicate. His Senate seat matters only when "dying" stays secret. With fix #2 his vote matters again.
- **Pim and the Front** swing results without a matching path to win (fixes #1, #3). The Editor is indifferent among
  the three non-General rulers, but he does have his own path.

**Betrayal and defence work.** Fane's *Call in the debt* (the strongest Fane action, 91 only-wins), the Speaker
Leaking the mine against Fane, Wren's Strike, the Director switching sides and Showing Hollow Ford, and the Ambassador
gambling on Invade are all live. So are the pre-emptive defences: Sanctuary/Extract/Door against arrests, Burn
against Expose, Radio against a turncoat Director, Bridge against Invade. Big coalitions are fragile, because one
unprotected claimant voids the bloc. "Most friends wins" is not dominant.

---

## 4. Wren

- **Identity difficulty is now about right, maybe slightly hard.** Information sources: the Director's clue (rules
  out 1 of 4), the Director's Wiretap (if it shows the *real* goal, it unmasks Wren privately, a 1-in-3 hit), and
  innocents knowing they're innocent, with everything tell-only. An innocent Kettle with an honest Director guesses
  right about 2/3 of the time, and Hide beats even a correct guess. Without the Director he's at 1/3. That's a good
  tension, but it again routes through the Director.
- **Problem: when Kettle is Wren (25%), nobody can unmask anyone.** Accuse belongs only to Kettle. Wren-Kettle never
  needs Hide (0 only-wins). It's invisible to the table, so it's acceptable. **(option)** Let the Director, too,
  "Name Wren" instead of his night action.
- **The identity matters to almost nobody but Kettle.** For the others, Wren is a voice in anonymous letters and a
  Strike threat. If the deduction layer should be bigger, **(option)** let *any* guest write a Wren guess on the
  envelope. A correct guess is worth +1 strength to the power they back (it does not unmask). That costs nothing and
  makes everyone think about it.
- **Wren's path is realistic but contested.** Amnesty has to beat the Treaty (a visible 3) for one promise slot. The
  natural buyer is whichever claimant didn't get the Ambassador, usually the Speaker or the President. Strike
  (decapitate a claimant who refused) is Wren's real negotiating weapon. The kingmaking problem is #3.

---

## 5. Confusing for a casual guest, and what to cut

**Clarify:**
1. **Are goals public?** Only the General's is marked "(secret)". That suggests the others are public, but then Wiretap
   ("learn one guest's goal") only works on the General and on Wren covers. Say it: "Goals are secret. Wiretap shows
   the *true* goal (it unmasks Wren)." Or the opposite.
2. **Does Dig/Confession put the secret into your app** (so you can Show or publish it)? This matters a lot: it
   decides whether the Editor can publish the payroll or the mine. The Editor also has no own secret. What does
   Confession on the Editor give? (Suggest: "nothing to confess". And never reveal Wren.)
3. **Show ≠ publish.** One line: "Showing is private. Only Leak, Expose and Publish make a secret public at midnight."
4. **Does Service corridor reveal Wren?** State that Wren's card isn't a secret, so it isn't in the list.
5. The Guard: "the Guard goes where the President stands, to the Speaker if he's impeached, to nobody if the Army
   Marches." Put that one line on the President's, the Speaker's and the General's cards.

**Cut or simplify (no loss):**
- The Archbishop's "**and the Front doesn't rule**" is redundant: a Front ruler means only Amnesty is in force, so
  Church fails anyway.
- The Director's "(and weren't arrested)" can go, replaced by the general rule in §2.3.
- "March (only if you stand behind yourself)": the General always stands behind himself when he marches. Cut the
  condition, or keep it as a "trap" only if you want that.
- The secret consequences use 3 different phrasings ("counts 0", "can't go to", "counts for Karst"), and the lists
  are oddly specific. Simpler: **karstmoney: "Senators' strength can't go to the Speaker"**. **Hollow Ford: "The Army
  counts 2; the Church and the Front won't stand behind the General"** (drop Pim from it).
- If Pim gets *Slip a note* (#1), Door goes. The only anti-arrest tools left are Sanctuary, Extract, Wine and March.
  That's enough.

**Keep as they are:** simultaneous sealing, the rival promises, Invade always working, the subject knowing the
consequence, the Wren action replacing the cover's action, Dig/Confession excluding the big four. All of them worked
in testing.
