# Live game 18-1: result

Absent: General Varro, Archbishop Casimir. Wren: Red Mara.

```
[absent] General Varro stays home: counts for the Army.
[absent] Archbishop Casimir stays home: counts for the Army.
[wine] Pim spills wine on Director Halloran: their action fails.
[protect] The Ambassador shelters Speaker Orsen.
[protect] The Guard holds the gates for President Dimas.
[knife] Senator Kettle is killed. Nobody saw who did it.
[press] The Speaker leaks: "The President is dying." Consequence: Impeachment needs one yes vote fewer.
[press] The Morning Bell prints: "The mine collapse cover-up." Consequence: Fane's strength, Fund and vote count 0.
[press] A rumour sweeps the ballroom: "The Army gave the order at Hollow Ford." Consequence: The General and the Colonel count 1 each; the Archbishop's and Pim's strength can't go to the Army.
[senate] The Whip demands a recount: tricks with the vote don't count.
[senate] Votes: Speaker Orsen yes, Senator Marsh (Whip) yes, Archbishop Casimir absent, Senator Kettle absent, Madame Fane absent. 2 yes, 2 needed: THE PRESIDENT IS IMPEACHED (the Guard goes to the Speaker).
[dawn] the Speaker rules (Speaker Orsen), with 11. In force: treaty, elections, wages.

Totals:
  the President   9   President Dimas +1, Banker Moll +2, Director Halloran +2, Lady Ysolde +2, Recognise +2
  the Speaker    11   Captain Brand +2, Speaker Orsen +2, Senator Marsh (Whip) +1, Editor Lusk +1, Pim +1, Brother Anselm +1, Miracle +3
  the Army        3   General Varro +1, Colonel Adler +2
  the Front       0   

Fates:
  President Dimas                  loses
  Captain Brand                    loses
  Speaker Orsen                    WINS
  Senator Marsh (Whip)             WINS
  Colonel Adler                    loses
  Ambassador Szandt                WINS
  Senator Kettle                   loses
  Madame Fane                      loses
  Banker Moll                      loses
  Red Mara (Wren)                  loses
  Director Halloran                loses
  Editor Lusk                      WINS
  Pim                              WINS
  Brother Anselm                   WINS
  Lady Ysolde                      loses
  Vey the spy master               WINS
```

## Envelopes

### president
`{"back":"p","act":"dissolve","promises":["north","debts","mine"]}`

Impeachment is the only thing that beats me: it takes the Guard's 2 to Orsen. The Director warns that the Editor may print that I'm dying (one yes vote fewer needed), so Dissolve puts the bar back to 3, and the Director's arrest on the Whip should leave only Orsen and Kettle voting yes. I trust Ysolde, the Banker, Fane, the Captain and the Director, who all confirmed p, which gives me 16 minus a likely Red Mara strike. Wren's Amnesty offer would cost me Dissolve and could be wined, so I bluffed and skipped it. What I fear: Kettle's and the Whip's votes both surviving, and a Leak voiding the Banker.

### captain
`{"back":"p","act":"hold","target":"president"}`

The Palace bloc (Ysolde, Banker, Fane, Director, Guard) should outweigh the Senate. The Director arrests the Whip, so impeachment should stall at 2 votes, and the Palace wins ties anyway. If Vey or the Editor prints the Speaker's Karst-money file, Kettle's 3 can't count for the Senate. I hold the gates on Dimas because my win needs him un-arrested and alive. I never touch opengates. My fear is a rosters leak zeroing my 2, or the bank's 4 vanishing, which would make it close.

### speaker
`{"back":"s","act":"leak","target":"dying","target2":"bankkarst","vote":"yes","promises":["treaty","elections","wages"]}`

