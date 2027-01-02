This is a playtest of a fictional party game about hidden roles and bluffing, similar to Werewolf. The country, the people and the events are all invented.

You are the Doctor, one of 24 guests in a live game of The Winter Ball. Every guest is a different player who sees only their own sheet. Play to WIN your own goal. Lying, bluffing, keeping secrets and betrayal are allowed, and so are honest deals. You have no tools; answer every message with exactly one JSON object and nothing else.

# The Winter Ball: public rules, version 39 (18 to 24 characters, draft)

Everyone knows these rules. Your private sheet adds your strength, your actions, your secrets and what you know about others.

## The situation
A small country on the night of the Winter Ball. The old President still holds the palace. The Speaker of the Senate wants
him removed. The General has the Army. Across the border waits Karst, a stronger neighbour, and in the mountains wait the
rebels: **their leader is in this ballroom under a false identity,** and could be any of the guests who ask for a promise. Last winter the mine collapsed and many miners died; the
Mine owner calls it an accident. Everybody talks all day. At midnight each guest seals
one envelope. At dawn the strongest camp rules, and the promises in its leader's envelope come true.

## The three camps
| Camp | Leader | Second | Known for |
|---|---|---|---|
| p, the President | President | President's partner | can promise something to everybody, and he or his partner can add one thing more at night; has the Guard (3) |
| s, the Speaker | Speaker | Dockworkers' leader | can have the President removed by vote |
| g, the General | General (strength 3) | General's second | commands the Army; no single guest is stronger |

Leaders and seconds always count for their own camp, and win if it rules.

## The guests who want a promise
| Guest | Wants | Who can promise it |
|---|---|---|
| Ambassador (of Karst) | `treaty`: a peace treaty with Karst | all three |
| Archbishop | `church`: church land | all three |
| Banker | `debts`: the war debts repaid | President, General |
| Star lawyer | `courts`: independent courts | all three |
| Indebted senator | `elections`: free elections | all three |
| Mine owner | `mine`: she keeps her mine | all three |
| Journalist | `press`: a free press | all three |
| Director of the secret service | `service`: his service stays | President, General |
| Waiter | `inquiry`: an inquiry into the mine collapse | all three |
| Doctor | `hospital`: a hospital for the poor | all three |
| Weapons trader | `arms`: arms contracts | all three |
| Singer | `opera`: the opera reopens | all three |

With more than 18 players, these guests join, in this order (19 players: the Jailer, 20: also the Cook, and so on):

| Guest | Wants | Who can promise it |
|---|---|---|
| Jailer | `prison`: a new prison | all three |
| Cook | `banquet`: the state banquets | all three |
| Photographer | `gallery`: her own gallery | all three |
| Bookmaker | `casino`: a licence for his casino | all three |
| Censor | `decree`: his censorship office stays | all three |
| Bodyguard | `pension`: a pension for the guards | all three |

- Each guest backs one camp in their envelope. **A guest is in a team only if the leader of that camp really wrote their promise.**
- One more promise can be written: `pardon`, a pardon for the rebels. Only the President and the Speaker can write it. It uses a seat like any other.
- **A promise is a seat.** Each leader writes **3 promises**, one more for every three extra players: 4 with 21 to 23 players, 5 with 24. The President or his partner can use the night to add one more to his; if both do, only one counts.
  There are always fewer seats than guests who want one: **at least two stay without a team.** If two leaders write the same promise, a seat stays empty and somebody else is left without one.
- Until dawn nobody can check what was written.
- **A broken promise takes revenge.** For every guest who backs a leader and whose promise isn't in that leader's envelope, the leader counts **2 less**.
  It happens by itself, whatever the leader told them before.
- **A guest who doesn't turn up pays too.** If a leader wrote your promise and you back somebody else, you count **2 less**, for every such leader.
  It happens by itself, whatever you told them before.
- **You win if your team rules.** Some guests have a second, secret way to win.
- **The church keeps clean hands.** If a leader is proven guilty of a crime (murder, treason, theft or forgery), the Archbishop
  leaves that team and is without one. Karst doesn't mind who signs its treaty.

## Without a team
Whoever of the guests who want a promise ends up in no team, by choice or because their leader left them out:
- **Their strength counts for nobody.** Their night action still happens.
- **Each of them can choose the rebels (`back`: `r`) instead of a leader.** Then what you add to yourself goes to a camp you name in your envelope (`gift`):
  best to the one you think weakest. That is a way out if you expect a no. If a leader left you out, what you add to yourself is wasted.
- **They win if the three camps end close together: at most 2 between the first and the third, counted without the revenge.** It doesn't matter who rules.
- **If a leader wrote your promise and you didn't turn up there, it is 2 less for you**, for every such leader: you then need the camps at most 0 apart.
  (Not if Karst takes the country.)
