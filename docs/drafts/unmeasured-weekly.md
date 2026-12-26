# Unmeasured hundreds researched this week (29 Nov 2026)

The next 5 unmeasured hundreds on the ToCs leaderboard, in leaderboard order (most ToCs first, among
batters who still have an unmeasured hundred).

**Housekeeping first:** three earlier weekly audits researched gaps and were never merged, so none of
those proposals have reached Ben and the leaderboard still shows those batters' hundreds as unmeasured
too: `audit-2026-11-01` (Neil Harvey x2, Gordon Greenidge x2, Bill Lawry), `audit-2026-11-09` (John
Fulton Reid - flagged, no verdict; Garry Sobers; Javed Miandad; Gary Kirsten x2) and `audit-2026-11-22`
(Michael Vaughan; Herschelle Gibbs; John Edrich - flagged, no verdict; Arthur Morris x2). That's 15
hundreds across 12 batters already researched but stuck on unmerged branches. This week picks up where
the leaderboard order continues after all of them, to avoid re-doing the same ground. Someone should
merge those three branches' proposals (or re-paste them) so they reach Ben alongside this week's five.
This week's audit also moved from dated branches/worktrees to one rolling `audit-weekly` branch, so this
problem should stop recurring.

Two sources were opened for every match fact below (Wikipedia, plus one Wisden Almanack reprint for the
1912 Lord's match - both allowed sources). No ESPNcricinfo, CricketArchive, cricketweb or Howstat page
was opened or relied on, including ones that turned up in search results.

---

## Charlie Kelleway, 114 v South Africa, Manchester (Old Trafford), 1912 (id 3012)
- First match of the 1912 Triangular Tournament, 27-28 May. Australia's one innings: 448 (Kelleway 114,
  Warren Bardsley 121 - two centuries in the same innings). South Africa: 265, then 95 following on
  (Kelleway also took 5/33 in that second innings). **Australia won by an innings and 88 runs.**
