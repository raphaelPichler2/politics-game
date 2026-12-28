**You LOSE.**

# Dawn

**The Speaker rules.**

## The count
- the President: **7** (President 1, President's partner 1, Banker 2, Mine owner 3, Director 0)
- the Speaker: **12** (Speaker 2, Dockworkers' leader 4, Doctor 2, Journalist 1, Waiter 1, Guard 2)
- the General: **11** (General 5, General's second 2, Ambassador 4)

- Promises written: the President: treaty, debts, mine, church; the Speaker: treaty, mine, pardon; the General: treaty, debts, mine.
- Votes: Speaker: yes; Indebted senator: yes; Mine owner: no; Archbishop: yes; one more yes, because everybody knows the President is dying; one more no, a senator the President won over.
- Vote result: 4 yes, 2 no. The President is removed.
- Published: "The President is dying." "Karst pays the Director of the secret service."
- Arrested or knifed: nobody. Silenced: nobody.
- Karst: no attack, somebody wrote the treaty.
- The rebel leader was the Doctor.

## Winners
Speaker, Dockworkers' leader, Doctor, Journalist

## Every envelope
- President: {"act":"convince","promises":["treaty","debts","mine"]}
- President's partner: {"act":"extra","target":"church"}
- Speaker: {"act":"publish","target":"dying","promises":["treaty","mine","pardon"]}
- Dockworkers' leader: {"act":"plus1"}
- General: {"act":"plus1","promises":["treaty","debts","mine"]}
- General's second: {"act":"protect","target":"general"}
- Ambassador: {"back":"g","act":"plus1"}
- Archbishop: {"back":"s","act":"plus1","vote":"yes"}
- Banker: {"back":"p","act":"plus2"}
- Star lawyer: {"back":"p","act":"help","target":"docker"}
- Doctor: {"back":"s","act":"knife","target":"general"}
- Indebted senator: {"back":"s","act":"plus1","vote":"yes"}
- Mine owner: {"back":"p","act":"plus2","vote":"no"}
- Journalist: {"back":"s","act":"publish","target":"payroll"}
- Director: {"back":"p","act":"arrest","target":"general"}
- Waiter: {"back":"s","act":"wine","target":"banker"}

Now write your debrief: <table>/game/debrief-instructions.md
