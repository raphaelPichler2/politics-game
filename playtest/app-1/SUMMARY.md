# App playtest 1 (2026-12-31): 16 agents through the web app

16 agents (2 Liars, 2 Analysts) joined the app at 16 guests, talked through shared files, filled in their envelopes through the API and looked at phone screenshots. Host pressed noon 8 minutes after all had joined.

**Result:** the Speaker's camp ruled, 17 against President 7 and General 9. The illness accusation was true and the impeachment passed 4 to 2, so the Guard went to the Speaker. Winners: Speaker, Dockworkers' leader, Ambassador, Archbishop, Lawyer. Rebels: only the Doctor stayed without a team; she guessed 14, the Mine owner 15, the real total was 17.

**Found and fixed in the app:**
- The Senator's debt was public: the rules said "der verschuldete Senator" 3 times, and his speech text named the Banker. Every agent found it in minutes.
- "Verteidigung des Generals" was never explained (+4). It is now in the Karst section and in the list of known abilities, together with the President's and the Partner's extra promise.
- The rules named extra roles as if they were always there. They are now marked with the number of guests they need.
- The server accepted invalid values (other actions, your own role as a target, odd numbers, too many promises) with no reason given. It now says what is wrong ("ungültige Auswahl", "eine ganze Zahl von 0 bis 99", "1 zu viel").
- The target question listed every action in the game. Each guest now only gets questions for their own actions.
- The President could choose a promise he had already written as his extra promise.
- The gift field rule was unclear: it now says only a self-boost goes to a camp.
- Finished envelope showed a wax seal although nobody seals. It now shows "✓ Fertig ausgefüllt".
- Small fixes: third-person text for the Mine owner, known win condition renamed to "rumour", General's public strength 3 on his tile, name and role separate on a guest page, leftover English place name, a typo, the Doctor's promise in the morning text.

**Not a bug:** the cut-off right edge in screenshots is headless Chrome's minimum width (about 500 px).

**Open, for the user:**
- Treaty: under the new Karst rule leaders felt forced to write it, so the one promise used a seat in two or three camps and many guests felt teamless during the day (in the end only 1 was). The General skipped it, relying on +4 defence against Karst 8.
- Grammatical gender of role titles vs. guests' names ("Felix, die Sprecherin", "General Clara ... Er").
- The rebel head is easy to suspect: the rumour "the rebels' leader needs the strengths" plus asking for strengths.
- Seconds don't see their own leader's abilities before noon.
- "Wer nicht kommt, zahlt auch" (-2) surprised several guests.
