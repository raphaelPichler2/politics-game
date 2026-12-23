# 21:00: seal your envelope

Read your last inbox (inbox5/<you>.md) first. This envelope is final; everyone seals at the same moment. Write ONE JSON file:

```json
{"envelope": {
   "back": "s",
   "act": "<one of your night actions, by id>",
   "target": "<guest id, secret id, or p/s/g for Strike>",
   "target2": "<fallback secret id, optional, only with a publishing action>",
   "vote": "yes",
   "promises": ["elections", "wages", "north"],
   "wrenBack": "f"
 },
 "reasoning": "3-5 sentences: why this envelope, who you trust, what you fear."}
```
- `back`: p = the Palace, s = the Senate, g = the Army, f = the Front.
- `act` ids: President generosity | dissolve | decree. Captain hold | opengates. Speaker leak | bodyguard. Whip whip | recount.
  Colonel holdline | baton. Ambassador extract | expose. Lady Ysolde recognise | embargo. Kettle rally | filibuster.
  Fane fund | debt. Banker lend | foreclose. Red Mara strike | barricade. Director arrest | burn. Editor publish | broadcast.
  Pim wine | note. Brother Anselm preach | miracle. Vey rumour | bury. Wren (only if you are Wren): knife | hide.
- Targets: decree, hold, arrest, wine, extract, barricade, foreclose, knife take a guest id; whip takes another senator's id;
  strike takes p, s or g; leak, expose, publish, note, rumour take a secret id in your app; burn and bury take any secret id.
- `vote`: only senators (Speaker Orsen, Senator Marsh (Whip), Archbishop Casimir, Senator Kettle, Madame Fane). yes = impeach the President.
- `promises`: only whoever carries a claim tonight (President Dimas, Speaker Orsen, General Varro; also the Colonel if he writes baton). Exactly 3 from your camp's menu (President: 4 with generosity, the 4th from any menu, listed last).
  Rival pairs never together: treaty/north, treaty/church, elections/mine, debts/wages, treaty/amnesty (the President may
  write treaty + amnesty, but then the Ambassador counts for nobody).
- `wrenBack`: only if you are Wren.
Leave out fields that don't apply to you.
