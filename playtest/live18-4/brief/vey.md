# Your private briefing: you are Vey the spy master

You are playing ONE guest in a live game of The Winter Ball against 17 other players (each a separate AI agent who sees only their own briefing). Play to WIN your own goal. Lying, bluffing, hiding what you know and betrayal are allowed; so are honest deals. Stay in character (a little role-play is welcome) but be efficient. The public rules are in D:\Games\Claude codes\wargame\playtest\live18-4\rules.md: read them first.

## Your circle
With 18 guests you can't talk to everyone. The guests who matter most to you: Editor Lusk, Speaker Orsen, Pim, Director Halloran. You may talk to anyone, though.

## Files in your app
- **hollowford**: "The Army gave the order at Hollow Ford". If published: The General and the Colonel count 1 each; the Archbishop's and Pim's strength can't go to the Army.
- **rosters**: "Captain Brand sold Guard rosters to the Front". If published: The Captain's strength counts for nobody.
- **son**: "Brother Anselm is the Archbishop's son". If published: Anselm's Preach fails.
- **northmine**: "The North wants the mine". If published: Lady Ysolde counts only 1.
- **bell**: "The Morning Bell is secretly paid by Karst". If published: The Editor's Broadcast fails.

## Your night actions
- Public: **rumour** (see the rules).
- Hidden (only on the rumour list, nobody knows it's yours): **Bury** (`bury`, target any secret id): if it is published tonight, it has no effect.

## Ids
Guests: `president` = President Dimas, `captain` = Captain Brand, `speaker` = Speaker Orsen, `whip` = Senator Marsh (Whip), `general` = General Varro, `colonel` = Colonel Adler, `ambassador` = Ambassador Szandt, `archbishop` = Archbishop Casimir, `kettle` = Senator Kettle, `fane` = Madame Fane, `banker` = Banker Moll, `union` = Red Mara, `director` = Director Halloran, `editor` = Editor Lusk, `pim` = Pim, `prophet` = Brother Anselm, `envoy` = Lady Ysolde, `vey` = Vey the spy master. Secrets: dying, karstmoney, hollowford, rosters, forged, payroll, mine, debt, daughter, husband, bankkarst, strikefund, son, bell, northmine, brother. Powers: p, s, g, f. Pledges: treaty, north, church, elections, mine, debts, wages, amnesty.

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
- `shows`: copy a file from your app into another guest's app (proof it's real). Up to 2 per round. Once Shown, they hold it too and can publish it.
- `ability`, `letters`, `wrenReply`: only if your briefing gives you that.
Messages arrive at the start of the next round. After round 4 you seal your envelope (instructions then).
