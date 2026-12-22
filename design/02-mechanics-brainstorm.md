# Mechanics brainstorm (toolbox, not a ruleset)

Everything here is an *option*. Mix, cut, combine.

---

## A. Battles: small blind contests

### A1. Colonel Blotto over contested sites
- Every player has N strength (e.g. 10). There are 3 contested sites. You split your strength secretly.
- The highest total at a site wins it. Allies' pledged strength adds to yours.
- Why it's good: simple, deeply strategic, and invites bluffing ("I'm going all-in on the Saltgate").
- Variant: sites have different values, publicly known or secret to some players.

### A2. Tactic RPS
- Each battle: pick **Charge / Hold / Flank**. Charge beats Flank, Flank beats Hold, Hold beats Charge.
- Use it as a **multiplier** (winner's tactic x1.5) or a **tiebreaker** only. Tiebreaker keeps luck small.
- Leader cards (Dune style): commit a named character to a battle. If the enemy has bribed that
  character as a *traitor*, you lose instantly. Big drama, small rule.

### A3. Hidden dial (Dune battle wheel)
- Both sides secretly dial how much they sacrifice. Higher wins, but **both lose what they dialled**.
- Makes winning expensive and lets weaker players drain stronger ones.

---

## B. Diplomacy with teeth

The rule of thumb: **talk is free, but the order sheet is binding.**

> User feedback (round 2): not sold on oaths. Prefers pacts that work like a **prisoner's dilemma**.
> B0 is now the main candidate; B1–B3 are parked.
>
> Round 3: user wants **no formal alliance rules at all**. B0 is now spread across the roles as
> role-specific dilemma actions. See `05-emergent-alliances-and-role-orders.md`.

### B0. Trade or Raid: the dilemma slot ⭐
For each other player (or each neighbour), your order has a toggle: **Trade** or **Raid**.
Both revealed at once.

|  | They Trade | They Raid |
|---|---|---|
| **You Trade** | +2 / +2 | −1 / +3 |
| **You Raid** | +3 / −1 | 0 / 0 |

- Payoffs are **resources** (gold, troops, supplies), not victory points, so they feed the
  rest of the game instead of piling into a score that kingmakers could protect.
- With random continuation it's a *repeated* dilemma with an uncertain end. Cooperation can be
  stable, and betrayal is always tempting (see the threshold maths in `04-design-problems.md`).
- **Asymmetric matrices**: each pair has its own payoffs (the Fleet gains a lot by raiding the Coin, little by raiding the Choir).
- **Asymmetric information on matrices**: you may not know the other player's payoffs, but someone else does.
  "You think we both gain equally from trading? The Lantern Court told me otherwise..."
- Anonymous raids? Some roles can raid without being named in the reveal (see section H).
- App-friendly: with 5 opponents that's 5 toggles, which stays manageable.

### B1. (parked) Public pacts on the order sheet
- You can write "Pact with C" in your order. If both write it, the pact is real: shared defence, maybe shared victory.
- If only one writes it, the other side sees who trusted them. Very revealing!

### B2. (parked) Betrayal as a slot
- "Betray B": if B pledged support to you or shares a pact, you get a **betrayal bonus**
  (steal resources, double strength against B this turn).
- Cost: you get the **Oathbreaker** mark (public), and some roles get stronger against oathbreakers.
- Makes betrayal a real *move*, not just a lack of help.

### B3. (parked) Hostages and collateral
- Hand a hostage token (a character or resource) to another player. If you betray them, they keep or kill it.
- Gives promises weight without making them truly binding.

### B4. Shared victory, with a cap
- Alliances can win together (like Dune), but a shared win needs **more** total than a solo win.
- Caps at 2 players (or 3), so a big coalition must eventually split.

---

## C. Asymmetric information

- **Secret goals**: each role has a hidden objective. Some goals directly clash with what your "ally" needs.
- **Dossiers**: at setup you learn one true secret about another player (their goal, their traitor, their weakness).
- **Rumours**: you also get one *false* secret mixed in. Do you trust your intel?
- **Seer role**: knows the next event card or which site is worth double.
- **Spymaster**: during the council, may secretly look at one player's *draft* order.
- **Informant tokens**: currency that buys a secret from the game ("tell me B's goal").
- Proof is hard: you can claim "I know your goal", but can you prove it without giving away your source?

---

## D. Asymmetric roles (rule breakers)

Each faction breaks one rule (Cosmic Encounter / Dune style). Examples:
- **The Fleet**: may change one deployment *after* seeing the reveal of a single opponent.
- **The Guild of Whispers**: their pact slot is invisible. Nobody knows who they really allied with.
- **The Old Blood**: cannot betray, but wins ties and gets a bonus against Oathbreakers.
- **The Mercenaries**: no home, no goal of their own. They earn points when *others* pay them,
  and they can be hired by several players at once (and only serve one).
- **The Prophet**: writes a prediction into the order ("C will betray D"). If correct, big reward.
- **The Usurper**: hidden traitor role inside another faction? (Maybe too much.)

See `03-roles.md` for fuller sketches.

---

## E. Scoring / win conditions

> User feedback (round 2): one winner is **not** required. Several winners, no winners or everyone
> winning are all fine, but a win shared by everyone should be worth less. A bit of role-play is welcome.

### E0. Tiered outcomes ⭐
Each player ends the game with one of:
- **Triumph**: your personal goal is met *and* you're in the best position (e.g. you hold the throne).
- **Victory**: your personal goal is met.
- **Survival**: you got nothing, but you're still standing.
- **Ruin**: eliminated, bankrupt, or drowned.

Plus **world outcomes** that change everyone's result:
- **The Accord**: everyone kept trading all game → everyone gets at least Survival, but no Triumph is possible.
- **The Flood**: nobody holds the throne when the sea returns → the Drowned (hidden team) triumph; everyone else drops a tier.

Wins that many players share are "worth less" because a Triumph needs you to stand out.

### Older options
- **Victory points** from sites, goals, betrayals and pacts. Highest after the last turn wins.
- **Sudden win**: hold X at the end of a turn and you win at once. Forces everyone to react to the leader.
- **Mixed**: everyone has a secret goal worth a lot plus common points. The winner is hard to predict,
  so the table can't easily gang up on the leader.
- **Hidden scoring**: some points are only revealed at the end (secret goals), so the "leader" is uncertain.

---

## F. Pacing and the "last turn" problem
In a short game, the last turn has no future, so everyone betrays on it (backward induction).
Ideas:
- ~~**Uncertain end**: the game lasts 2 *or* 3 turns~~. Rejected: round 3 is a known last round again.
- **Random continuation** ⭐ (user): after each round, roll whether another one happens.
  Full analysis in `04-design-problems.md` #2.
- **Lean into it**: the last turn is the "Night of Knives". Everyone knows betrayal is coming; the game
  is about predicting *who*. Plan defences for it.
- **Delayed payoff**: points for pacts kept through the end, collateral that pays out at the end.

---

## G. Events and world
- An event deck that changes the map or rules between turns (a flood closes a road, a plague halves an army).
- Some players know the next event in advance → info to trade.

---

## H. Hidden identity and deduction (Werewolf / Among Us / Avalon / Clocktower)

### H1. Hidden allegiance under a public role
Your faction is public (everyone knows you're the Salt Fleet), but your **allegiance** is secret:
loyal to your faction, secretly one of the Drowned, or the true Heir in disguise.

### H2. Partial knowledge that combines (Blood on the Clocktower)
Nobody knows everything; info only becomes useful when it's combined:
- Lantern Court knows: "the Heir is either the Admiral or the Merchant."
- The Choir knows: "the Heir is not the Admiral."
- Each piece alone is useless. Together they're decisive, *if* both are telling the truth and trust each other.
- Some pieces are false (a rumour card), so combining also needs trust.

### H3. Knowing means hiding that you know (Avalon's Merlin)
A role that knows who the hidden traitor is, but if the traitor works out who knows,
the traitor gets a strong counter-move (e.g. a final "assassination guess" at game end).
The person who knows has to steer the table without being obvious.

### H4. Anonymous actions (The Resistance)
Some results are revealed *without the author*: "Someone raided the Coin." "An assassin struck at the Causeway."
The table has to work out who did it from who could have, who claims what, and who's lying.
Great for the reveal moment and for the next council.

### H5. Sleeper conversion (Battlestar Galactica)
Ties into the kingmaker fix: when a player falls behind, they may secretly join the Drowned (a new hidden goal).
Everyone knows conversion *can* happen; nobody knows if it did. Turns "out of the game" into "the most dangerous unknown".

### H6. Detectable hiding
Hiding leaves traces. The Choir's ritual costs troops, so a player whose army is mysteriously small is suspicious.
You can't hide everything; you have to choose what to hide and what to explain away.
