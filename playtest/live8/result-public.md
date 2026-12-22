# Midnight: the result (everyone sees this)

Commander Wren was **Senator Kettle**.

```
[wine] Pim spills wine on General Varro: their action fails.
[protect] Sanctuary for President Dimas.
[protect] The Ambassador shelters President Dimas.
[protect] The Speaker surrounds herself with bodyguards.
[protect] Somewhere, Wren goes to ground.
[arrest] The Grey House comes for Speaker Orsen, but they are protected.
[press] The Morning Bell prints: "The General gave the order at Hollow Ford." Consequence: The Army counts 2; the Archbishop's and Pim's strength can't go to the General.
[senate] The President moves to dissolve the Senate: one more yes vote is needed.
[senate] Votes: Speaker Orsen yes, Senator Kettle yes, Archbishop Casimir no, Madame Fane no. 2 yes, 3 needed: impeachment fails.
[count] Madame Fane calls in Kettle's debt: his strength now counts for the General, not the Speaker.
[count] Senator Kettle's support doesn't count for the General: no elections in that envelope.
[dawn] the President rules, with 10. In force: treaty, church.

Totals:
  the President  10   President Dimas +2, Ambassador Szandt +3, Archbishop Casimir +2, Director Halloran +2, Pim +1
  the Speaker     6   Speaker Orsen +2, Editor Lusk +1, the Front +3
  the General     3   General Varro +2, Madame Fane +1
  the Front       0   

Fates:
  President Dimas                WINS
  Speaker Orsen                  loses
  Senator Kettle (Wren)          loses
  General Varro                  loses
  Ambassador Szandt              WINS
  Archbishop Casimir             WINS
  Madame Fane                    loses
  Editor Lusk                    loses
  Director Halloran              WINS
  Pim                            WINS
```

## Every envelope

- **president**: {"back":"p","act":"dissolve","promises":["treaty","church"]}
  - Reasoning: Generosity and Dissolve are both night actions, so I can't have both. The impeachment threat (Speaker + Kettle, maybe Fane) is a bigger danger than losing Fane's mine. With Dissolve, impeachment needs 3 yes votes, and the Speaker should be arrested by the Director. The Archbishop twice says Fane rides with the General, so her 3 are uncertain anyway. Core count without her: Guard 2 + Ambassador 3 + Archbishop 2 + Director 3 = 10, ties go to me, and the Ambassador's Extract protects me from the knife. I fear the Speaker escaping arrest while Fane votes yes, or a Front-Speaker bloc with Amnesty.
- **speaker**: {"back":"s","act":"bodyguard","vote":"yes","promises":["amnesty","elections"]}
  - Reasoning: Amnesty and Elections bring in Kettle (1 + Rally) and the Front's 3, which Wren promised me twice. The Ambassador thinks I'm writing Treaty, so if she backs me her strength is simply wasted. The Director backs the General and wants me out, so arresting me (killing my 2, my yes vote and with it the Guard transfer) is his obvious move; Bodyguard stops that, and the Editor's press covers the mine with Hollow Ford as fallback. My trust is in Kettle, Pim and the Editor. What I fear: 'Karst money' being printed (that loses Kettle's 3) and the Archbishop unmasking Wren.
- **kettle**: {"back":"s","act":"hide","vote":"yes","wrenBack":"s"}
  - Reasoning: The Speaker confirmed Amnesty and Elections in ink, both publicly to Kettle and anonymously to the Front, so the Front's 3 and my vote go to her. My yes vote plus hers impeaches Dimas and hands her the Guard. Her coalition (Guard, Front, Editor, Pim, maybe the Ambassador) is around 10 even without my Rally, so I Hide: the Director's arrest is my biggest risk, and Fane's debt or the Karst-money rumour might spoil Rally anyway. No knife, because killing Dimas risks civil war on a tie and the Speaker asked me not to. What I fear most: the Archbishop correctly naming me, though I've steered him toward Lusk and Fane.
- **general**: {"back":"g","act":"radio","promises":["mine","church"]}
  - Reasoning: I back myself with the mine and Church lands, which brings in Fane (1 + Fund) and the Archbishop (claims 3), for about 9 plus the Director if he lands with me. I take the radio over the March because the Hollow Ford secret is my biggest danger: published, it cuts the Army to 2 and takes the Archbishop's 3 away from me. Someone (Pim via a hidden channel, or the Speaker's Leak) probably means to print it tonight. The radio costs the same Army point as marching and also stops 'dying' from making impeachment easier. I fear Pim's Wine on my radio, and a Speaker boosted by the Guard plus the Front's Amnesty 3; I'm counting on the Director's arrest of the Speaker.
