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

# Track: version 20 (rebuilt core, 16 characters)
## Live game 20-1 (2026-12-25)
- New engine, router and briefings (`engine-20.js`, `sim-20.js`, `live-20.js`), General 4. **President 12, Speaker 12 (tie to the President), General 2**, 8 winners, 38/195 single changes flip the ruler. Summary: playtest/live20-1/SUMMARY.md.
- Main problems: the Doctor is easy to spot, promises are too cheap, the General has no answer to the massacre, bless is not used. Sim with two promises per leader looks promising. Nothing decided.

### Live game 20-2 (2026-12-25, 16 agents)
- Changed: Waiter wins if the camp he backs rules and its leader did not write `mine`; the mine collapse is public backstory; public wishes for all guests (cover for the Doctor); General knows the Speaker can publish; votes explained at dawn.
- Result: Speaker 12, General 11, President 7. Winners: Speaker, Dockworkers' leader, Doctor, Journalist. 20 of 192 single changes flip the ruler, all to the General.
- **Not blind:** 7 of 16 debriefs report excerpts of the design chat. Cause: messages of the user are copied into every agent spawned from the design session. One probe with a separate `claude -p` process in an empty folder (haiku) showed none of it. Use that for the next game.
- Held: the Waiter kept the massacre token and bargained; the Doctor was not accused. Open: all three leaders wrote treaty and mine again; promises can't be checked; failed actions are not explained at dawn; lawyer, dockworkers' leader and second have little to trade.
- Review of how human the agents play, with an instruction for the next game (untested, not built in): `playtest/live20-2/human-review.md`.

### New way of talking for agent games (user, 2026-12-25): `prototype/winterball/room-20.js`
- No rule change. Everybody hears everything said in the room. Two guests can go to another room if both want to; all see that they went, nobody hears what they said.
- Guests believe someone less after catching a lie, but do nothing pointless out of emotion. The dawn lays everything open in seven steps.
- Assumptions: 5 rounds; one pair per guest and round; tokens still go silently by app; the liar temperament now has few, consistent stories; models are dealt independently of temperament.
- Each player is a separate `claude -p` process without tools or project context (closes the leak).
- Trial with 1 round (16 agents, 2.3 minutes): works. 7 of 76 requests were blocked by the model's safeguards; the program had resent them. Now a blocked turn is not resent and is reported.

### Live game 20-3 (2026-12-25, shared room, 5 rounds, rules unchanged)
- General 14, President 9, Speaker 8. Winners: General, second, Ambassador, Star lawyer, Mine owner, Director. 30 of 206 single changes flip the ruler, nearly all of them the second not protecting the General.
- **Weak evidence:** 45 of 199 requests were blocked by the model's safeguards, all at 8 seats (General 9, Banker 8, Director 6, Doctor 6, Journalist 5, Archbishop 4, senator 4, Waiter 3). Blocked players missed messages. The Archbishop sealed no envelope and got the default (President, no). The context sentence did not lower the share (trial: 7 of 76).
- Talking works: the Archbishop counted the President's promises aloud (four for three places), others repeated it and trusted the President less; the Mine owner left for the General. Not blind-test problems: nobody reports knowledge of the design.
- Treaty written once, mine once (before: by all three). No secret published. Nobody suspected the Doctor for sure; the General guessed Doctor or Waiter.
- Seconds could not get a private word with their leaders; the partner's extra promise doubled one the President had written.
- **Cause of the blocks:** our prompts asked for private notes every turn and for a written reasoning at the end. The error says it looked like a request for the model's internal reasoning (`reasoning_extraction`). Not the game's content. Both fields are removed; one-round check afterwards: see below.
  One-round check: 0 of 64 blocked. Game 20-4: 0 of 227.

