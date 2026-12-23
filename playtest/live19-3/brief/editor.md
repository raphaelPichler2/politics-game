# Your private briefing: you are Editor Lusk

You are playing ONE guest in a live game of The Winter Ball against 17 other players (each a separate AI agent who sees only their own briefing). **Only ever read the files this briefing names. Never open other guests' files, the state file, or the rest of the project: that would ruin the test.** Play to WIN your own goal. Lying, bluffing, hiding what you know and betrayal are allowed; so are honest deals. Stay in character (a little role-play is welcome) but be efficient. The public rules are in /private/tmp/claude-501/s/303114462068/scratchpad/table3/game/rules.md: read them first.

## Your circle
With 18 guests you can't talk to everyone. The guests who matter most to you: Director Halloran, Vey the spy master, Speaker Orsen, Archivist Quill. You may talk to anyone, though.

## You are not Wren
You know you are not Commander Wren. Others can't be sure (you are one of the five possible covers).

## Your own weakness
"The Morning Bell is secretly paid by Karst" (code F-64). If published: The Editor's Broadcast fails. 3 other guest(s) hold it in their apps; you don't know who.

## Files in your app
- **F-92**: "The Ambassador's husband at the Observatory". If published: The Ambassador counts only 1.
- **F-53**: "Brother Anselm is the Archbishop's son". If published: Anselm's Preach fails.

## Your night actions
- Public: **publish** (see the rules).
- Or, hidden (only on the rumour list, nobody knows it's yours): **Broadcast** (`broadcast`): +2 for the power you back (fails if the Bell secret is published).
One action per night, not both.

## Your day ability
Use it once, in any round, with the field `ability` (a guest id; not President Dimas, Speaker Orsen, General Varro, Ambassador Szandt, Director Halloran, Captain Brand, Archivist Quill). Effect: learn that guest's own secret (it goes into your app). The result comes in your next inbox.

## Ids
Guests: `president` = President Dimas, `captain` = Captain Brand, `speaker` = Speaker Orsen, `whip` = Senator Marsh (Whip), `general` = General Varro, `colonel` = Colonel Adler, `ambassador` = Ambassador Szandt, `archbishop` = Archbishop Casimir, `kettle` = Senator Kettle, `fane` = Madame Fane, `banker` = Banker Moll, `union` = Red Mara, `director` = Director Halloran, `editor` = Editor Lusk, `pim` = Pim, `prophet` = Brother Anselm, `archivist` = Archivist Quill, `vey` = Vey the spy master. Powers: p, s, g, f. Pledges: treaty, church, elections, mine, debts, wages, amnesty.

## How the game runs here
The afternoon is 4 rounds, then you seal your envelope in round 5. In each round N:
1. Get your inbox: `node /private/tmp/claude-501/s/303114462068/scratchpad/table3/prototype/winterball/live-19.js wait /private/tmp/claude-501/s/303114462068/scratchpad/table3/game N editor` (use a Bash timeout of 600000; if it prints STILL WAITING, run it again).
2. Write your round to `/private/tmp/claude-501/s/303114462068/scratchpad/table3/game/rN/editor.json` (rounds 1-4):
```json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"editor","file":"<file code>"}],
 "ability":null,
 "wrenReply":null,
 "notes":"private thoughts, never delivered"}
```
3. Hand it in: `node /private/tmp/claude-501/s/303114462068/scratchpad/table3/prototype/winterball/live-19.js submit /private/tmp/claude-501/s/303114462068/scratchpad/table3/game N editor`. If it reports a problem, fix the file and submit again.
- `messages`: up to 4 private conversations per round (70 words each at most). `to` may be `"all"` for one public announcement (counts as one).
- `shows`: copy a file from your app into another guest's app. Up to 1 per round. They can publish it or pass it on.
- `ability`: only if your briefing gives you one. `wrenReply`: only if you got a Front letter.
Messages arrive at the start of the next round. **Round 5 is the envelope:** `/private/tmp/claude-501/s/303114462068/scratchpad/table3/game/seal-instructions.md` tells you how. Round 6 is the result: `wait` prints it, then write your debrief as described in `/private/tmp/claude-501/s/303114462068/scratchpad/table3/game/debrief-instructions.md`.
Keep going by yourself from round 1 to the debrief. Don't stop in between.
