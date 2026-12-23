# 19: tokens, the Forger and Loans (test version, nothing decided)

Status: **test version**, built because the user asked to "test, test, test" (2026-12-23). Base: rules 18.6.

## Changes against 18.6
| Change | Exact rule | Source |
|---|---|---|
| Secrets are tokens | Every file has a neutral code (F-27). A Show gives a real copy, which can be passed on. The app names only the guest who handed it to you | user |
| Archivist Quill in (1) | Known forger. By day: one forgery per round, 3 in total (title of at most 8 words, about one guest, effect `nobody` = their strength counts for nobody, or `vote` = their Senate vote doesn't count), handed straight to another guest | user: others can spread his lies |
| Forgery published | No effect. The publisher is **disgraced**: strength counts for nobody, can't win tonight. Their camp can still rule | paper test A |
| Authenticate (public) | One named forgery works tonight as if it were real | assumption: gives others a reason to publish one knowingly |
| Lock the archive (hidden) | One named guest can't publish tonight | assumption |
| Archivist's goal | A forgery of his is published (disgraced or authenticated) and he isn't arrested | paper test A |
| Loans replace Lend | The Banker names 3 other guests; each counts +1 for whatever power they count for | user: name 2-3 guests |
| Lady Ysolde and the Northern pact out | Each camp keeps exactly 3 compatible promises | user: fewer price roles |
| Mirror | Dropped | user |

Rejected: removing the Banker instead (paper test A). Without Debts the Palace has only 2 compatible promises.

## Test agents
Hidden temperaments on random roles, never announced to the others: 2 liars, 2 analysts (look for every edge and ask
"how would a designer who wants a fair and fun game have built this?"), 2 shy, 2 simple players (smaller model,
skim the rules), 1 charmer. The rest play normally.

## What we want to learn
Rules (unclear or broken), feeling, decisions (real choice or on rails), negotiation (do deals matter), whether
forgeries travel, whether lying pays, and what the analysts can deduce that they shouldn't.

## 19.2: changes after live 19-2 (approved by the user, 2026-12-23)
| Change | Exact rule | Why |
|---|---|---|
| Secret swap | Quill may write a forgery with "swap: guest". The next file that guest Shows is replaced on the way; the receiver believes it came from that guest; neither is told | 19-2: everybody knew the source, 0 of 3 printed. (Swapping inside an app would show at once: a title changes) |
| The Front's revenge | A leader who got a Front letter may give a signed word on Amnesty. Not writing it then costs that power 2, unless Wren is unmasked or out. Unsigned talk stays free | Wren was cheated for free in 19-1 and 19-2 |
| Radio announced | The General names one guest in round 1-3, to everybody. Only that guest can be silenced; he may still do something else at night. No strength cost | Invisible block decided 19-2 |
| Impeachment | The Palace loses 2 more (with the Guard: 4) | Impeached 5 to 4 and ruled anyway |

**Unproven:** the bot sim now has the Palace at 25 % (Senate 36, Army 39). Bots vote at random, so impeachment is overrated there; the live game decides.
