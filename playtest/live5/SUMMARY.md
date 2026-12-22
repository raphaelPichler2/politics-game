# Live game 5: summary (v7 draft + options A–D)

**Setup:** 10 separate agents, 4 talking rounds, sealed envelope, debrief. Wren = Editor Lusk. Archbishop clue: "not Kettle". Hollow Ford extra holder: the President.
**Tested:** A (President's Generosity may add Amnesty; then Karst/Ambassador counts for nobody), B (correct Accuse wins only if behind the ruler), C (Hollow Ford has 2 holders), D (fallback secret, target2).

## Result
President 11 (Kettle, Ambassador, Archbishop, Director, Pim, himself), Front 4, Speaker 2, General 0 (arrested; Wined; Hollow Ford leaked).
Winners (6): President, Kettle, Ambassador, Archbishop, Director, Pim. Losers: Speaker, General, Fane, Editor (Wren).

Night: Pim Wines the General (his hidden Radio fails) → Sanctuary on the President, Ambassador shelters the Director → Director arrests the General → Wren's strike on the President fails → Speaker leaks Hollow Ford → Kettle filibusters (no vote).

## Verdicts
- **A: considered, refused.** The President computed: Amnesty gains the Front's 3 but loses the Ambassador (3) and Kettle. Correct for him. Wren was left with no partner at all (the Speaker also refused). Second door exists, but nobody walks through it → Wren starved.
- **B: worked.** The Archbishop read Wren correctly (Editor) but chose Sanctuary over Accuse. That Sanctuary decided the game (without it: President killed, Front rules with 7).
- **C: worked, maybe too well.** Hollow Ford spread to 5+ guests; Pim won for the first time. But every Palace ally told Pim "Wine on the General" → scripted.
- **D: not triggered.** The Speaker named a fallback; the first secret went through.

## Main problem: the Palace snowball
The President's fixed promises (Treaty + Church lands) buy the Ambassador and the Archbishop for free in round 1 (raised by President, Ambassador, Archbishop, Director). By round 2 he counted ~11; nobody counter-offered. Second President win in a row, 6 winners.

## Other problems
- Wren has no buyer: Amnesty costs every claimant more than 3 (Editor).
- Speaker's lever too fragile: impeachment needs 3 of 4 votes and one hidden Filibuster kills it (Speaker).
- Pile-on: the General was Wined, arrested and leaked; his one action is his only defence (General).
- Kettle can wait and join the strongest bloc late (Kettle); Fane is a price-taker (Fane).
- Files are cheap: Hollow Ford reached the Editor three times (Editor).
- Director's day ability weak; suggestion: "learn who holds a given secret" (Director).
- President's hidden actions dead weight next to Generosity (President).
- Instruction slip: seal-instructions said wrenBack s/g/f (p was allowed). The Editor says with p he'd have backed the President; the President had no Amnesty, so the result is unchanged. Fixed.

## Counterfactuals (cf6.js)
- Archbishop accuses the Editor, no Sanctuary → President killed, Speaker rules with 2 (!).
- Accuse + Ambassador shelters the President → President 11 still.
- No Sanctuary at all → Front 7 rules (Editor, Pim win).
- Director backs the General, arrests the Speaker → President 9 vs General 9, tie to President.
- Kettle stays with the General → President 10.
- Speaker writes Amnesty+Elections, Wren backs her → Speaker 8 vs President 11.