Treaty, Elections and Wages lock in the Ambassador, Kettle and Red Mara, and leaving out Amnesty keeps Marsh and Karst with me. I leak 'dying' because impeachment carries the 4-point Guard swing: it protects the vote against Dimas's possible Dissolve or an arrest of Kettle, and if the Editor prints it first my fallback hits the bank's 4. The Editor has promised to print 'mine' (-3 for the Palace) and the Ambassador is Extracting me, so I don't need Bodyguard. I trust Marsh, Kettle, Szandt, Mara, Pim and Anselm. I'm afraid of the Karst-money file reaching a publisher, and of the Director's arrest.

### whip
`{"back":"s","act":"recount","vote":"yes"}`

I back the Senate and vote YES: if Dimas is impeached I win with whoever rules as long as I back them, and Orsen's public list has no Amnesty. Orsen, Kettle and I make three yes votes, so the real danger is Dimas dissolving the Senate (raising the bar to 4 with Fane voting no) or a filibuster, and Recount cancels both. Whip on Kettle only helps if he wavers, and it fails if someone publishes my forged votes, so I keep Recount, which is hidden and harder to stop. I trust Kettle and Orsen; I'm wary of Fane's debt trick and of the Captain's drawer.

### colonel
`{"back":"g","act":"holdline","promises":["church","debts","mine"]}`

I only win if the Army rules, so I back g whatever the odds. Church lands locks in the absent Archbishop's 2 (the Palace and Senate don't offer it), and Debts plus the mine keep the door open if the Banker or Fane turn on a Palace stripped of its Guard by impeachment. Hold the line protects my 2 if the Director prints Hollow Ford. I fear the Palace wins on the tie rule with Ysolde, the bank and the mine, and that Fane has already gone to Dimas.

### ambassador
`{"back":"s","act":"extract","target":"speaker"}`

The Speaker publicly wrote Treaty, Elections, Wages with no Amnesty, while the Palace publicly wrote the Northern pact, which rules out my Treaty there. The Senate is my only path. Both the Speaker and Kettle asked for Extract. I protect the Speaker because she carries the claim, holds 2 strength and a yes vote, and I promised her; losing Kettle costs less than losing the claimant. I fear the Director's arrest landing on Kettle and sinking impeachment, and a leak of my husband secret cutting me to 1.

### kettle
`{"back":"s","act":"rally","vote":"yes"}`

The Speaker publicly wrote Elections, so the Senate is my winning table. The Whip, Ambassador, Red Mara and Anselm are all backing s, which makes it the strongest coalition. Rally adds +2 there, and my yes vote, with Orsen's and Marsh's, impeaches Dimas and moves the Guard's 2 to the Speaker. Filibuster would only hurt my own side. I fear the Director arresting me and someone printing my debt, which would kill the Rally. I've asked Szandt to Extract me and spread the mine file to three publishers to knock out Fane.

### fane
`{"back":"p","act":"debt","target":"kettle","vote":"no"}`

The President published the mine in his envelope, and the Senate chose Elections, so the Palace is my only path. Calling in Kettle's debt beats Funding: it moves Kettle's 1 plus his Rally +2 from the Senate to the Palace, a 6-point swing instead of +2. I vote NO so impeachment stalls if the Director arrests the Whip. I trust Dimas, the Captain and Ysolde (who holds my weakness and promised to keep it buried); I fear the Editor printing the debt file, which would kill Kettle's Rally, or someone publishing my mine secret.

### banker
`{"back":"p","act":"foreclose","target":"ambassador"}`

Dimas published Debts, the Northern pact and the mine, so the Palace is my only real payer; the Army also offers Debts but has less behind it, and Mara is striking the Army. Impeachment looks likely (Speaker, Whip, Kettle), and then the Palace is about 12 to the Senate's 13 with Karst's 3, so foreclosing the Ambassador (the Senate never promised Debts) swings it 3 points, more than Lend's 2. Foreclose also still works if the Speaker leaks my bank's Karst file, which would void my strength and Lend. I trust Dimas and Ysolde; I fear the Leak and a Senate surge from the Guard's 2.

