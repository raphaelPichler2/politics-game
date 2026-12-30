# Decisions log

Record a decision here when it's actually made, with the date and a one-line reason.

| Date | Decision | Why |
|---|---|---|
| 2026-12-21 | Project started. No mechanics decided yet | Ideation phase |
| 2026-12-21 | **Requirement:** every player has a live path to victory in every round | Avoid kingmaking by players who can't win |
| 2026-12-21 | **Rejected:** fixed length, and "2 or 3 rounds at random" | Both still have a known last round |
| 2026-12-21 | **Leaning:** random continuation roll after each round (schedule TBD) | Removes the known last round; see design-problems #2 |
| 2026-12-21 | **Leaning:** pacts as a prisoner's dilemma (Trade/Raid), oaths parked | User preference |
| 2026-12-21 | **Leaning:** several or no winners allowed, tiered outcomes | Role-play feel; widely shared wins are worth less |
| 2026-12-21 | **Leaning:** no formal alliance/pact rules. Cooperation is created through interdependence | Alliances should emerge and be breakable |
| 2026-12-21 | Universal Trade/Raid toggle replaced by role-specific dilemma actions | Fits the emergent alliances and per-role sheets |
| 2026-12-21 | **Leaning:** per-role order sheets + a small shared core | Asymmetry; players have time to learn |
| 2026-12-21 | **Draft 1:** tide stones (last digit of the sum) as the game end; sea zone 2 → 4 → 5 digits (20/40/50%) | Feels like choice, is random; tail stays above the 1/3 cooperation threshold |
| 2026-12-21 | **Draft 1:** a four-line shared rulebook; everything else on the character sheets | User wants near-rulebook-free play |
| 2026-12-21 | **Direction:** party game, ~10 players, one day, read-aloud intro, winners and losers | User feedback on draft 1 |
| 2026-12-21 | **Rejected:** battle mini-game | User: too board-gamey |
| 2026-12-21 | **Draft 2:** one sealed envelope (stand behind a power + one action + Senate vote / promises if applicable + last words) | Fewer "moves", maximum asymmetry |
| 2026-12-21 | **Exploring:** a story director with foreshadowed events; a hidden tide clock as the game end | Fun surprises, still feels fair |
| 2026-12-21 | **Working rules: v6** (`11-winter-ball-v6-rules.md`), arrived at through agent playtests v3→v6 | User asked for a coherent, tested design; still open to change |
| 2026-12-21 | **Working assumptions in v6** (leanings, not final): everyone seals at once; promise menus; "stood behind the ruler" for promise goals; Front's 3 need Amnesty in the envelope; 4 possible Wren covers | Each fixes a problem found in testing (see the change tables) |
| 2026-12-22 | **Keep "day = learn and talk, night = act":** reactive actions (protection, Burn, Dissolve) stay in the sealed envelope; no general move of actions to the day | User agreed after pros/cons (`14-skill-and-coalitions.md`): guessing and bluffs are features, the midnight reveal is the climax. "Optional early commitment" stays an experiment |
| 2026-12-22 | **App use minimal during the day:** the app mainly delivers information (possibly in dispatches); at most a few taps (day abilities), plus the envelope | User doesn't want constant input in the app at the party |
| 2026-12-22 | **v7 = a clean overhaul, step by step** (1 player experience, 2 skeleton, 3 relationship web, 4 information, 5 actions, 6 secrets, 7 numbers, 8 agent playtest, 9 materials); much carries over from v6.1; user signs off each step | Patching v6 was getting messy |
| 2026-12-22 | **Progress is shown in the HTML blueprint** (`drafts/v7-blueprint.html`), not in terminal text | User preference |
| 2026-12-22 | **Direction (user): intro + app.** The intro gives the general idea; the app repeats all public information in more detail (rules, one tab per guest) and marks with "!" the guests you hold extra information about | So players can look things up instead of being flooded at the start |
| 2026-12-22 | **Conditional strength for the three main claimants:** a supporter's strength only counts for the President, Speaker or General if that claimant wrote the supporter's promise (Karst and the Front: later) | User: no point in amassing everyone; a supporter who is 3rd in line knows they'll be dropped |
| 2026-12-22 | **Generous public start:** open goals, promise menus, some strengths (at least the General's), one public action per character (the obvious capability, e.g. the President's Generosity), impeachment rules and the Speaker's wish to impeach. The intro encourages talking about it | Gets talk rolling; the main reasons to talk are deals and blackmail |
| 2026-12-22 | **Step 2 focus:** work out the three main claimants (President, Speaker, General) first, then the rest | User |
| 2026-12-22 | **Dissolve: hidden and weaker.** No longer cancels the vote; it counts against it. Working reading (to confirm): impeachment needs one more yes (4 instead of 3, 3 instead of 2 if "dying" is out), so a unanimous Senate still passes | User |
| 2026-12-22 | **Free agents** (Director, Editor, Pim) count wherever they back; they use their support as leverage for something else | User: otherwise it makes no sense |
| 2026-12-22 | **The General wants the throne:** three claimants, three camps from the start | User: a triangle, not two clear opponents |
| 2026-12-22 | **Senate votes are free:** a senator votes independently of whom they back | User |
| 2026-12-22 | **Direction (user): the Editor and the Director are enemies.** The Editor doesn't want the Director's side to win (the press against the secret police). Exact goal wording still to choose | Lore fits; gives the Editor a side (fewer kingmaker moments) and spreads the free agents |
| 2026-12-22 | **Direction (user): impeachment should be fairly likely** (the General also wants the President weakened; the dying secret should be able to come out). The Speaker's lack of access to the Ambassador must be balanced | User, after the walkthrough |
| 2026-12-22 | **Kingmaking refined:** kingmaking is fine as long as it isn't *conscious*. A player who, without knowing the envelopes, still thinks their own plan can win may decide the outcome | User: "kingmaking is fine as long as it isn't deliberate" |
| 2026-12-22 | **Working assumption: soft impeachment.** An impeached President loses his Guard (−2, which goes to the Speaker) but can still rule | User's understanding/wish; replaces "an impeached President can't rule" from v6.1 |
| 2026-12-22 | **"The President is dying" is held by the General and Pim** (not the President and the Archbishop) | User: much fairer, impeachment becomes possible |
| 2026-12-22 | **Editor goal (user):** the Director is not on the winning side, and some secret was published (by anyone). He may publish himself or get someone else to | User |
| 2026-12-22 | **User asks for autonomous work:** work out options, take the players' perspectives, deliver a worked-out presentation (how it looks, why, how it feels, what stays open, what can be dropped) | → `drafts/v7-proposal.html` |
| 2026-12-22 | **Wren is fixed in advance** (the designer picks which cover is Wren; players are only told "Wren is one of the guests"). Which cover: to be chosen by balancing (live 3–6 tested Kettle, Fane, Editor, Pim once each) | User: the game is played once anyway, so a fixed Wren gives more control over balancing |
| 2026-12-22 | **Player count: up to 18** (16–18), and **up to 2 players may cancel at the last minute**; the game must survive that. With 18, nobody can follow everyone. Reuse what v7 taught us, but many more roles are needed | User |
| 2026-12-22 | **Growth direction C (mix)** for 18 players: seconds for the 3 claimants (also dropout backups), a third rival pair, one more spoiler, two wild cards. **The world may be reshaped** if it fits 18 better | User |
| 2026-12-22 | **Role handout (probably):** roles are handed out on the day; players who are 100% sure to come may get their sheets earlier. So: core roles go to sure players in advance, flex roles are dealt at the door to whoever shows up | User (tentative) |
| 2026-12-28 | **Rebels at 18 players:** the Weapons trader and the Singer become guests with promises (`arms`, `opera`), so at 18 at least two guests stay without a team. Being a rebel is a plan B; it's fine if players go home empty-handed. At 19, every leader gets one more promise (everybody could have a seat) | User |
| 2026-12-28 | **Rules must stay easy:** few if-else cases, explainable in a few sentences; the rebel rule is a side note | User |
| 2026-12-28 | **Test basis (variant rebels2):** a leader pays 2 for a broken promise, a guest pays 2 for not turning up; without a team you win at **at most 2 apart, counted without revenge** | User ("eine Runde mit -2 / -2, Rebellen per default auf 2 Abstand") |
| 2026-12-28 | **Camp strength stays a guessing game** (like sports betting); no clue about camp totals. Leaders having little reason to hunt the rebel leader is acceptable for now | User |
| 2026-12-28 | **The Waiter knows more abilities than average, not all** (7 guests; the Doctor is one of several he doesn't know) | User |
| 2026-12-28 | **Mine owner (variant rebels3):** her weapons and her choosing `r` both count; choosing `r` widens only *her own* distance by 1, her weapons widen the uprising's by 1 | User (option B plus "only for herself") |
| 2026-12-28 | **Weapons trader (draft 38):** strength 2, `arms` from all three leaders. Double game: joins a second team, counts 0 for both, wins if either rules. Delivery: +3 to a guest, he counts 0. Also +1. A small war win if Karst takes the country | User |
| 2026-12-28 | **Singer (draft 38):** strength 0; a song gives +1 to four named guests wherever they stand (rework the four if nobody wants it). Her scandal is **invented** (an affair with the President's partner): whoever publishes it counts 0 and she gets their strength; no automatic second win | User |
| 2026-12-28 | **The trader's double game and the Singer's invented scandal stay secret** (not in the public rules); the Banker knows the double game, the Journalist knows the Singer invents scandals | User |
| 2026-12-28 | **Journalist:** all three abilities need her condition (a *real* secret out tonight, no Director in her team): scoop +2, publish +1, and doubling works only then (option A). An invented scandal is no real secret | User |
| 2026-12-28 | **New characters must not shift the balance** strongly towards a camp or favour particular characters, since they may or may not be in the game | User (requirement to check) |
| 2026-12-29 | **Uprising:** succeeds at most 2 apart by default (counted without revenge), 3 with the Mine owner's weapons (was 3 / 4) | User |
| 2026-12-29 | **Ambassador exemption removed:** like everybody else she counts 2 less per leader who wrote `treaty` but whom she does not back (from version 38) | User |
| 2026-12-29 | **Uprising distance stays counted without revenge**, otherwise rebels would pull leaders down with the −2 instead of rebelling openly | User |
| 2026-12-29 | **More players (version 39):** each leader writes one more promise for every three extra guests; there must never be more seats than guests who want one. The sure bet grows with the number of players | User |
| 2026-12-29 | **Censor gets `arrest`** (instead of +2): arrest, silence, close the press. **Bodyguard: protect one guest, or guard group 1 (Dockworkers' leader, Banker, Doctor) or group 2 (General's second, Director, Doctor), or +1**; at most two of a group can share a team. The Partner keeps her ×2 | User |
| 2026-12-30 | **Version 40, rebels bet on the winner:** whoever is without a team is a rebel. The Doctor (secretly their leader, wherever she sits) names a camp and writes a number; every rebel writes a number. If that camp rules and a number is exactly its total, all rebels and the Doctor win (the Doctor wins only that way). Replaces the "camps close together" win and the uprising | User |
| 2026-12-30 | **Mine owner:** `arm` = her own rebel number, even in a team; she then also wins with the rebels. **Censor:** arrest, cross out one rebel number, +1 (no silence, no closing the press: back to the three silencers of the 18 version). **Bookmaker:** bet on his own team's exact total (+2) or on a close race, all three camps at most 2 apart (+3), or +1 | User |
| 2026-12-30 | **Version 41, the Doctor's seat decides how the rebels win:** if the Doctor sits in a team, the rebels pool their numbers: one hit makes all rebels win, **instead of** the camp if she sits in the camp she named, otherwise together with it. If the Doctor has no team, every rebel guesses alone: only those who hit win (with the ruling camp), nobody loses their win. Everybody writes the same envelope either way. **Alone, a number counts against the winner's total** (not the Doctor's camp), so a guest left out by a lie still has a chance without knowing the Doctor | User |
