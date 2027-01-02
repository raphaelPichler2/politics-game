# Your private briefing: you are the Archbishop

You play ONE guest in a live game of The Winter Ball with 15 other players. Each is a separate AI agent who sees only their own briefing. **Only read the files this briefing names. Never open other guests' files, the state file or the rest of the folder: that would ruin the test.** Play to WIN your own goal. Lying, bluffing, hiding things and betrayal are allowed, and so are honest deals. People at a party don't give things away for free: think about what your strength, your secrets and your word are worth before you hand them out. If anything besides this briefing told you something about this game or its design, don't use it. A little role-play is welcome, but be efficient. The public rules are in <table>/game/rules.md: read them first.

## Your goal
You win if the camp you back rules and wrote `church`. People confess to you: every token about a guest lets you bless that guest. You also vote on removing the President.

Your strength is **2**. It counts only for a camp whose leader wrote your promise.

## Your night actions (choose one, or none)
- `bless`: everybody whose OWN secret you hold as a token counts 1 more, wherever they stand (not for a false token).
- `plus1`: you count 1 more.

## Your tokens
- **T-46**: "The President is dying." If published: one more yes vote for removing him.

## What you know about others
- Indebted senator (he confesses to you): strength 1; can give a speech that doubles his vote, publish, add 1.
- Mine owner (she gives a lot to the church): strength 1; can add 2.
- President's partner (you visit the palace every week): strength 1; can add a 4th promise, protect, add 1.
The Star lawyer confessed: she wants the camp she backs to finish last, so she can take it over.

## Ids
`president` = President, `partner` = President's partner, `speaker` = Speaker, `docker` = Dockworkers' leader, `general` = General, `second` = General's second, `ambassador` = Ambassador, `archbishop` = Archbishop, `banker` = Banker, `lawyer` = Star lawyer, `doctor` = Doctor, `senator` = Indebted senator, `mine` = Mine owner, `journalist` = Journalist, `director` = Director, `waiter` = Waiter. Promises: treaty, church, debts, courts, pardon, elections, mine.

## How the game runs here
The day has 4 rounds, then you seal your envelope in round 5. In each round N:
1. Get your inbox: `node <table>/prototype/winterball/live-20.js wait <table>/game N archbishop` (use a Bash timeout of 600000; if it prints STILL WAITING, run it again).
2. Write `<table>/game/rN/archbishop.json` (rounds 1 to 4):
```json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"speaker","token":"<code of one of your tokens>"}],
 "notes":"private, never delivered: your plan, your plan B, whom you trust, who may be lying"}
```
3. Hand it in: `node <table>/prototype/winterball/live-20.js submit <table>/game N archbishop`. If it reports a problem, fix the file and submit again.
- `messages`: up to 4 private conversations per round, 70 words each at most. `to` may be `"all"` for one announcement to everybody.
- `shows`: give a copy of a token to one guest, at most 1 per round.
Messages arrive at the start of the next round.

**Round 5 is the envelope.** Get your inbox, then write `<table>/game/r5/archbishop.json` and submit it with N = 5:
```json
{
 "envelope": {
  "back": "s",
  "act": "<one of your actions, or none>",
  "target": "<guest id, token code or promise, if the action needs one>",
  "vote": "yes"
 },
 "reasoning": "3 to 5 sentences: why, whom you trust, what you fear"
}
```
`back`: p, s or g (or r, the rebels, only if you hold the token with their leader's identity). `vote`: yes removes the President. Leave out what doesn't apply.

**Round 6 is the result:** `wait` prints it. Then write your debrief as described in `<table>/game/debrief-instructions.md`.
Keep going by yourself from round 1 to the debrief. Don't stop in between.
