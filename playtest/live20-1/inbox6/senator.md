**You LOSE.**

# Dawn

**The President rules.**

## The count
- the President: **12** (President 1, President's partner 1, Archbishop 3, Banker 2, Mine owner 3, Director 0, Guard 2)
- the Speaker: **12** (Speaker 3, Dockworkers' leader 2, Ambassador 4, Indebted senator 1, Journalist 1, Waiter 1)
- the General: **2** (General 2, General's second 0)

- Promises written: the President: debts, treaty, church, mine; the Speaker: treaty, elections, mine; the General: treaty, debts, mine.
- Vote: 1 yes, 5 no. The President stays in office.
- Published: "The General ordered the massacre at Hollow Ford." "Karst pays the Director of the secret service."
- Arrested or knifed: General's second. Silenced: General's second.
- Karst: no attack, somebody wrote the treaty.
- The rebel leader was the Doctor, and the General's second found him.

## Winners
President, President's partner, General's second, Archbishop, Banker, Mine owner, Director, Waiter

## Every envelope
- President: {"act":"convince","promises":["debts","treaty","church"]}
- President's partner: {"act":"extra","target":"mine"}
- Speaker: {"act":"publish","target":"massacre","promises":["treaty","elections","mine"]}
- Dockworkers' leader: {"act":"publish","target":"massacre"}
- General: {"act":"plus1","promises":["treaty","debts","mine"]}
- General's second: {"act":"hunt","target":"doctor"}
- Ambassador: {"back":"s","act":"plus1"}
- Archbishop: {"back":"p","act":"plus1","vote":"no"}
- Banker: {"back":"p","act":"blackmail","vote":"no"}
- Star lawyer: {"back":"p","act":"help","target":"speaker"}
- Doctor: {"back":"s","act":"knife","target":"second"}
- Indebted senator: {"back":"s","act":"speech","vote":"yes"}
- Mine owner: {"back":"p","act":"plus2","vote":"no"}
- Journalist: {"back":"s","act":"publish","target":"payroll"}
- Director: {"back":"p","act":"arrest","target":"general"}
- Waiter: {"back":"s","act":"wine","target":"director"}

Now write your debrief: <table>/game/debrief-instructions.md
