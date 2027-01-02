# Handover, 2026-12-28

Start here on a new computer. Details of every test and its verdict: `design/16-iteration-log.md` (newest at the bottom).

## Where we are
- **The game:** The Winter Ball, 16 characters, played once per person. Current rules: `design/39-winter-ball-37-public-rules.md` (version 37). Code: `prototype/winterball/{engine,sheets,room,sim}-37.js`. Older versions are kept with their numbers.
- **Decided by the user:** 8 rounds. A leader loses 2 for every guest who backs them without finding their promise. Distances: 1 without an uprising, 2 with one, 3 with the Mine owner's help. The Speaker keeps publishing, the tax stays 3, no absolution for the Archbishop, no public refusals to avoid the revenge.
- **Probable, not final:** three guests who can silence (General, second, Archbishop). It is set in `variants.js`; the plain engine and rules of version 37 still let the Director silence as well.
- **Best variant so far:** `closehard` (a guest who doesn't turn up pays 2, not 1). Three games only.

## Open question to the user (asked, not answered)
1. Make "guest pays 2" the basis, with an example in the rules, because several players misread it?
2. Drop "every rebel gives 2"? In 3 games it made the last camp first, or helped the camp that led already.
3. Test **rebels as a force of their own**: they give no camp any points; the uprising succeeds if their added strength is greater than the lead of the first camp over the second by at least 2 (5 of 9 games, an upper limit; by 3: 3 of 9). Without a team you would then win only through an uprising. Numbers: `what-if-rebel-camp.js`.

Reason: in passes 3 to 5 the uprising was called 4 times and never succeeded, and rebels call it a last resort because nobody can estimate the camps. User's concern: being strong must never be a disadvantage, and gifts must not decide who rules.

Other ideas without an answer: a clue for the General ("this person knows somebody's secret"), a clue about the camps' strength for rebels, at most 2 lost by revenge per leader, a second rebel needed for an uprising, more characters for 17 to 20 people, names revealed last.

## How to go on
```
cd prototype/winterball
node --test engine-37.test.js room-37.test.js variants.test.js   # must be green
node sim-37.js 20000                                             # random envelopes
node compare.js games                                            # compares all playtest/vary-* games
caffeinate -i tools/loop.sh 6 8 closehard                        # new test games in passes 6 to 8
```
- The loop needs `claude` logged in (`claude auth login`). A game takes about 420 calls and 8 to 20 minutes; the usage limit comes after about five or six games and the loop then waits by itself.
- `tools/kern.js` builds the page `drafts/winter-ball-18-core.html` ("Winter Ball Kern", https://claude.ai/artifact/3hjMtycEkb1BSSstYDQPaY). **The page is out of date (version 31, game 59)**, and the script still has version 31 built in.

## How the user wants to work
- Step by step; think along and propose, but make no decisions for them. Short answers in simple German, tables welcome.
- Call characters by role, never by name.
- Judge test games first by how the players felt and what they criticised, then by how many decisions would have changed the game, then by which roles win too often or too rarely. Perfect balance matters less, as long as everybody felt they could really have won.

## State at the end of 2026-12-29 (branch feat/tokens-forger-personas)
- Current draft: **version 38**, 18 characters (`engine-38.js`, `sheets-38.js`, `room-38.js`, rules `design/41-winter-ball-38-public-rules.md`, cast `tools/cast-18.json` with 2 Liars and 2 Analysts).
- Last live game: `playtest/live38-1` (uprising succeeded at 3 apart without revenge). Changes made since, all decided by the user (see decisions.md): uprising at most 2 apart (3 with the Mine owner's weapons), still counted without revenge (example added to the rules); the Ambassador's no-show exemption removed.
- Next step offered and not yet started: a new 18-agent live game on these changes.
- Still open: should the public rules hint that a scandal can be invented / someone can back two camps (5 players asked; the user leans to "people lie anyway"); the Speaker's ~6-point drop in sim-38; small bugs (duplicate silenced accusation at dawn; the Doctor's sheet says the Waiter feeds the rebels, the Waiter's doesn't).

## State at the end of 2026-12-30
- **Current version: 40** (`prototype/winterball/engine-40.js`, `sheets-40.js`, `room-40.js`, `sim-40.js`, `engine-40.test.js` 16/16, public rules `design/43-winter-ball-40-public-rules.md`). Version 39 files stay for reference.
- Run: `node --test engine-40.test.js`, `node sim-40.js N 6`, live: `node room-40.js ../../playtest/<dir> tools/cast-24.json 5` (from prototype/winterball).
- New in 40 (all in decisions.md): rebels bet on the winner (the Doctor names a camp, she and every rebel write a number, an exact hit makes all rebels win, the ruling team still wins too); Mine owner `arm` = own rebel number; Censor arrest / cross out a number / +1 (three silencers again: General, second, Archbishop); Bookmaker own-total bet / close-race bet / +1; Bodyguard protect one / guard group 1 or 2 / +1; the Partner keeps her doubling.
- **Placeholder, not decided:** the Doctor's `heal` (protect). Proposed instead: injection (a guest +1 or -1), knife, turncoat (her own strength counts for a camp she names).
- Live 40-1: the Speaker rules 16-10-8, the rebels hit 16 and win too, 13 of 24 win. Rebels are no dead end any more, but for most it was a lottery (4 never found the Doctor, four wrote 17), and a rebel win costs nobody anything, so nobody hunted them.
- **Open for the user:** A) a rebel hit wins *instead* of the ruling camp; B) the ruling team's win counts half; C) every rebel also names a camp, only tips on the Doctor's camp count. The President's camp won 2 of 3 games at 24 and is strongest in the sim: lower the Guard from 3 to 2 (proposal; the user suggested -1 for President or Partner, both have 1).
- Still open: the app (browser or app, a game-master device, secrets as cards or spoken).