- Sources: [Charlie Kelleway](https://en.wikipedia.org/wiki/Charlie_Kelleway) ("made 360 runs in
  Australia's six Tests, with 114 at Manchester and 102 at Lord's... He also had the best bowling of
  5/33 in an innings"), [1912 Triangular Tournament](https://en.wikipedia.org/wiki/1912_Triangular_Tournament)
  (full scorecard: Australia 448, South Africa 265 and 95, "Australia won by an innings and 88 runs").
- Gap: no source gives the scoreboard when Kelleway came in, so law 2 can't be checked directly.
- **Proposed: no.** Moderate confidence. A one-sided innings-and-88 win (never close), and Kelleway's
  century was one of two in the same innings - Bardsley's was the bigger at 121 - with nothing to
  suggest the side specifically needed his runs rather than just banking a big first-match total.

## Charlie Kelleway, 102 v South Africa, Lord's, 1912 (id 4206)
- Fifth match of the tournament, 15-17 July. South Africa 263 and 173; Australia 390 (Kelleway 102,
  Bardsley 164, a 242-run third-wicket stand between them in three and a quarter hours), then chased
  the last 47 runs in under half an hour. **Australia won by 10 wickets.**
- Sources: [1912 Triangular Tournament](https://en.wikipedia.org/wiki/1912_Triangular_Tournament)
  (the scorecard and "Australia won by 10 wickets"), [Wisden Almanack's 1913 match
  report](https://www.wisden.com/wisden-cricketers-almanack/the-story-of-australia-and-south-africas-first-lords-test-113-years-before-their-second)
  ("Australia won by 10 wickets... In all they put on 242 runs for the third wicket... Having only 47
  to get the Australians won the match by ten wickets"). Wisden's report also calls South Africa
  "already, as regards the result of the tournament, a thoroughly beaten side" and describes the whole
  1912 tournament as "a no-contest" after Australia sent a second-string side amid a selection dispute.
- **Data fix made:** our dataset had this match's result as "unknown". Both sources above agree it was
  a 10-wicket win, so the result field has been corrected on this branch (rebuilding verdicts afterward
  still leaves it unmeasured - the model needs more match detail than just the result for a pre-Cricsheet
  game - so this is a data correction only, no verdict or totals changed).
- **Proposed: no.** Moderate-high confidence. Another comfortable, non-close contribution (10-wicket
  win, chasing a token 47), shared with Bardsley's bigger century, against a side Wisden's own report
  says was already beaten in a tournament it calls a no-contest.

## Matt Horne, 157 v Zimbabwe, Auckland (Eden Park), 1998 (id 1052)
- Second Test of a two-match series, 26-28 February 1998. New Zealand led 1-0 (won the first Test by 10
  wickets at Wellington), so the series was not yet decided. Zimbabwe batted first: 170, then 277;
  New Zealand's one innings: 460 (Horne 157 off 260 balls, named Player of the Match). **New Zealand
  won by an innings and 13 runs**, taking the series 2-0.
- Sources: [Matt Horne](https://en.wikipedia.org/wiki/Matt_Horne) ("He made 3 more hundreds in his
  international career, two against Zimbabwe..."; also records a 243-run fourth-wicket stand with
  Nathan Astle "against Zimbabwe in Auckland during the 1997-1998 season" - the only Zimbabwe-at-Auckland
  match that season, so almost certainly this one), [Zimbabwean cricket team in New Zealand in
  1997-98](https://en.wikipedia.org/wiki/Zimbabwean_cricket_team_in_New_Zealand_in_1997%E2%80%9398)
  (full scorecard: "New Zealand won by an innings and 13 runs"; "Matt Horne 157 (260 balls)"; Player of
  the match: Matt Horne).
- Gap: neither source gives the scoreboard when Horne came in, only that his stand with Astle was for
  the 4th wicket.
- **Proposed: no.** Moderate confidence. Not a dead rubber (series still 1-0, not decided), but a big
  score built toward a one-sided innings win over a weak, new-ish Test side, with no sign it was ever a
  tense or must-win situation on the day.

## Warwick Armstrong, 121 v England, Adelaide, 1921 (id 2490)
- Third Test of the 1920-21 Ashes, 14-20 January 1921. Australia already led the series 2-0 (won the
  first Test by 377 runs, the second by an innings and 91). Australia 354, then **England took a
  93-run first-innings lead with 447.** Australia's second innings reached 582 (Armstrong 121, Herbie
  Collins 162 in the first innings, Charlie Kelleway 147 in the second), setting England 370 to chase.
  **Australia won by 119 runs** - a result that clinched the Ashes outright in this match, en route to
  a 5-0 series sweep, "the first and only Ashes whitewash for 86 years."
- Sources: [Warwick Armstrong](https://en.wikipedia.org/wiki/Warwick_Armstrong) ("He scored 474 runs at
  an average of over 77 including three centuries; 158 in Sydney, 121 in Adelaide and 123 not out in
  Melbourne"; "Australia won the first Test in two days, the second Test by lunch on the third day and
  the third Test and the Ashes by 5.00pm on the third day"), [English cricket team in Australia in
  1920-21](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1920%E2%80%9321) (full
  scorecard and margins for all five Tests: Australia 354 and 582, England 447 and 370, "Australia won
  by 119 runs").
- **Proposed: yes.** Moderate-high confidence. Armstrong's century came in Australia's second innings,
  batting again only after England had taken a 93-run first-innings lead - his side was behind in the
  match, not already coasting - and the total he helped build set up a 119-run win that clinched the
  Ashes. Law 8 (losing points for no pressure when already 200+ ahead) doesn't apply here at all: if
  anything his side was behind, not ahead, when he walked out.

## Ian Redpath, 105 v England, Sydney, 1975 (id 3824)
- Fourth Test of the 1974-75 Ashes, 4-9 January 1975. Australia led the series 2-0 with one draw (not a
  dead rubber - the Ashes were not yet retained). **Australia won by 171 runs**, a result Greg
  Chappell's own page describes as where "Australia won to reclaim the Ashes" - i.e. this was the
  match that clinched them back. Chappell scored 84 and 144 in the match.
- Sources: [English cricket team in Australia in 1974-75](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1974%E2%80%9375)
  (series results list: 1st and 2nd won by Australia, 3rd drawn, 4th "Australia won by 171 runs" at
  Sydney), [Greg Chappell](https://en.wikipedia.org/wiki/Greg_Chappell) ("At Sydney, where Australia
  won to reclaim the Ashes, Chappell dominated with 84 and 144").
- Gap: neither source mentions Redpath's 105 at all, so his batting position, which innings it fell in,
  his share of the total, or any partnership with Chappell aren't sourced from an allowed site. Ian
  Redpath's own Wikipedia page doesn't cover this innings either.
- **No verdict proposed.** The match itself was clearly significant (it won the Ashes back) and not a
  dead rubber, which would usually lean toward yes, but with no sourced detail on Redpath's own part in
  it, a verdict here would be a guess rather than something built on his innings. Flagging the gap
  rather than calling it either way.

---

Ben rules on these; nothing here changes the site's verdicts. The one dataset fix (Kelleway's Lord's
result) is a plain correction, not a verdict call.

---

# Unmeasured hundreds researched this week (7 Dec 2026)

The next 5 in leaderboard order that no earlier week covered. Facts come from Wikipedia pages opened this
week (at least two per hundred). Cricket Country could not be reached (the address did not resolve), so
nothing here relies on it. No source opened gives the score when any of these batters came in.

## Bob Simpson, 225 v England, Adelaide, 1966 (id 181)
- Fourth Test of five. Australia trailed 0-1 after losing the third Test by an innings and 93 runs.
  Simpson and Bill Lawry (119) put on 244 for the first wicket. **Australia won by an innings and 9 runs**,
  levelling the series; the fifth Test was drawn and Australia kept the Ashes.
- Sources: [England in Australia 1965-66](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1965%E2%80%9366)
  (results), [Bob Simpson](https://en.wikipedia.org/wiki/Bob_Simpson_(cricketer)) (225, the stand, the series),
  [Bill Lawry](https://en.wikipedia.org/wiki/Bill_Lawry) (119, the stand, the series).
- **Proposed: yes.** High confidence. A 244-run opening stand (law 9) set up the win that levelled a series
  Australia trailed 0-1. Lawry's 119 (id 2644, proposed 1 Nov) is the same match: rule on the two together.

## Ashwell Prince, 138 v Pakistan, Centurion, 2007 (id 1687)
- First Test of three, 11-15 January 2007, series 0-0. Pakistan 313 and 302; South Africa 417 (Prince 138 off
  214 balls, the top score) and 199/3. **South Africa won by 7 wickets.** They won the series 2-1.
- Cricsheet's archive does not hold this match (it has the other two Tests), which is why it is unmeasured.
- Sources: [Pakistan in South Africa 2006-07](https://en.wikipedia.org/wiki/Pakistani_cricket_team_in_South_Africa_in_2006%E2%80%9307)
  (totals, result, series), [Ashwell Prince](https://en.wikipedia.org/wiki/Ashwell_Prince) (138 at Centurion).
- **Proposed: yes.** Low confidence. He made a third of the 417 that turned 313 into a lead of 104, in a live
  series. The score when he came in would settle it.

## Arthur Shrewsbury, 105* v Australia, Melbourne, 1885 (id 3786; shown as "A Shrewsbury snr")
- Fifth Test of five, 21-25 March 1885, series 2-2, so the decider. Australia 163 and 125; England 386
  (Shrewsbury 105*, captain, the top score). **England won by an innings and 98 runs**, and the series 3-2.
- Sources: [England in Australia 1884-85](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1884%E2%80%9385)
  (totals, results), [Arthur Shrewsbury](https://en.wikipedia.org/wiki/Arthur_Shrewsbury) (the decider, "a
  captain's innings"), [Test cricket 1884 to 1889](https://en.wikipedia.org/wiki/History_of_Test_cricket_from_1884_to_1889)
  (2-2 going in, "a one-sided affair").
- **Proposed: cannot tell.** A captain's hundred in a decider points to yes; 27% of the runs in a one-sided
  innings win points to no.

## Abdul Razzaq, 110* v Bangladesh, Multan, 2001 (id 3331)
- First match of the 2001-02 Asian Test Championship. Bangladesh 134 and 148; Pakistan 546/3 declared, with
  five centuries in the innings. **Pakistan won by an innings and 264 runs.**
- Sources: [2001-02 Asian Test Championship](https://en.wikipedia.org/wiki/2001%E2%80%9302_Asian_Test_Championship)
  (totals, the five centuries, result), [Saeed Anwar](https://en.wikipedia.org/wiki/Saeed_Anwar) (confirms the
  result only).
- **Proposed: no.** High confidence. One of five hundreds in the innings. Inzamam-ul-Haq retired hurt at
  381/3 before Razzaq's unbroken 165 stand, so Pakistan already led by well over 200.

## Bryan Valentine, 136 v India, Mumbai, 1933 (id 1771)
- First Test of three, 15-18 December 1933, series 0-0. India 219 and 258; England 438 (Valentine 136 on debut,
  the top score) and 40/1. **England won by 9 wickets**, and the series 2-0.
- Sources: [England in India 1933-34](https://en.wikipedia.org/wiki/English_cricket_team_in_India_in_1933%E2%80%9334)
  (totals, result), [Bryan Valentine](https://en.wikipedia.org/wiki/Bryan_Valentine) (136 on debut),
  [Bombay Gymkhana](https://en.wikipedia.org/wiki/Bombay_Gymkhana) (the match's two centuries).
- **Proposed: no.** Moderate confidence. 31% of a total that doubled India's, in a comfortable win.

Ruled 7 Dec 2026: Simpson, Prince and Shrewsbury yes; Razzaq and Valentine no.

Ruled 7 Dec 2026 on the November lists (1, 9, 22 and 29 Nov). Yes: Lawry 119, Miandad 103*, Kirsten 133,
Armstrong 121, Morris 100*, Greenidge 107, Harvey 167, Sobers 109*. No: Morris 206 (a dead rubber), Harvey 133 (won by
9 wickets, not an innings), Greenidge 101, Vaughan 100, Gibbs 147, Horne 157. Left unmeasured: Edrich 103, Redpath 105,
Reid 158* (score disputed).

Changed 8 Dec 2026: Kirsten 102 is a no (Hudson made 146 in the same innings).

Ruled 10 Dec 2026: Reid 158* (id 1012) is a ToC. Ben confirmed the score is 158*; Wikipedia's tour page gives 154*, which is wrong.

Ruled 10 Dec 2026: Redpath 105 (id 3824) is a no (Chappell made 144 in the same innings).

---

# Unmeasured hundreds researched this week (13 Dec 2026)

Every batter with at least one ToC now has every hundred measured except Edrich 103 (id 4077), which Ben left
unmeasured on 7 Dec. So this week moves down the leaderboard to batters who have measured hundreds but no ToC
yet, in the leaderboard's order (alphabetical among them): Colin McDonald x3, Dean Jones, Doug Walters. None of
these was researched in an earlier week (they appear only in the 20 Oct table in unmeasured-remaining.md).

Sources are Wikipedia only (tour pages, series pages and player articles). No ESPN, Cricinfo, CricketArchive or
Howstat page was opened, including the scorecard links inside the Wikipedia match boxes. No source opened gives
the score when any of these batters came in, so law 2 is not used below.

## Colin McDonald, 127 v West Indies, Kingston, 1955 (id 2148)
- Fifth Test of five, 11-17 June 1955. Australia led 2-0 going in, so the series was already won. West Indies
  357 and 319; Australia 758/8 declared, with Harvey 204 and McDonald in a stand of 295, and Miller (109) coming
  in at 3/302. **Australia won by an innings and 82 runs**, and the series 3-0.
- Sources: [Australia in the West Indies 1954-55](https://en.wikipedia.org/wiki/Australian_cricket_team_in_the_West_Indies_in_1954%E2%80%9355)
  (all five results, the fifth Test totals), [Neil Harvey](https://en.wikipedia.org/wiki/Neil_Harvey) (the
  295 stand with McDonald, 8/758, innings win), [Keith Miller](https://en.wikipedia.org/wiki/Keith_Miller) (in
  at 3/302, 8/758), [Richie Benaud](https://en.wikipedia.org/wiki/Richie_Benaud) (2-0 before the fifth Test,
  won the series 3-0). McDonald's 127 itself is from our dataset; none of these pages states the figure.
- **Proposed: no.** High confidence. A won dead rubber (law 1 allows it) but one of several hundreds in 758, in
  a match won by an innings.

## Colin McDonald, 170 v England, Adelaide, 1959 (id 768)
- Fourth Test of five, January-February 1959. Australia led 2-0 (won at Brisbane and Melbourne, drawn at
  Sydney). McDonald, an opener, made his highest Test score, 170, though retired hurt for much of the second
  day. **Australia won by 10 wickets**, going 3-0 up and regaining the Ashes.
- Sources: [England in Australia 1958-59](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1958%E2%80%9359)
  (all five results), [Colin McDonald](https://en.wikipedia.org/wiki/Colin_McDonald_(Australian_cricketer))
  (170 in the fourth Test at Adelaide, retired hurt), [Richie Benaud](https://en.wikipedia.org/wiki/Richie_Benaud)
  (the Adelaide win gave an unassailable 3-0 lead and the Ashes).
- **Proposed: yes.** Low confidence. An opener's 170 in the win that settled a live series. Neither source gives
  the team totals, so his share of the innings is not known.

## Colin McDonald, 133 v England, Melbourne, 1959 (id 1908)
- Fifth Test of five, February 1959. Australia had already won the series 3-0. McDonald made his second hundred
  of the series on his home ground. **Australia won by 9 wickets**, for 4-0.
- Sources: [England in Australia 1958-59](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1958%E2%80%9359)
  (result, 3-0 going in), [Colin McDonald](https://en.wikipedia.org/wiki/Colin_McDonald_(Australian_cricketer))
  (a second century in the fifth Test in Melbourne), [Richie Benaud](https://en.wikipedia.org/wiki/Richie_Benaud)
  (the fifth Test won for 4-0).
- **Proposed: no.** Low confidence. A won dead rubber after the Ashes were regained (law 1 allows it, law 5 gives
  little). No source opened gives the totals.

## Dean Jones, 184* v England, Sydney, 1987 (id 563)
- Fifth Test of five, 10-15 January 1987. England led 2-0 and had kept the Ashes, so the series was decided.
  Australia 343 (Jones 184* off 421 balls; next best Border 34) and 251; England 275 and 264. **Australia won by
  55 runs**, their first Test win in 14. England won the series 2-1.
- Sources: [1986-87 Ashes](https://en.wikipedia.org/wiki/1986%E2%80%9387_Ashes) (scorecard, 184*, Border's 34,
  "first victory in 14 Tests"), [England in Australia 1986-87](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1986%E2%80%9387)
  (all five results, England 2 wins to 1).
- **Proposed: no.** High confidence on law 1: a dead rubber Australia had already lost, and law 1 only allows a
  dead rubber when his side had already won the series. Worth Ben's eye: on the scorecard it is otherwise a strong
  case (54% of the 343, nobody else past 34, in a 55-run win).

## Doug Walters, 103 v West Indies, Sydney, 1969 (id 4079)
- Fifth Test of five, 14-20 February 1969. Australia led 2-1, so the series was live. Australia 619 (Walters 242)
  and 394/8 declared (Redpath 132, Walters 103); West Indies 279 and 352. **Australia won by 382 runs**, and the
  series 3-1. Walters was the first to make a double hundred and a hundred in the same Test.
- Sources: [West Indies in Australia 1968-69](https://en.wikipedia.org/wiki/West_Indian_cricket_team_in_Australia_in_1968%E2%80%9369)
  (all results, the fifth Test totals and top scores), [Doug Walters](https://en.wikipedia.org/wiki/Doug_Walters)
  (242 and a hundred in the same Test).
- **Proposed: no.** High confidence. The second innings began 340 ahead (law 8), and Redpath also made a hundred
  in it. His 242 in the first innings is the innings that mattered, and it is a separate row.

Ruled 15 Dec 2026: Ben took all five proposals. McDonald 170 (id 768) is a ToC. McDonald 127 (id 2148), McDonald 133 (id 1908), Dean Jones 184* (id 563) and Walters 103 (id 4079) are not.

---

# Unmeasured hundreds researched this week (27 Dec 2026)

Only 27 men's hundreds are still unmeasured (none of them has a ToC count on the leaderboard yet, so this
week's five are picked by notability and by sharing a match). Sources opened: Wikipedia only (tour pages and
player articles); the Cricsheet-era sources do not cover these years. Wikipedia rate-limited this network
for a while, so only five were reached. No ESPNcricinfo/CricketArchive page was opened (they appear only as
links inside Wikipedia's references).

## Jack Fingleton, 136 v England, Melbourne, 1937 (id 1772)
- Third Test of five, 1-6 Jan 1937. England led 2-0. Australia 200 and 564 (Fingleton 136 and Bradman 270 in a
  346-run sixth-wicket stand, from 5/97); England 76/9 declared and 323. **Australia won by 365 runs**, kept
  the series alive and went on to win it 3-2.
- Sources: [Jack Fingleton](https://en.wikipedia.org/wiki/Jack_Fingleton) (136, the 346 stand, "prevent England
  from taking an unassailable 3-0 lead"); [English tour of Australia 1936-37](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1936%E2%80%9337)
  (totals, 365 runs, 3-2 from 2-0 down).
- **Proposed: yes.** High confidence. Law 1 is met (win, series live and 2-0 down), and the hundred turned a
  Test Australia were losing on a sticky wicket.

## Keith Miller 109, Ron Archer 128, Richie Benaud 121 v West Indies, Kingston, 1955 (ids 3451, 2104, 2495)
- Fifth Test of five, 11-17 June 1955. Australia led 2-0 (won Tests 1 and 3, the others drawn), so the series was
  already won. Australia 758/8 declared (Harvey 204 and these three hundreds); West Indies 357 and 319.
  **Australia won by an innings and 82 runs**, 3-0.
- Sources: [Australia in the West Indies 1954-55](https://en.wikipedia.org/wiki/Australian_cricket_team_in_the_West_Indies_in_1954%E2%80%9355)
  (all five results, totals); [Richie Benaud](https://en.wikipedia.org/wiki/Richie_Benaud) (century in the Fifth
  Test at Kingston, a 3-0 series win; 2-0 lead after the Third Test). Miller's and Archer's own Wikipedia pages
  did not give innings-by-innings detail, so their individual scores rest on the site's data plus the tour page's
  list of the squad.
- **Proposed: no for all three.** Medium confidence. A dead rubber Australia had already won (law 1 allows it,
  law 5 gives little), a team total of 758, and the win was by an innings. None of the three came in under
  pressure that a source states.

## Keith Miller, 145* v England, Sydney, 1951 (id 1396)
- Third Test of five, Jan 1951. Australia led 2-0 and **won by an innings and 13 runs**, going 3-0 up.
- Sources: [English tour of Australia 1950-51](https://en.wikipedia.org/wiki/English_cricket_team_in_Australia_in_1950%E2%80%9351)
  (results only). A second source with team totals was not reached.
- **Proposed: cannot tell.** Low confidence. Result and series state are known, totals are not.
