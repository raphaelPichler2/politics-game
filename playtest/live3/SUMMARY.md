# Live game 3 (v7 draft, Build B, 10 separate agents): summary

Wren = Senator Kettle. Clue: Archbishop "not Pim". Engine: engine-v7.js. 4 talking rounds plus sealing plus debrief.
**Result:** the General rules with 11 (10 with conditional strength, see the bug below); the President has 6, the Speaker 3.
**Winners (4 of 10):** General, Kettle (Wren), Director, Pim.

## The night
- The General Marched: the Guard counted for nobody, and the Decree would have failed.
- The Ambassador Exposed Karst money (aimed at the Speaker), Pim's hidden Note published Hollow Ford (the Army fell to 2),
  and the Editor printed "dying". Impeachment passed 3–1, but the Guard was already gone, so it changed nothing.
- Fane called in Kettle's debt (a no-op, since Kettle backed the General anyway). The Director Burned payroll.
- The Archbishop Sanctuaried the President; Kettle/Wren had considered Strike and rightly expected protection.

## Bug in my setup
Conditional strength (decided: supporters only count for a claimant who wrote their promise) was missing from engine-v7
and from the agents' rules. Fixed in the engine afterwards: the outcome stays the same (General 10, Fane's 1 drops out),
but behaviour would differ. Fane's betrayal by the General would have cost him her strength.

## Counterfactuals (engine)
| Change | Result |
|---|---|
| Archbishop accuses Kettle (his top suspect) | General still rules (8), the Archbishop also wins |
| Pim Wines the General instead of Note | General 13 |
| Director backs the President + arrests the General (what he promised) | **President rules** |
| Wren Strikes the President | fails (Sanctuary) |
| Speaker offers Amnesty and gets the Front | General 8 vs Speaker 6 |

## What worked
- No grand coalition: 4 winners instead of 6; the incumbent really was cornered (6).
- Very active secret economy: Shows as gifts, threats and decoys; Fane and the Editor found both holders of their weakness;
  Pim found Hollow Ford by elimination and traded payroll-silence for it.
- Many lies, most undetected: the Director's double arrest promise, the General's "mine is in my envelope", Kettle's "I'm yours"
  to the President, Fane's "I'm yours" to the Speaker, the Ambassador's false source, Pim's Wine, the Director's "strength 3".
- Wren deduction: the General identified Kettle (his letters matched his public pitch); the Archbishop narrowed it to 50/50
  and didn't dare to accuse.
- Everyone said they always had a path; nobody felt like a pure kingmaker.

## Problems (from debriefs)
1. **The General is too strong** (General, Editor, President, Speaker, Kettle): Army 4 + March + a menu that buys Kettle, Fane and the Front.
2. **The March switches off the President's hidden tools** and makes impeachment worthless for the Speaker.
3. **Hidden actions had no tells** (Speaker): Expose, Note, Debt decided the night, and nobody knew they existed.
4. **Ambassador and Archbishop near-scripted** to the President (his fixed menu); the Ambassador had no lever against the General.
5. **Kettle-as-Wren double deal too easy**: Elections and Amnesty sit on the same menu.
6. **Promise goals had no leverage** (Fane): my bug, conditional strength.
7. **Burn too strong** (Director): it made his payroll blackmail toothless.
8. **Pim wins while the General rules** (thematically odd); the Editor's goal is mostly guessing the Director's side.
9. Small: the log should say what Debt did; empty inboxes for the Ambassador in rounds 3–4.
