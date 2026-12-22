# Winter Ball v7: iteration log

A self-paced loop (since 2026-12-22): one rule variant per iteration, tested with sim-v7.js, coalition-v7.js and,
every 2nd–3rd iteration, a live game with 10 agents. Variants are proposals; nothing here is a decision (see decisions.md).

Tools:
- `prototype/winterball/sim-v7.js`: random envelopes (crash check, rough rates; not strategic).
- `prototype/winterball/coalition-v7.js`: static day model (price supporters go to whoever promises their want, followers to the biggest bloc they can win under) + pure Nash over promise sets.

## Iteration 1: the Palace snowball (from live game 5)
**Question (user):** how did the President get 11? Guard 2 + Ambassador 3 + Archbishop 2 + Director 2 + Pim 1 + Kettle 1.
- Ambassador and Archbishop: free, because Treaty and Church lands were fixed on his envelope (certain from round 1, no bidding).
- Director: can never win under the Speaker; Pim: never under the General. **The President is the only claimant no follower's goal excludes.**
- Kettle: Elections via Generosity, joined late.
- The Speaker's 2 extra (impeachment) failed to Kettle's Filibuster.

**Finding from coalition-v7.js:** on paper the President is the *weakest* claimant (win share base: P 0.20, S 0.38, G 0.42).
His real edge is certainty + night dynamics: the General is the obvious leader, so every night tool (Arrest, Wine, Hollow Ford)
hits him, and the followers pour into the safe second bloc. The static model can't see that; live games can.

**Variant I implemented:** the President picks 2 of Treaty, Church, Elections, mine; Generosity adds a 3rd from any menu.
- sim-v7 (20k): P 37.2 %, S 34.4 %, G 27.6 % (random play, no change expected). No crashes; live game 5 envelopes still validate.
- coalition model: base 6 equilibria (Speaker+General share the wins, P 0) → I: 0 pure equilibria (promise choice cycles = real bargaining), P 0.24 / S 0.31 / G 0.46 on a random table.
- **Verdict: keep for live game 6** (needs a live test: does the bloc still form by itself?).

### Side question (user): can the wrong Wren tip the balance?
Wren's cover loses its own goal. Coalition model, win share per Wren cover (base rules):
Kettle or Fane as Wren → P 0.45 / S 0.22 / G 0.33 (a price supporter disappears, the Speaker suffers most);
Pim or Editor as Wren → P 0.42 / S 0.17 / G 0.42. So yes, it shifts the paper balance by up to ~20 points (crude model).
User idea: the app says "Wren is one of the players" but secretly picks the fairest. Options:
- **W-a** weighted draw: the app picks among the 2 fairest covers for this table (still random, so deduction works). Must happen at setup: the Wren player plays Wren all day.
- **W-b** random Wren, silent rebalancing: the app adjusts files/clues (e.g. who holds Hollow Ford, an extra file for the weakened claimant) to the drawn Wren.
- **W-c** make the covers' goals lean the same way, so it matters less who is Wren.
Next: measure it on real games (which cover was Wren in live 3/4/5, who won), then test W-a or W-b.

## Queue
1. J: impeachment by majority of votes cast; Filibuster cancels one yes vote (the Speaker's lever).
2. Live game 6 with I + J.
3. Wren fairness (W-a/W-b).
4. K: a second goal for Wren (no buyer for Amnesty). N: a correct Accuse stops the knife.
5. G: Director's peek = who holds a given secret. M: General can dig in.
