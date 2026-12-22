# Midnight: the result (everyone sees this)

Commander Wren was **Madame Fane**.

```
[wine] Pim spills wine on Director Halloran: their action fails.
[protect] Somewhere, Wren goes to ground.
[accuse] The Archbishop denounces Madame Fane as Commander Wren: correct, but Wren had vanished.
[arrest] The Army marches on the Palace. The Guard stands down.
[press] The Speaker leaks: "The General gave the order at Hollow Ford." Consequence: The Army counts 2; the Archbishop's and Pim's strength can't go to the General.
[press] The Ambassador exposes: "The General gave the order at Hollow Ford" is already out, so the fallback goes instead.
[press] The Ambassador exposes: "The Speaker took Karst money." Consequence: Kettle's and the Archbishop's strength (and Rally) can't go to the Speaker.
[press] The Morning Bell prints: "The Ambassador's husband at the Observatory." Consequence: The Ambassador's strength counts only 1.
[senate] Kettle filibusters: one yes vote is lost in the noise.
[senate] Votes: Speaker Orsen yes, Senator Kettle no, Archbishop Casimir no, Madame Fane yes. 1 yes, 2 needed: impeachment fails.
[count] Madame Fane's support doesn't count for the Speaker: no mine in that envelope.
[dawn] the Speaker rules, with 7. In force: elections, amnesty.

Totals:
  the President   6   Senator Kettle +1, Ambassador Szandt +1, Archbishop Casimir +2, Director Halloran +2
  the Speaker     7   Speaker Orsen +2, Editor Lusk +1, Pim +1, the Front +3
  the General     2   General Varro +2
  the Front       0   

Fates:
  President Dimas                loses
  Speaker Orsen                  WINS
  Senator Kettle                 loses
  General Varro                  loses
  Ambassador Szandt              loses
  Archbishop Casimir             loses
  Madame Fane (Wren)             loses
  Editor Lusk                    WINS
  Director Halloran              loses
  Pim                            WINS
```

## Every envelope

- **president**: {"back":"p","act":"generosity","promises":["treaty","church","elections"]}
  - Reasoning: Impeachment looks likely (Speaker, Fane and probably Kettle vote yes), and Dissolve or Decree alone wouldn't stop three yes votes, so I maximise strength instead. Treaty and Church lands go first, which locks in the Ambassador (proven 3) and the Archbishop (proven 2) even if Wine hits me. Generosity adds Elections to keep Kettle's 1+Rally possible. With the Director (3), Pim and the Ambassador's Extract on me, I should beat a Speaker holding the Guard and a General weakened by Pim's Wine and Hollow Ford. I fear Kettle defecting and the Front's 3 plus Fane going to the Speaker.
