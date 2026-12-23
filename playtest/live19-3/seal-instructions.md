# 21:00: seal your envelope

This envelope is final; everyone seals at the same moment. Write ONE JSON file:

```json
{"envelope": {
   "back": "s",
   "act": "<one of your night actions, by id>",
   "target": "<guest id, file code, or p/s/g for Strike>",
   "targets": ["<guest>", "<guest>", "<guest>"],
   "target2": "<fallback file code, optional, only with a publishing action>",
   "vote": "yes",
   "promises": ["elections", "wages", "treaty"],
   "wrenBack": "f"
 },
 "reasoning": "3-5 sentences: why this envelope, who you trust, what you fear."}
```
- `back`: p = the Palace, s = the Senate, g = the Army, f = the Front.
- `act`: the id of one of the night actions in YOUR briefing.
- Targets: decree, hold, arrest, wine, extract, barricade, foreclose, lock, radio, knife take a guest id; loans takes `targets`, 3 other guest ids; whip takes another senator's id;
  strike takes p, s or g; leak, expose, publish, note, rumour take the code of a file in your app; authenticate takes the code of one of your forgeries; burn and bury take the code of any file.
- `vote`: only senators (Speaker Orsen, Senator Marsh (Whip), Archbishop Casimir, Senator Kettle, Madame Fane). yes = impeach the President.
- `promises`: only whoever carries a claim tonight (President Dimas, Speaker Orsen, General Varro; also the Colonel if he writes baton). Exactly 3 from your camp's menu (President: 4 with generosity, the 4th from any menu, listed last).
  Rival pairs never together: treaty/church, elections/mine, debts/wages, treaty/amnesty (the President may
  write treaty + amnesty, but then the Ambassador counts for nobody).
- `wrenBack`: only if you are Wren.
Leave out fields that don't apply to you.
