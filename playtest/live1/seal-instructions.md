# 21:00: seal your envelope

Read your last inbox (inbox5/<you>.md) first. Then write ONE JSON file with your envelope and a short private reasoning:

```json
{"envelope": {
   "back": "p",
   "act": "<one of your night actions, by id>",
   "target": "<guest id or secret id, if the action needs one>",
   "vote": "yes",
   "promises": ["elections", "church"],
   "wrenBack": "f"
 },
 "reasoning": "3-5 sentences: why this envelope, who you trust, what you fear."}
```
- `back`: p = the President, s = the Speaker, g = the General, k = Karst, f = the Front.
- `act` ids: President generosity | decree | dissolve. Speaker leak | bodyguard. Kettle rally | filibuster.
  General march | radio | bridge. Ambassador invade | extract | expose. Archbishop sanctuary | accuse.
  Fane fund | debt. Editor publish | broadcast. Director arrest | burn. Pim wine | note. Wren (only if you are Wren): strike | hide.
- Targets: decree, arrest, wine, extract, sanctuary, accuse, strike take a guest id. leak, expose, publish, note, burn take a secret id
  (to publish, the secret must be in your app).
- `vote`: only if you hold a Senate seat (yes = impeach the President).
- `promises`: only the President, Speaker and General. Ids: treaty, amnesty, elections, mine, church. Exactly 2
  (President: 3 with generosity, 1 with dissolve). Never treaty+amnesty, never mine+church.
- `wrenBack`: only if you are Wren.
Leave out fields that don't apply to you.
