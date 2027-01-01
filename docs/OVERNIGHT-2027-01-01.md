# Overnight report: 1 January 2027

Branch: `claude/overnight-root-checks-ff3e6f`. Nothing was pushed, published or deleted.

## Most important: the site probably cannot publish anything right now

Every Vercel attempt since 26 December was refused within about a second, before any building started. PRs #41 and #42 are not
at fault: both build cleanly on this computer, and #42 only changes a notes file.

- Last success: 17 December. All four attempts since have failed (26 December twice, 28 and 29 December).
- It is not who wrote the commits: the same author's commits passed on 16 and 17 December.
- Likely cause: the Vercel account has dropped from Pro to the free plan. The site has a job that runs every 7 minutes for live
  Test alerts. Vercel's help page says the free plan allows one run a day and refuses the whole deployment otherwise. Our own
  notes say the Pro card was declined on 17 November.
- Not confirmed: the Vercel log needs a sign-in, which was not done. Another account problem could look the same.
- If right, merging to main would not update the site either, and live alerts may have stopped.

## Done

1. The checks. Three tests had today's totals typed in (Root 41, Smith 37, and Smith's 25 wins from 37). They now work the totals out.
   Career figures may trail a brand-new hundred, but the Compare page then names it. Any other mismatch still fails.
   A new test plays out one more hundred for all compared batters. The cloud scan's instructions did not need changing.
2. The three hundreds are on the branch as #4660 Root 148*, #4661 Ackerman 124 and #4662 Head 151.
3. Root's case: `docs/drafts/ruling-root-148.md`. No verdict is recorded, and automatic updates will leave it alone.
4. Rehearsal of the next update in a throwaway copy: worked, and picked up Bedingham 182 and Blundell 112 as well.

Tests: 202 of 202 before, 205 of 205 after. The production build passed before and after.

## Not done

- The Vercel log was not read. The database was not touched.
- The mobile app's Compare screen has the same new note, but it was not run on a phone. It needs an app release to appear.
- RULES.md asks for this report in the project brief. That is outside this worktree, so it is here instead.

## Decisions for Ben

1. Vercel: check the plan under Settings > Billing. Recommended: restore Pro if it lapsed (it costs money). The free
   alternative is to remove the 7-minute job, which turns live alerts off.
2. Root's 148*: ToC or not? Recommended: yes, with moderate confidence.
3. Put this branch live? Recommended: yes, after Vercel is fixed and before the next update on about 5 January.
4. PRs #41 and #42: nothing in them breaks the build. Recommended: fix Vercel first, then review them as normal.
