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

## Iteration 2: the Speaker's lever (variant J)
**Problem:** impeachment needed 3 of 4 yes votes, and one hidden Filibuster cancelled the whole vote (live 5: the Speaker was left with 2). Also an earlier user direction: impeachment should be fairly likely.
**Variant J:** 2 yes votes impeach (dying −1, Dissolve +1, minimum 1); Filibuster cancels one yes vote instead of the vote.
- sim-v7 (20k, random): impeached 12 % → 40 %; rulers P 34.8 / S 38.2 / G 26.2 %.
- Replays: live 4 would flip (Speaker + Kettle yes = 2 → impeached → Speaker 9 rules instead of a 7–7 President tie). Live 5 unchanged (only the Speaker voted yes).
- Fallback J2 if it overshoots: keep 3 yes, Filibuster only cancels one yes.
- **Verdict: keep for live game 6** (risk: overcorrects toward the Speaker; the live game decides).

## Iteration 3: live game 6 (I + J)
Setup: Wren = Pim (drawn from Kettle/Fane/Pim, so every cover gets tested once: live 3 Kettle, live 4 Fane, live 5 Editor, live 6 Pim). Archbishop clue "not Fane". Extra Hollow Ford holder: Fane.
**User decision (mid-loop):** Wren is fixed in advance by the designer (decisions.md). So the Wren question becomes: *which cover makes the best Wren?* Live 3–6 give one data point each.

## Iteration 6: rumours of the night (V), from user feedback
User: Pim's Wine must be known to be possible, otherwise it feels unfair ("how was I supposed to know?"). Wine *is* public already (Pim's public action), but the hidden actions (Radio, Filibuster, Decree, Debt, Burn, Note, Expose, Broadcast, Accuse, Bodyguard, Dissolve) were completely unknown to everyone else.
**Information layers today:**
- Public: every guest's goal, strength (except 3), promise menus, ONE public action each, Senate rules, conditional strength, that Wren exists among 4 covers, that secrets exist (one per guest).
- Partly known: hidden strengths (range 1–3 public; "fact" files prove them); who holds which secret (you know how many hold yours, not who); the Archbishop's Wren clue (only he).
- Private: hidden actions (own sheet only), day abilities, file contents in your app, Wren's identity (only Wren).
**Variant V:** a public rumour list in the rules: what secret actions exist, not who has them. Lets players plan defences ("someone can cancel a yes vote") and gives a cheap balancing knob (add or drop a rumour, make one vaguer).
- Verdict: in for live game 7 (briefs carry the rules doc).

## Iteration 7 result: live game 7 (I + J-fix + M + R + V, Wren fixed = Fane)
Speaker 7, President 6, General 2. Report: https://claude.ai/artifact/VTX1P5QTBSzDFT2AKQiR8d. Summary: playtest/live7/SUMMARY.md.
- First game with no free bloc: Kettle and Fane had to be won (each Showed the Speaker a secret on the other). Decided at sealing by betrayals and hidden actions; 5/10 one-change replays flip the winner (live 6: 0/11).
- R and M: keep. V (rumour list): keep, agents planned around rumoured actions.
- New issues: Wren named via the clue for the 3rd game running; General fragile (Hollow Ford held by 3); free defection for price supporters when two claimants offer the same price; Pim near-kingmaker; President's hidden actions weak; 'dying' dead weight.
- Next: W2 (softer Wren clue) and H (Hollow Ford held by fewer), checked by sim + replays; then live game 8.

## Iteration 8: W2 (Wren knows the clue) + H (one Hollow Ford holder)
- W2: Wren's briefing tells Wren the Archbishop's clue ("Wren is not X"). Three games in a row Wren lied by naming the cleared guest; the hunt stays (3 candidates), the sure tell goes. Info-only, no engine change.
- H: no extra starting holder of Hollow Ford (only the Director). In live 7 three guests held it (Director, Kettle extra, then Shows) and the General fell to 2. Setup knob, no engine change.
- Also clarified: a correct accusation of a Hiding Wren already counts for the Archbishop's goal (namedWren); he lost in live 7 because he backed the loser.
- Test: live game 8 (Wren = Kettle this time, to try another cover).

## Iteration 8 result: live game 8 (+ W2, H; Wren fixed = Kettle)
President 10, Speaker 6, General 3. Report: https://claude.ai/artifact/PP91aAv4NBoW51HP2mWzPi. Summary: playtest/live8/SUMMARY.md.
- 0/11 one-change replays flip the winner. The President's first two promises (Treaty + Church lands) bought the Ambassador and the Archbishop without competition; the Director followed; Dissolve beat 2 yes. R only made the Speaker and the General fight over Kettle and Fane.
- W2: keep. Wren (Kettle) was not named for the first time in 4 games; the Archbishop hesitated between three and protected instead.
- H: no effect (Shows spread Hollow Ford to four guests). Revert to the extra holder or leave; low priority.
- New: ties go to the President (two replays end 8-8); promises can't be checked (President broke his mine promise to Fane at no cost).

## Iteration 9: Treaty or Church lands (R2)
- Treaty and Church lands are rivals too (also for the President). With R, every claimant gets at most one of Ambassador/Archbishop and one of Kettle/Fane: no free pair anywhere.
- sim (random): P 35 / S 39 / G 25 %, no crashes. Static live-8 replay with the President forced to pick: he still wins 7-8 vs 6 (others' envelopes don't adapt), margin down from 4 to 1-2.
- Verdict: test live (live game 9).

