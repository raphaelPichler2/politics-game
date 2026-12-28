# The Winter Ball, version 20: draft rules for the next agent game

Status 2026-12-25: **draft, nothing here is final.** Built from the core page (`drafts/winter-ball-18-core.html`).
**[A]** marks an assumption Claude added to make the rules complete; the user hasn't confirmed it.
16 characters. The singer and the weapons trader come last.

## Course of the game
During the day everybody only talks and passes on secret tokens (the receiver gets a copy, the giver keeps theirs).
At midnight everyone seals one envelope: the camp they back, one night action, and, for senators, a vote.
Then the night is resolved in the order below.

## Characters
| Character | Strength | Wins if | Actions (one per night, three at most) |
|---|---|---|---|
| President | 1 (+2 Guard) | his camp rules | convince a senator; publish; +1 |
| President's partner [A: partner, not child] | 1 [A] | the President's camp rules | extra promise; protect; +1 |
| Speaker | 2 | her camp rules | publish; +1 |
| Dockworkers' leader | 2 | the Speaker's camp rules | publish; +1 |
| General | 3 (4 in test games 1 to 5) | his camp rules, or as hero against Karst | defend against Karst; +1 |
| General's second | 2 | the General wins, or he names the rebel leader correctly | hunt; protect; +1 |
| Ambassador | 3 | promise: treaty | +1 |
| Archbishop (senator) | 2 | promise: church land | bless; +1 |
| Banker | 2 | promise: war debts (never from the Speaker) | blackmail; +2 [A] |
| Star lawyer | 2 | promise: independent courts, and the camp she backs finishes last | protect; +1 for somebody else |
| Rebel leader | 2, or 3 in a coup | promise: pardon, or his coup succeeds; never if he is exposed | coup; knife |
| Indebted senator | 1 | promise: elections | speech; publish; +1 |
| Mine owner (senator) | 1 | promise: keeps the mine, or the coup she helped succeeds | +2 [A] |
| Journalist | 1 | any secret comes out **and** the director loses (one alone is not enough); never if she publishes the false token | slander; publish; +1 |
| Director | 2 | he backs the ruler, who isn't the Speaker, or Karst wins | arrest; silence; +1 |
| Waiter | 1 | the camp he backs rules and its leader did not promise the mine (his brother died in the mine collapse, which is public) | wine; +1 |

**"Promise"** means: the character backs the camp that rules, and that camp promised the wish.
The lawyer is the exception: her camp must have promised the courts, but must finish last of the three.

## Promises
- Each leader writes 3 promises [A: the leader alone]. The partner's action adds a 4th for the President's camp.
- President: all seven. Speaker: all but debts. General: all but pardon. **No promises exclude each other.**
- A promise seeker's strength counts only for a camp that promised the wish.
- All other characters count wherever they stand.

## Secrets
| Secret | Who has it at the start | If it comes out |
|---|---|---|
| The massacre (General) | waiter, General | General and second count 1 each; the archbishop doesn't count for the General |
| The President is dying (President) | archbishop, President | one more yes vote |
| The debt (senator) | banker, senator | the senator's vote doesn't count, blackmailed or not |
| Karst pays the director (director) | ambassador, director | his strength is 0, but he can still win |
| Who the rebel leader is (rebel leader) | rebel leader | he loses, his strength is 0, a coup fails; the publisher counts +2 |

The person concerned has their own token too [A].

**The false token:** the director also starts with a false secret. It looks real to everybody else. If it is published,
nothing happens [A], but if the journalist publishes it, she loses. What it says is open.

## Night actions
- **+1 / +2:** the character counts that much more. The lawyer gives +1 to somebody else.
- **Protect:** one person can't be arrested or knifed.
- **Arrest:** the person's strength is 0, bonuses included. Nothing else happens to them.
- **Silence:** the person can't publish. No protection.
- **Knife:** arrest and silence together. Protection stops both.
- **Wine:** one person's action fails: the director, the banker or the archbishop [A].
- **Slander:** the person counts 2 less, even below 0. No protection.
- **Publish:** one secret whose token the character has comes out.
- **Bless:** everybody whose own secret the archbishop holds as a token counts +1. So at most five people, and no cap is needed.
- **Convince a senator:** one more no vote.
- **Speech:** the senator's vote counts double.
- **Blackmail:** the banker decides the senator's vote, including the second one from a speech [A].
- **Hunt:** name the rebel leader. Right: the rebel leader is exposed, and the second wins even if the General loses. Wrong: the Army counts 1 less.
- **Coup:** the rebel leader counts 3, plus 5 for the attack [A]. Anybody who has his token can back him; their strength counts without a promise.
- **Defend:** +3 against Karst [A].

## Order of the night
1. Wine. 2. Protection. 3. Arrest, silence, knife. 4. Secrets come out, and the hunt.
5. The senate votes. 6. Strength is counted. 7. Karst. 8. The ruler.

**Senate:** Speaker (always yes), senator, mine owner, archbishop. More yes than no removes the President; a tie doesn't.
The 2 Guard then count for the Speaker. The President can still rule.

**Tax (U, 2026-12-25):** the dockworkers' leader can tax the banker: if the banker takes +2, she gets only 1 and the dockworkers' leader the other 1.
The banker isn't told; the Speaker, the journalist and the waiter know. The blackmail is known only to the banker and the senator.
The second, the mine owner and the dockworkers' leader know that the rebels have strength 2.

**Karst** attacks if none of the three camps promised the treaty. It has strength 12, plus the director's strength if he backs Karst.
It wins if it is stronger than the strongest side, the General's defence added. Then only the director wins.
If the country only holds because of the defence, the General and his second win as well as the ruler [A].

**Ruler:** the strongest side. A coup must be strictly stronger than every camp [A].
Ties go to the President, then the Speaker, then the General (as in version 19).

## Watch in the test
1. **Coup strength.** Rough simulation with 3 + 5 and helpers using their own +1/+2: alone 0 %, one helper 3–9 %,
   two 38–57 %, all three about 90 %. Natural helpers: the mine owner (wins with the coup), and the journalist (the director
   loses, but a secret must still come out). The waiter has no reason to help since his goal changed.
2. **Five characters can publish, one can silence.** Being caught by the hunt doesn't count as a published secret [A].
3. **Open (U):** more tension between banker and dockworkers' leader, perhaps a rock-paper-scissors style guess.

## Simulation (`prototype/winterball/sim-20.js`, 40,000 random but plausible games)
How often people pass on tokens or try a coup is guessed, so this only shows rough imbalances.
- Rules: Speaker 40 %, President 33 %, General 18 %, rebels 9 %, Karst under 1 %.
- The lead of the strongest side is at most 1 in 33 %, at most 2 in 51 %, at most 4 in 76 % of the games.
- Highest: ambassador 46 %, journalist 43 % (52 % without the false token). Lowest: General 19 %, lawyer 20 %, senator and banker 22 %.
- General with 4 instead of 3: he rules in 23 %; with 5 in 27 %.
- Karst attacks in 3 %. The coup works in 0 / 9 / 38 / 73 % with 0 / 1 / 2 / 3 helpers.

## Parked
Other knife: only against second hands; strength 0 and one promise void; can't be blocked, but fails if the rebel
leader is caught or arrested, or if the victim knows his secret.
