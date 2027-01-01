# Ruling needed: Joe Root 148* v South Africa, Johannesburg, December 2026 (#4660)

Written 1 January 2027. **No ruling is recorded.** The site shows this hundred without a verdict until Ben decides.

## What happened

- First Test of three, 17 to 20 December 2026, series 0-0. England 372, South Africa 150, England 328/8 declared, South Africa 332. England won by 218 runs.
- Root came in at **32 for 2** in England's second innings. England led by 222 on first innings, so they were **254 ahead** when he walked in.
- It nearly slipped. England were 90 for 3, then **105 for 4** with Root on 22. The lead was 327.
- He put on 54 with Lawrence, 62 with Cox and 84 (unbroken) with Robinson for the 9th wicket. He finished 148 not out off 177 balls, **45% of the 328**. The next best score was 36.
- His first hundred took 154 balls; his last 23 balls brought 46.
- His grandfather Don had died the Sunday before. England wore black armbands and Root raised his bat to the sky and kissed his. He was player of the match.

## Against the 13 laws

A ToC needs 45 points.

| Law | What it says here | Points |
| --- | --- | --- |
| 1. Win or save | England won, series alive | Passes |
| 2. Scoreboard when he came in | 32 for 2 | +10 |
| 3. Carried the innings | 45% of the runs, the only England hundred, far clear of the next | +33.1 |
| 4. Chase or close finish | Neither | 0 |
| 5. Series | First Test, undecided | +6 |
| 6. Pace | 84 runs per 100 balls (90 is the mark) | 0 |
| 7. The moment | The tribute to his grandfather. **The model does not know about it** | 0 so far |
| 8. No pressure | 254 ahead (more than 200) | -20 |
| 9. Opening platform | Not an opener | 0 |
| 10. Late stand | 84 for the 9th wicket | +5 |
| 11. Lower order | Batted at 4 | 0 |
| 12. Elite attack | Harmer, Rabada and Jansen average about 22.7 between them | +10 |
| 13. Opposition | South Africa, tier 2 | 0 |
| **Total without law 7** | **Just short** | **44.1** |
| With law 7 as "emotional" (+8) | ToC, but not firmly: 84% of nudged versions agree | 52.1 |
| With law 7 as "tribute" (+15) | ToC, firmly: 98% agree | 59.1 |

So law 7 decides it. At 44.1 the model calls it a coin toss (46% of nudged versions say ToC).

## The case for

- The laws list "a tribute", and two publications describe this one. Counted, he clears the bar.
- He carried a shaky innings against the best-ranked side in the world and a truly elite attack.
- At 105 for 4 the lead was 327. South Africa went on to make 332.
- The nearest precedent is a ToC: David Warner's 145 in Cape Town in 2014 (207 ahead when his innings began, 48% of the runs, won by 245).

## The case against

- England were 254 ahead when he came in. South Africa needed a world-record chase before he had made many.
- Take all 148 of his runs away and England still win by 70, on simple arithmetic.
- Of the 132 measured hundreds in wins where the side was more than 200 ahead, Warner's is the only ToC in the ball-by-ball record. That one also came in a series decider; this was a first Test.
- The tributes counted so far followed the death of a fellow player (Phillip Hughes). A family loss would be a new use of law 7.

## Recommendation

**Rule it a ToC ("Carried the innings"), with moderate confidence: about 6 or 7 in 10.** The laws as written count a tribute, and with it he passes. If Ben thinks a private family loss should not count under law 7, the answer is no, by less than a point.

## If Ben rules

Yes: add the occasion to `src/data/occasions.js` and a `final: true` ruling to `src/data/consequence-overrides.js`. No: add the `final: true` ruling only.
Either way, remove 4660 from `src/data/awaiting-ruling.js` and run `node scripts/build-consequence.mjs --download`.

## Sources opened

- Cricsheet ball-by-ball record, match 1525671 (entry score, fall of wickets, stands, balls)
- [Wikipedia: England in South Africa 2026-27](https://en.wikipedia.org/wiki/English_cricket_team_in_South_Africa_in_2026%E2%80%9327)
- [Sky Sports, day three](https://www.skysports.com/cricket/news/13625700/englands-joe-root-scores-superb-century-vs-south-africa-in-first-test-before-marques-ackerman-slams-87-ball-ton) and [day four](https://www.skysports.com/cricket/news/13626009/england-beat-south-africa-by-218-runs-in-first-test-in-johannesburg-to-take-1-0-lead-in-three-match-series)
- [GB News: tribute to his grandfather](https://www.gbnews.com/sport/cricket/joe-root-england-south-africa-grandfather-tribute)
- Would not open (blocked, not worked around): ICC match page, Cricket World, Cricket Times, IOL
