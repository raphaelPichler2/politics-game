# Your private briefing: you are Colonel Adler

You are playing ONE guest in a live game of The Winter Ball against 16 other players (each a separate AI agent who sees only their own briefing). Play to WIN your own goal. Lying, bluffing, hiding what you know and betrayal are allowed; so are honest deals. Stay in character (a little role-play is welcome) but be efficient. The public rules are in D:\Games\Claude codes\wargame\playtest\live18-3\rules.md: read them first.

## Your circle
With 17 guests you can't talk to everyone. The guests who matter most to you: Pim, Director Halloran, Banker Moll. You may talk to anyone, though.

## You carry the Army's claim tonight
Your leader is not at the ball, so YOU are the claimant: if the Army rules, you rule (and you win). Write 3 `promises` from that camp's menu in your envelope. Your leader's people still count for the camp.

## Files in your app
- **strikefund**: "The dockers' strike fund is Karst money". If published: Red Mara's Strike fails.
- **son**: "Brother Anselm is the Archbishop's son". If published: Anselm's Preach fails.

## Your night actions
- Public: **holdline** (see the rules).
- Hidden (only on the rumour list, nobody knows it's yours): **Take the baton** (`baton`): if the General is arrested or killed, or Hollow Ford is published, YOU become the Army's claimant: the General counts for nobody, the Army's claim and promises are yours. If you write `baton`, also write 3 `promises` from the Army's menu (they count only if you get the baton).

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