## Queue
1. J: impeachment by majority of votes cast; Filibuster cancels one yes vote (the Speaker's lever).
2. Live game 6 with I + J.
3. Choose the fixed Wren cover (data: live 3 Kettle, 4 Fane, 5 Editor, 6 Pim); possibly a dedicated Wren cover.
4. K: a second goal for Wren (no buyer for Amnesty). N: a correct Accuse stops the knife.
5. G: Director's peek = who holds a given secret. M: General can dig in.

# 18-player track (since 2026-12-23)
The 10-role loop is paused (R2 implemented, unplayed). Engine `engine-18.js`, router `live-18.js`, public rules `design/18-winter-ball-18-public-rules.md`, draft `design/17-winter-ball-18-draft.md`.

## 18-iteration 1: live game 18-1 (first crowd game)
- Setup: 18 sheets, **General and Archbishop cancelled** (random draw among pre-dealt roles), so 16 agents. Colonel Adler carries the Army's claim; no Archbishop (no Wren hunt, no Sanctuary). Wren = Red Mara (clue "not Kettle", unused).
- Result: Senate 11, Palace 9, Army 3. 23/120 one-change replays flip, over 8 players. Report: https://claude.ai/artifact/EB3fR4AXZzdFuuJdLm6Zma. Summary: playtest/live18-1/SUMMARY.md.
- Worked: "your circle" (16/16), empty chairs barely noticed (11/16), a close and open night.
- Broke: Army has no unique pledge; hidden swings (+3) too big; impeachment fragile (dying + Recount + Guard); publishing goals too easy (secrets flood). Engine bug (absent General counted 0) fixed.
- Verdict: keep the frame; fix below.

## 18-iterations 2–4 (sim-tested, to be played in live 18-2)
- **2. Church lands only for the Army** (Army had no unique pledge). Sim: Army 19 %, the bots don't value uniqueness; needs live test.
- **3. General 3 (marching 2), Miracle +2.** Sim full table: Palace 36 / Senate 38 / Army 26 % (was 35 / 45 / 21).
- **4. Editor and Vey need a secret of their own** (printed by them or from their starting files). Sim: Editor 23 → 16 %, Vey 37 → 30 %.
- Pairs sim: 6 flags, all whole-camp cancellations or mild.

## 18-iteration 5 (after live game 18-2, all 18 agents)
- Live 18-2 on rules 18.2: **Senate 16, Palace 3, Army 1**, 9 winners, only 3/189 replays flip. Army was a real third camp for 3 rounds (Church lands worked), then collapsed under Hollow Ford + wine + the Colonel's own baton. Senate won through impeachment again (Guard swings 4) and the Captain defected for free. Report: see CLAUDE.md. Summary: playtest/live18-2/SUMMARY.md.
- **Change (18.3): on impeachment the Guard stands down (counts for nobody) instead of joining the Speaker; the Captain's goal also needs the President not impeached.** Sim full table: Palace 37 / Senate 35 / Army 28 % (was 36 / 38 / 26). Replay of 18-1 under 18.3 flips to the Palace 9–8; 18-2 stays a Senate landslide (14–3).
- Process fixes: seal sheet generated from tonight's cast (the Archbishop's vote had been left off); debt log explains conditional strength.
- Open: bandwagon / too many winners; publishing very strong; Wren and the North have one door each.

## 18-iteration 6 (router only)
- **Change (18.4): one Show per round (Vey two), was two (Vey four).** Why: in 18-1/18-2 weaknesses sat in 3+ apps, the Editor held 11-13 secrets, publishing goals were free and every print had no counter (Ambassador, Banker, Editor, Vey debriefs). Not in the bot sim (bots don't Show); test in live 18-3.

## Live game 18-3 (17 agents, the General cancelled, Wren = Editor) and 18-iteration 7
- Rules 18.4 (+ one Show per round). **Senate 15, Palace 7, Army 1**, 7 winners, only 2/196 replays flip (Decree/Knife on the Speaker). Report: https://claude.ai/artifact/MQ6pDnkiqwY3i1mfpn5XFL. Summary: playtest/live18-3/SUMMARY.md.
- Army 14 on paper -> 1: bank leak, Hollow Ford (3rd game in a row), the Strike, and Kettle's debt landing nowhere (bug). Senate stacked the Front +3 (Amnesty), Recognise, Miracle: 18-9-9 even with no publishing.
- Worked: the circle, one Show per round (Shows went to people who could use them), empty chair felt fair. Broke: blind dogpile (no counterplay vs stacked prints), Amnesty dominant, Vey/Pim/Wren too easy, weak hidden actions (Preach, Embargo, Barricade, Foreclose, Bury), Red Mara on rails.
- **Change (18.5): the Front lends an Amnesty claimant 2 (its own claim stays 3).** Bug fix: a called debt moves Kettle whatever was promised. Sim: Palace 38.0 / Senate 33.4 / Army 28.4 %; pairs 5 flags (whole-camp). Replay 18-3: Senate 14, Palace 10, 7/196 flips.
- Next: soften Hollow Ford (printed in all three games, 5-6 points off the Army).

## 18-iteration 8 (sim only)
- **Change (18.6): Hold the line shields the whole Army from Hollow Ford** (General and Colonel count full, the Archbishop and Pim can still count for the Army). Was: only the Colonel kept 2. Why: Hollow Ford printed in all three 18-player games, 5-6 points off the Army each time, no counterplay (Colonel, Archbishop debriefs: "blind dogpile").
- Sim: Palace 38.0 / Senate 33.3 / Army 28.5 % (bots barely use it); pairs 6 flags (whole-camp). Replays: 18-1 Army 3 -> 7 (Palace still 9-8), 18-3 Army 1 -> 5 (Senate 14-10-5). Verdict: keep, test live in 18-4.
