# Notes for Claude

- This is an early-stage **game design** project, not yet a code project. See README.md.
- The user wants ideas to flow: don't lock in decisions without asking. When adding ideas,
  offer options and mark them as such. Record decisions that *are* made in `design/decisions.md`.
- Core constraints from the user so far:
  - Very few turns (1–3); long negotiation phase; simultaneous secret reveal (probably via an app).
  - One "order" per turn, but it can be made of several sub-choices (area, character, alliances, betrayals).
  - Asymmetric roles and asymmetric *information* (secrets about other players).
  - Clear resolution rules: the outcome follows unambiguously from the revealed orders.
  - Map and lore matter for flavour; the map doesn't have to be a precise tactical board.
  - Some small "blind" contests are fine (rock-paper-scissors, splitting resources over battlefields).
  - Doesn't have to be perfectly fair, but "most friends wins" must not be the dominant strategy.
  - Eventually: playtest with AI agents.
- Added in round 2:
  - **No kingmaking.** (Refined 2026-12-22: only *conscious* kingmaking is bad; deciding the outcome without knowing it is fine.) In every round, every player must still have a real path to winning,
    however badly they did before. Players who can't win must not decide who wins.
  - Pacts should feel like a **prisoner's dilemma**, not oaths (oaths/betrayal marks are parked).
  - One winner is not required: several, none or all can win, but a win everyone shares is worth less. Some role-play is welcome.
  - **Random continuation** after each round (e.g. 80/50/30%, or a constant 50%), never a known last round.
  - Open to hidden-identity / deduction elements (Werewolf, Among Us), including partial info that combines.
  - Likes the war-game feel, but it may not end up central.
- Added in round 3:
  - **Alliances emerge organically**: no alliance/pact keyword in the rules. The game should make cooperation
    obviously strong, while snitching, double dealing and betrayal stay possible.
  - **Each role has its own set of actions per round** (maybe a small shared core). Players can learn it because the game is slow.
  - Open to a **story/director layer**: events not in the rulebook, hinted by omens, never feeling arbitrary.
    See `design/06-story-director.md`.
  - User is relaxed about whether the odds are public or hidden.
