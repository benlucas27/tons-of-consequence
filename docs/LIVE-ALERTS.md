# Live Test alerts (Australia's home Test series)

> **Switched off 1 Jan 2027 (Ben's decision).** The site is on Vercel's free plan, which refuses every update to a site with a job that runs more than once a day. The code and settings are all still here. To switch back on: move to Vercel Pro, then put `{ "path": "/api/live/tick", "schedule": "*/7 * * * *" }` back in the `crons` list in `vercel.json` and update the once-a-day check in `tests/live-alerts.test.mjs`. The app still shows the Live Test alerts switch until its next release. The "New ToC" alerts are separate and not affected.

Built 9 Dec 2026. **Switched on 10 Dec 2026** (settings added in Vercel; app 1.1.0 released the same day). Not yet proven on a real scorecard: see step 3.

## What it does
Every 7 minutes during play, the site asks a cricket data service for the scorecard, works out what is new since the last check, and sends a push notification (through OneSignal) to people who have that kind of alert switched on in the app. Notifications appear on a paired Apple Watch by themselves (iOS mirrors them when the iPhone is locked), so there is no Watch app.

| Switch in the app (More > Live Test alerts) | Sends |
|---|---|
| Wickets | Every wicket: who, how out, the score |
| Batter milestones | 50, 100, 150 ... The 100 asks "Could it be a ToC?" |
| Team totals | Every 50 runs |
| Partnerships | 100, 150, 200 ... |
| Innings and results | An innings ends, and the result |

If several milestones pass between two checks, only the highest is sent. See what the wording looks like, with no keys and nothing sent: `node scripts/live-replay.mjs`.

## Switching it on for a series
Alerts are on or off **per series**, in `src/lib/live/schedule.js`. Today there is one: Australia v New Zealand 2026-27 (Perth 9 Dec, Adelaide 17 Dec, Melbourne 26 Dec, Sydney 4 Jan), marked `on: true`.
- To add a series (the India tour, a Test against England), add a block with its Tests and first-ball times, and set `on: true`. Leave it `on: false` until you want it live.
- To change what is on without editing code, set `LIVE_SERIES` in Vercel to the series keys that should be on, for example `nz-2026-27,ind-2027`. When it is set it wins over the `on` flags. (Vercel applies a changed setting to the next deploy.)
- Series that are off cost nothing: the site does not ask the data service about them.

It only looks at the data service from 15 minutes before the first ball to 8 hours after, on each day of a Test, and stops for good once the match is over. The first-ball times came from news sites that list some days a little differently: check them against cricket.com.au.

## Staying inside the free 100 requests a day
CricketData's free plan allows 100 requests a day. A check every 7 minutes over a match day is about 75 requests, plus a few to find the match (its list comes 25 at a time, up to four pages). On top of that there is a hard cap: the site counts every request it makes and stops at 90 in any 24 hours (`LIVE_DAILY_BUDGET` changes it). If the cap is reached the alerts simply pause and carry on when the count drops; nothing is lost, because the next check compares with the last scorecard it saw. **Anything you try yourself with the same key (opening the links in step 3) counts against the same 100**, so test on a rest day or leave a few spare.
Alerts therefore arrive up to about 7 minutes after the event, plus the free plan's own delay (the service says its free data is "a few minutes behind"). That is fine for milestones; it is slower than a TV score app for wickets. A paid plan (S, US$5.99 a month) would allow a check every minute: set `schedule` in `vercel.json` to `* * * * *` and `LIVE_DAILY_BUDGET` to 1900.

## What Ben sets up (plain steps)
1. **CricketData.org account.** Sign up at https://cricketdata.org (free, no card). The plan is to stay on the free key (see above). The scorecard (who is batting, how each batter got out) is in their "Fantasy" API, which has a trial mode on the free plan. If the free key does not give scorecards for men's Tests, the alerts fall back to team scores alone (see "Known limits"), and only then is the S plan (US$5.99 a month) worth considering. Do not buy anything before step 3 says what the free key gives.
2. **Vercel settings** (Project > Settings > Environment Variables). Add these four. Do not paste any of them into chat:
   - `CRICKETDATA_API_KEY` (from step 1)
   - `ONESIGNAL_APP_ID` and `ONESIGNAL_API_KEY`, from OneSignal > Settings > Keys & IDs. GitHub will not show its saved copies again, so create a second API key there for Vercel. Do not delete or replace the existing one: the new-century alerts use it.
   - `CRON_SECRET`: any long random text. Vercel sends it with each scheduled call, and the route refuses calls without it.
   - Optional: `LIVE_SERIES` (which series are on) and `LIVE_DAILY_BUDGET` (default 90).
3. **Check it with a real Test, before relying on it.** The code was written from the provider's documentation and has never seen a real Test scorecard. With a free key during play, open `https://api.cricapi.com/v1/currentMatches?apikey=KEY&offset=0` (the match should be listed), then `https://api.cricapi.com/v1/match_scorecard?apikey=KEY&id=MATCHID`. Things to confirm, all in `src/lib/live/cricketdata.js`: the endpoint name `match_scorecard`; that batters still at the crease read "not out" or empty; and that the scorecard keeps up with play. If the names differ, only that one file changes.
4. **New app release.** Done: 1.1.0, released 10 Dec 2026, with the age rating answers. People need that version to see the switches (More > Live Test alerts).

## How it keeps itself safe
- Deploying does nothing until step 2 is complete: the route answers "live alerts are not set up yet".
- Each alert is claimed in the database (`live_sent`) before it is sent, so two overlapping checks cannot send one twice. If OneSignal fails, the claim is released and the same alert is tried again at the next check.
- A scorecard that goes backwards (an out-of-date copy) is ignored.
- The first time a match is seen, nothing is announced: it only sends what changes after that.
- The route is `/api/live/tick`, and `vercel.json` runs it every 7 minutes. Two checks less than 3 minutes apart count as one. Each run writes what it did to Vercel > Logs.
- OneSignal's free plan covers 1,000 monthly users and six tags per person. Live alerts use five tags (`live_wickets`, `live_batter`, `live_team`, `live_partnership`, `live_match`).

## What happened on day 1 in Adelaide (17 Dec 2026), and the fix
No alerts were sent. Every check got "Scorecard ... not found" from `match_scorecard`, so each one fell back to paging through `currentMatches`. CricketData said "hits today exceeded hits limit" at 12:07pm Sydney time (about 40 minutes into play), and every later check asked again and was told "Blocked for 15 minutes", for the rest of the day. Our own cap of 90 never stepped in, so CricketData counts its hits differently from our count of requests.

Fixed 18 Dec:
- Once CricketData gives that limit wording, the alerts make no more requests until its new day (midnight GMT, 11am Sydney in summer). Logged as "CricketData limit reached".
- Once the scorecard is missing for a match, checks go straight to team scores and only try the scorecard again every 2 hours.
- Team scores come from one `match_info` request, and only fall back to searching `currentMatches` if that fails.

## Known limits
- **No batter names on the free plan, possibly.** If the scorecard call is refused, each check makes a second request for team scores. The alerts still send wickets ("4th wicket down", without who), team totals, innings ends and results, but not batter milestones, and partnerships are announced without names. That doubles the requests per check, so in that case widen the schedule to every 14 minutes.
- Partnerships are worked out, not read: the provider gives no fall-of-wicket list, so a partnership is counted from the first scorecard that shows the new wicket. It can be a few runs out, and is not announced if the site first sees the match in the middle of one.
- Alerts arrive up to about 7 minutes after the event, plus however far behind the data service is.
- The scorecard is a paid-plan feature and the service is small. If it proves unreliable, `cricketdata.js` is the only file to replace (Sportmonks, from about 29 euros a month, is the other provider looked at; its Test coverage was not confirmed).
- The OneSignal "filters by tag" call has not been run against the real service. Test it once with a phone that has the alerts on before the first Test it matters for.
