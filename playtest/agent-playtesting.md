# Playtesting with AI agents

The game is mostly *talking*, which is exactly what language-model agents can simulate.
The plan: let agents play hundreds of games before humans play one.

## Two layers of testing

### Layer 1: dumb bots, many games (math check)
- Scripted bots (random, greedy, "always ally the strongest", "always betray on last turn").
- No language. Just order sheets → rules engine → results.
- Thousands of games in seconds. Answers: is one role always winning? Is the Blotto split balanced?
  Is any slot useless? Does the biggest coalition always win?

### Layer 2: LLM agents, few games (social check)
- Each agent gets its role card, private briefing and a persona ("cautious", "backstabber", "loyal").
- **Council phase as message passing:**
  - Public channel + private DMs between any two agents.
  - Budget: e.g. 3 rounds, each agent sends up to N messages per round.
- **Seal:** each agent outputs its order as structured JSON (validated against the order schema).
- **Resolve:** the same rules engine as layer 1.
- **Narrate:** a narrator agent turns the log into a short story of what happened (useful for flavour, too).

## What we'd measure
| Question | Metric |
|---|---|
| Does "most friends" win? | Winner's number of pacts vs. the average; win rate of the biggest coalition |
| Are roles balanced? | Win rate per role (aim: roughly even, a bit of variance is fine) |
| Is betrayal interesting? | Betrayal rate per turn; did betrayers win more or less? |
| Does information matter? | Win rate when holding a key secret vs. not |
| Are rules clear? | Number of engine "undefined interaction" errors (should be 0) |
| **Is there kingmaking?** | In each round: how many players still had a winning line? Did eliminated / no-chance players' orders change who won? |
| Does the continuation roll work? | Trade-vs-Raid rate per round, by the chance of another round. Does cooperation collapse in later rounds? |
| Does hidden identity work? | How often was the Heir / a Drowned player correctly identified, and in which round? |
| Is it dramatic? | Count of orders that contradicted what the player said in council (lies revealed) |

## Rough architecture (later, in `prototype/`)
```
prototype/
  engine/        # pure rules: state + orders -> new state + event log (deterministic, testable)
  bots/          # scripted strategies for layer 1
  agents/        # LLM agent harness: briefings, chat rounds, order JSON
  sim/           # runs batches of games, writes logs
  analysis/      # metrics and reports from logs
  app/           # later: the real player-facing app (sealing orders, reveal, map)
```
Key principle: **the engine is one thing**, shared by bots, agents and the eventual app.
Writing it in code early forces every rule to be unambiguous.

## Fun extras
- Mix humans and agents: one human playing against five agents as a solo test mode.
- Replay viewer: watch the council chat and the reveal step by step.
- "Director" agent that reviews logs and suggests rule changes.
