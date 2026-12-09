/**
 * Which Tests the live alerts watch, and when play can be on. Alerts are switched on per SERIES:
 *   - each series below has `on: true` or `on: false`, or
 *   - set LIVE_SERIES in Vercel (for example "nz-2026-27,ind-2027") to name exactly the series that are on, whatever `on` says.
 * To add a series, add a block. First-ball times are UTC (Perth 10:20 AWST, Adelaide 11:00 ACDT, Melbourne and Sydney 10:30 AEDT);
 * check them against cricket.com.au, which lists some days a little differently.
 */
export const SERIES = [
  {
    key: 'nz-2026-27',
    label: 'Australia v New Zealand, 2026-27',
    on: true,
    tests: [
      { key: 'nz-1', label: 'Australia v New Zealand, 1st Test, Perth', teams: ['Australia', 'New Zealand'], firstBall: '2026-12-09T02:20:00Z', days: 5 },
      { key: 'nz-2', label: 'Australia v New Zealand, 2nd Test, Adelaide', teams: ['Australia', 'New Zealand'], firstBall: '2026-12-17T00:30:00Z', days: 5 },
      { key: 'nz-3', label: 'Australia v New Zealand, 3rd Test, Melbourne', teams: ['Australia', 'New Zealand'], firstBall: '2026-12-25T23:30:00Z', days: 5 },
      { key: 'nz-4', label: 'Australia v New Zealand, 4th Test, Sydney', teams: ['Australia', 'New Zealand'], firstBall: '2027-01-03T23:30:00Z', days: 5 },
    ],
  },
];

/** The Tests of every series that is switched on. */
export function liveTests(series = SERIES, only = typeof process !== 'undefined' ? process.env.LIVE_SERIES : '') {
  const named = String(only || '').split(',').map((s) => s.trim()).filter(Boolean);
  return series.filter((s) => (named.length ? named.includes(s.key) : s.on)).flatMap((s) => s.tests);
}

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** The Test being played at `now` (15 minutes before the first ball to 8 hours after, each day), or null. */
export function activeTest(now, tests = liveTests()) {
  const t = now.getTime();
  return tests.find((x) => {
    const start = Date.parse(x.firstBall);
    for (let d = 0; d < x.days; d++) {
      const open = start + d * DAY - 15 * MIN;
      if (t >= open && t <= open + 8 * HOUR + 15 * MIN) return true;
    }
    return false;
  }) || null;
}
