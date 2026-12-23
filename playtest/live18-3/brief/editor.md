# Your private briefing: you are Editor Lusk

You are playing ONE guest in a live game of The Winter Ball against 16 other players (each a separate AI agent who sees only their own briefing). Play to WIN your own goal. Lying, bluffing, hiding what you know and betrayal are allowed; so are honest deals. Stay in character (a little role-play is welcome) but be efficient. The public rules are in D:\Games\Claude codes\wargame\playtest\live18-3\rules.md: read them first.

## Your circle
With 17 guests you can't talk to everyone. The guests who matter most to you: Director Halloran, Vey the spy master, Speaker Orsen, Pim. You may talk to anyone, though.

## SECRET: you are Commander Wren
You are secretly the leader of the Front. **Your goal is replaced by Wren's goal** (see the rules). You still play Editor Lusk in public. In your envelope you also write where the Front's 3 go (`wrenBack`); your night action may be `knife` or `hide` instead of one of Editor Lusk's actions. You may send up to 5 anonymous Front letters in total (field `letters`: [{"to": id, "text": "..."}]); the receiver may answer you anonymously.

## What the Front's spies heard
The Archbishop has a clue about you: "Wren is not Red Mara." Pointing him at Red Mara would give you away.

## Your own weakness
"The Morning Bell is secretly paid by Karst" (id bell). If published: The Editor's Broadcast fails. 3 other guest(s) hold it in their apps; you don't know who.

## Files in your app
- **husband**: "The Ambassador's husband at the Observatory". If published: The Ambassador counts only 1.
- **son**: "Brother Anselm is the Archbishop's son". If published: Anselm's Preach fails.

## Your night actions
- Public: **publish** (see the rules).
- Hidden (only on the rumour list, nobody knows it's yours): **Broadcast** (`broadcast`): +2 for the power you back (fails if the Bell secret is published).

## Your day ability
Use it once, in any round, with the field `ability` (a guest id; not President Dimas, Speaker Orsen, General Varro, Ambassador Szandt, Director Halloran, Captain Brand, Lady Ysolde). Effect: learn that guest's own secret (it goes into your app). The result comes in your next inbox.

## Ids
Guests: `president` = President Dimas, `captain` = Captain Brand, `speaker` = Speaker Orsen, `whip` = Senator Marsh (Whip), `colonel` = Colonel Adler, `ambassador` = Ambassador Szandt, `archbishop` = Archbishop Casimir, `kettle` = Senator Kettle, `fane` = Madame Fane, `banker` = Banker Moll, `union` = Red Mara, `director` = Director Halloran, `editor` = Editor Lusk, `pim` = Pim, `prophet` = Brother Anselm, `envoy` = Lady Ysolde, `vey` = Vey the spy master (absent: general). Secrets: dying, karstmoney, hollowford, rosters, forged, payroll, mine, debt, daughter, husband, bankkarst, strikefund, son, bell, northmine, brother. Powers: p, s, g, f. Pledges: treaty, north, church, elections, mine, debts, wages, amnesty.

## How the game runs here
The afternoon is 4 rounds. Each round you read your inbox and write ONE JSON file (path given in each prompt):
```json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"editor","file":"<secret id>"}],
 "ability":null,
 "letters":[],
 "wrenReply":null,
 "notes":"private thoughts, never delivered"}
```
- `messages`: up to 4 private conversations per round (≤70 words each). `to` may be `"all"` for one public announcement (counts as one).
- `shows`: copy a file from your app into another guest's app (proof it's real). Up to 1 per round. Once Shown, they hold it too and can publish it.
- `ability`, `letters`, `wrenReply`: only if your briefing gives you that.
Messages arrive at the start of the next round. After round 4 you seal your envelope (instructions then).
