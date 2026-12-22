# Live game 1 (v5 rules, 10 separate agents) — summary

Result: the Speaker rules 14–9 over the General. Winners: Speaker, Kettle, Fane (3 of 10).
Impeachment passed with exactly 3 votes. The Speaker bluffed Amnesty to Wren (the Editor) and won with the Front's 3 anyway.
The Archbishop named Wren correctly, but Wren had hidden. Pim's wine stopped the General's March, but nobody arrested him.

Harness bug: day abilities failed for all four info roles (the router expected {"target":id}, the agents wrote "id").
Fixed in live.js after the game. The information game is therefore not yet tested live.

## Findings → planned v6 fixes (not yet applied)
1. Promises too cheap (everyone offered mine/elections) → **promise menus**: each pledge offered by exactly two claimants
   (President: treaty, amnesty, mine, church · Speaker: elections, amnesty, mine · General: treaty, elections, church).
2. Lying to Wren is free → **the Front's 3 only count for a power that promised Amnesty** (or the Front itself).
3. Hide fully cancels a correct Accuse → **the Archbishop wins with a correct Accuse even if Wren hid** (Hide still protects Wren).
4. Pim has nothing to trade → **Pim starts with the payroll secret** (leverage on the Director for Hollow Ford).
5. Dissolve too weak → **Dissolve keeps 2 promises**.
6. Clarify: all step-4 actions are simultaneous (an arrest doesn't stop a March in the same step).
Then: rerun sim.js, one more rules review + live game, then rebuild the Winter Ball artifact from the final rules.
