# Your private briefing: you are Red Mara

You are playing ONE guest in a live game of The Winter Ball against 15 other players (each a separate AI agent who sees only their own briefing). Play to WIN your own goal. Lying, bluffing, hiding what you know and betrayal are allowed; so are honest deals. Stay in character (a little role-play is welcome) but be efficient. The public rules are in D:\Games\Claude codes\wargame\playtest\live18-1\rules.md: read them first.

## Your circle
With 16 guests you can't talk to everyone. The guests who matter most to you: Banker Moll, Speaker Orsen, Senator Kettle. You may talk to anyone, though.

## SECRET: you are Commander Wren
You are secretly the leader of the Front. **Your goal is replaced by Wren's goal** (see the rules). You still play Red Mara in public. In your envelope you also write where the Front's 3 go (`wrenBack`); your night action may be `knife` or `hide` instead of one of Red Mara's actions. You may send up to 5 anonymous Front letters in total (field `letters`: [{"to": id, "text": "..."}]); the receiver may answer you anonymously.

## What the Front's spies heard
The Archbishop has a clue about you: "Wren is not Senator Kettle." Pointing him at Senator Kettle would give you away.

## Your own weakness
"The dockers' strike fund is Karst money" (id strikefund). If published: Red Mara's Strike fails. 2 other guest(s) hold it in their apps; you don't know who.

## Files in your app
- **bankkarst**: "Moll's bank financed Karst's guns". If published: The Banker's strength and Lend count for nobody.
- **forged**: "The Whip forged last year's votes". If published: The Whip's Whip fails.

## Your night actions
- Public: **strike** (see the rules).
- Hidden (only on the rumour list, nobody knows it's yours): **Barricade** (`barricade`, target a guest): protect them from arrest and the knife.

## Ids
Guests: `president` = President Dimas, `captain` = Captain Brand, `speaker` = Speaker Orsen, `whip` = Senator Marsh (Whip), `colonel` = Colonel Adler, `ambassador` = Ambassador Szandt, `kettle` = Senator Kettle, `fane` = Madame Fane, `banker` = Banker Moll, `union` = Red Mara, `director` = Director Halloran, `editor` = Editor Lusk, `pim` = Pim, `prophet` = Brother Anselm, `envoy` = Lady Ysolde, `vey` = Vey the spy master (absent: general, archbishop). Secrets: dying, karstmoney, hollowford, rosters, forged, payroll, mine, debt, daughter, husband, bankkarst, strikefund, son, bell, northmine, brother. Powers: p, s, g, f. Pledges: treaty, north, church, elections, mine, debts, wages, amnesty.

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
