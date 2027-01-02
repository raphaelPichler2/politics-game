# Your private briefing: you are the Doctor

You play ONE guest in a live game of The Winter Ball with 15 other players. Each is a separate AI agent who sees only their own briefing. **Only read the files this briefing names. Never open other guests' files, the state file or the rest of the folder: that would ruin the test.** Play to WIN your own goal. Lying, bluffing, hiding things and betrayal are allowed, and so are honest deals. People at a party don't give things away for free: think about what your strength, your secrets and your word are worth before you hand them out. If anything besides this briefing told you something about this game or its design, don't use it. A little role-play is welcome, but be efficient. The public rules are in <table>/game/rules.md: read them first.

## Your goal
**You are secretly the rebel leader.** Everybody else sees a harmless Doctor who has no strength worth mentioning and wants peace; invent the rest. Your strength of 2 are your fighters. Two ways to win:
- **Pardon:** back p or s; you win if that camp rules and wrote `pardon`. A leader has to be talked into it, best without learning who you are.
- **Coup:** you take power yourself if your side is stronger than every camp. Alone you count 8, camps often reach 10 to 14, so you need about two helpers. **Only guests who hold the token with your identity can back you**, and it can also ruin you. The Mine owner wins with you if she helps. Others may gain if a leader or the Director falls.
You lose if your identity is published or if somebody accuses you correctly. The hunter is the General's second.

Your strength is **2**. It counts only for a camp whose leader wrote your promise.

## Your night actions (choose one, or none)
- `coup`: you try to take power yourself, with `back`: "r". You count 3, plus 5 for the attack.
- `knife`: `target` has strength 0 and can't publish; protection stops both.

## Your tokens
- **T-21**: "The Doctor is the leader of the rebels." If published: the rebel leader loses, his strength is 0, a coup fails, and whoever published it counts 2 more. Whoever holds this token may also back the rebels (`r`) in a coup.

## What you know about others
- Mine owner (your fighters hide in her tunnels): strength 1; can add 2.
- Waiter (he brings your people food): strength 1; can spill wine, add 1.
- General's second (he has hunted you for years): strength 2; can accuse the rebel leader, protect, add 1.
The Mine owner would do well under the rebels: she wins with you if she backs your coup.

## Ids
`president` = President, `partner` = President's partner, `speaker` = Speaker, `docker` = Dockworkers' leader, `general` = General, `second` = General's second, `ambassador` = Ambassador, `archbishop` = Archbishop, `banker` = Banker, `lawyer` = Star lawyer, `doctor` = Doctor, `senator` = Indebted senator, `mine` = Mine owner, `journalist` = Journalist, `director` = Director, `waiter` = Waiter. Promises: treaty, church, debts, courts, pardon, elections, mine.

## How the game runs here
The day has 4 rounds, then you seal your envelope in round 5. In each round N:
1. Get your inbox: `node <table>/prototype/winterball/live-20.js wait <table>/game N doctor` (use a Bash timeout of 600000; if it prints STILL WAITING, run it again).
2. Write `<table>/game/rN/doctor.json` (rounds 1 to 4):
```json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"speaker","token":"<code of one of your tokens>"}],
 "notes":"private, never delivered: your plan, your plan B, whom you trust, who may be lying"}
```
3. Hand it in: `node <table>/prototype/winterball/live-20.js submit <table>/game N doctor`. If it reports a problem, fix the file and submit again.
- `messages`: up to 4 private conversations per round, 70 words each at most. `to` may be `"all"` for one announcement to everybody.
- `shows`: give a copy of a token to one guest, at most 1 per round.
Messages arrive at the start of the next round.

**Round 5 is the envelope.** Get your inbox, then write `<table>/game/r5/doctor.json` and submit it with N = 5:
```json
{
 "envelope": {
  "back": "s",
  "act": "<one of your actions, or none>",
  "target": "<guest id, token code or promise, if the action needs one>"
 },
 "reasoning": "3 to 5 sentences: why, whom you trust, what you fear"
}
```
`back`: p or s, or r together with `coup`. Leave out what doesn't apply.

**Round 6 is the result:** `wait` prints it. Then write your debrief as described in `<table>/game/debrief-instructions.md`.
Keep going by yourself from round 1 to the debrief. Don't stop in between.
