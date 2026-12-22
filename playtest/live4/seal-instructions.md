# 21:00: seal your envelope

Read your last inbox (inbox5/<you>.md) first. This envelope is final, and everyone seals at the same moment. Write ONE JSON file with your envelope and a short private reasoning:

```json
{"envelope": {
   "back": "s",
   "act": "<one of your night actions, by id>",
   "target": "<guest id or secret id, if the action needs one>",
   "vote": "yes",
   "promises": ["elections", "mine"],
   "wrenBack": "f"
 },
 "reasoning": "3-5 sentences: why this envelope, who you trust, what you fear."}
```
- `back`: p = the President, s = the Speaker, g = the General, f = the Front.
- `act` ids: President generosity | dissolve | decree. Speaker leak | bodyguard. Kettle rally | filibuster.
  General march | radio. Ambassador extract | expose. Archbishop sanctuary | accuse. Fane fund | debt.
  Editor publish | broadcast. Director arrest | burn. Pim wine | note. Wren (only if you are Wren): strike | hide.
- Targets: decree, arrest, wine, extract, sanctuary, accuse, strike take a guest id. leak, expose, publish, note take a
  secret id that is in your app; burn takes any secret id.
- `vote`: only if you hold a Senate seat (yes = impeach the President).
- `promises`: only the claimants. President: ["treaty","church"], plus exactly one more promise (any) if your act is
  generosity. Speaker: exactly 2 of treaty, amnesty, elections, mine. General: exactly 2 of elections, mine,
  church. Never treaty and amnesty together (so only the Speaker can promise amnesty). Remember: the Ambassador, Archbishop, Kettle and Fane only count for a claimant whose envelope has their promise.
- `wrenBack`: only if you are Wren (s, g or f; the Front's 3 only count for a claimant whose envelope promises amnesty, or for f).
Leave out fields that don't apply to you.