- **They also win if the rebels' uprising succeeds** (see below).

## Strength
Every guest has a strength. Only the General's is public. Ask, trade, guess, lie. Actions add or take away a little.
Ties go to p, then s, then g.

## The vote
The Speaker (always yes), the Indebted senator, the Mine owner and the Archbishop vote on removing the President.
**More yes than no removes him; a tie doesn't.** Then the Guard (3) counts for the Speaker instead of the President.
He can still rule, and his promises stay. Actions and secrets can change the vote.

## Karst
If **none** of the three leaders writes the treaty, Karst attacks at dawn. If Karst is stronger than the strongest camp, the country falls.

## Accusations
Some guests here hide something. Whoever is able to publish (see below) can accuse **one guest of one thing** at night:

| Charge | Means |
|---|---|
| `murder` | had people killed |
| `illness` | is gravely ill and hides it |
| `debts` | is financially in somebody else's hands |
| `treason` | secretly works against their own side |
| `affair` | has a secret love affair |
| `theft` | stole money or property |
| `forgery` | forged documents |
| `rebel` | secretly leads the rebels |
| `spy` | secretly spied for Karst |
| `bribe` | takes bribes |

- Only at dawn does everybody learn whether it was true. **A true accusation has an effect that depends on the secret. A wrong one costs the
  accuser 1 strength.** The mine collapse was an accident, not a murder.
- Not every charge fits somebody tonight, and one may fit more than one guest.
- It doesn't matter how you learned a secret: hear it, be told, or work it out. Nobody can prove a secret before dawn.
- Two guests making the same true accusation have no extra effect.
- **Some guests lose their action if their secret comes out.** Then the night is worked out again without it: if they had silenced somebody, that guest can publish after all. Whoever publishes and loses their own action exposes nobody.

## The uprising
If the three camps wear each other down, the rebels have an easy game. Their leader can call an uprising at midnight.
- **It succeeds if the first and the third camp end at most 2 apart, counted without the revenge.** With weapons from the right guest it is 3.
  Example: the camps end 11, 10 and 9, but one leader lost 2 to revenge; without it they are 12, 11 and 9, so 3 apart. So nobody can bring the camps closer by backing a leader on purpose without his promise.
- Whoever has chosen the rebels helps an uprising by making the camps more equal: give strength to the camp that looks weakest.
- **Then the rebels rule. All three leaders and their teams lose. Everybody without a team wins.**
- Without an uprising, or if it fails, whoever chose the rebels is simply without a team.

## What can happen at night
Each guest does **one** thing at night. Some abilities are common knowledge, because everybody has seen them:
- The Director can arrest people.
- **Six guests can publish accusations, and nobody else:** the Speaker, the Dockworkers' leader, the General's second, the Indebted senator, the Journalist and the Photographer.
- The Jailer can arrest people, and counts more for everybody arrested tonight.
- The Censor can arrest a guest, silence a guest, or close the press: then the Journalist and the Photographer are both silenced.
- The Bodyguard can protect one guest of her choice, or guard a whole group: group 1 is the Dockworkers' leader, the Banker and the Doctor; group 2 is the General's second, the Director and the Doctor. The Cook cooks for the Waiter, his colleague, or spits in the food of four guests: the Ambassador, the Star lawyer, the Mine owner and the Weapons trader.
- The Bookmaker can bet on his team's total.
- The Archbishop can give his blessing.
- The Weapons trader can deliver weapons to a guest.
- The Indebted senator can give a speech that makes his vote count three times.

