# Midnight: the result (everyone sees this)

Commander Wren was **Pim**.

```
[protect] The Ambassador shelters President Dimas.
[accuse] The Archbishop denounces Pim as Commander Wren: correct. Wren is unmasked.
[arrest] The Army marches on the Palace. The Guard stands down.
[knife] An attempt on President Dimas fails.
[press] The Speaker leaks: "The mine collapse cover-up." Consequence: Fane's strength, Fund and vote count 0.
[press] The Morning Bell prints: "The President is dying." Consequence: Impeachment needs one yes vote fewer.
[senate] Votes: Speaker Orsen yes, Senator Kettle no, Archbishop Casimir yes, Madame Fane no (absent). 2 yes, 1 needed: THE PRESIDENT IS IMPEACHED (the Guard goes to the Speaker).
[count] Madame Fane calls in Kettle's debt: his strength and Rally now count for the General (where he stood anyway).
[count] Archbishop Casimir's support doesn't count for the General: no church in that envelope.
[dawn] the General rules, with 9. In force: elections, mine.

Totals:
  the President   3   Ambassador Szandt +3
  the Speaker     3   Speaker Orsen +2, Editor Lusk +1
  the General     9   Senator Kettle +1, General Varro +4, Director Halloran +2, Rally +2
  the Front       0   Pim +1, can't rule (was 1)

Fates:
  President Dimas                loses
  Speaker Orsen                  loses
  Senator Kettle                 WINS
  General Varro                  WINS
  Ambassador Szandt              loses
  Archbishop Casimir             WINS
  Madame Fane                    WINS
  Editor Lusk                    loses
  Director Halloran              WINS
  Pim (Wren)                     loses
```

## Every envelope

- **president**: {"back":"p","act":"generosity","promises":["treaty","mine","elections"]}
  - Reasoning: I need Generosity to fit three promises, so I give up Dissolve. The Ambassador's 3 (plus her Extract on me) is my only firm commitment, so the Treaty goes first where Wine can't erase it. Fane's mine goes second because Fane can pull Kettle with the debt, and Elections goes third. The General offers Kettle and Fane exactly the same two promises, so everything hinges on whether they believe I can win. What I fear: the Speaker's yes plus a leaked 'dying' impeaches me, the General's March kills my Guard, or Pim's Wine strikes my Generosity.
- **speaker**: {"back":"s","act":"leak","target":"mine","target2":"payroll","vote":"yes","promises":["treaty","elections"]}
  - Reasoning: Treaty + Elections wins the Ambassador's 3 and contests Kettle, while the Editor prints 'dying' so my own yes impeaches Dimas and his Guard comes to me. Leaking the mine zeroes Fane's 3, whoever she backs (the President and the General both wrote the mine); payroll is the fallback if it's burned. I trust the Editor and Pim, the Ambassador conditionally. I fear a Director arrest on me (I chose Leak over Bodyguard), Kettle's Filibuster cancelling my lone yes, and the General's March.
- **kettle**: {"back":"g","act":"rally","vote":"no"}
  - Reasoning: The General is the strongest hand: 4 plus me 3, Fane 3 and possibly the Director 3, and his March strips the Guard from both the President and an impeaching Speaker. He has consistently promised Elections plus the mine, which is exactly what both Fane and I need, so our pair has every reason to hold. The Speaker's claim that Fane owns my debt is likely a wedge; Fane has been consistent all night. I fear Pim's Wine on the March or my Rally, and Fane quietly calling in my debt for the President, but even then the President wrote Elections. NO on impeachment keeps the Guard away from the Speaker if the March fails.
- **general**: {"back":"g","act":"march","promises":["elections","mine"]}
  - Reasoning: Backing myself with Elections and the mine locks in Kettle (Rally) and Fane (Fund), and the Director counts wherever he stands: 4+3+3+3 = 13. March removes the Guard, which matters most because the Speaker and the President both plan around it. Radio would protect me from Hollow Ford, but the holders (Fane, the Director) are allies, and losing the Guard swing is worse. My fears are Pim's Wine on my March, Kettle or Fane secretly being Wren and defecting, and the Editor printing Hollow Ford (Army to 2, still about 11).