### Live game 20-4 (2026-12-25, shared room, first talk leader + second, rules unchanged)
- General 12, Speaker 10, President 9. Winners: General, second, Ambassador, Banker, Star lawyer, Mine owner, Director. First game that is both blind and undisturbed.
- The massacre was published twice and the General was knifed (strength 0); his camp still won through Ambassador, Banker and Mine owner. The Mine owner voted yes and backed the General.
- The second hunted the Doctor correctly after the Doctor asked for a pardon aloud. Several others also had the Doctor in mind.
- Lies: the President publicly promised the treaty and did not write it, unnoticed until dawn (the room suspected four promises, but the partner's fourth was real). Lawyer, Director and Mine owner broke private deals unnoticed.
- All three leaders wrote the mine again: the Waiter had no way to win. The Waiter gave the massacre token away without a deal, after five refused requests for a private talk. The Doctor got one private talk, in round 5.

### Live game 20-5 (2026-12-25, shared room, 10 rounds, 3 turns each in the other room, rules unchanged)
- General 14, Speaker 10, President 9. Winners: General, second, Ambassador, Banker, Star lawyer, Journalist, Waiter. 0 of 537 requests blocked, 9.8 minutes.
- The Waiter blackmailed the General with the massacre token: no `mine` in the envelope, his silence and support in return. Both kept the deal, the token was never shown, the Waiter won.
- Only the Speaker wrote the mine. The second lied to the Mine owner that the General had written it; she doubted it and stayed with the Speaker.
- The President and the partner lied to the senator about elections; the senator's doubled no kept the Guard with the President.
- The Doctor was suspected by most guests because of public talk about pardons and people hiding in the hills; hunted correctly (second game in a row).
- Length: several players say the last rounds brought little new and three turns per private talk is a bit much.

### Live game 20-6 (2026-12-25, General back to 3, all 16 players opus with normal temperament, 7 rounds, 2 turns per private talk)
- General 18, Speaker 14, President 2. Winners: General, second, Ambassador, Banker, Star lawyer, Director, Waiter. 0 of 343 blocked, 6.2 minutes.
- 42 of 184 single changes flip the ruler, all to the Speaker (she wins ties against the General); 29 of them are the second not protecting the General from the knife.
- Fourth win in a row for the General, now without the fourth point of strength. In games 4 to 6 both Ambassador and Banker (4 each) backed him.
- The Speaker won the vote 5 to 1 and still lost. She lied to the senator about elections (wrote pardon); nobody noticed before dawn. The Star lawyer deceived everybody.
- The massacre stayed secret again: the Waiter's deal with the General protects him. The senator has not won in six games.
- The Doctor was careful ("boys in the mountains"), got the pardon, was suspected by about seven guests and not hunted.

### Live game 20-7 (2026-12-25, General 3, tax and rebel strength info added, blackmail hidden; all 16 players opus, 7 rounds)
- General 14, Speaker 8, President 3. Winners: General, second, Ambassador, Banker, Mine owner, Director. 0 of 332 blocked, 6.2 minutes.
- Fifth win in a row for the General, although the massacre was published (by two guests) and wine cancelled the Banker's +2. He promised treaty, debts and mine; all three guests came.
- Only 2 of 186 single changes flip the ruler: the Director arresting the Ambassador or the Mine owner.
- The Speaker promised the treaty aloud and wrote the pardon. The vote ended 2 to 2 because the senator published his own debt to escape a blackmail that wasn't coming.
- The tax was not used (the dockworkers' leader published). The second hunted the Doctor and was right. The senator has not won in seven games.

### Series 21 (live21-8 to live21-14, 2026-12-25): version 21, accusations instead of tokens, all opus, 7 rounds
- Rules: accusation (guest + charge), senator knows the massacre, waiter the lawyer's plan, blessing +2, crime rule for Archbishop and Ambassador, hunt = accusation "rebel". Game 15 was still running when the next version was frozen.
- President 6 wins, General 1, Speaker 0. The massacre came out in all six games the President won; in game 14 it stayed secret and the General won with 18.
- The second named the Doctor correctly in six of seven games; the public table listed only four guests without a promise, which narrowed it down.
- Vote: President stayed in five of seven games, twice only because of a tie. The Archbishop voted no in six of seven.

- Game 15 (last one of this version): President 18, Speaker 7, General 7; massacre out again. **Final: President 7, General 1, Speaker 0 in eight games.** Archbishop and Banker won seven each.
- Replayed (games 8 to 13): winning the vote alone would not have been enough for the Speaker in any game (two ties, which the President wins); with the Archbishop as well she wins four of six.

### Version 22 (built 2026-12-25, U agreed): new abilities
- General defend/arrest/silence; Archbishop bless (+1 for everybody with a secret), publish (breaking the seal of confession costs 2), +1; Ambassador +2 for the dockworkers' leader or +1; mine owner arms the rebels (+3 in a coup) or +2; dockworkers' leader publish/tax (takes the banker's +2)/general strike (-1 for everybody who adds strength to themselves); banker blackmail/insurance (loser of the vote +2)/+2; doctor also +1; wine reaches partner, second, director.
- Public rules: the rebel leader could be any guest without a camp. The dawn now shows silenced accusations.

### Version 23 (built 2026-12-25, U agreed)
- The President's illness counts as two yes votes, and the Doctor knows it too (the President is a patient). Before, only the Archbishop knew it, who mostly stood with the President: it came out in one of eight games. Archbishop and Banker stay as in version 22 until the results are in.
- Also in version 23: the senator's sheet says that the General would pay for silence and rivals for knowledge (in 8 of 10 games the senator simply told the Speaker, never the General).

### Series 22 (live22-16 to live22-19, 2026-12-25/26): the new abilities
- Speaker 15:7:4 (rebels 12), Speaker 12:7:2 (rebels 12, lost on the tie), President 12:10:6, Speaker 15:8:6. **Speaker 3, President 1, General 0.** Four games only.
- Wins: Ambassador, Journalist 4; Speaker, dockworkers' leader, Archbishop, senator 3; Banker, Director, Doctor, Mine owner, General 0.
- The massacre came out in all four. The General silenced somebody every night: three times the wrong guest, once the right one while a second guest published it as well.
- The Mine owner backed the rebels and armed them in all four games and never won; in two of them there was no working coup. The Banker always stood with the General and never won; she and the Archbishop were never in the same camp.
- Used: trade 3, tax 2 (one hit), wine 2 (both hit), Archbishop's accusation 2. Never used: general strike, insurance, blessing.

### Series 23, first half (live23-20 to live23-23, 2026-12-25/26): stronger illness, the Doctor knows it, hint for the senator
- P 4 S 16 G 9 R 12; P 14 S 8 G 5; P 6 S 13 G 14; P 14 S 14 G 3 (tie, President). **President 2, Speaker 1, General 1.** The last two were decided by one point and by the tie rule.
- Illness out in all four games; the President was removed in three. Massacre out in three. The senator now tells the Speaker later (rounds 4 to 6 instead of 1 to 2); in game 22 the senator pressed the General for elections, stayed silent and both won.
- The Doctor knifed the second in three games and stopped a correct accusation each time, but still never won. Blessing, general strike and insurance unused in eight games since version 22.
- The General silenced somebody in all four games, three times the Journalist, who was after the Director.

### Series 23, second half (live23-24 to live23-27, 2026-12-26)
- P 6 S 4 G 8 R 12 (rebels rule); P 4 S 15 G 7; P 8 S 6 G 6 R 12 (rebels rule); P 4 S 12 G 8. **All of series 23: Speaker 3, President 2, rebels 2, General 1.** First two successful coups since the rebels can be backed by everybody.
- Every coup so far in versions 22 and 23 counted exactly 12 (Doctor 8, Mine owner 1, weapons 3): five coups, two won, both when no camp passed 8. **If camps become equal in size, 12 would win almost every time**: the coup must be weakened together with that change.
- Illness out in 6 of 8 games, massacre in 7 of 8. The Ambassador backed the General in 6 of 8 and turned away from him in 5 of them.
- Doctor and Mine owner won 4 of 8 each, all of the Doctor's in the last four games. Journalist 6 of 8. General and second 1 of 8.
- **Check of the user's worry (games 8 to 27, replayed with each game's own engine):** the camp with the most counted supporters ruled in 16 of 20 games; the ruler would have been the same without any night action (coup left in) in 12 of 20; the ruler had more than three supporters in 12 of 20.
- No new batch started: the user wants a different team system first.

### Version 24 (2026-12-26): a promise is a seat, and nobody is ever out of the game
- **User's direction:** equal team sizes; no loner characters; whoever has no team wins if the first and third camp end at most 2 apart; an action still happens if the leader cheated; a +X for yourself becomes a gift to a camp; no plan B in the envelope; the partner's 4th promise stays an action that wine can stop.
- **Built, assumptions marked (A), not yet confirmed by the user:** strength counts for nobody without a team (A, proposed, not contradicted); a guest left out gives the +X to the camp they backed, only who stands alone (`n`) chooses the camp (A); backing the rebels without a coup or Karst without an attack also means no team (A); promises for the last four guests: press, service (not the Speaker), inquiry, hospital (A). The hospital replaces the pardon: otherwise the Doctor would be the only guest without a public promise and everybody would know the rebel leader (A).
- Archbishop: strength 1, `sermon` +2 if the Banker isn't in his team (user's idea). Journalist: `scoop` +2 if a true secret comes out and the Director isn't in her team (user's idea; +2 instead of +3 is A). Lawyer: ordinary goal, her secret is gone (user isn't a fan of her; she stays because ten seats need ten guests).
- Simulation with half-random envelopes (`sim-24.js`, 20,000 games): first to third within 2 in 16 %, first to second within 1 in 36 %; the biggest team rules in 61 %, the same ruler without actions in 50 %; a coup wins in 55 % of the games in which it is tried. Random envelopes say little about real players.
- Rules `design/26-winter-ball-24-public-rules.md`, code `engine-24.js`, `sheets-24.js`, `room-24.js`; 37 tests.

### Version 25 (2026-12-26): the hospital is a cover, and an uprising instead of the coup
- **User:** publicly the Doctor asks for the hospital, but only the pardon gives a seat; the General can't write the pardon; the uprising stays in; whoever is left out by a leader and added strength simply gets nothing.
- **Built, assumptions marked (A):** the hospital is on all three lists, so the Doctor can ask the General too (follows from the user's description); a written hospital wastes a seat. Uprising: succeeds if first and third camp are at most 3 apart (user; first built with 2, then it gave a Doctor without helpers nothing more than standing alone), +1 per guest who chose the rebels, +1 for the Mine owner's weapons (A). It replaces the coup with 8 strength (A). If it succeeds, all leaders and teams lose and everybody without a team wins (user, confirmed). The Doctor leads it by backing `r` and keeps a night action; new action `heal`: the weakest camp gets 2 (A). An exposed or arrested Doctor can't lead it.
- Simulation with half-random envelopes (`sim-25.js`): the Doctor alone succeeds in 38 %, with the Mine owner's help in 64 %. Camps end at most 2 apart in 23 to 31 %.
- Rules `design/27-winter-ball-25-public-rules.md`, code `engine-25.js`, `sheets-25.js`, `room-25.js`.

### Series 24 (live24-28 to live24-31, 2026-12-26): seats
- P 5 S 10 G 13; P 2 S 14 G 6; P 5 S 14 G 10; P 11 S 5 G 10. **Speaker 2, General 1, President 1.** Five winners each. Team sizes p/s/g: 1/3/3, 1/3/2, 2/3/3, 3/1/3. Nobody had more than three; the ruler always had a (joint) biggest team; without actions the ruler would have been another one in 2 of 4.
- **Being without a team was hopeless:** 12 guests in four games, none won. Distances first to third: 8, 12, 9, 6. The simulation (16 % within 2) was far too optimistic. Nearly all players wrote that a gap of 2 looked unlikely and couldn't be steered. Over games 16 to 31 first and third were within 2 once, within 3 once; first and second within 2 in 6 of 16.
- **The partner's 4th seat failed in 3 of 4 games** because the Waiter spilled wine over it; three guests lost their seat that way and found it frustrating.
- Waiter 0 wins, seated once; Journalist 0 wins, seated once. The same night action in all four games: Doctor knife (always the General's second), Director arrest, General silence, Waiter wine, Journalist slander.

### Why camps collapse, and what everybody is worth (2026-12-26)
- **Empty seats come from two leaders writing the same promise.** Games 28 to 32: of the President's 17 active promises 7 found their guest; in 7 cases the guest went to another leader who had written the same thing. Speaker and General filled 13 of 15 each. In games 28 to 31 the President had at least one empty seat and at least one guest who backed him without a promise, every time.
- **Estimated worth** (`value-25.js`; user's yardstick: own camp +1 = 1, one rival camp -1 = 0.5; everybody else picks any action with equal chance, not what happened in earlier games; strength + best action + Senate vote): Doctor 2.9, Ambassador 2.8, Director 2.5, lawyer 2.5, Mine owner 2.5, senator 2.3, Banker 2.3, Archbishop 1.9, Journalist 1.7 (2.2 if she learns a true secret), Waiter 1.5 (2.3 with strength 2). Leader and second together, without the Guard: President 3.3 to 4.2, Speaker 4.9 to 6.1, General 4.9 to 5.2 (higher number: both know a true secret). A first table based on the real games was rejected by the user as unfair (the second was always knifed there).
- **User, decided:** the wine reaches any guest, not only three.
- Massacre out: General's camp -3.6, worth 1.8 for whoever publishes it. Illness: -0.8 / 1.2. Director's treason: -2.2 / 1.1. Wine on the partner 0.8, less than the Waiter's own +1.
- User's ideas, open: President and partner both have "+1 promise", only one counts, so wine becomes a guess. (C) idea: each leader also writes a reserve promise that moves up if a guest doesn't come.

### Series 25 (live25-32 to live25-35, 2026-12-26): the uprising
- P 4 S 10 G 4, uprising won (6 allowed, 6 apart; Mine owner and Waiter helped); P 12 S 3 G 14, General; P 7 S 13 G 5, Speaker; P 8 S 8 G 7, uprising won (4 allowed, 1 apart; the Journalist helped). **Rebels 2, General 1, Speaker 1, President 0.** Both attempts to rise succeeded.
- Winners: 5, 5, 5, 3. Without a team: 5, 3, 4, 3; guests without a team won in both uprisings and never otherwise.
- **Nobody ever wrote `pardon`** in four games, although the palace told the Doctor yes in private in games 32 and 34; the General once wrote `hospital` (a wasted seat).
- Director backed the General 4 of 4, Banker too. The Doctor was in no team in any of the four games, the Waiter once.
- The batch script ended with "failed" only because its last grep looks for "rules" and the result was "The rebels rule"; all four games are healthy (0 failed calls, 0 blocked).

### Secrets and the value of knowing (2026-12-26)
- Came out in the last 16 games: massacre 12, illness 11, Director's treason 4, senator's debts 2, rebel leader 1.
- **User, decided:** rebel leader and debts keep their effect; the senator's speech may triple the vote; the Director must lose more when exposed, but he must not become a risk nobody wants; the Waiter shall know the massacre, the illness or the Director's treason. Guard 3 and Speaker strength 1 are the user's idea.
- Neutral estimate with Guard 3, triple speech, Director strength 3 and 1 less for his camp when exposed: Ambassador 3.5, Director 3.1, Doctor 3.1, Mine owner 2.6, lawyer 2.5, Banker 2.3, senator 2.2, Archbishop 2.2, Journalist 1.7, Waiter 1.5. Knowing a secret (sold to a camp that can print it, compared with its next best action, average over camps): treason 0.6, massacre 0.5 (0.8 for President or Speaker), rebel leader 0.2, illness 0.1, debts 0. What the victim would pay for silence isn't in there.

### Version 26 (2026-12-26): stronger Guard, knowledge moves to the Waiter
- **User, decided:** Guard 3 instead of 2; Speaker strength 1; the senator's speech counts three times; wine reaches any guest; President and partner both have "+1 promise", only one counts, so wine becomes a guess; the Waiter instead of the Ambassador knows the Director's treason; the Journalist's `scoop` is +3; the Director keeps strength 2, and if his secret comes out he has strength 0 and his action fails; no change to rebel leader and debts.
- **Assumptions (A):** if both add a promise, the President's counts; the President loses his `plus1` so that he stays at three actions; the Director can only save himself by silencing the right guest (his action is worked out first; if he is exposed anyway, it is taken back); the Journalist's sheet says that the Waiter saw something; the Director knows that somebody may have seen him.
- Not built, still open: reserve promise for a seat that stays empty (proposed by Claude, no answer yet).
- Rules `design/28-winter-ball-26-public-rules.md`, code `engine-26.js`, `sheets-26.js`, `room-26.js`, 51 tests.

### Version 27 (2026-12-26): doubling
- **User, decided:** the President's partner, the Waiter and the Journalist can double another guest's strength, to see what happens; the Journalist's `scoop` goes back to +2.
- **Rule:** first all plus and minus of that guest, then times two. 0 or less isn't doubled. Two doublings of one guest count once. The Guard, gifts, the insurance and the wounded belong to nobody and are never doubled. After the massacre the General counts 1, doubled 2.
- **Assumptions (A), because nobody has more than three actions:** the partner loses her +1, the Journalist loses slander (nobody has it any more), the Waiter keeps wine and +1.
- Neutral estimate of doubling: 1 to 3 points, against 0.5 to 1.5 for the other best actions. Rules `design/29-winter-ball-27-public-rules.md`, code `engine-27.js`, `sheets-27.js`, `room-27.js`, 56 tests.

### Version 28 (2026-12-26): the President can arrest
- **User, decided:** the President gets `arrest` instead of `publish` (he never published in 16 games). Consequence: his own camp can't publish without the Archbishop, senator or Journalist, and up to four guests can lose their strength in one night (President, Director, General, Doctor's knife).
- Only this change against version 27, so the two series can be compared. Rules `design/30-winter-ball-28-public-rules.md`, code `engine-28.js`, `sheets-28.js`, `room-28.js`, 59 tests.

### Series 26 (live26-36 to live26-39, 2026-12-26): stronger Guard, wine for everybody
- P 10 S 9 G 9, President; P 7 S 11 G 7, Speaker (uprising failed: 4 apart, 3 allowed); P 11 S 8 G 11, uprising won (3 of 3); P 8 S 10 G 9, uprising won (2 of 3). **Rebels 2, President 1, Speaker 1, General 0.**
- **Much closer than before:** first and third camp 1, 4, 3 and 2 apart (series 24 and 25: 6, 8, 9, 12 and 1, 6, 8, 11). In all four games the ruler would have been another one without the night actions.
- Team sizes 4/2/3, 2/3/2, 2/3/3, 3/2/3. The President filled all four seats once, and the pardon was written for the first time (the Doctor won with it).
- Waiter in a team in three of four games, three wins; Doctor three wins. General, second, Ambassador and Banker none. Only two winners in each game with an uprising.
- **To watch:** with camps this close the uprising may be too easy. Without helpers 3 apart was enough in three of these four games. Over versions 25 and 26: five attempts, four successes, two of them without helpers.
- New script `games.js` prints one block of facts per game.

### Series 27 (live27-40 to live27-43, 2026-12-26): doubling
- P 6 S 9 G 8, uprising won (3 of 4, Waiter helped); P 10 S 14 G 5, Speaker; P 6 S 15 G 11, Speaker (uprising failed, 9 of 6, with Mine owner, Waiter and weapons); P 13 S 12 G 3, President. **Speaker 2, President 1, rebels 1, General 0.**
- Distances first to third 3, 9, 9, 10: further apart than series 26 (1, 4, 3, 2). Without actions the ruler would have been another one in 2 of 4.
- **Doubling was used six times:** Mine owner 3 to 6 twice, Archbishop 3 to 6, dockworkers' leader 2 to 4, General 2 to 4 (after massacre and blessing), and once wasted on an arrested guest. Recalculated without it: only game 43 would have had another ruler (Speaker instead of President); game 41 would have been 11 to 10 instead of 14 to 10. The Waiter never used it (wine 4 of 4). Players call it a highlight and plan it in private talks.
- **The General lost all eight games of series 26 and 27.** The massacre came out in all four games here, each time through the Speaker, and he silenced somebody else each time (Journalist twice, senator, President). Banker 0 wins of 8, always with him.
- Games 28 to 43: the General ruled in 2 of 5 games in which the massacre stayed secret and in 0 of 11 in which it came out. All rulers: Speaker 6, rebels 5, President 3, General 2.
- The Banker backed the General 4 of 4, senator the Speaker 4 of 4. The Director's `service` was written by both President and General in all four games.

### Series 28 (live28-44 to live28-47, 2026-12-26): the President can arrest
- P 11 S 10 G 4, President; P 5 S 9 G 7, Speaker; P 11 S 10 G 11, uprising won (1 of 3, no helper); P 19 S 9 G 7, President (uprising failed, 12 of 3). **President 2, Speaker 1, rebels 1, General 0.** Distances 7, 4, 1, 12.
- **The President never used the arrest** (convince 2, 4th promise 2). The better results can't come from it. He filled all four seats in three of four games.
- Game 45: Journalist and Waiter both doubled the dockworkers' leader, General and Director both arrested them: 0. Game 47: the Mine owner doubled to 6, 19 for the President, the highest total so far.
- **Series 26 to 28 together (12 games): President 4, Speaker 4, rebels 4, General 0.** Wins of 12: Doctor 6, Archbishop and Waiter 5, most others 3 to 4, Ambassador 2, second 1, Banker 1, General 0.
- Uprising since version 25: nine attempts, six successes, three of them without a helper.
- **What-if for the massacre** (`mild-massacre.js`, same envelopes): second keeps 2: General still 0 of 12; General falls only to 2 and second keeps 2: 0; Ambassador stays: 2; second keeps 2 and Ambassador stays: 3 (President 4, rebels 3, Speaker 2); massacre never published: 5. Claude's first proposal (only the second keeps 2) would have changed nothing.

### Version 29 (2026-12-26): the Ambassador stays
- **User, decided:** if the massacre comes out, the Ambassador stays with the General; the second still falls to 1; the uprising needs no helper (rebels won 4 of 12, the same as President and Speaker).
- Only this change against version 28. The rule holds for every guilty leader, but only the General has a crime tonight. What-if on 12 games: General 2 instead of 0.
- Rules `design/31-winter-ball-29-public-rules.md`, code `engine-29.js`, `sheets-29.js`, `room-29.js`, 61 tests.

### Version 30 (2026-12-26): the Mine owner brings 1 at most
- **User, decided:** the uprising shouldn't happen too often. The Doctor raises the allowed distance by 1 (2 to 3), the Mine owner by 1 as well (3 to 4), whether she chooses the rebels, sends weapons or both; before it was up to 2. Weapons alone do nothing without an uprising (that was already so).
- **Unchanged (A):** every other guest who chooses the rebels still allows 1 more.
- In the last 16 games this would have changed one: game 32, won with exactly 6 of 6.
- Rules `design/32-winter-ball-30-public-rules.md`, code `engine-30.js`, `sheets-30.js`, `room-30.js`, 63 tests. No games played yet; series 29 is still running with the old rule.

Correction to version 30 (same day, before any game was played): **user, decided:** the other guests don't raise the allowed distance. Only the Doctor (3) and the Mine owner (4) do, 4 is the most, and only these two can choose the rebels (`r`). Everybody else without a team helps by standing alone and giving what they add to themselves to the camp they think is weakest; they can be wrong. The public rules say that few guests can choose the rebels, not who. 65 tests.

**Karst and the General (open, nothing built):** user's worry: the General courts the Ambassador, doesn't write the treaty and wins as the hero with `defend`. In games 28 to 47 Karst never attacked and `defend` was never used; the General was the only one who wrote the treaty in 13 of 20. What-if without any treaty and with `defend` (`karst-what-if.js`, nobody else changes): +3: hero 12 of 20, 8 times Karst would have lost anyway, the country never falls; if the Director joins Karst: +3 hero 11, falls 6; +4 hero 15, falls 2. As a ruler he won 2 of these 20 games.

**Karst, decided by the user (part of version 30):** no win as a hero any more. If Karst attacks and the General chose `defend`, **he** counts 4 more; then the strongest camp is compared with Karst as always. Nobody gets extra knowledge about it. He, his second, the Director and the Waiter know the ability from their sheets.
- **User, decided afterwards (before game 52):** the 4 belong to the General himself. So they can be doubled (3 + 4, doubled 14; after the massacre 1 + 4, doubled 10) and are lost if he is arrested or knifed. If that is too strong: back to 3. The strike doesn't touch them (A).
- In the 11 games with doubling so far (40 to 50) he was doubled 3 times and arrested or knifed without protection 2 times, so personal or camp is about even.
- What-if on games 28 to 47 without any treaty (`karst-what-if.js`, uprisings left out): General 4, Speaker 4, President 3, **Karst 9**; if the Director joins Karst, Karst 16. The Ambassador brings him 3 or 4 herself, so cheating her only gains the free seat. (The earlier what-if in this log was for the hero rule.)
- 68 tests. Games 52 to 55 follow after series 29.

### Series 29 (live29-48 to live29-51, 2026-12-26): the Ambassador stays
- P 7 S 15 G 16, **General** (his first win since game 33); P 7 S 13 G 13, Speaker on the tie rule; P 3 S 13 G 9, Speaker (uprising failed, 10 of 4); P 10 S 11 G 10, uprising won (1 of 5). **Speaker 2, General 1, rebels 1, President 0.**
- The new Ambassador rule changed no ruler: the massacre came out only in game 50 (General 9 instead of 5). The General is closer because it stayed secret in three of four games.
- Doubling eleven times in four games. Game 48: the President's partner doubled the Banker, who secretly stood with the General: 8 for him, he won 16 to 15.
- The President always used his 4th promise, never the arrest (0 of 8 games since he has it).
- **Series 26 to 29 (16 games): Speaker 6, rebels 5, President 4, General 1.** Wins of 16: Archbishop, Doctor 7; Speaker, dockworkers' leader, senator, Director, Waiter 6; Mine owner 5; President, partner, Journalist 4; Ambassador, lawyer 3; second, Banker 2; General 1.
- **Points that belong to no guest** (so no arrest touches them): Guard 3, the Banker's insurance 2, the Doctor's wounded 2. In these 16 games the insurance was never used, the wounded 8 times. A gift does depend on its giver: arrested, it counts 0.

### Version 31 (2026-12-26): insurance 3, no wounded
- **User, decided:** the insurance has to give 3, as much as the Guard, or nobody would take it instead of the sure +2. The Doctor no longer gives the weakest camp 2 more: he already raises the allowed distance by 1, the Mine owner by 1; the other helpers can only give their own strength to the weakest camp.
- Why it mattered: in all 11 uprisings of games 32 to 51 but one the Doctor also treated the wounded. 7 succeeded; with versions 30 and 31 and the same envelopes it would be 4 (35, 39, 46, 51), all four with camps at most 2 apart, so everybody without a team would have won anyway.
- **Insurance:** the President was removed in 16 of 20 games. So for a Banker with the President 3 is worth about as much as +2, can't be taxed and isn't lost by an arrest, but is wrong if he stays. With the General it only helps a rival.
- **User, decided:** the uprising is one of the Doctor's three actions (uprising, knife, +1). So he can't use the knife in the same night, and wine on him stops the uprising (follows from the rule that wine cancels an action). Before, he could do both.
- Simulation: uprisings succeed 32 to 43 % instead of 48 to 55 %. Rules `design/33-winter-ball-31-public-rules.md`, code `engine-31.js`, `sheets-31.js`, `room-31.js`, 72 tests. Games 56 to 59 follow after series 30.

### Series 30 (live30-52 to live30-55, 2026-12-26): uprising at most 4, General +4 against Karst
- P 17 S 8 G 6, President (uprising failed, 11 of 3); P 11 S 14 G 5, Speaker; P 7 S 9 G 12, General (uprising failed, 5 of 3); P 11 S 13 G 9, Speaker. **Speaker 2, President 1, General 1, rebels 0.** Distances 11, 9, 5, 4.
- Game 54 is the first the General won although the massacre came out: the Ambassador stayed with 4 (rule since version 29). Without her he has 8 against the Speaker's 9.
- Karst never attacked and the General wrote the treaty in all four games, so `defend` is still untested.
- The Mine owner twice stood alone and gave her 2 to a camp (the President's both times: in game 52 the strongest, 15 before her gift; in game 54 the weakest, 3).
- The President arrested for the first time (game 53, the General, but he was protected). Doubling 12 times, largest single guest 8 (Banker, dockworkers' leader).
- The massacre came out in all four games, published three times by the Speaker and once by the senator, while the General silenced the Journalist (2), the Speaker (1) or arrested (1).
- **Series 26 to 30 (20 games): Speaker 8, President 5, rebels 5, General 2.** Wins of 20: Archbishop 9; Speaker, dockworkers' leader, Doctor, senator, Waiter 8; Director 7; President, partner, Mine owner 5; Ambassador, Banker, Journalist 4; second, lawyer 3; General 2.

### Series 31 (live31-56 to live31-59, 2026-12-26): insurance 3, no wounded, the uprising is an action
- P 8 S 14 G 12, Speaker; P 8 S 17 G 12, Speaker; P 17 S 10 G 8, President (vote tied 2-2 by the Banker's blackmail); P 10 S 12 G 10, Speaker, and the Doctor won without a team (2 apart). **Speaker 3, President 1.** Distances 6, 9, 9, 2.
- **Nobody called the uprising (0 of 4):** the Doctor used the knife on the General every time and backed a leader who had promised the pardon and never wrote it. So the new uprising is untested. The insurance wasn't used either.
- The massacre came out in all four games, each time through the dockworkers' leader. The General silenced the Speaker (2) or arrested (2).
- **Series 26 to 31 (24 games): Speaker 11, President 6, rebels 5, General 2.**
- **What-if** (`what-if-speaker.js`, 24 games, nobody else changes): triple speech counts 2 or 1: Speaker still 11. Massacre never out: General 9, President 6, Speaker 6, rebels 3. If the General's silence on the Speaker also covers her second: as they aimed General 3, Speaker 10; if he always silences the Speaker: Speaker 7, General 7, President 6, rebels 4. The senator backed the Speaker in 21 of 24 games; the massacre was published by the Speaker 16 times, the dockworkers' leader 4, the senator 3, the President 1.
- **Claude's proposal (open):** the General's silence covers a guest and, if it is a leader, their second as well.

**Making the publisher easier to predict (user's idea, open):** the General's wider silence was rejected. Instead publishing should cost the dockworkers' leader more: strength 1 instead of 2, with her other abilities about 1 better; the strike stays. In 24 games the Speaker published 21 times, the dockworkers' leader 15; the General knows only of the Speaker that she can. Worth of her actions with the user's yardstick (`what-if-strike.js`): tax 1.6, strike 0.15. The strike hits her own camp as much as the others (1 guest per camp adds to themselves). (`what-if-docker.js` holds the rejected version with a plain +2.)

### Version 32 (2026-12-26): the strike cancels all rallies, a 3 point tax game
- **User, decided:** the dockworkers' leader has strength 1 instead of 2, so publishing costs her camp more. The strike makes everything guests add to themselves count 0 (no extra for her). It is meant to be agreed with her own camp. The user watches that the Speaker doesn't get too strong.
- **User's idea, built for the test:** the Banker adds 3 instead of 2, and the tax takes all 3: "a plus 3, minus 3 game". What-if (`what-if-tax.js`, 24 games, Banker always takes it): taxed or not changes the ruler in 12 of 24 games (9 with 2). Untaxed the Speaker rules 2, taxed 12. The Banker can dodge with blackmail or the insurance.
- **Assumptions (A):** the General's sheet now says what the dockworkers' leader can do, so he can weigh who publishes. The strike also cancels sermon, scoop and gifts, not what somebody adds to another guest and not `defend`.
- **To watch:** the insurance (3) is again no more than the Banker's own bonus (3), only safe from tax and arrest. Doubled she can count 10.
- Worth of strike variants: `what-if-strike-2.js`. Rules `design/34-winter-ball-32-public-rules.md`, code `engine-32.js`, `sheets-32.js`, `room-32.js`, 75 tests. The older rule tests keep fixed old numbers on purpose. Games 60 to 63.

### What counts when judging a series (user, 2026-12-26)
The game is played once per person, so perfect balance matters less than that **every player felt they really could have won and had fun**. Every series is judged by: how the players felt, what they criticised, how many decisions would have changed the game, and which roles win too often or too rarely (a warning sign, because players notice strong imbalance).
- First attempt at games 60 to 63 stopped by the usage limit in game 60 (432 of 520 requests failed), not counted, restarted.

**Debriefs of games 52 to 59 (128 answers, read by Claude, counts approximate):** nearly everybody says they had a real way to win, often "but it depended on others"; thin for guests without a seat (lawyer, Waiter, Mine owner, Doctor). "One change" wishes:
- a short last talk between leader and second before midnight: about 16; one guaranteed private talk with a leader for every guest: about 14 (both partly an effect of the test format with 7 rounds)
- the General wants a clue about who read the report: 7 of 8 games; the second a clue about the rebel leader: 7 of 8; the Director something to investigate: 6 of 8; the Journalist a lead at the start: 5 of 8
- nobody can judge how strong the camps are, so standing alone, the uprising and arrests feel like blind guesses: about 12
- leaders: seats settled by round 4, later rounds are polite refusals (Speaker, games 56 and 57)
- unclear: "insure the loser of the vote", whether an exposed Director's arrest still happens, whether doubling comes after penalties

**Decisions (`could-win.js`, games 36 to 59, nobody else changes):** per game 4.7 guests won, 5.3 more would have won with another envelope of their own, and 10.8 of 16 could have changed who rules. Only games 47, 52 and 58 were nearly fixed (3 to 4 guests). Could have won in 24 games (won included): senator 21, Archbishop 18, dockworkers' leader, Director, Journalist, Banker 17, Speaker, Doctor, second 16, President, Waiter 15, General, lawyer 13, Ambassador, Mine owner 10, partner 8.

**Test format changed (user, 2026-12-26), rules untouched:** (1) after the last round each leader has a last word alone with their second; (2) after round 4 every guest who hasn't been alone with a leader yet may talk to one of their choice, who can't refuse; the envelope form had a missing bracket. At the real party people simply walk over to each other. 78 tests. Applies from the first game started after the change (see `room-32-as-played.js` in each archive).
- **How much is known about strengths:** each guest knows about 5 of 16 (own, the General's, two or three acquaintances). A whole team that compares notes knew 10 of 16 on average (7 to 12) in games 52 to 59. Nobody knows the Doctor's strength, and the Waiter knows nobody's except the General's.
- **Clues for the General, second, Director, Journalist: open.** User leans towards leaving them to search; possible forms: "this guest hides something, but maybe not what you are looking for" (liked), "one of these four", "these three have no secret" (feels dull).
- **User:** if the Speaker's camp keeps winning too often, weaken it a little.

### Version 33 (user, 2026-12-26)
- **Debts (Indebted senator):** if somebody else publishes them, his action fails, on top of his vote not counting and no more blackmail. He keeps his strength (user wants to see this first; strength 0 was my suggestion, not taken). Naming his own debts still works, his own action can't undo itself.
- **Journalist** is told at the start that the senator hides something, not what.
- **Not built:** a clue for the General (proposed, no answer yet).
- **Assumption:** the public rules now say that an exposed secret can cancel an action "in some cases", without naming whom. If the senator exposes the Director and is himself exposed by a guest whom only the Director silenced, the Director's exposure stands and the senator keeps his action, so the two never undo each other.
- **What the debts would have cost (`what-if-debts-2.js`, games 36 to 59, always published):** Speaker rules 11 of 24 with the debts secret, 10 with the vote gone, 9 with the action gone too, 7 with strength 0. The action alone changes little, because without his vote the speech is worthless anyway; it matters when he publishes (7 of 24 games).
- Senator's wins, games 36 to 62: 13 of 27, but only 2 of the 6 in which he was blackmailed. Speaker's winning team (14 wins): senator 12, Archbishop 10, Journalist 7, Waiter 6; the most common trio, senator + Archbishop + Journalist, won 5 of 8.
- 81 tests. Simulation (usual): President 38, Speaker 28, General 20, rebels 10, Karst 3 %, practically the same as version 32 (random players rarely publish the debts).
- Games 64 to 67 follow with it.

### Series 32: games 60 to 63 (version 32; game 63 with the new talk format)
| Game | P | S | G | Rules | Would rule without any tax |
|---|---|---|---|---|---|
| 60 | 10 | 16 | 13 | Speaker | General 16 |
| 61 | 7 | 11 | 7 | Speaker | Speaker (no tax used) |
| 62 | 10 | 16 | 7 | Speaker | President 16 |
| 63 | 9 | 19 | 5 | Speaker | President 15 |

- **Feelings:** nearly everybody again reports a real way to win. New main criticism: **breaking a promise costs a leader nothing** (about 7 of 64, among them the Speaker herself: "false promises were almost free for me"); victims want a small revenge. In game 63 four players were surprised that a tax exists at all and want it among the publicly known night actions. The wish for a last word between leader and second is gone in game 63 (about 10 of 48 before).
- **Decisions:** per game 4.5 winners, 3.3 more could have won with another envelope of their own (5.3 before), 9.5 could have changed the ruler (10.8 before). Game 63 was nearly fixed (4, nobody else could have won).
- **Too often / too rarely:** Speaker 4 of 4 (15 of 28 since game 36), Banker, General, second, Ambassador, lawyer, Director, President, partner 0 of 4.
- **The tax decided 3 of 4 games** (`what-if-tax-2.js`): the Banker always plays +3, the dockworkers' leader took it in 3 games, and in 2 of them the Waiter doubled her (1 + 3, doubled = 8), in 2 the Banker was doubled as well. Paying her 0 or 1 instead of 3 changes only game 60: the bigger part is what the Banker's camp loses.
- The strike was again never used: the tax is simply better.

### Version 34 (user, 2026-12-27): revenge for broken promises
- **Rule (user):** every guest who backs a leader in the envelope and isn't in that leader's envelope takes 1 from the leader's own strength, automatically, per guest.
- **Assumptions:** it is taken before a doubling, and the leader can fall below 0, as with a wrong accusation. No revenge when the Archbishop walks out because of a crime (the promise was written), and none from the Doctor if `hospital` was written. It also hits a leader who honestly said no; so a guest without a seat can weaken a strong camp on purpose.
- **Tax unchanged (user):** the Banker should not add 3 so often, then the tax hits nothing. She already knew about the tax in all four games of series 32 (sheet, and she says so in three debriefs) and played +3 anyway. Her sheet now says that the Speaker may know it too, that the 3 can even be doubled for the dockworkers' leader, and that the tax is wasted if she does something else.
- **What-if (`what-if-revenge.js`, games 36 to 63):** 38 guests were left out by the leader they backed (President 14, Speaker 14, General 10; Waiter 12, Doctor 10). The rule would not have changed the ruler in any of the 28 games, because nobody could react to it yet. In series 32 the Banker would have won 2 of 4 games with blackmail (60, 62), and game 60 even by doing nothing.
- 85 tests. Simulation (usual): President 37, Speaker 28, General 20, rebels 11, Karst 4 %.
- Games 68 to 71 follow with it, after 64 to 67.

### Series 33: games 64 to 66 (version 33, new talk format; game 67 stopped by the usage limit, not counted, replayed)
| Game | P | S | G | Rules |
|---|---|---|---|---|
| 64 | 5 | 9 | 14 | General |
| 65 | 7 | 13 | 11 | Speaker |
| 66 | 13 | 10 | 4 | President |

- **Feelings:** three different rulers. Guests who are refused late feel stuck ("a no in round 7 leaves nothing to do": Doctor, Journalist, Mine owner, Banker). Camp strengths hard to judge: about 9 of 48. Asked for again without knowing about version 34: a price for broken promises (General, Archbishop, senator, Waiter).
- **Decisions:** 5.3 winners, 2.0 more could have won with another envelope of their own, 8.3 could have changed the ruler. Lower than before (5.3 and 10.8 in games 36 to 59), but only three games.
- **The debts were not published in any of the three games,** so version 33's change has not been tested yet. The senator backed the Speaker 3 of 3 times and won none (in game 65 she left him out).
- The tax was not used; the dockworkers' leader published 3 of 3 times. The Banker played +3 each time and won 2 of 3.
- Massacre out in 3 of 3.

**Game 67 (version 33), valid:** the laptop slept in between, 39 requests were asked again, all 16 envelopes and all room turns are complete. P 8, S 9, G 8, Speaker rules; the camps ended 1 apart, so the Mine owner and the Waiter won **without a team** (Mine owner gave 2 on purpose). 7 winners, 7 more could have won with another envelope of their own, 15 of 16 could have changed the ruler: the most open game so far. The debts were not published here either.
- Series 33 in total: Speaker 2, General 1, President 1.
- **Seats (games 36 to 66):** 2.3 of 10 empty per game; President 82 of 122 filled, Speaker 83 of 93, General 71 of 93.
- **Archbishop:** sermon 27 of 31, bless 3, publish 1: boring. Proposed to the user, no answer yet: absolution instead of the blessing (an accusation against one chosen guest has no effect tonight).

### Version 35 (user, 2026-12-27): more silence, fewer publishers, a freer sermon, rebels for everybody
- **Silence:** the General's second (instead of +1) and the Archbishop (instead of publishing) can silence a guest. The Speaker keeps publishing (user; my proposal to give her silence instead was not taken).
- **Publishing is public knowledge (user, "probably"):** the rules name all five: Speaker, dockworkers' leader, General's second, senator, Journalist.
- **Sermon (user):** 2 more for any guest, or himself, unless the Banker is in that guest's team; the tension comes from doubling. Assumptions: allowed for himself; a strike stops it only if it is for himself; for a guest without a team it has no effect.
- **Rebels (user):** all ten can choose them. Assumption: this replaces standing alone, so there is one choice for "no team", and what they add goes to a camp they name. Only the Mine owner widens the distance (by 1, 4 at most). The Doctor can also choose the rebels without calling the uprising.
- Absolution for the Archbishop rejected (user): it would make a secret too safe and take away the guessing.
- **Why the Speaker wins (`what-if-sources.js`, games 40 to 67, 28 games, she rules 16):** without doubling 12, without the tax 12, massacre never out 11, nobody publishes 8 (General 11). Doublings that counted: Speaker's camp 21, President 18, General 13; hers come from Journalist (11) and Waiter (10).
- **Who could do it (`who-can-publish.js`, games 36 to 68, 33 games):** 4.1 possible publishers in the Speaker's team, 1.5 possible silencers in the General's. The massacre came out in 25; it stayed secret in 4 of the 8 games in which the Speaker was silenced, in 4 of the other 25. The General silenced the Journalist 10 times.
- 91 tests. Simulation (usual): President 37, Speaker 28, General 19, rebels 11, Karst 4 %.
- Games 72 to 75 follow with it, after 68 to 71 (version 34).

### Version 36 (user, 2026-12-27): promises cost both sides
- **Leader:** a guest who backs a leader and isn't in that envelope now takes **2** (was 1) from the leader.
- **Guest (new):** if a leader wrote a guest's promise and the guest backs somebody else, the guest counts **1 less, for every such leader**. User: 2 if 1 turns out too weak, probably not.
- **Assumptions:** the treaty is the exception (several leaders may have to write it against Karst, the Ambassador couldn't help it); `hospital` counts for the Doctor; without a team it has no effect, because the strength counts for nobody anyway.
- **Why seats stay empty (`empty-seats.js`, games 36 to 69, 34 games):** the President had 45 empty seats: 27 guests sat with the General, who had written the same promise, 12 with the Speaker, 5 trusted the General and were left out there, 0 trusted the Speaker, 1 had no team. 28 of the 45 were the Banker and the Director, who can only join President or General and say yes to both. Speaker: 11 empty. Left out by the leader they backed: Speaker 16, President 16, General 13.
- **What-if (`what-if-revenge-2.js`, same 34 games):** rulers without any price P 7, S 18, rebels 5, G 4; leader -2 alone 10/17/4/3; leader -2 and guest -1: 7/18/5/4. The guest's price would have hit the Banker 25 times and the Director 18 times, so it costs President and General, not the Speaker. If players react by double-dealing less, that changes.
- **Watch:** guests without a seat can now take 2 from the strongest leader, which is more than most can give the weakest camp as rebels.
- **More time (user):** from game 72 on 10 rounds instead of 7, for version 35 as well, so that both series can be compared.
- 95 tests. Simulation (usual): President 36, Speaker 28, General 19, rebels 12, Karst 4 %. Games 76 to 79 follow with it.

### Test loop (user, 2026-12-27): try the variations independently
Games 72 to 79 as planned above are replaced by a loop: **one game per variant and pass, in turns**, so that the variants stay comparable when the loop stops early. All use version 36 with these differences (`variants.js`, archives `playtest/vary-<pass>-<variant>`, comparison `compare.js`):
| Variant | Leader pays | Guest pays | Can publish | Can silence | Rounds |
|---|---|---|---|---|---|
| base | 2 | 1 | 5 | General, second, Archbishop, Director | 10 |
| mild (version 35) | 1 | 0 | 5 | same | 10 |
| leaderonly | 2 | 0 | 5 | same | 10 |
| hard | 2 | 2 | 5 | same | 10 |
| short | 2 | 1 | 5 | same | **7** |
| quietspeaker | 2 | 1 | 4, not the Speaker (she silences instead) | 5 | 10 |
| threepublish | 2 | 1 | 3: Speaker, dockworkers' leader, second | 4 | 10 |
| lesssilence | 2 | 1 | 5 | General, Director | 10 |

- `quietspeaker` is only a test; the user wants the Speaker to keep publishing.
- After the game every player also gives an opinion (promises, publishing and silence, length) and scores from 1 to 10: fun, could really win, own decisions mattered, fair. AI players tend to be polite: compare the variants, don't read the scores as absolute.
- One game says almost nothing. A difference counts as a hint only after several passes.

### Series 34: games 68 to 71 (version 34, leaders pay 1, 7 rounds)
| Game | P | S | G | Rules | Guests left out by the leader they backed |
|---|---|---|---|---|---|
| 68 | 7 | 10 | 16 | General | 2 |
| 69 | 7 | 13 | 10 | Speaker | 1 |
| 70 | 13 | 9 | 14 | General | 3 |
| 71 | 5 | 13 | 13 | Speaker (tie order) | 0 |

- **Revenge decided game 70:** the President had refused the lawyer, who backed him anyway; without that 1 it is 14 to 14 and the President rules. He wishes for "no revenge from a guest whom the leader openly refused".
- Three asked for a harder price (General 68 "2, so that deceiving is a real gamble", Director 68; Archbishop 69 a small effect for the betrayed). Guests left out: 1.5 per game, as before, so 1 doesn't deter.
- Massacre out in 2 of 4 (25 of 33 before). The General silenced a guest in all four, a publisher in all four (Speaker, Journalist, dockworkers' leader, Speaker).
- Standing alone attracts nobody: "a gap of 2 looks like luck", said by almost every guest. Waiter: widen it to 3 or give one clue about camp totals.
- Winners 4.8, 5.0 more could have won with another envelope of their own, 12.3 of 16 could have changed the ruler. Journalist won 4 of 4; President, partner, Archbishop, lawyer, Doctor, Waiter 0.

**Pass 1, base (game 1 of the loop):** P 16, S 13, G 8, President rules, no guest left out, all of the President's and Speaker's seats filled. Almost all 16 say the leader's 2 is right ("it made leaders give honest noes in time"); most call the guest's 1 mild (General, second, Ambassador, Banker, who paid it and won anyway); all 16 call 10 rounds slightly too long, most suggest 8. Scores: fun 7.9, could win 7.3 (losers 6.6), mattered 6.4, fair 6.8. Then the usage limit stopped the loop until 14:40.

**Revenge or helping the weakest? (`what-if-gang-2.js`, games 36 to 71; corrects my first reading of `what-if-gang.js`, in which everybody kept hitting the same leader):** user is right that for a guest who can add 1, taking 2 from the strongest is clearly better: one such guest brings the average gap from 6.5 to 5.1, +1 for the weakest only to 5.7. -2 closes the gap by the full 2 in 23 of 36 games, by 1 in 7, by nothing in 6 (then the second camp is right behind). +2 (Mine owner, Archbishop) is as good (4.9), +3 (Banker) better (4.5). All together: helping 4.9, -1 5.2, -2 4.4. And whoever acts on others (lawyer, Waiter, Journalist, Director) keeps that action besides the revenge.

### Test loop, pass 1 finished: 8 games, one per variant
| Variant | P | S | G | Rules | Left out | Published / silences / publishers hit | Secrets out |
|---|---|---|---|---|---|---|---|
| base | 16 | 13 | 8 | President | 0 | 2 / 2 / 1 | massacre |
| mild | 5 | 10 | 13 | General | 2 | 2 / 1 / 0 | illness, massacre |
| leaderonly | 7 | 5 | 10 | General | 1 | 1 / 1 / 0 | illness |
| hard | 7 | 12 | 15 | General | 1 | 3 / 3 / 3 | **none** |
| short | 12 | 14 | 7 | Speaker | 1 | 2 / 3 / 0 | massacre, illness |
| quietspeaker | 11 | 10 | 10 | President | 1 | 1 / 2 / 1 | **none** |
| threepublish | 5 | 10 | 13 | General | 2 | 2 / 2 / 2 | **none** |
| lesssilence | 5 | 10 | 13 | General | 0 | 3 / 1 / 1 | illness, massacre |

General 5, President 2, Speaker 1. Banker won 7 of 8, Director 6 of 8.
- **Length:** in the seven games with 10 rounds 101 of 112 players call the evening (slightly) too long, most suggest 8; with 7 rounds 14 of 16 call it right.
- **Leader's price 2:** nearly everybody says right, "it makes leaders give honest noes in time". With 1 (mild) two were left out, and Waiter and senator ask for 2.
- **Guest's price 1:** too cheap for many; Banker and Director take two promises, pay 1 and win. With 2: mostly fair, but doubling softens it, and it is harsh when a leader writes a promise unasked.
- **An empty newspaper is the most disliked result:** when every accusation was silenced (hard, quietspeaker, threepublish), nearly everybody asks for one silencer less. When a silence hits somebody who publishes nothing, it feels weak and blind.
- Scores hardly differ (fun 7.8 to 8.1, fair 6.7 to 7.2). Quietspeaker, the closest game, has the highest "mattered" (7.3).
- **Pass 2 and 3:** 8 rounds for all; `base8`, `hard8` (guest 2), `three8` (Director can't silence), `two8` (only General and Director). Dropped: mild, leaderonly (both let guests double-deal for free), quietspeaker (user doesn't want it), threepublish (fewer publishers made the empty newspaper more likely), short.
- **Rebels:** user (2026-12-27) sees a danger that being strong gets punished and being weak rewarded. Proposed, waiting for an answer: rebels as a force of their own, no points for or from the camps, the uprising succeeds with at least half the strength of the strongest camp (`what-if-rebel-camp.js`: 10 of 43 games, 0 of 18 with fewer than two helpers).

**User, 2026-12-27:** 8 rounds only from now on; three who silence is probably the fairest; test that every rebel can give 2 to the weakest camp. The loop is changed after the running game: `three8` (new basis: General, second and Archbishop silence, guest pays 1), `hardthree8` (the same, guest pays 2), `rebels8` (the same as three8, every rebel gives 2).
- **Assumptions for rebels8:** the rebel names the camp and can guess wrong; the 2 replace what they would add to themselves (Banker 2 instead of 3); every other action works all the same; the Doctor gives 2 as well, even with an uprising; an arrested rebel gives 0; a strike doesn't touch it. Guests left out by a leader give nothing.
- `hard8` of pass 2 is finished and stays in the archive, base8 and two8 are dropped.
- **Pass 2, first two games with 8 rounds: the rebels rule both times** (hard8 12:11:13, distance 2, limit 3; three8 10:11:10, distance 1). Watch: the Doctor needs no other rebel for an uprising. Asked the user whether at least one more rebel should be needed; no answer yet, nothing changed.

### Version 37 (2026-12-27): the camps must end closer together (user)
Rules `design/39-winter-ball-37-public-rules.md`, code `*-37.js`. **Decided by the user:** without a team you win at a distance of at most 1 (was 2); the uprising needs at most 2 (was 3), with the Mine owner 3 (was 4).
- Games already played, envelopes unchanged (`what-if-distance.js`, 46 games): a distance of at most 2 in 9 games, at most 1 in 6. Uprisings called in 20 games, 7 won, 6 of them would still have won. Both rebel wins of pass 2 had distances of 2 and 1, so **the smaller distance would not have changed either**.
- Simulation (random envelopes): rebels rule 7 % instead of 11 %; an uprising succeeds in 25 % instead of 38 %; the Doctor wins 22 % instead of 27 %.
- three8, pass 2: the lawyer backed the President without any promise, on purpose, so that either she got a seat or his -2 levelled the camps. She won. Without it 12:11:10, the uprising would have held as well. The President calls it wrong that a leader pays who never promised anything.
- **Loop from pass 3 on, 8 rounds:** `close` (basis: three who silence), `closehard` (guest pays 2), `closerebels` (every rebel gives 2). Three who silence is not a final decision, so it stays in the variants (the engine's default still lets the Director silence). Results from version 36 are not pooled with these.
- **hardthree8, pass 2 (last game with version 36):** President 12:8:8, no rebels, no uprising. The Banker backed the President although the General had written her promise, lost 2 (her whole strength) and still won. The guest's price of 2 is mostly called right (General and second: too little). Two accusations true, the only silence (General, on the Journalist) missed. Several call 8 rounds slightly long too, because most seats were settled by round 6.

**closerebels, pass 3 (first game with version 37, every rebel gives 2):** President 12:10:8. **Without the gifts it would have been 6:10:8.** The lawyer, the Journalist and the Waiter all chose the rebels and all gave their 2 to the President, whom they thought weakest: rightly, but together they made the last one first. The distance stayed 4, no uprising was called, so the three won nothing and decided who rules. This is exactly what the user feared (2026-12-27). Speaker and Archbishop: the gifts weigh too much. Three no-shows at the President (he had written promises to guests who backed others).
- Only 4 of 16 opinions and debriefs: the usage limit hit after the envelopes were sealed, so the game itself is complete. The loop then waited from 21:34.

### Version 37, passes 3 to 5 finished: 9 games, 8 rounds, three who silence
| Pass | close (guest 1) | closehard (guest 2) | closerebels (rebels give 2) |
|---|---|---|---|
| 3 | 6:14:5 Speaker | 7:11:6 Speaker | 12:10:8 President |
| 4 | 7:8:11 General | 14:11:5 President | 11:14:9 Speaker |
| 5 | 12:5:13 General | 12:12:12 President | 9:20:9 Speaker |

| Average | close | closehard | closerebels |
|---|---|---|---|
| Fun / could win / mattered / fair | 7.9 / 6.9 / 6.5 / 6.8 | **8.2 / 7.3 / 7.1 / 7.0** | 7.9 / 7.0 / 6.5 / 6.9 |
| Could change the ruler | 10.3 | **14.0** | 9.0 |
| Written but elsewhere | 2.0 | **0.3** | 2.3 |
| Left out by a leader | 1.3 | 0.7 | 0.3 |

- **Rulers of the nine: Speaker 4, President 3, General 2.** Banker won 2 of 9 (7 of 8 in pass 1).
- **Guest pays 2 works:** guests say honest noes, seats are hardly wasted, nobody calls it too mild, a few "harsh when doubled" or when an unwanted leader wrote the promise. Several misunderstand the rule and ask for an example in the text.
- **Rebels give 2 fails in both directions:** six gifts in three games. Three made the last camp first (pass 3), three went to the camp that was strongest already (pass 4: Doctor to the Speaker; pass 5: Doctor and lawyer to the Speaker, 16 to 20). None helped a rebel to win.
- **Uprisings: 4 called, 0 won** (distances 9, 5, 11; once the Doctor was exposed). In every rebel's debrief: standing without a team is a last resort, not attractive, because nobody can estimate the camps. Wish: a clue about the camps' strength.
- 60 of 132 opinions call 8 rounds slightly long (10 rounds: 101 of 112).
- Something came out in 8 of 9 games; the exception is pass 4 close, where the only true accusation was silenced and the other was wrong.
- **Assumption, not decided:** closehard becomes the basis. The loop stops here until the user answers about the rebels.