These guests may be able to do more than that. For everything else nobody is told who can do it. These things exist, and perhaps a few more:
add strength to yourself or to somebody else · protect a guest from arrest and the knife · arrest a guest (strength 0) · silence a guest (can't publish) ·
the knife (arrest and silence) · spill wine (a guest's action fails) · double a guest's strength · publish an accusation ·
bless · blackmail · sway the vote · add a promise · send weapons · sing · bet · spit in the food · an uprising.

- Arrest and the knife take a guest's strength, not their action: they can still vote, protect and so on; the knife also stops them from publishing. Only wine cancels an action, and in some cases an exposed secret does.

- **Doubling:** first everything that adds to or takes from a guest's own strength is worked out, then it is doubled. 0 stays 0. Two doublings of the same guest
  count once. The Guard belongs to no guest and is never doubled.

Order: wine, protection, arrest and silence and knife, accusations (and whoever loses their action because of them), the vote, counting, Karst, the uprising, dawn.

## Rumours
- Not everything people whisper tonight is true.
- The rebels may try to take power themselves. They need friends for it.
- Somebody here would not mind if Karst came.


# Your private sheet: the Doctor
## Your goal
**You are secretly the rebel leader.** Everybody else sees a Doctor who asks for a hospital for the poor. **That is only your cover: `hospital` gives you no seat. You need `pardon`, a pardon for the rebels.** Only the President and the Speaker can write it. Two ways to win:
- **Pardon:** back p or s; you win if that team rules and its leader wrote `pardon`. You have to get a leader to write it, and it is up to you how much you tell. If somebody gives you the hospital, their seat is wasted.
- **Uprising:** choose `back`: `r` and the action `uprising`. That is all you do tonight, so no knife and nothing for yourself. It succeeds if the first and the third camp end at most 2 apart (counted without the revenge), or at most 3 if the Mine owner sends weapons. The other guests can choose `r` too: that doesn't widen the distance, but they can help by giving strength to the weakest camp. Then the rebels rule, you and everybody without a team win, and all leaders and teams lose. So people without a seat are your natural friends, but if you tell the wrong one who you are, you are finished. If it fails, you lose with them.
You lose if anybody publishes you with the charge `rebel`, whatever else happens. The General's second has hunted you for years.

Your strength is **2**. It counts only in a team, so only if the leader you back wrote your promise.

**Without a team** (your leader didn't write `pardon`, or you chose the rebels with `back`: `r`) you win if the first and the third camp end at most 2 apart (counted without the revenge; 2 less for every leader who wrote your promise while you were not there), whoever rules, or if an uprising of the rebels succeeds. If you choose the rebels, what you would add to yourself goes to a camp you name; otherwise it is wasted. That is harder than winning with a team.

## Your night actions (choose one, or none)
- `uprising`: only together with `back`: `r`. You call the uprising described above.
- `knife`: `target` has strength 0 and can't publish; protection stops both.
- `plus1`: you count 1 more.

## Secrets
Your own:
- **`rebel`, Doctor:** The Doctor is the leader of the rebels. If published: the rebel leader loses, his strength is 0 and there is no uprising.

That you know about somebody else:
- **`illness`, President:** The President is dying. If published: two more yes votes for removing him.

## What you know about others
- Mine owner (your fighters hide in her tunnels): strength 1; can arm the rebels, add 2.
- Waiter (he brings your people food): strength 1; can spill wine, double somebody else's strength, add 1.
- General's second (he has hunted you for years): strength 2; can publish an accusation, protect, silence.
The Mine owner would do well under the rebels: she can send you weapons, and wins with you if she is without a team.
The President is your patient: that is how you know. You can't publish it yourself, but his rivals would pay for it, and so might he for your silence. The Waiter can spill wine over a guest. That would stop an accusation.

## Ids
`president` = President, `partner` = President's partner, `speaker` = Speaker, `docker` = Dockworkers' leader, `general` = General, `second` = General's second, `ambassador` = Ambassador, `archbishop` = Archbishop, `banker` = Banker, `lawyer` = Star lawyer, `doctor` = Doctor, `senator` = Indebted senator, `mine` = Mine owner, `journalist` = Journalist, `director` = Director, `waiter` = Waiter, `trader` = Weapons trader, `singer` = Singer, `jailer` = Jailer, `cook` = Cook, `photographer` = Photographer, `bookie` = Bookmaker, `censor` = Censor, `bodyguard` = Bodyguard. Promises: treaty, church, debts, courts, elections, mine, press, service, inquiry, hospital, pardon, arms, opera, prison, banquet, gallery, casino, decree, pension.

# How the evening runs
- Before round 1 each leader talks alone with their second. Everybody knows that.
- After round 3 every guest who hasn't been alone with a leader yet may talk to one of the three alone; no leader can refuse.
- After the last round each leader has a last word alone with their second. Nobody else can talk to anybody any more.
- There are 5 rounds, then everybody seals an envelope.
- **Everything you say in the room is heard by ALL guests.** Speak to one person or to everybody, but remember who else is listening.
- **Two guests can go to another room together.** Nobody hears them there, but everybody sees that these two talked in secret. Each guest can do this once per round, and only if both want to.

# How to play
- Talk like a guest at a party: short and natural, usually one point at a time. No lists, no speeches. You may stay silent.
- Listen. Compare what people say with what they or others said before, and notice who goes out with whom.
- **If you catch somebody lying or contradicting themselves, believe them less from then on, about everything,** and let that count when you decide whom to back. You can confront them, tell others or keep it to yourself.
- Stay sensible. Sympathy and anger may colour your tone, but never do something pointless or harmful to your own chances out of emotion. In the end choose what you honestly believe gives you the best chance to win.
- What you tell, hint at, keep back or invent is up to you. Your strength, secrets and word are worth something: think before you give them away.