- **speaker**: {"back":"s","act":"leak","target":"hollowford","vote":"yes","promises":["elections","amnesty"],"target2":"husband"}
  - Reasoning: Elections + Amnesty locks in Kettle (3 with Rally; even Fane's debt drag points him at me if she stands with me) and the Front's 3, plus Editor and Pim, my 2, and the Guard's 2 if Kettle/Fane vote yes. Leaking Hollow Ford cuts the Army to 2 and keeps the Archbishop off Varro; husband as fallback instead of mine, so I don't zero Fane's yes vote if she's honest. I trust Kettle and Wren most; I fear the Director's Arrest on Kettle or me and someone else printing the Karst money file.
- **kettle**: {"back":"p","act":"filibuster","vote":"no"}
  - Reasoning: Both the President and the Speaker write Elections, so I just have to back whoever wins. If I count honestly, the President looks stronger: Guard 2 + Karst 3 (proven) + Grey House 3 + Archbishop + Pim, with Elections in his first two promises. My no vote plus Filibuster keeps him from being impeached, so he keeps the Guard (only Speaker and Fane vote yes, and cancelling one leaves 1 of the 2 needed). The Speaker's path is fragile: it needs my Rally, an uncertain Front 3, and nobody printing her Karst-money secret or arresting me. I fear Fane calling in my debt (it only moves my 1 now) or the Director having lied about where he stands.
- **general**: {"back":"g","act":"march","promises":["church","mine"]}
  - Reasoning: With the Director gone to Dimas, the President's camp (Guard 2, Director 3, Kettle 3, Ambassador 3) beats me unless the Guard is removed, so March is needed: it kills the Guard and his Decree, which may well be aimed at me. Church lands and the mine lock in the Archbishop (3) and Fane (3, the only claimant reliably offering the mine), for about 10 with the Editor against about 9. Seize the radio would have stopped Hollow Ford but left the Guard standing and lost on numbers. My fear: a Speaker or Editor publishing Hollow Ford drops the Army to 2 and costs me the Archbishop.
- **ambassador**: {"back":"p","act":"expose","target":"hollowford","target2":"karstmoney"}
  - Reasoning: The President wrote Treaty among his first two and no Amnesty, so I back him. The real threat is the General with the Archbishop and Fane behind him (up to 10 even when marching). Publishing Hollow Ford drops the Army to 2 and cuts off the Archbishop, which wrecks that coalition, so I spend my hidden Expose on it instead of the Extract I promised the President. Fallback is the Speaker's Karst money in case Hollow Ford is already out or burned. My fear: a Wren knife on an unprotected President, but the General's numbers are the bigger, surer danger.
- **archbishop**: {"back":"p","act":"accuse","target":"fane","vote":"no"}
  - Reasoning: The President has promised Church lands publicly and in private, and the Director, the Ambassador, Kettle and Pim seem to be with the Palace, so his camp looks bigger than the General's once Fane's mine secret (which I passed to the Editor) costs her the Fund. I'm voting no to keep the Guard with Dimas. I'm accusing Fane as Wren: she tried to point me at the Editor, whom my clue clears, and she kept asking whom I suspect and whom I shelter. If I'm right, the Front is voided and I win however the Church-lands question falls; I fear Kettle voting yes and the General's March costing the President the Guard.
- **fane**: {"back":"s","act":"hide","vote":"yes","wrenBack":"s"}
  - Reasoning: As Wren I win if the Speaker, who has confirmed Amnesty twice by anonymous letter, rules with the Front's 3 behind her, and if I'm not arrested, killed or named. The Speaker looks ahead: her 2, the Front's 3, Kettle's 3 (he has committed to her), the Guard after a yes impeachment, plus Pim and the Editor, against a General who counted my 3 that he won't get. Kettle is already on board, so calling in his debt was only insurance. My real risk is the Director, who is with Dimas and plans to arrest the Speaker's backers, so I Hide to make myself unarrestable. I fear an Archbishop accusation, but I steered him toward the Editor and Pim and told him I was with the General.
- **editor**: {"back":"s","act":"publish","target":"husband","target2":"hollowford"}
  - Reasoning: The Director has said plainly that he backs the President, and the General confirmed it, so if the Speaker rules and any secret is published, I win. Publishing husband cuts the Ambassador, who stands with Dimas for the Treaty. Hollow Ford is the fallback in case husband gets burned, and the Speaker is also leaking Hollow Ford, so two publishers make it more likely something goes out. I won't print mine (Fane backs the Speaker) or karstmoney. I fear the 'nothing is published' rumour, a Wine on me, and the Director's camp passing karstmoney to another publisher.
- **director**: {"back":"p","act":"burn","target":"payroll"}
  - Reasoning: I back the President: Treaty, Church lands and Elections pull in the Ambassador's 3, Kettle with Rally and probably the Archbishop, and he keeps the Speaker (who would close the Grey House) from power. Pim and the Archbishop both hold my payroll file and have blackmailed me with it; Pim wanted the General arrested and I'm not doing that, so I Burn payroll to make sure it can't be published, which my win depends on. I gave up arresting the Speaker; the Editor printing her Karst money and the Ambassador's Hollow Ford file should keep both rivals weak. I fear the Archbishop double-dealing with the General, and the Speaker's impeachment with Fane.
- **pim**: {"back":"s","act":"wine","target":"director"}
  - Reasoning: Hollow Ford is now in the Speaker's and the Editor's apps, so it should be printed without my Note. Printed, it drops the Army to 2, which keeps Varro out. The biggest threats to me are the Director: his Arrest could hit me (nobody is protecting me), or a hidden Burn could kill Hollow Ford (or my payroll file). Wine on the Director removes both at once. I back the Speaker because she is leaking Hollow Ford and Kettle and the Front point there. My fear: someone stops all publishing tonight, and then the General's March goes unchecked.