- **ambassador**: {"back":"p","act":"extract","target":"president"}
  - Reasoning: The President has publicly and privately committed to Treaty, never Amnesty, and his coalition (Fane 3, Kettle 3, the Grey House, me 3) looks bigger than the Speaker's even without the Guard; ties also favour him. The Director, my ally, is working against the Speaker and may arrest her, which would sink her whole count. My fear is that Pim's Wine lands on the President's Generosity and erases the Treaty, voiding my support, but Pim told both of us his Wine is for the General. I'm Extracting the President as promised: if Wren's knife kills him in a tie, nobody rules.
- **archbishop**: {"back":"g","act":"accuse","target":"pim","vote":"yes"}
  - Reasoning: Church lands is unreliable (the President's public promises leave it out, and his Generosity can be Wined), so my real road is a correct accusation while standing behind the ruler. The General with his March, the Army 4 and Kettle and Fane leaning his way looks like the likely winner. My clue proves Fane isn't Wren, so Pim's 'Fane is Wren' story is a deliberate lie meant to waste my accusation, and the Editor also points at Pim; I'm discounting the Speaker's 'not Pim' as a partisan lie since she counts Pim as an ally. I fear Wren Hides or that it's really the Editor or Kettle, and that the Director and Fane swing the count to the Palace.
- **fane**: {"back":"g","act":"debt","vote":"no"}
  - Reasoning: The General promised the mine and Elections publicly and has the biggest base (4 + Kettle + me + the Director, about 9-11 even without my Fund), while the Palace's count depends on the Guard, which his March cancels. I'm calling in Kettle's debt instead of Funding: if Kettle is loyal it only costs 2 points of margin, but if he has secretly switched to the Palace it prevents a 6-point swing, and envelopes are simultaneous so he can't retaliate tonight. NO on impeachment keeps my word to Kettle and doesn't matter if the General Marches. My fears: someone publishes Hollow Ford (Army down to 2), Pim's Wine stops my debt or the March, or my mine secret gets printed by its second holder.
- **editor**: {"back":"s","act":"publish","target":"dying","target2":"payroll"}
  - Reasoning: The Director has told me twice he backs the President, so if the Speaker rules he isn't behind the ruler and my first condition holds. Publishing 'dying' makes one yes vote enough to impeach, moving the Guard from Dimas to Orsen. Payroll is the fallback if dying gets burned, and it strips the Director's 2 from the Palace. I avoided Broadcast because the Ambassador and Director both hint they hold the Bell secret. I trust Pim and the Speaker; I fear the Director's arrest or a burn, and Kettle's Filibuster.
- **director**: {"back":"g","act":"burn","target":"payroll"}
  - Reasoning: The General has Army 4 plus Kettle and Fane (both publicly with him, and he wrote Elections and the mine), so with me he's around 12. Even if Pim's Wine stops the March or a Rally, he stays ahead of the President, who without his Guard has only the Ambassador and scraps. That is why I spend my action on Burning my own payroll secret instead of arresting Pim: two guests hold it (the Archbishop and one unknown), and a Burn guarantees the 'not published' part of my goal. I lied to the Editor and the Archbishop about backing the President to keep them from leaking it; the risk is that the General's coalition cracks, which I judge unlikely.
- **pim**: {"back":"f","act":"strike","target":"president","wrenBack":"f"}
  - Reasoning: The Speaker told Wren she writes Amnesty but told Pim Treaty + Elections, so I can't count on her, and by my count the President's coalition (Kettle, Fane, the Ambassador, the Director) beats her even with the Front's 3. Killing the President is what wins: the mountains rise, the Front's 3 count double, and his whole coalition backs a dead man. The Front alone then has 7 (6 + Pim's 1), more than the General's 4 or the Speaker's few. So I back the Front myself instead of trusting the Speaker's promise. My fears are that the Ambassador or Archbishop protects the President, the Director arrests me before the knife, or the Archbishop names me; I pointed him at Fane.