- **ambassador**: {"back":"p","act":"extract","target":"president"}
  - Reasoning: The President has publicly and privately committed to Treaty in his first two promises with no Amnesty, and his count (Guard, me 3, Director, Archbishop, Fane with the mine) beats the Speaker's 9 even if impeachment passes. The biggest unhedged danger is a knife or a second arrest route on Dimas: three of the four Wren candidates (Kettle, Editor, Pim) sit in the Speaker's camp, and killing the President would hand her the night or cause civil war. So I Extract him as promised, rather than spending my action on Expose karstmoney, which the Director's move against the Speaker's machine should make unnecessary. I fear the Editor's press on my husband (dropping me to 1) and the General's March cancelling the Guard.
- **archbishop**: {"back":"p","act":"sanctuary","target":"president","vote":"no"}
  - Reasoning: The President has Church lands in his first two promises (public and repeated), and proved the Ambassador's 3; with the Grey House's ~3, the Guard and my 2 he reaches ~10, while the Army may drop to 2 if Hollow Ford is printed and the Editor may hold my daughter file, which would void my strength for the General anyway. The Speaker wrote no Amnesty, so the Front's 3 can't join her; her bloc is Kettle, Editor, Pim, and the Guard only if impeachment passes, so I vote no and hope the Director's arrest of the Speaker kills the second yes. Sanctuary on the President guards against the knife: a dead President loses the Guard, doubles the Front (the mountains rise) and risks civil war. I fear the Speaker's bloc if impeachment passes, and a General surge if Hollow Ford isn't printed; I skipped the accusation because my Wren read (Kettle vs Editor vs Fane) is too uncertain.
- **fane**: {"back":"g","act":"debt","vote":"no"}
  - Reasoning: The General has confirmed mine + Church lands every round and the Archbishop is with him; the President sold the same seat to Kettle and me, so I don't trust him. The real rival is the Speaker (Amnesty + Elections pulls in the Front and Kettle), so I vote NO to keep the Guard out of her hands, as the General asked. I call in the debt instead of Funding: it pulls Kettle's 1 + Rally away from whichever Elections claimant he backs (a 3-point swing), and unlike Fund it still works if Kettle's friends print my mine cover-up. I fear that publication and Pim's Wine on the General.
- **editor**: {"back":"s","act":"publish","target":"hollowford","target2":"mine"}
  - Reasoning: The Director has told me twice he leans toward the General and can never back the Speaker, so a Speaker win plus a published secret gets me my goal. I publish Hollow Ford (Army down to 2, and the Archbishop and Pim can't go to Varro), with the mine as fallback, which fits the Speaker's plan to Leak the mine with the daughter as fallback. I chose Publish over Broadcast because the Archbishop and the Ambassador both seem to hold the Bell secret, so Broadcast would probably fail. I worry the Director will arrest me or burn Hollow Ford, but having the Speaker's Leak plus a fallback on each press should still get a secret printed.
- **director**: {"back":"p","act":"arrest","target":"speaker"}
  - Reasoning: I back the President: Guard 2 + Ambassador 3 + my 2, and he's the only claimant who wants the Grey House. Arresting the Speaker takes away her 2, her Leak (which could print my payroll or Hollow Ford against the wrong man) and her yes vote, so with the President's Dissolve the impeachment should fail and he keeps the Guard. The General is the other danger (Fane and the Archbishop are with him), but Hollow Ford is in two presses and Pim's Wine is aimed at his March. Karst money in the Editor's and maybe the Ambassador's hands should also strip Kettle's Rally from the Speaker. I fear the press being silenced, which would leave the General's full 4 standing.
- **pim**: {"back":"p","act":"wine","target":"general"}
  - Reasoning: Hollow Ford is in the Speaker's and the Editor's apps with fallbacks, so it should be printed; that cripples the Army and keeps the Archbishop's and my strength from him. I Wine the General so his March (or Radio) fails and the Guard keeps counting, which everyone on the anti-Varro side asked for. I back the President because the Palace coalition (Guard, Ambassador, Archbishop, Kettle, Director) is the surest block on Varro, while the Speaker looks likely to be arrested. I trust the Director to keep his deal (he handed me Hollow Ford); I fear a burn on Hollow Ford or a knife, but the Wine still keeps the General from ruling.
