# 14 — Where is the skill? Coalitions, lying and betrayal (round 7 discussion)

Status: **analysis + options, nothing decided** (2026-12-22).

## The user's problem statement
1. Once players see through it, they simply decide among themselves who wins.
2. A claimant should promise everything to everyone, then secretly write 2 at random. The 2 who got lucky win,
   which is unsatisfying.
3. In multiplayer games everyone hits the leader (Risk, Magic). The board game Dune softens this with alliances.
4. With 2 equal teams (5 vs. 5), betraying your team is extremely strong: it becomes 4 vs. 6.
5. Natural enmities (characters who can't be on the same side) cap team size.
6. Games without interaction (throwing for distance) avoid all this, but they're solitaire.

## Diagnosis
- In v6.1 **strength is unconditional**: your strength counts fully for whoever you back. And **promises cost the
  claimant nothing in the count**: they only decide who else wins. So lying is free (2), switching sides moves your
  full strength (4), and bandwagoning is safe (1).
- Our game has the *opposite* of bash-the-leader: many can win, so everyone joins the leader.
  Risk has too much "one winner", we have too little. Dune sits in between: alliances win together,
  but (as far as I remember) an alliance has to achieve more than a single player to win.
- **Exception that already works:** Wren. Since v6 the Front's 3 only count for a claimant whose envelope really
  promises Amnesty. In live game 2 that made lying to Wren pointless. Generalised, it fixes 2 and 4.

## Where skill can live (skill layers)
| Layer | Skill | In v6.1? |
|---|---|---|
| Reading people | Who is lying to me, who is really loyal | yes |
| Coalition arithmetic | What am I worth, to whom, and am I pivotal | weak (everyone is worth the same everywhere) |
| Information timing | Which secret, to whom, when | yes |
| Mind games | Simultaneous guesses (fronts, hideouts) | barely (Accuse, Strike/Hide) |
| Discovering combos | Interactions between cards that you only find by talking | some |

The goal is not *more rules* but making **your value depend on the situation**: the same 2 strength is worth a lot
to one claimant, nothing to another.

## Options

### A. Conditional strength (generalise the Wren rule)  ← recommended
- **Rule:** every supporter with a contract goal counts **only** for a claimant whose envelope really writes their
  promise. Fane's strength and Fund only count where "the mine" is written; Kettle's strength and Rally only where
  "Elections" is written; the Archbishop's only where "Church lands" is written; the Ambassador's only where "Treaty"
  is written (or for Karst). Roles without a contract (Director, Pim, Editor) stay unconditional: the mercenaries.
- **Effect on lying:** a claimant who promises 3 people and writes 2 gets the strength of exactly those 2.
  Lying to someone who really backs you costs you their strength → the decision "which 2?" becomes the
  claimant's core skill: guessing who is *really* backing him.
- **Effect on betrayal (5 vs. 5):** a defector only brings strength to the other side if *that side's* claimant
  wrote their promise. Switching must be arranged secretly in advance, and the other claimant must give up a slot
  for it. The swing shrinks from "−2 / +2" to "−2 / +0" unless it was negotiated.
- **Effect on coalition size:** each claimant writes 2 promises (3 with Generosity), so he can activate only 2–3
  contract supporters. That's a hard cap through the rules, not through goodwill.
- **Cost:** one sentence on each card ("your strength only counts where X is written"). The engine already does it for Wren.

### B. A shared win is worth less (split the pie)
- **Rule:** every game hands out e.g. 12 honour points, split equally among the winners (1 winner = 12, 6 winners = 2).
  The overall winner is whoever has the most points, or across several games.
- **Effect:** the ruler and every member want the *smallest* winning coalition (Riker's size principle).
  A defector to an already winning side is unwelcome because he dilutes the points. Coalitions stay unstable until
  21:00, which suits a whole day of talk.
- **Cost:** a points scale; it changes "win/lose" into "how much". The user wanted real winners and losers, and the
  constraint "a shared win is worth less" is already there since round 2.

### C. Natural enmities (exact)
- **Rule:** every promise has exactly one rival promise (like Treaty ↔ Amnesty today). The winners' goals can't
  contain both sides of a pair.
- **Effect:** the largest coalition in which *everyone* gets something is limited by design to ~4–5 of 10.
  Supports A.

### D. Raise the bar for big coalitions (the Dune idea)
- **Rule:** the ruler needs **more** than the runner-up plus 1 for every backer beyond 4.
- **Effect:** a landslide becomes harder than a slim majority. Less elegant than A or B.

### E. More skill through mind games
- Attack/Fortify, Hideouts (see `13-mechanics-catalog.md` B1, B9): simultaneous guesses whose odds you can shift
  with information.

## Recommendation (to discuss)
A + C as the core (small rule change, already proven with Wren), B as an option if A + C don't shrink the
coalitions enough. Test: v7 in the engine, sim.js, then live game 3 with 10 agents.

---

## Knowledge structure: who knows what about whom (added 2026-12-22)

**Today (v6.1):** every card (goal, strength, actions) is **public**; hidden are only Wren's identity, the apps and
the envelopes. The user's idea: make the sheets **hidden**, so you can lie about your strength and abilities, but with
**guaranteed anchors**, so it doesn't become "everyone claims to be the strongest" (random).

### Options for the anchors (combinable)
| # | Anchor | Exact rule | Effect |
|---|---|---|---|
| K1 | **Public script** | A public list of every action in play and every strength value, *without owners* (like a Blood on the Clocktower script). Each action exists exactly once. | Claims are constrained: if two people claim Arrest, one is lying. |
| K2 | **Public total** | The sum of all strength is public (e.g. 20), possibly with public ranges per role ("the General: 3–5"). | Lies have to add up; overclaiming becomes visible. |
| K3 | **Dossiers, each fact known by exactly 2** | Each sheet lists true facts about others (the Director: strengths; the Archbishop: goals; the Ambassador: actions of a few roles...). Every hidden fact is known by exactly 2 other players. | A single source can lie; two matching sources are trustworthy. Information becomes tradeable, triangulation is a skill. Same principle as "each promise on exactly 2 menus". |
| K4 | **Proof costs exposure** | Once per day you may prove one line of your sheet to one guest; that line becomes a secret in their app (it can be passed on, and publishing it may have an effect). | Credibility costs vulnerability: a PD over the truth itself. |
| K5 | **Role archetype public** | Name and rough function are public ("commands the army"), exact numbers hidden. | Intuition still works for new players. |

### Interaction with option A (conditional strength)
A claimant has to decide which 2 promises to write, so he wants to know who is *really* strong and *really* backing
him. That makes dossier holders (K3) valuable informants and makes proof (K4) a bargaining chip.

### Test order (suggested)
1. v7a: A + C with public sheets (isolates the coalition effect).
2. v7b: + hidden sheets with K1 + K3 (+ K4) (isolates the information effect).
Each with sim.js and a live game, so we know which change caused what.

---

## Partly public strength and information over the course of the day (added 2026-12-22, user's ideas + options)

### Partly public strength (user)
- The big powers have **public** strength (e.g. the General's army 4: everyone knows it). The small roles and the
  boost actions stay hidden (or only as a range).
- The public numbers are a **balancing knob**: a role that's too strong becomes a visible target; a weak role can
  bluff.

### Information schedule (user idea: staged information; risk: early talk becomes worthless)
Principles (suggested):
1. **Additive, not corrective.** Later information adds options, it never overturns what was true earlier.
   Otherwise early talk is wasted.
2. **The start is enough for real first moves**: who you are, your simple goal, the public strengths, *one*
   action, whom you can't stand (enmities C). That's enough for "whom do I need?".
3. **Everyone gets something in every dispatch**, so nobody idles.
4. **Use-it-or-lose-it windows** so nobody just waits: e.g. proof (K4) or certain day abilities only before
   dispatch 2; an early promise gives a bonus.

Example timetable (option):
| Time | Dispatch (lore: telegrams, rumours, the morning paper) | New decisions |
|---|---|---|
| 14:00 | Intro read aloud; sheet page 1 (role, goal, own strength, public strengths, 1 action, enmities) | First contacts: who do I need? |
| 16:00 | 2nd action + dossier facts (K3) | Triangulate, verify, first deals |
| 18:00 | Secrets / rumours, an omen of the story event | Trade secrets, blackmail |
| 20:00 | A twist (e.g. a switch state changes, a front opens) | Renegotiate before sealing |
| 21:00 | Seal | |

### Against the "math problem" feeling
- **Uncertainty about people, not about arithmetic:** small numbers (1–4), modifiers mostly binary
  ("counts / doesn't count", like option A), no multipliers. The hard question should be "who is lying?",
  not "what's 2 + 3 × 1.5?".
- Accept some calculation; maybe give it to one role as their fun (an analyst/treasurer who knows the totals).
- Live games with agents can measure whether the dispatches create new talk or just waiting (live.js rounds 1–4
  map onto the dispatches).

---

## App use and day decisions (added 2026-12-22)

**User constraint:** no constant moves in the app during the evening. The app delivers information (dispatches);
the "new decisions" in the timetable mean *social* ones (talking, dealing, blackmail), not app input.
Small, simple choices before the final envelope are fine (e.g. choosing whose information you see), but they're not
the final move.
Working guideline (suggested): **at most 2–3 app taps per player per day** (day abilities, maybe one choice per
dispatch), plus the envelope.

**Clarification of "math problem":** the user didn't mean adding up, but going through 5–10 scenarios
("if X happens, then..."). Accepted to a degree; casual players go by feel, analytical players enjoy it.

### Option: move reactive actions from night to day
Observation: the actions that feel clunky in a single simultaneous decision are the **reactive** ones: they only work
if you guess someone else's single move (Spill the wine, protection, Burn a file, Dissolve). They also create most of
the scenario branching.
Rule of thumb: **a night action belongs in the envelope only if its value comes from surprise** (backing, arrest,
Strike, publishing, voting). Reactive actions could become day actions with an immediate effect:
| Action | As a day action (option) | Effect |
|---|---|---|
| Sanctuary / Extract | Declared by day, publicly or to the protected person: "X can't be arrested tonight" | A bargaining chip ("I protect you if..."); fewer branches |
| Burn a file | By day: the secret is destroyed at once (can't be published any more) | A visible race: publish before it burns? (publishing happens only at night, so Burn is a strong defence) |
| Dissolve | Must be announced by day (e.g. by 20:00); the Senate can answer (Convene, B15) | Solves "Dissolve has no counter"; turns it into a public power struggle |
| Spill the wine | Stays at night (its value is surprise) | — |
This both reduces the scenario tree and fixes clunky abilities, and it doesn't need more app input
(one tap, by day, instead of one line in the envelope).

### Pros and cons of day actions (user asked for an honest check; 2026-12-22)
**Pros**
- Fewer branches at night, less scenario math.
- Actions become visible events and bargaining chips; more talk and drama during the day.
- Counterplay becomes possible (announced Dissolve → the Senate answers); the game gets a back-and-forth without turns.
- New ability space: abilities about *timing* (when do I use it?), reactions to day events, races (Burn vs. Publish).

**Cons**
- **Kills the mind game:** protection at night = guessing the arrest target (the GUESS lever, randomness that feels like
  choice). Declared by day, the arrester just picks someone else. Acting by day is a *first move*, and in a
  simultaneous-information game the last mover has the advantage → day actions are structurally weaker.
- **Kills bluffs:** live 2's best moment (the President announces Generosity, seals Dissolve) would be impossible
  if Dissolve had to be announced.
- **Thinner midnight reveal:** "the Extract blocks Wren's knife" was a highlight; the simultaneous reveal is a core
  constraint since round 1.
- **Waiting games:** everyone wants to act last (20:59), so deadlines and host supervision are needed; more app pushes
  at the party (the user doesn't want that).
- Commits allegiance early → less PD at night.

**Revised view:** the rule of thumb was too broad. Guessing in reactive actions is a feature. The real problems are
narrower: (a) actions without a counter (Dissolve), (b) abilities with one obvious target, (c) scenario overload.
Options instead:
1. **Keep "day = learn and talk, night = act"** (the v6 structure; clean and learnable). Fix Dissolve with a night counter (B15).
2. **Optional early commitment:** a role *may* commit an action publicly by day and gets a stronger version for it
   (e.g. protection covers 2 guests), or keeps the surprise at night. Trades surprise for strength: a decision in itself.
3. Day actions only for 1–2 roles whose fantasy is public (a Dissolve threat, a general's show of force).

---

## Why would anyone back Karst or the Front? (user question, 2026-12-22)
In v6.1 Karst and the Front have no promise menu: Karst ruling = the Treaty is in force, the Front ruling = Amnesty.
So only the Ambassador (Treaty) and the Director (anyone but the Speaker) gain from Karst; only Wren gains from the Front.
Nobody else has a reason to back them → in practice they're **threats / outside options** (the Ambassador's 3 + Invasion 3,
Wren's 3) that raise the price of the Treaty or of Amnesty. Karst never ruled live; the Front never did either.
Options:
- **a) Make them real claimants:** the Ambassador and Wren also write 2 promises from a menu (e.g. Karst: the mine,
  Church lands, Elections "under supervision"; the Front: the mine for the workers, Elections).
- **b) Simplify:** only 3 claimants; Karst and the Front become forces that join a claimant (no own throne).
- **c) Hidden agendas (fits the user's new secret idea):** some guests secretly win if Karst or the Front rules
  (e.g. the Director is really Karst's man), so backing them becomes rational for hidden reasons.

## Secrets as information instead of effects (user idea)
Today every secret has a mechanical effect when published. User idea: secrets are mostly **true abilities, true
strength, true intentions / extra win conditions**: publishing changes nothing in the rules, but the other players
play differently once they know.
- Pros: more social, less scenario math; fits hidden sheets (v7b); "Show" becomes proving something about yourself (K4).
- Cons: the publish actions (Leak, Expose, Publish, Note) and the Editor lose their mechanical bite.
- Hybrid option: mostly information secrets, plus 2–3 real scandals with an effect; or "a revealed plot fails"
  (a published hidden win condition can no longer be met).

## Intro notes (user)
- Say clearly that guests have **different strength**, and (if v7b) that nobody has to tell you theirs.
- Longer, more lore and situation.
- **Not** in the intro: the Archbishop's hunt for Wren (only he and Wren need to know; others may find out).

---

## Strength clues instead of exact numbers (user idea, 2026-12-22)
- Clues about **base strength** (printed on the sheet), never about boosts: "the General has the highest base strength",
  "X has 1 more than Y", "these 3 together have less than 9", "each of these has less than 4", sometimes "X has exactly 3".
  Combined, they make a small logic puzzle that you solve by talking.
- So nobody feels cheated by "+3 from Invasion": boosts are listed openly in the public script (K1) ("someone has an
  action worth +3"), so surprises are anticipated.

## Wren (user observation)
Strong, but can't deal openly: has to deal secretly (and risks being sold out) or wants **nobody to be strong**
(a balance interest, then tips it with the Front's 3). Confirmed in live 2 (Fane worked through a cover story).

## Ambassador / Invasion (clarification + idea)
v6.1: Invade is only an envelope action (+3 for Karst in the count, if the Ambassador backs Karst; fails if the husband
secret is out). If the Speaker rules, nothing "happens" afterwards: the Treaty isn't in force and the Ambassador simply loses.
**User idea as a hidden agenda (option):** Karst's army is a bluff; if the Ambassador really Invades, his regime at home
collapses (secret: he loses if he invades). Then the threat is only worth something while nobody knows.
