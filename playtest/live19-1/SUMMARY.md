# Live game 19-1: summary (INVALID as a test of the Forger and Loans)

**Setup:** 18 agents, hidden temperaments (cast in state.json). Wren = Madame Fane (analyst). Clue: "not Red Mara".

## Three test errors
1. **Wrong rules:** the router still handed out rules 18.6 while the engine played 19. The Archivist never saw his goal; the Banker's Loans were described as Lend; nobody was told forgeries exist. Fixed, and live-19.test.js now checks rules against engine.
2. **Context leak:** the game ran inside the repo, so agents got the project CLAUDE.md (design history, "Fane = fixed Wren"). From 19-2 on, games run outside the repo.
3. **Pim was dropped by a router bug:** he handed in his envelope (rseal/pim.json) as round "seal" instead of 5; the router said "Accepted" and ignored it. Fixed. Under today's engine (softer radio) his envelope (Senate, wine on the General) doesn't change the ruler: Army 16, Senate 12.

## Result
Army 15, Senate 11, Palace 4. Winners: Captain, General, Colonel, Archbishop, Banker, Director. 7 of 168 single changes flip the ruler, over 6 players.
Nothing was published: Lock stopped the Speaker, the radio stopped the Editor and Vey.

## Still useful
- **Radio far too strong** (almost every debrief): one hidden action erases every publisher. Changed: only the first publication fails, no strength cost.
- **Forgeries travel:** F-85 reached 5 apps (Archivist -> Vey -> Speaker and Fane -> Editor). Getting it from two people felt like confirmation to the Speaker. Fane (analyst) put it at 35% forged and passed it on anyway.
- **Lying is free:** both liars won. The Captain promised her 2 and the gates to everybody; she wins under almost any ruler. The Director too ("three of four powers win for me").
- **Wren's Amnesty deal has no teeth:** the Speaker promised it in private and wrote something else, at no cost.
- **On rails:** the Colonel; the Whip partly. **Generosity** is useless: with 3 compatible promises every 4th is a rival.
- **Analysts deduced** the forger from the seal sheet's wording, that the Army must always promise Church lands (its menu forces it), and the debt holder from the debt's title.
