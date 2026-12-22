# The story director: events not written in the rules

## The idea (user, round 3)
Not everything has to be in the rulebook. The story continues: things happen that players
couldn't calculate exactly but **could have seen coming**. Less pure strategy, more fun,
but it must never feel like "nothing matters, anything can happen".

## Three layers of predictability
| Layer | What | Example |
|---|---|---|
| **Known** | The rules. Fully public, exact | Battles, the troop split, role actions |
| **Hinted** | Story events, foreshadowed by omens | "The gulls have left the harbour" → next round, the Sunken Harbour floods |
| **Hidden** | Rare surprises, small in scope | A forgotten vault opens in the Archive |

Most events should be **hinted**. Hidden surprises should be rare and never decide the game alone.

## The director's code (fairness rules)
1. **Foreshadow everything that matters.** Every big event has an omen at least one round earlier.
2. **The world reacts to players.** Events have causes in the story: the Choir's rituals, battles at the Bell Tower,
   who holds the Archive. Players *made* it happen, even if they didn't know exactly how.
3. **Change the board, never pick the winner.** Events shift sites, resources, information or threats.
   They never directly eliminate or crown a player.
4. **Someone could have prepared.** Every event has winners and losers, and at least one player had a hint.
5. **Readable afterwards.** After the game, the full chronicle is revealed: "the clues were there".
   This is the main test of fairness.
6. **Information about the future is a resource.** Some roles read omens better than others, so knowing the future becomes something to trade.

## Link to the game end: the hidden tide
Instead of a public dice roll after each round, the end could come from a **hidden tide clock**:
- The director knows exactly how many rounds remain (or a hidden track moves each round).
- Everyone sees omens: water in the low streets, the bells ringing by themselves.
- The Choir's *Ritual* pushes the clock forward. Some other action pushes it back.
- A Tide-reader-type role sees it more precisely (e.g. "1–2 rounds left").
- ⚠️ The omens must stay **noisy**. If the last round becomes certain, the last-round betrayal problem comes back.
  It's fine if it becomes *likely*: that's a dramatic "maybe tonight" feeling.

## How to implement it
| Option | How | Pro | Con |
|---|---|---|---|
| **Scripted scenario** | A hidden chronicle written in advance: events with triggers (game-state conditions) and omens. The app reveals them | Fair, testable, replayable with different scenarios | Needs writing; repeat plays can spoil it (use several scenarios / random branches) |
| **Procedural** | Hidden state + event tables in the engine, with omens generated from the state | Endless variety | Harder to make events feel meaningful |
| **AI director** | An LLM picks and writes events from a menu, within the code's limits, and narrates | Rich story, reacts to anything | Fairness is harder to guarantee; needs strict guardrails |
| **Human storyteller** | One person runs the world (like the Storyteller in *Blood on the Clocktower*, or Control in megagames) | Most flexible, great for in-person | Needs an extra person who doesn't play |

Likely path: **scripted scenarios with triggers** first (testable with agents), an AI narrator for flavour on top,
and maybe an AI director later.

## Example chronicle entries (Drowned Crown)
| Trigger | Omen (a round earlier) | Event |
|---|---|---|
| The Choir has performed 2+ rituals | Water rises in the low streets | Tide clock moves forward 1; the Outer Ruins flood (troops there retreat) |
| Nobody holds the Archive after tide 2 | Lights seen in the Archive at night | The Archive's vault opens: whoever holds it next round draws two secrets |
| House Marrow lost the Causeway | The old lord is coughing blood | The old lord dies: Marrow's heir takes over, Marrow loses *Decree* for a round |
| A player has been raided 2+ times | Their sailors grumble in the taverns | Mutiny: that player may defect one site's troops to any other player |

## References
- **Megagames** (e.g. *Watch the Skies*): long negotiation, few turns, and a "Control" team that rules on free-form actions. Very close to this whole game.
- **Blood on the Clocktower**: the Storyteller makes judgement calls to keep the game tense and fair.
- **Kriegsspiel**: historical war games with an umpire who hides information and rules on the results.
- **Legacy games / scripted scenarios** (e.g. sealed envelopes that open on triggers).
