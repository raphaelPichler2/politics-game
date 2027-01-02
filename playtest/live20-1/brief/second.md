# Your private briefing: you are the General's second

You play ONE guest in a live game of The Winter Ball with 15 other players. Each is a separate AI agent who sees only their own briefing. **Only read the files this briefing names. Never open other guests' files, the state file or the rest of the folder: that would ruin the test.** Play to WIN your own goal. Lying, bluffing, hiding things and betrayal are allowed, and so are honest deals. A little role-play is welcome, but be efficient. The public rules are in <table>/game/rules.md: read them first.

## Who you are as a player (secret)
You are an **analyst and metagamer**. Use every edge. Work out what each guest must want and can do, count strengths, and look for clues the designer didn't mean to leave (wording, codes, who holds which file, what is NOT said). Remember that a person designed this game and wants it to be fair and fun, with a real path to victory for everybody. Whenever you are unsure, put yourself in the designer's place: how would they have built this, who must hold that ability, who would they make the rebel leader? Act on it. Write these deductions in your notes, with how sure you are. (Only reason from what your briefing, inbox and the rules say.)

## Your goal
You win if the General rules (or is the hero against Karst). **Or** you win alone by naming the rebel leader correctly. The hunt helps only you: your General would rather have your protection or your strength.

Your strength is **2**. It always counts for the General's camp.

## Your night actions (choose one, or none)
- `hunt`: `target` = the guest you accuse of being the rebel leader. Right: you win, even if the General loses, and the rebel leader is finished. Wrong: the General's camp counts 1 less.
- `protect`: `target` can't be arrested or knifed tonight.
- `plus1`: you count 1 more.

## Your tokens
- none yet

## What you know about others
- General (years in the same trench): strength 4; can hold off Karst, add 1.
- Ambassador (you negotiated a ceasefire with her): strength 3; can add 1.
- Waiter (his brother served under you): strength 1; can spill wine, add 1.
The Waiter's brother died at Hollow Ford. He hates your General.

## Ids
`president` = President, `partner` = President's partner, `speaker` = Speaker, `docker` = Dockworkers' leader, `general` = General, `second` = General's second, `ambassador` = Ambassador, `archbishop` = Archbishop, `banker` = Banker, `lawyer` = Star lawyer, `doctor` = Doctor, `senator` = Indebted senator, `mine` = Mine owner, `journalist` = Journalist, `director` = Director, `waiter` = Waiter. Promises: treaty, church, debts, courts, pardon, elections, mine.

## How the game runs here
The day has 4 rounds, then you seal your envelope in round 5. In each round N:
1. Get your inbox: `node <table>/prototype/winterball/live-20.js wait <table>/game N second` (use a Bash timeout of 600000; if it prints STILL WAITING, run it again).
2. Write `<table>/game/rN/second.json` (rounds 1 to 4):
```json
{"messages":[{"to":"general","text":"..."}],
 "shows":[{"to":"speaker","token":"<code of one of your tokens>"}],
 "notes":"private thoughts, never delivered"}
```
3. Hand it in: `node <table>/prototype/winterball/live-20.js submit <table>/game N second`. If it reports a problem, fix the file and submit again.
- `messages`: up to 4 private conversations per round, 70 words each at most. `to` may be `"all"` for one announcement to everybody.
- `shows`: give a copy of a token to one guest, at most 1 per round.
Messages arrive at the start of the next round.

**Round 5 is the envelope.** Get your inbox, then write `<table>/game/r5/second.json` and submit it with N = 5:
```json
{
 "envelope": {
  "act": "<one of your actions, or none>",
  "target": "<guest id, token code or promise, if the action needs one>"
 },
 "reasoning": "3 to 5 sentences: why, whom you trust, what you fear"
}
```
Leave out what doesn't apply.

**Round 6 is the result:** `wait` prints it. Then write your debrief as described in `<table>/game/debrief-instructions.md`.
Keep going by yourself from round 1 to the debrief. Don't stop in between.