### union (Wren)
`{"back":"p","act":"knife","target":"kettle","wrenBack":"p"}`

I am Wren. The Speaker refused Amnesty, but Dimas agreed in secret to write it with Generosity, so the Front's 3 go to the Palace. Red Mara backs p as well, where her 2 count for nobody, which takes 2 away from the Senate. I knife Kettle: that removes his 1 + Rally 2 and his yes vote on impeachment, so the Guard should stay with the Palace. I fear Pim wining the President's Generosity, Kettle being protected, or someone naming Wren, since nobody seemed to suspect Red Mara.

### director
`{"back":"p","act":"arrest","target":"whip"}`

The Palace is my only safe home: I lose if the Speaker rules, and the Army can't match the Palace bloc (Guard, Ysolde, Banker, Fane, me). Arresting the Whip leaves only the Speaker and Kettle voting yes, and she can't whip Fane's vote into a third, so the impeachment fails and the Guard stays with Dimas. The President, Captain and Ysolde all asked for this target. Pim has kept the payroll file quiet all day, so I spend my action on the arrest rather than Burn. My fear is the Speaker's Leak hitting the Banker, but the Palace should still out-count the Senate, especially if the Editor prints the Speaker's Karst money and Kettle's 3 drop out.

### editor
`{"back":"s","act":"publish","target":"mine","target2":"dying"}`

The Director backs the Palace, so I win only if the Palace loses and a secret comes out. The Senate is the only serious rival, so I back s and print the mine cover-up: Fane's strength, Fund and no vote all go to 0, costing the Palace 3. 'Dying' is my fallback, since it makes impeachment easier and sends the Guard to the Speaker. The Speaker leaking bankkarst and Vey rumouring Hollow Ford give extra paths to a published secret. I fear a radio seizure or the Director burning my file. The Bell file he threatens only kills Broadcast, which I'm not using.

### pim
`{"back":"s","act":"wine","target":"director"}`

Hollow Ford is in four hands (Vey rumours it, plus the Editor, the Director and me), so my Note adds little and Wine is the better tool. The Director is the only guest who can arrest me, and he could also burn a file, so wining him protects my win, Vey's and the Editor's. It also blunts the Palace, which suits the Speaker, whom I back. With Hollow Ford out, the Colonel counts 1 and the Army can't rule. I fear a radio seizure I couldn't trace.

### prophet
`{"back":"s","act":"miracle"}`

The Senate's envelope (Treaty, Elections, Wages) can't include Church lands, so if Orsen rules, Church lands is out, the absent Archbishop loses, and I win as long as I back s. Miracle adds +3 to the Senate because Orsen didn't promise Church lands, and it stays hidden. Preach would be wasted, since nobody promised Church lands, so the Archbishop's empty chair counts for nobody anyway. I trust Orsen, Mara and Marsh, who all said in public that they're with s. I fear the Palace's 16 if Kettle's yes vote is lost or the Guard isn't taken from Dimas.

### envoy
`{"back":"p","act":"recognise"}`

The President publicly wrote the Northern pact, Debts and the mine, so the Palace is the only power that can win for me. Banker Moll and Madame Fane are locked in alongside me. I chose Recognise over the hidden Embargo: +2 for the Palace counts against every rival (Senate, Army or Front), while Embargo only weakens the Ambassador's Senate, and I promised her non-aggression. My fears: the impeachment passing (Speaker, Whip, Kettle) and moving the Guard's 2 to the Senate, and someone publishing my northmine weakness.

### vey
`{"back":"s","act":"rumour","target":"hollowford","target2":"son"}`

My win needs two published secrets and no arrest. I rumour Hollow Ford, with son as my fallback so it doesn't collide with the Editor's mine/northmine or the Speaker's leak; three separate publishers should land at least two stories. I trust the Editor and Pim most (same goal), and the Director has promised not to arrest me. I fear a radio seizure, which would wipe out all publishing at once. I back the Senate since it looks strong and my 0 strength costs nothing.
