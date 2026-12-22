# Known design problems (and possible fixes)

## 1. Kingmaking: players who can't win decide who wins  ⚠️ top priority (user)
**Requirement:** no matter how badly you played earlier rounds, you must still have a real
chance to win in the current round. Otherwise players with no hope still have some power,
and they end up picking the winner.

Note: with a random game end (see #2), *every* round might be the last. So this really
means: **in every round, every player has a live path to winning.**

Fixes, roughly from strongest to weakest:

### 1a. Score the final state, not a running total
Nothing builds up. Only the board **at the moment the game ends** counts
("whoever holds the throne when the sea returns"). Earlier rounds give *leverage*
(troops, gold, secrets, position), but leverage can be lost, stolen or made useless in a single reveal.
- Pro: there's no "points lead" that becomes unbeatable.
- Risk: if leverage snowballs (more troops → win more sites → more troops), it's a points lead in disguise.
  Keep income flat, or make income go to whoever holds *least*.

### 1b. Personal, absolute goals instead of a ranking
Each player wins by meeting **their own** condition, not by beating everyone else.
Several players (or nobody) can win. A weak player is then busy chasing *their own* goal
rather than choosing someone else's victory.

### 1c. Fall-out players get a new goal (conversion)
If you're clearly out of the race, you can secretly switch to a **hidden second goal**
(a sleeper agent, like the loyalty cards in *Battlestar Galactica*):
- e.g. you join *the Drowned*, a hidden team that wins if the throne ends up empty or the coast floods.
- Players who are "out" don't become kingmakers; they become an unknown, dangerous force with
  their own victory. Others can't be sure who converted.
- Balance: converting must be attractive when you're losing, but not a dominant strategy for everyone.

### 1d. Desperation powers (catch-up)
The weaker you are, the stronger your secret move gets. For example, "Nothing to Lose": if you hold no
sites, your agent action can't be blocked and counts double. Gives the losing player a real
swing, and makes them scary rather than a tool for others.

### 1e. Hidden progress
If nobody can tell who's close to winning, nobody can reliably crown or block them.
Personal goals, hidden objectives and anonymous actions all help here.

### 1f. High volatility every round
Big swings stay available every round (throne claims, assassinations, a betrayal bonus).
Trade-off: too much swing feels random and punishes good play. Tune this in testing.

**Likely best combo:** 1a + 1b + 1c, plus a little 1d. Agent tests should measure:
"in the final round, how many players still had a winning line?" (see `playtest/`).

---

## 2. The last-turn problem → random continuation
A fixed last round makes everyone betray in it (and that logic then unravels backwards).
A fixed "2 or 3 rounds" doesn't solve it either: in round 3, it's known to be the last round again.

**User's direction:** after each round, roll whether another round happens.
- Option A, a schedule: 80% → 50% → 30% → 30%...
- Option B, a constant chance: e.g. 50% after every round.

| Schedule | Chance to reach round 2 / 3 / 4 | Expected length |
|---|---|---|
| Constant 50% | 50% / 25% / 13% | 2.0 rounds |
| 80 / 50 / 30 / 30... | 80% / 40% / 12% | 2.37 rounds |
| Round 2 guaranteed, then 50% | 100% / 50% / 25% | 3.0 rounds |
| Round 2 guaranteed, then 60% | 100% / 60% / 36% | 3.5 rounds |

### ⚠️ Game-theory warning about falling schedules
In a repeated prisoner's dilemma, cooperation only holds if the chance of another round
`p` is high enough:

```
cooperate if  p >= (T - R) / (T - P)
T = what you get for betraying a cooperator, R = both cooperate, P = both betray
```

With the example payoffs below (T=3, R=2, P=0), the threshold is **p ≥ 1/3**.
- **Constant 50%**: above the threshold in every round, so cooperation is stable all game. Each round is equally "maybe the last".
- **80/50/30...**: the tail (30%) is *below* the threshold. From round 3 on, betraying is rational.
  That **unravels backwards**: if round 3 is all betrayal anyway, cooperating in round 2 protects nothing, so round 2 is betrayal too, and so on.
  It's softened in practice (humans don't reason that far back; battles let you punish people), but it's a real pull.
- Fixes: keep the tail above the threshold, *or* shrink the temptation (T=2.5, R=2 → threshold 1/6),
  *or* make the odds uncertain/changeable (below).

### Spicy variants
- **Hidden or shifting odds**: the Tide-reader role knows the real chance; others only hear a rumour.
- **Players can push the odds**: ring the Bell Tower (+20% the game ends), drain the sluices (−20%).
  Players who are ahead want the game to end; players who are behind want it to continue.
- **Guaranteed round 2**: avoids a 50% chance of a one-round game, and still never has a known last round.
- Theme fit (Drowned Crown): after each reveal, "the tide is rolled". Does the sea come back tonight?

---

## 3. Turn 1 is a throwaway
Mostly solved by random continuation plus final-state scoring: round 1 can be the last round.

## 4. Analysis paralysis at seal time
Composite orders can get long. Keep the sheet small (3–5 slots), with a timer at sealing
and good defaults in the app.

## 5. Ambiguous resolution
Every interaction between two order types must have a defined answer. Build a **rules engine in code**
early; the agents will find holes fast.

## 6. Players who dislike lying
Give honest play a real path: cooperation in the trade dilemma pays when it's mutual,
and roles that win by knowledge rather than deception.

## 7. War game vs. social game
The user likes the war-game feel but isn't sure it will stay central. Possible split:
**war is the body** (troops, sites, the troop split over battlefields), **the social game is the head**
(dilemmas, secrets, hidden identities). Keep the war layer simple enough that talking is still where you win.