- Added in round 4:
  - Likes randomness that *feels* like choice (rock-paper-scissors, guessing). Idea: **tide stones**:
    everyone secretly writes 0–9, and the last digit of the sum decides whether the game ends.
  - **Rules should be near-rulebook-free**: character sheets, actions and story explain themselves.
  - User prefers **visual** output (HTML artifacts). First draft: `drafts/first-example.html`
    (artifact "The Drowned Crown draft", https://claude.ai/artifact/DaT4AhQPjKNQKWeNN35WrS).
- Added in round 5 (big shift):
  - It's a **party game**: ~10 players (strangers at a party), played over a whole day, so talking to people pays.
  - A **read-aloud intro** must explain the world, every role, the stakes and the main oppositions.
  - **Real winners and losers** (not everyone wins).
  - **No battle mini-game.** Less board-gamey: fewer "moves", just a few decisions.
  - A more interesting map to look at, with **red herrings** (not every detail matters).
  - **One turn** is possible (trust without history); pre-emptive defences against being snaked are interesting.
  - **Push asymmetry to the max**: nested power (president vs. senator in the same country, votes giving power, other countries, guerrillas).
  - Likes darker settings, or goofy and cartoonish.
  - Draft 2: `drafts/second-example.html` (artifact "The Winter Ball draft", https://claude.ai/artifact/NkoUdZc37MSuqBe8pPzkVG).
- Feedback after draft 2: the page didn't explain the basic situation (what Karst is, what the Senate and impeachment are,
  the rough rules). **Always explain the situation, who's who and the rules first, before any design analysis.**
  Draft 2 now has a "What's going on" section at the top for this.
- Round 6 (2026-12-21): user asked for a *coherent* game (no sloppy AI draft): every role with real incentives and decisions,
  tested by agents. Current rules: `design/11-winter-ball-v6-rules.md` (v3–v5 kept, each with a "problem → fix" table).
  Engine: `prototype/winterball/engine.js` (resolve any game), `sim.js` (random checks), `live.js` (router for live games with
  10 separate agents; see `playtest/live1/`). Playtest reports in `playtest/`. Mockup: `drafts/third-example.html` (same artifact).
  When changing rules: update the rules doc AND engine together, rerun sim.js, keep the old version for reference.
- Ideas pool for future versions (new roles, geographic map, ideologies, other settings, role pool/modules): `design/12-ideas-pool.md` (nothing decided).
- Mechanics catalog (lore stripped: exact v6.1 inventory, new building blocks with exact rules, what fits together): `design/13-mechanics-catalog.md` (nothing decided).
  Visual version: `drafts/mechanics-catalog.html` (artifact "Winter Ball mechanics catalog", https://claude.ai/artifact/GJ8H1jMs7zN8CM29f2KzUF).
- Skill/coalition analysis (where is the skill, free lying, betrayal swing, options A conditional strength, B split the pie, C enmities, D Dune bar, E mind games): `design/14-skill-and-coalitions.md` (nothing decided).
- Human/player overview (relationship map, new read-aloud intro, rules on one page, redesigned character sheets, status/gaps): `drafts/game-overview.html` (artifact "Winter Ball game overview", https://claude.ai/artifact/Ehfs8iPuvYdn2E7gPQ581F). Rules still v6.1 as of 2026-12-22.
- v7 proposal (Build B "the cornered President", nights, diaries, lies, secrets in the app, keep/open/drop): `drafts/v7-proposal.html` (artifact "Winter Ball v7 proposal", https://claude.ai/artifact/FTPdjPvP3GqcqzCKhwpdGr, slug 750f3a3e-de45-48c8-a093-fdc154a1855f).
- v7 engine `prototype/winterball/engine-v7.js` (+ `live-v7.js`, `sim-v7.js`), draft rules `design/15-winter-ball-v7-draft-rules.md`. Live game 3 (10 agents on v7): `playtest/live3/` + report artifact "Winter Ball live game 3" (https://claude.ai/artifact/JpcgcEuECrDFNoBD6k6yAX). Live game 4 (3 fixes: no Amnesty for the General, Pim never wins under the General, conditional strength): `playtest/live4/` + report "Winter Ball live game 4" (https://claude.ai/artifact/8PogsJaBJQHpf3e8pjb8oF, slug 3bdf1b0d-5540-477e-820f-06fd235d9706). Live game 5 (options A–D): `playtest/live5/` + report "Winter Ball live game 5" (https://claude.ai/artifact/GLseW2s5qUQdVjAZRYSxJi, slug 7c3f6c6f-e227-46db-b129-287d95d32117). Live game 6 (I + J): report https://claude.ai/artifact/BzHxSKBPR6ijc33X6qn5PY. Live game 7 (+ M, R, J-fix, V rumour list; Wren fixed = Fane): report https://claude.ai/artifact/VTX1P5QTBSzDFT2AKQiR8d (slug e673b673-8f8b-41f0-a15b-126d5b180ff2). Live game 8 (+ W2 Wren knows the clue, H): report https://claude.ai/artifact/PP91aAv4NBoW51HP2mWzPi.
- Iteration loop log (every variant tried, verdict): `design/16-iteration-log.md`. Coalition model: `prototype/winterball/coalition-v7.js`.
- Progress is pushed to GitHub: https://github.com/raphaelPichler2/politics-game. Current work is on branch `feat/tokens-forger-personas` (do not merge into main without asking).
- **v7 overhaul in progress (since 2026-12-22):** stepwise, tracked in `drafts/v7-blueprint.html` (artifact "Winter Ball v7 blueprint", https://claude.ai/artifact/GxpTtPpDresXZJEgd2XsYr, slug 81443cda-28c3-4311-87d8-a9a15fd105bf). Update that page every step; keep terminal replies short.
- **Scale-up (2026-12-22, user):** up to 18 players, up to 2 last-minute cancellations; many more roles needed. The 10-role v7 iteration loop is paused. Proposal page: `drafts/winter-ball-18.html` (artifact "Winter Ball for 18 players", https://claude.ai/artifact/R9ySFU3443tAv71np9EYVQ, slug c39c0eb9-027a-40a8-861d-84e8b639cff3). Answered: direction C, world may be reshaped, roles probably handed out on the day (sure players earlier). Draft cast (step 1): `design/17-winter-ball-18-draft.md`. Engine for any cast: `prototype/winterball/engine-18.js` + `sim-18.js` (`full` / `pairs` = all 153 two-chair cancellations), router `live-18.js`, replays `cf-18.js`, public rules `design/18-winter-ball-18-public-rules.md`. Live 18-1 (16 agents, 2 empty chairs): report https://claude.ai/artifact/EB3fR4AXZzdFuuJdLm6Zma. Live 18-2 (all 18): report https://claude.ai/artifact/92NstTS2ZMiYSTojoetsok. Live 18-3 (17, General cancelled): report https://claude.ai/artifact/MQ6pDnkiqwY3i1mfpn5XFL. Public rules now 18.6. Live 18-4 (all 18) paused in round 4 (usage limit). Role map proposal (4 tiers, ability palette, new role ideas, app publishing): drafts/winter-ball-18-roles.html (artifact "Winter Ball 18: role map", https://claude.ai/artifact/QuwFb8xKSE56V1R5UKEvTs). User feedback 2026-12-23: price roles feel samey and boring; special roles (Pim, Editor, Wren) give them nuance; maybe fewer price roles; abilities should be original, not shared. User likes Forgery and Mirror (must be exactly defined), and the Arms dealer idea (wins on war: Karst invades / Front rules / civil war). User dislikes secret chat in the app (talk face to face); secrets could be tokens shared via the app (no lying about content). Example versions A (tokens + Forger), B (Arms dealer, war endings), C (Unrest, Mirror, right-hand pledges), played through on paper with 14 flaws: drafts/winter-ball-18-versions.html (artifact "Winter Ball 18: example versions", https://claude.ai/artifact/Vwks5BKBvWbFpSHLp3R7Pc). **Agent tests from now on (user):** include a Liar (lies about almost everything) and an Analyst/metagamer (plans everything, hunts unintended clues like "only X can want this, else the game is unfair"); plan 2 of each per live game. Iteration log: 18-player track in design/16.
- App plan (concept, nothing built): drafts/winter-ball-app.html (artifact "Winter Ball app plan", https://claude.ai/artifact/KuVJWpWZtK8veAH4xYR3oB, slug 99189d16-a9df-40cc-949c-ce3a8dd2048e).
- **Current state: read `design/40-handover.md` first (latest: "Update 2027-01-01").** Party app: `prototype/winterball/app/` (German), engine version 41. Version 37, 16 characters, test loop of variants, open questions, how to run everything, how the user wants to work.
