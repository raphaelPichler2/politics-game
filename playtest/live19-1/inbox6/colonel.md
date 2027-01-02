```
[absent] Pim stays home: counts for nobody.
[protect] Sanctuary for General Varro.
[protect] The Ambassador shelters Senator Kettle.
[protect] The Guard holds the gates for President Dimas.
[press] The Speaker leaks… but the archive is locked for Speaker Orsen. Nothing goes out.
[press] The Morning Bell prints… but the Army holds the radio. Nothing goes out.
[press] A rumour sweeps the ballroom… but the Army holds the radio. Nothing goes out.
[senate] The Whip leans on Madame Fane: their vote follows hers.
[senate] The President moves to dissolve the Senate: one more yes vote is needed.
[senate] Votes: Speaker Orsen no, Senator Marsh (Whip) no, Archbishop Casimir no, Senator Kettle yes, Madame Fane no. 1 yes, 4 needed: impeachment fails.
[count] The bank lends to General Varro, Colonel Adler, Archbishop Casimir: each counts +1.
[count] Madame Fane calls in Kettle's debt: he counts for the Speaker, whatever was promised.
[dawn] the Army rules (General Varro), with 15. In force: church, debts, mine.

Totals:
  the President   4   President Dimas +1, Editor Lusk +1, Brother Anselm +1, Archivist Quill +1, Miracle +2, the dockers' strike -2
  the Speaker    11   Speaker Orsen +2, Senator Marsh (Whip) +1, Ambassador Szandt +3, Senator Kettle +1, Red Mara +2, Rally +2
  the Army       15   Captain Brand +2, loan to General Varro +1, General Varro +2, loan to Colonel Adler +1, Colonel Adler +2, loan to Archbishop Casimir +1, Archbishop Casimir +2, Banker Moll +2, Director Halloran +2
  the Front       0   

Fates:
  President Dimas                  loses
  Captain Brand                    WINS
  Speaker Orsen                    loses
  Senator Marsh (Whip)             loses
  General Varro                    WINS
  Colonel Adler                    WINS
  Ambassador Szandt                loses
  Archbishop Casimir               WINS
  Senator Kettle                   loses
  Madame Fane (Wren)               loses
  Banker Moll                      WINS
  Red Mara                         loses
  Director Halloran                WINS
  Editor Lusk                      loses
  Brother Anselm                   loses
  Archivist Quill                  loses
  Vey the spy master               loses
```

Never sealed (treated as absent): pim

## The forgeries (x1, x2, x3 below)
- **F-85**: "General's signed order to abandon Hollow Ford". If published: The General's strength counts for nobody. In the apps of: Speaker Orsen, Madame Fane, Editor Lusk, Archivist Quill, Vey the spy master
- **F-62**: "Grey House payments to the Front". If published: The Director's strength counts for nobody. In the apps of: Editor Lusk, Archivist Quill
- **F-68**: "Colonel's secret pact with the mountain Front". If published: The Colonel's strength counts for nobody. In the apps of: Brother Anselm, Archivist Quill

## Everyone's envelope
- President Dimas: {"back":"p","act":"dissolve","promises":["treaty","mine","debts"]}
- Captain Brand: {"back":"g","act":"hold","target":"president"}
- Speaker Orsen: {"back":"s","act":"leak","target":"bankkarst","target2":"payroll","vote":"no","promises":["treaty","elections","wages"]}
- Senator Marsh (Whip): {"back":"s","act":"whip","target":"fane","vote":"no"}
- General Varro: {"back":"g","act":"radio","promises":["church","debts","mine"]}
- Colonel Adler: {"back":"g","act":"holdline"}
- Ambassador Szandt: {"back":"s","act":"extract","target":"kettle"}
- Archbishop Casimir: {"back":"g","act":"sanctuary","target":"general","vote":"no"}
- Senator Kettle: {"back":"s","act":"rally","vote":"yes"}
- Madame Fane: {"back":"s","act":"debt","vote":"yes","wrenBack":"s"}
- Banker Moll: {"back":"g","act":"loans","targets":["general","colonel","archbishop"]}
- Red Mara: {"back":"s","act":"strike","target":"p"}
- Director Halloran: {"back":"g","act":"burn","target":"payroll"}
- Editor Lusk: {"back":"p","act":"publish","target":"hollowford","target2":"bankkarst","wrenBack":null}
- Brother Anselm: {"back":"p","act":"miracle"}
- Archivist Quill: {"back":"p","act":"lock","target":"speaker"}
- Vey the spy master: {"back":"s","act":"rumour","target":"strikefund","target2":"payroll"}