## Update 2027-01-01: app ready for the party
- Rules changes since version 41 (all in `design/decisions.md`, 2026-12-31 and 2027-01-01): only who backs the rebels writes a number and has no night action (strength lost); a guest left out by their leader has no number but wins with a pooled rebel win; Bodyguard group 1 = Docker, Banker, Mine owner; noon knowledge as small pieces (`app/mittag.js`).
- App playtest 2: `playtest/app-2/SUMMARY.md`.
- Internet hosting (free): `render.yaml` + `prototype/winterball/app/HOSTING.md`. Joining needs `?einladung=<INVITE>`; wrong codes are rate-limited; the app keeps itself awake on Render.
- Text review (2027-01-01, in decisions.md): the German app says "veröffentlichen" (not "anklagen"); every secret fits exactly one charge; +1/+2/+3 are all "Kräfte sammeln" (the tax hides the amount); "Hinterbänkler überzeugen"; rebels section regrouped (by choice / left out).
- Run: from `prototype/winterball`: `node --test engine-41.test.js`, `node --test app/app.test.js`, app locally `node app/server.js 8090` (host page `/host`, code in the terminal). Node 18+ is enough, no npm install.

## Update 2027-01-02: version 42 in the app
- The app runs `engine-42.js`. The German cards (`app/karten.js`) and rules (`app/regeln-de.md`) are the master now; the English sheets, room and public rules are still version 41, so agent games would play the old rules.
- Tests, from `prototype/winterball`: `node --test engine-42.test.js app/neu.test.js app/karten.test.js app/hosting.test.js app/app.test.js`. `app/neu.test.js` plays 60 whole evenings with random choices.
- Live: https://winterball.onrender.com (Manual Deploy on Render, never once guests have joined).
- Since then (all in `decisions.md`, 2027-01-02): right hands write one promise, the Doctor has strength 4 and an underdog note, first-step tips (`app/tipps-de.js`), the vote sign in the guest list, unsaved changes are sent again. `measure-smart.js <guests> <seatings> <seed>` plays nights where everybody picks the best answer (no lying; no extra promise, scandal, double game, hideout or crossed-out number).
