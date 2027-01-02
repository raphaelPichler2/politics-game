# App playtest 2 (16 agents, all fixes from playtest 1, 2026-12-31)

Port 8095, 16 guests (2 Liars: Mira = Journalist, Bruno = Mine owner; 2 Analysts: Vera = Speaker, Otto = Waiter). Noon pressed. All 16 envelopes valid at closing.

## Result
Speaker's camp rules, **10** (President 8, General 9). Rebels: only the Doctor (head, no team), number 12: no hit. Karst stays home (two leaders wrote the treaty).

- Night: President arrests the Banker, Director arrests the Ambassador, Doctor knifes the right hand, General silences the Docker, Archbishop silences the Speaker (her illness charge fails), Waiter doubles the General (6), Docker taxes the Banker (whose +3 was arrested anyway), Ambassador trades +2 to the Docker.
- Senate: 4 Yes (Speaker, Senator's speech x3) vs 2 No: President deposed, Guard 3 to the Speaker. Decisive.
- The Ambassador backed the Speaker while the President also wrote the treaty: -2 for not turning up.

## Bugs fixed after this game
| Found | Fix |
|---|---|
| Invalid values stayed in the saved envelope (5 agents) | `clean()` drops invalid or no-longer-shown fields on save |
| Journalist card mentions the Singer at 16 guests; Doctor card mentions the Censor | lines about roles not in the cast are left out (cards and tips) |
| Journalist's +1 for an accusation lost when she backs the rebels | counts as her gift (`gift` field shown for `publish`); `pressGift` in NUM |
| Mixed labels "Präsident Paul" / "Lena, der Stellvertreter" | one form: "Name (Rolle)" |
| "Ein Gast" on protect/heal although self is not allowed | "Ein anderer Gast" |
| Rebel text "auf das Lager, das er nennt" (outdated) | "auf sein Team" |
| Waiter's story ("Geld von Karst") leads to the wrong charge | names the charge "Verrat" |
| Archbishop's walk-out rule only in the rules | on his card |
| Gold frame without legend | "Gold umrandet: weißt nur du." |
| Director's reason "du hütest seine Geheimnisse" hints at a secret | "du schützt ihn seit Jahren" |
| Waiter tip did not say it starts at noon | "Ab Mittag: …" |
| Rules: "Zweiter", Karst sentence in the Church paragraph, "Jeder Gast schreibt eine Zahl", revenge from never-promised guests unclear, Partner's extra unclear | fixed wording (no rule change) |

## Open design points (for the user)
1. **Free revenge as a weapon** (raised by 8 of 16; user answer 2026-12-31: only who backs the rebels writes a number): any guest without a place can back a leader who never wrote them and cost that leader 2 at no cost. Already wished away in game 70 ("no revenge from a guest whom the leader openly refused").
2. **Little intel inside a team**: noon knowledge is fixed by relations, not by team; several guests learned nothing about their own leader or teammates.
3. **Bodyguard groups point at the Doctor** (she is in both groups, printed in the public rules even at 16).
4. **Docker's tax text** tells everyone who knows the Docker that the Banker can give herself +3.
5. Defend + Double: the General can count (3+4)x2 = 14 if Karst attacks.
6. Payload of every save is the whole /me (55-73 KB): fine on Wi-Fi, heavy on bad mobile data.
