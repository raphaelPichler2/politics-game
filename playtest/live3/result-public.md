# Midnight: the result (everyone sees this)

Commander Wren was **Senator Kettle**.

```
[protect] Sanctuary for President Dimas.
[protect] The Speaker surrounds herself with bodyguards.
[arrest] The Army marches on the Palace. The Guard stands down.
[press] The Ambassador exposes: "The Speaker took Karst money." Consequence: Kettle's and the Archbishop's strength (and Rally) can't go to the Speaker.
[press] An unsigned note reaches the press: "The General gave the order at Hollow Ford." Consequence: The Army counts 2; the Archbishop's and Pim's strength can't go to the General.
[press] The Morning Bell prints: "The President is dying." Consequence: Impeachment needs one yes vote fewer.
[senate] Votes: Speaker Orsen yes, Senator Kettle yes, Archbishop Casimir no, Madame Fane yes. 3 yes, 2 needed: THE PRESIDENT IS IMPEACHED (the Guard goes to the Speaker).
[count] Madame Fane calls in Kettle's debt.
[dawn] the General rules, with 11. In force: elections, amnesty.

Totals:
  the President   6   Ambassador Szandt +3, Archbishop Casimir +2, Pim +1
  the Speaker     3   Speaker Orsen +2, Editor Lusk +1
  the General    11   Senator Kettle +1, General Varro +2, Madame Fane +1, Director Halloran +2, the Front +3, Rally +2
  the Front       0   

Fates:
  President Dimas                loses
  Speaker Orsen                  loses
  Senator Kettle (Wren)          WINS
  General Varro                  WINS
  Ambassador Szandt              loses
  Archbishop Casimir             loses
  Madame Fane                    loses
  Editor Lusk                    loses
  Director Halloran              WINS
  Pim                            WINS
```

## All envelopes
- **ambassador**: {"back":"p","act":"expose","target":"karstmoney"}
- **archbishop**: {"back":"p","act":"sanctuary","target":"president","vote":"no"}
- **director**: {"back":"g","act":"burn","target":"payroll"}
- **editor**: {"back":"s","act":"publish","target":"dying"}
- **fane**: {"back":"g","act":"debt","vote":"yes"}
- **general**: {"back":"g","act":"march","promises":["elections","amnesty"]}
- **kettle**: {"back":"g","act":"rally","vote":"yes","wrenBack":"g"}
- **pim**: {"back":"p","act":"note","target":"hollowford"}
- **president**: {"back":"p","act":"generosity","promises":["treaty","church","elections"]}
- **speaker**: {"back":"s","act":"bodyguard","vote":"yes","promises":["elections","mine"]}
