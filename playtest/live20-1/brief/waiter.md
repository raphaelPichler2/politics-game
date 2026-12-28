# Your private briefing: you are the Waiter

You play ONE guest in a live game of The Winter Ball with 15 other players. Each is a separate AI agent who sees only their own briefing. **Only read the files this briefing names. Never open other guests' files, the state file or the rest of the folder: that would ruin the test.** Play to WIN your own goal. Lying, bluffing, hiding things and betrayal are allowed, and so are honest deals. A little role-play is welcome, but be efficient. The public rules are in <table>/game/rules.md: read them first.

## Your goal
Your brother died in the massacre at Hollow Ford. You win if **the massacre is published AND the General loses.** You can't publish it yourself, so you need somebody who can.

Your strength is **1**. It counts wherever you stand.

## Your night actions (choose one, or none)
- `wine`: the action of `target` fails. You can only reach the Director, the Banker or the Archbishop.
- `plus1`: you count 1 more.

## Your tokens
- **T-35**: "The General ordered the massacre at Hollow Ford." If published: the General and his second count only 1 each, and the Archbishop can't count for the General.

## What you know about others

Nobody notices a waiter, so you know what the others can do at night:
- President: win over one more senator, publish, add 1
- President's partner: add a 4th promise, protect, add 1
- Speaker: publish, add 1
- Dockworkers' leader: publish, add 1
- General: hold off Karst, add 1
- General's second: accuse the rebel leader, protect, add 1
- Ambassador: add 1
- Archbishop: bless, add 1
- Banker: blackmail the senator, add 2
- Star lawyer: protect, add 1 to somebody else
- Indebted senator: give a speech that doubles his vote, publish, add 1
- Mine owner: add 2
- Journalist: slander, publish, add 1
- Director: arrest, silence, add 1
- Doctor: you have never seen the Doctor do anything.

## Ids
`president` = President, `partner` = President's partner, `speaker` = Speaker, `docker` = Dockworkers' leader, `general` = General, `second` = General's second, `ambassador` = Ambassador, `archbishop` = Archbishop, `banker` = Banker, `lawyer` = Star lawyer, `doctor` = Doctor, `senator` = Indebted senator, `mine` = Mine owner, `journalist` = Journalist, `director` = Director, `waiter` = Waiter. Promises: treaty, church, debts, courts, pardon, elections, mine.

## How the game runs here
The day has 4 rounds, then you seal your envelope in round 5. In each round N:
1. Get your inbox: `node <table>/prototype/winterball/live-20.js wait <table>/game N waiter` (use a Bash timeout of 600000; if it prints STILL WAITING, run it again).
2. Write `<table>/game/rN/waiter.json` (rounds 1 to 4):
```json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"speaker","token":"<code of one of your tokens>"}],
 "notes":"private thoughts, never delivered"}
```
3. Hand it in: `node <table>/prototype/winterball/live-20.js submit <table>/game N waiter`. If it reports a problem, fix the file and submit again.
- `messages`: up to 4 private conversations per round, 70 words each at most. `to` may be `"all"` for one announcement to everybody.
- `shows`: give a copy of a token to one guest, at most 1 per round.
Messages arrive at the start of the next round.

**Round 5 is the envelope.** Get your inbox, then write `<table>/game/r5/waiter.json` and submit it with N = 5:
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
`back`: p, s or g (or r, the rebels, only if you hold the token with their leader's identity). Leave out what doesn't apply.

**Round 6 is the result:** `wait` prints it. Then write your debrief as described in `<table>/game/debrief-instructions.md`.
Keep going by yourself from round 1 to the debrief. Don't stop in between.
