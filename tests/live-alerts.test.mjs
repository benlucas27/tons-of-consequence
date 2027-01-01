import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { crossed, deriveEvents, isBehind } from '../src/lib/live/events.js';
import { buildLivePush } from '../src/lib/live/messages.js';
import { activeTest, liveTests, SERIES } from '../src/lib/live/schedule.js';
import { runTick } from '../src/lib/live/tick.js';
import { toSnapshot, pickMatch, cricketData, budgetedFetch } from '../src/lib/live/cricketdata.js';

const require_vercel = () => readFileSync(new URL('../vercel.json', import.meta.url), 'utf8');
const bat = (name, runs, balls, how = '') => ({ name, runs, balls, out: Boolean(how), how });
const inn = (team, runs, wickets, overs, batters) => ({ team, runs, wickets, overs, batters });
const snap = (innings, extra = {}) => ({ matchId: 'm1', name: 'Australia v New Zealand, 1st Test', teams: ['Australia', 'New Zealand'], state: 'live', status: '', innings, ...extra });
const kinds = (r) => r.events.map((e) => e.kind);

test('milestones are the multiples passed, and none are repeated', () => {
  assert.deepEqual(crossed(49, 120), [50, 100]);
  assert.deepEqual(crossed(50, 99), []);
  assert.deepEqual(crossed(0, 49), []);
  assert.deepEqual(crossed(90, 260, 50, 100), [100, 150, 200, 250]);
});

test('the first look at a match announces nothing, however much has happened', () => {
  const now = snap([inn('Australia', 300, 4, 80, [bat('Steve Smith', 110, 150), bat('Travis Head', 60, 70)])]);
  assert.deepEqual(deriveEvents(null, now).events, []);
});

test('a wicket names the batter, how he was out, and the score', () => {
  const a = snap([inn('Australia', 150, 2, 40, [bat('David Warner', 30, 40, 'c Latham b Henry'), bat('Marnus Labuschagne', 50, 80)])]);
  const b = snap([inn('Australia', 160, 3, 42.1, [bat('David Warner', 30, 40, 'c Latham b Henry'), bat('Marnus Labuschagne', 55, 90, 'lbw b Jamieson'), bat('Steve Smith', 0, 2)])]);
  const r = deriveEvents(a, b, deriveEvents(null, a).memo);
  const w = r.events.find((e) => e.kind === 'wicket');
  assert.equal(w.batter.name, 'Marnus Labuschagne');
  assert.equal(w.no, 3);
  const p = buildLivePush(w, b);
  assert.equal(p.title, 'Wicket! Marnus Labuschagne 55');
  assert.equal(p.body, 'lbw b Jamieson. 55 off 90. Australia 160/3 (42.1 ov)');
  assert.equal(p.category, 'wickets');
});

test('a batter who goes past 50 and 100 in one check gets one alert, for the 100, which asks the ToC question', () => {
  const a = snap([inn('Australia', 180, 2, 50, [bat('Steve Smith', 45, 80), bat('Travis Head', 20, 25)])]);
  const b = snap([inn('Australia', 260, 2, 60, [bat('Steve Smith', 104, 130), bat('Travis Head', 22, 30)])]);
  const marks = deriveEvents(a, b).events.filter((e) => e.kind === 'batter').map((e) => e.mark);
  assert.deepEqual(marks, [100]);
  const hundred = deriveEvents(a, b).events.find((e) => e.kind === 'batter' && e.mark === 100);
  assert.match(buildLivePush(hundred, b).body, /Could it be a ToC\?/);
  const c = snap([inn('Australia', 200, 2, 52, [bat('Steve Smith', 50, 88), bat('Travis Head', 20, 25)])]);
  const fifty = deriveEvents(a, c).events.find((e) => e.kind === 'batter');
  assert.equal(buildLivePush(fifty, c).body, '50 off 88 balls, still batting. Australia 200/2 (52 ov)');
  assert.doesNotMatch(buildLivePush(fifty, c).body, /ToC/);
  const late = snap([inn('Australia', 205, 2, 53, [bat('Steve Smith', 56, 95), bat('Travis Head', 20, 25)])]);
  assert.match(buildLivePush(deriveEvents(a, late).events.find((e) => e.kind === 'batter'), late).body, /^Now 56 off 95 balls, still batting\./);
});

test('team milestones every 50, and a batter out on a milestone still counts', () => {
  const a = snap([inn('New Zealand', 240, 5, 70, [bat('Kane Williamson', 49, 100)])]);
  const b = snap([inn('New Zealand', 252, 6, 72, [bat('Kane Williamson', 51, 104, 'b Cummins')])]);
  const r = deriveEvents(a, b);
  assert.deepEqual(kinds(r).sort(), ['batter', 'team', 'wicket']);
  const sixes = deriveEvents(snap([inn('Australia', 100, 1, 30, [])]), snap([inn('Australia', 260, 1, 60, [])]));
  assert.deepEqual(sixes.events.filter((e) => e.kind === 'team').map((e) => e.mark), [250], 'several marks in one check: only the highest');
  assert.equal(r.events.find((e) => e.kind === 'team').mark, 250);
  assert.equal(buildLivePush(r.events.find((e) => e.kind === 'batter'), b).title, 'Kane Williamson out after reaching 50');
});

test('a 100-run partnership is announced once, from where the last wicket fell', () => {
  // wicket 3 falls; Smith (20) and Head (0) then add 100
  const w3 = snap([inn('Australia', 150, 3, 40, [bat('Out One', 70, 90, 'b X'), bat('Steve Smith', 20, 30), bat('Travis Head', 0, 0)])]);
  const before = snap([inn('Australia', 150, 3, 40, [bat('Out One', 70, 90, 'b X'), bat('Steve Smith', 20, 30), bat('Travis Head', 0, 0)])]);
  const first = deriveEvents(null, before); // first sight, 3 down: where this partnership began is unknown
  const mid = snap([inn('Australia', 230, 3, 55, [bat('Out One', 70, 90, 'b X'), bat('Steve Smith', 60, 90), bat('Travis Head', 40, 50)])]);
  assert.deepEqual(deriveEvents(before, mid, first.memo).events.filter((e) => e.kind === 'partnership'), [], 'not announced: its start was never seen');

  // the next wicket falls, and a new pair builds a hundred over two checks
  const w4 = snap([inn('Australia', 235, 4, 56, [bat('Out One', 70, 90, 'b X'), bat('Steve Smith', 60, 90, 'c Y b Z'), bat('Travis Head', 41, 52), bat('Alex Carey', 0, 1)])]);
  const r4 = deriveEvents(mid, w4, deriveEvents(before, mid, first.memo).memo);
  const near = snap([inn('Australia', 300, 4, 70, [bat('Out One', 70, 90, 'b X'), bat('Steve Smith', 60, 90, 'c Y b Z'), bat('Travis Head', 80, 100), bat('Alex Carey', 20, 30)])]);
  const rNear = deriveEvents(w4, near, r4.memo);
  assert.equal(rNear.events.filter((e) => e.kind === 'partnership').length, 0); // about 65 so far
  const over = snap([inn('Australia', 345, 4, 80, [bat('Out One', 70, 90, 'b X'), bat('Steve Smith', 60, 90, 'c Y b Z'), bat('Travis Head', 100, 120), bat('Alex Carey', 45, 60)])]);
  const rOver = deriveEvents(near, over, rNear.memo);
  const p = rOver.events.filter((e) => e.kind === 'partnership');
  assert.equal(p.length, 1);
  assert.equal(p[0].mark, 100);
  assert.equal(buildLivePush(p[0], over).body, 'Head and Carey have put on 100 for the 5th wicket. Australia 345/4 (80 ov)');
  const again = deriveEvents(over, over, rOver.memo);
  assert.deepEqual(again.events, []);
});

test('an opening partnership is known from the start', () => {
  const a = snap([inn('Australia', 90, 0, 20, [bat('Usman Khawaja', 40, 60), bat('Sam Konstas', 45, 55)])]);
  const b = snap([inn('Australia', 105, 0, 24, [bat('Usman Khawaja', 50, 70), bat('Sam Konstas', 52, 62)])]);
  const r = deriveEvents(a, b, deriveEvents(null, a).memo);
  assert.ok(r.events.some((e) => e.kind === 'partnership' && e.mark === 100));
});

test('an innings closing and the result are alerts for the "match" category', () => {
  const a = snap([inn('Australia', 380, 9, 100, [bat('Last Man', 5, 10)])]);
  const b = snap([inn('Australia', 392, 10, 103, [bat('Last Man', 17, 20, 'b Henry')])]);
  const r = deriveEvents(a, b);
  const closed = r.events.find((e) => e.kind === 'innings');
  assert.equal(buildLivePush(closed, b).title, 'Australia all out for 392');
  const done = snap(b.innings, { state: 'done', status: 'Australia won by an innings and 40 runs' });
  const end = deriveEvents(b, done).events.find((e) => e.kind === 'result');
  assert.equal(buildLivePush(end, done).body, 'Australia won by an innings and 40 runs');
  assert.equal(end.category, 'match');
});

test('a scorecard that goes backwards (a stale copy) is not news', () => {
  const a = snap([inn('Australia', 200, 3, 50, [])]);
  assert.equal(isBehind(a, snap([inn('Australia', 190, 3, 48, [])])), true);
  assert.equal(isBehind(a, snap([inn('Australia', 201, 3, 50.1, [])])), false);
  assert.equal(isBehind(null, a), false);
});

test('no live alert ever spells it TOC or Toc', () => {
  const a = snap([inn('Australia', 90, 0, 20, [bat('Usman Khawaja', 95, 120)])]);
  const b = snap([inn('Australia', 120, 0, 25, [bat('Usman Khawaja', 150, 190)])]);
  for (const e of deriveEvents(a, b).events) {
    const p = buildLivePush(e, b);
    assert.doesNotMatch(`${p.title} ${p.body}`, /TOC|Toc/);
  }
});

test('the alerts only look at the provider during play', () => {
  assert.equal(activeTest(new Date('2026-12-09T02:10:00Z')).key, 'nz-1', '10 minutes before the first ball');
  assert.equal(activeTest(new Date('2026-12-09T01:40:00Z')), null, 'long before the first ball');
  assert.equal(activeTest(new Date('2026-12-09T09:00:00Z')).key, 'nz-1', 'late afternoon');
  assert.equal(activeTest(new Date('2026-12-09T14:00:00Z')), null, 'long after stumps');
  assert.equal(activeTest(new Date('2026-12-12T03:00:00Z')).key, 'nz-1', 'day four');
  assert.equal(activeTest(new Date('2026-12-14T03:00:00Z')), null, 'day six does not exist');
  assert.equal(activeTest(new Date('2026-12-26T00:00:00Z')).key, 'nz-3', 'Boxing Day, 11am in Melbourne');
});

test('a series can be switched on and off, in the file or by LIVE_SERIES', () => {
  const series = [
    { key: 'a', on: true, tests: [{ key: 'a1' }] },
    { key: 'b', on: false, tests: [{ key: 'b1' }, { key: 'b2' }] },
  ];
  assert.deepEqual(liveTests(series, '').map((x) => x.key), ['a1']);
  assert.deepEqual(liveTests(series, 'b').map((x) => x.key), ['b1', 'b2'], 'named series are on, whatever the file says');
  assert.deepEqual(liveTests(series, ' a , b ').map((x) => x.key), ['a1', 'b1', 'b2']);
  assert.deepEqual(liveTests(series, 'nope'), []);
  assert.equal(activeTest(new Date('2026-12-09T03:00:00Z'), liveTests(SERIES, 'nope')), null, 'switched off: no play is watched');
});

test('a day of watching fits inside the free allowance of 100 requests', () => {
  // when switched on, the cron runs at :00 :07 :14 ... :56 (see docs/LIVE-ALERTS.md): 9 checks an hour, over the longest window the alerts watch
  const window = 8.5; // hours: 15 minutes before the first ball to 8 hours after, with a margin
  assert.ok(Math.ceil(window * 9) + 2 <= 90, 'checks plus a match search stay under the cap of 90');
});

test('no scheduled job runs more than once a day, because Vercel\'s free plan refuses the whole site if one does', () => {
  for (const { path, schedule } of JSON.parse(require_vercel()).crons ?? []) {
    assert.match(schedule, /^\d+ \d+ /, `${path} runs more than once a day (${schedule})`);
  }
});

// ---- the check as a whole, with stand-ins for the database, the provider and OneSignal

function stand({ snapshots, failFirstSend = false, listed = true, snapshotError = null }) {
  const db = { state: null, sent: new Set() };
  const outbox = [];
  const counts = { search: 0, snapshot: 0 };
  let fail = failFirstSend;
  return {
    outbox, db, counts,
    store: {
      getState: async () => db.state,
      saveState: async (_k, s) => { db.state = JSON.parse(JSON.stringify(s)); },
      claim: async (k) => (db.sent.has(k) ? false : (db.sent.add(k), true)),
      unclaim: async (k) => { db.sent.delete(k); },
    },
    provider: {
      findMatchId: async () => { counts.search++; return listed ? 'm1' : null; },
      snapshot: async () => { if (snapshotError) throw snapshotError; return snapshots[Math.min(counts.snapshot++, snapshots.length - 1)]; },
    },
    sender: { send: async (p) => { if (fail) { fail = false; throw new Error('OneSignal answered 500'); } outbox.push(p.title); } },
  };
}
// the i-th check of the day, 7 minutes apart, from 11:00am Perth time on the first day of the first Test
const at = (i = 0) => new Date(Date.parse('2026-12-09T03:00:00Z') + i * 7 * 60 * 1000);
const A = snap([inn('Australia', 150, 2, 40, [bat('Marnus Labuschagne', 49, 80), bat('Steve Smith', 10, 15)])]);
const B = snap([inn('Australia', 160, 2, 42, [bat('Marnus Labuschagne', 52, 86), bat('Steve Smith', 12, 18)])]);

test('the check sends each alert once, even when the same scorecard comes back', async () => {
  const s = stand({ snapshots: [A, B, B] });
  assert.equal((await runTick({ now: at(0), ...s })).sent.length, 0, 'first look');
  assert.equal((await runTick({ now: at(1), ...s })).sent.length, 1);
  assert.equal((await runTick({ now: at(2), ...s })).sent.length, 0);
  assert.deepEqual(s.outbox, ['Marnus Labuschagne reaches 50']);
});

test('if OneSignal fails the alert is tried again at the next check, and not twice', async () => {
  const s = stand({ snapshots: [A, B, B], failFirstSend: true });
  await runTick({ now: at(0), ...s });
  const failed = await runTick({ now: at(1), ...s });
  assert.equal(failed.status, 'partial');
  assert.deepEqual(s.outbox, []);
  const retry = await runTick({ now: at(2), ...s });
  assert.equal(retry.status, 'ok');
  assert.deepEqual(s.outbox, ['Marnus Labuschagne reaches 50']);
});

test('nothing happens outside play, and the provider is not asked', async () => {
  const s = stand({ snapshots: [] });
  s.provider.snapshot = async () => { throw new Error('should not be called'); };
  assert.equal((await runTick({ now: new Date('2026-12-09T15:00:00Z'), ...s })).status, 'idle');
});

test('two checks within 3 minutes are one check: the provider is asked once', async () => {
  const s = stand({ snapshots: [A, B] });
  await runTick({ now: at(0), ...s });
  const again = await runTick({ now: new Date(at(0).getTime() + 60 * 1000), ...s });
  assert.equal(again.why, 'checked a moment ago');
  assert.equal(s.counts.snapshot, 1);
});

test('when the daily allowance is used up, nothing is sent and the next check picks up where this one stopped', async () => {
  const s = stand({ snapshots: [A, B] });
  await runTick({ now: at(0), ...s });
  const real = s.provider.snapshot;
  s.provider.snapshot = async () => { throw Object.assign(new Error('daily request budget used up'), { budget: true }); };
  const out = await runTick({ now: at(1), ...s });
  assert.deepEqual([out.status, out.why], ['idle', 'daily request budget used up']);
  assert.deepEqual(s.outbox, []);
  s.provider.snapshot = real;
  assert.equal((await runTick({ now: at(2), ...s })).sent.length, 1, 'the 50 is still announced once the allowance is back');
});

test('once the match is over the provider is never asked again', async () => {
  const done = snap(B.innings, { state: 'done', status: 'Australia won by 5 wkts' });
  const s = stand({ snapshots: [A, done] });
  await runTick({ now: at(0), ...s });
  assert.ok((await runTick({ now: at(1), ...s })).sent.includes('Full time'));
  const calls = s.counts.snapshot;
  const after = await runTick({ now: at(2), ...s });
  assert.equal(after.why, 'match finished');
  assert.equal(s.counts.snapshot, calls);
});

test('a match the provider has not listed is searched for at most every 30 minutes', async () => {
  const s = stand({ snapshots: [A], listed: false });
  for (let i = 0; i < 4; i++) await runTick({ now: at(i), ...s }); // 0, 7, 14, 21 minutes
  assert.equal(s.counts.search, 1);
  await runTick({ now: at(5), ...s }); // 35 minutes
  assert.equal(s.counts.search, 2);
  assert.equal(s.counts.snapshot, 0);
});

test('a series that is switched off is not watched', async () => {
  const s = stand({ snapshots: [A] });
  const out = await runTick({ now: at(0), ...s, tests: liveTests(SERIES, 'some-other-series') });
  assert.equal(out.status, 'idle');
  assert.equal(s.counts.search, 0);
});

// ---- team scores alone (the scorecard not available on the plan)

test('without batter names, wickets and team totals still work, and names reappearing mid-innings are not mistaken for news', () => {
  const a = snap([inn('Australia', 190, 3, 50, [])]);
  const b = snap([inn('Australia', 205, 4, 53, [])]);
  const r = deriveEvents(a, b);
  assert.deepEqual(kinds(r).sort(), ['team', 'wicket']);
  assert.equal(buildLivePush(r.events.find((e) => e.kind === 'wicket'), b).title, 'Wicket! 4th wicket down');

  // the scorecard is back: a batter already on 120 must not produce a "reaches 100" or a wrong dismissal
  const c = snap([inn('Australia', 260, 4, 66, [bat('Out One', 70, 90, 'b X'), bat('Steve Smith', 120, 160), bat('Travis Head', 30, 40)])]);
  assert.deepEqual(deriveEvents(b, c, deriveEvents(a, b).memo).events.filter((e) => e.kind === 'batter' || e.kind === 'wicket'), []);
});

// ---- the provider's requests

test('if the scorecard is not available, the provider falls back to team scores from match_info (two requests, no batters)', async () => {
  const paths = [];
  const fetchImpl = async (url) => {
    const path = new URL(url).pathname.split('/').pop();
    paths.push(path);
    if (path === 'match_scorecard') return { ok: true, status: 200, json: async () => ({ status: 'failure', reason: 'ERR: Scorecard abc not found' }) };
    return { ok: true, status: 200, json: async () => ({ status: 'success', data: { id: 'abc', name: 'x', teams: ['Australia', 'New Zealand'], status: 'Day 1', matchType: 'test', score: [{ r: 150, w: 2, o: 40, inning: 'Australia Inning 1' }] } }) };
  };
  const s = await cricketData('KEY', fetchImpl, () => {}).snapshot('abc');
  assert.equal(s.innings[0].runs, 150);
  assert.deepEqual(s.innings[0].batters, []);
  assert.equal(s.source, 'teams');
  assert.deepEqual(paths, ['match_scorecard', 'match_info']);
  paths.length = 0;
  assert.equal((await cricketData('KEY', fetchImpl, () => {}).snapshot('abc', { skipScorecard: true })).innings[0].runs, 150);
  assert.deepEqual(paths, ['match_info'], 'skipping the scorecard costs one request');
});

test('if match_info fails too, the provider searches the current matches', async () => {
  const paths = [];
  const fetchImpl = async (url) => {
    const path = new URL(url).pathname.split('/').pop();
    paths.push(path);
    if (path !== 'currentMatches') return { ok: false, status: 403, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ status: 'success', data: [{ id: 'abc', name: 'x', teams: ['Australia', 'New Zealand'], status: 'Day 1', matchType: 'test', score: [{ r: 150, w: 2, o: 40, inning: 'Australia Inning 1' }] }] }) };
  };
  assert.equal((await cricketData('KEY', fetchImpl, () => {}).snapshot('abc')).innings[0].runs, 150);
  assert.deepEqual(paths, ['match_scorecard', 'match_info', 'currentMatches']);
});

test("CricketData's limit wording stops the provider at once, with no fallback requests", async () => {
  for (const reason of ['hits today exceeded hits limit', 'Blocked for 15 minutes', 'Blocking since hits today exceeded hits limit']) {
    let made = 0;
    const fetchImpl = async () => { made++; return { ok: true, status: 200, json: async () => ({ status: 'failure', reason }) }; };
    await assert.rejects(() => cricketData('KEY', fetchImpl, () => {}).snapshot('abc'), (e) => e.limited === true);
    assert.equal(made, 1, reason);
  }
});

test('after CricketData says the limit is reached, no request is made until its new day (midnight GMT)', async () => {
  const s = stand({ snapshots: [A, B] });
  await runTick({ now: at(0), ...s });
  const real = s.provider.snapshot;
  let asked = 0;
  s.provider.snapshot = async () => { asked++; throw Object.assign(new Error('CricketData match_scorecard: hits today exceeded hits limit'), { limited: true }); };
  assert.match((await runTick({ now: at(1), ...s })).why, /limit reached/);
  for (let i = 2; i < 20; i++) assert.match((await runTick({ now: at(i), ...s })).why, /waiting for its new day/);
  assert.equal(asked, 1, 'one request, not one every check');
  s.provider.snapshot = real;
  assert.ok(s.db.state.blockedUntil === Date.parse('2026-12-10T00:00:00Z'));
  assert.equal((await runTick({ now: new Date('2026-12-10T02:30:00Z'), ...s })).status, 'ok', 'day 2 of the Test, after the reset');
  assert.equal(s.db.state.blockedUntil, null);
});

test('once the scorecard is missing, later checks skip it and try again only every 2 hours', async () => {
  const s = stand({ snapshots: [] });
  const skips = [];
  s.provider.snapshot = async (_id, { skipScorecard } = {}) => { skips.push(skipScorecard); return { ...A, source: 'teams' }; };
  for (let i = 0; i < 20; i++) await runTick({ now: at(i), ...s }); // 0 to 133 minutes
  assert.deepEqual(skips.map((x, i) => (x ? null : i)).filter((x) => x !== null), [0, 18], 'asked at the start and again after 2 hours (126 minutes)');
});

test('the daily cap stops requests before they are made, and the key never appears in an error', async () => {
  let allowed = 2;
  let made = 0;
  const f = budgetedFetch(async () => allowed-- > 0, async () => { made++; return { ok: false, status: 500, json: async () => ({}) }; });
  await f('a'); await f('b');
  await assert.rejects(() => f('c'), (e) => e.budget === true);
  assert.equal(made, 2);
  await assert.rejects(() => cricketData('SECRETKEY', async () => ({ ok: false, status: 500, json: async () => ({}) })).snapshot('abc'), (e) => !/SECRETKEY/.test(e.message));
});

test('a Test listed after the first 25 matches is found on a later page', async () => {
  const offsets = [];
  const other = Array.from({ length: 25 }, (_, i) => ({ id: `t20-${i}`, matchType: 't20', teams: ['A', 'B'], dateTimeGMT: '2026-12-09T08:00:00' }));
  const ours = { id: 'yes', matchType: 'test', teams: ['Australia', 'New Zealand'], dateTimeGMT: '2026-12-09T02:20:00' };
  const fetchImpl = async (url) => {
    const offset = new URL(url).searchParams.get('offset');
    offsets.push(offset);
    return { ok: true, status: 200, json: async () => ({ status: 'success', info: { totalRows: 26 }, data: offset === '0' ? other : [ours] }) };
  };
  assert.equal(await cricketData('KEY', fetchImpl).findMatchId({ teams: ['Australia', 'New Zealand'], firstBall: '2026-12-09T02:20:00Z' }), 'yes');
  assert.deepEqual(offsets, ['0', '25']);
});

test('when the Test is not listed, the search stops at the last page and says what it saw, without the key', async () => {
  let made = 0;
  const lines = [];
  const fetchImpl = async () => { made++; return { ok: true, status: 200, json: async () => ({ status: 'success', info: { totalRows: 1 }, data: [{ id: 'x', name: 'India vs England', matchType: 'test', teams: ['India', 'England'], dateTimeGMT: '2026-12-09T04:00:00' }] }) }; };
  assert.equal(await cricketData('SECRETKEY', fetchImpl, (l) => lines.push(l)).findMatchId({ teams: ['Australia', 'New Zealand'], firstBall: '2026-12-09T02:20:00Z' }), null);
  assert.equal(made, 1);
  assert.match(lines[0], /among 1 current matches\. Closest: India vs England/);
  assert.doesNotMatch(lines.join(), /SECRETKEY/);
});

// ---- the provider's wording

const raw = { status: 'success', data: { id: 'abc', name: 'Australia vs New Zealand, 1st Test', teams: ['Australia', 'New Zealand'], status: 'Day 1: Australia 2/150', matchType: 'test',
  score: [{ r: 150, w: 2, o: 40.3, inning: 'Australia Inning 1' }],
  scorecard: [{ inning: 'Australia Inning 1', batting: [
    { batsman: { id: '1', name: 'David Warner' }, dismissal: 'catch', 'dismissal-text': 'c Latham b Henry', r: 30, b: 40 },
    { batsman: { id: '2', name: 'Steve Smith' }, dismissal: '', 'dismissal-text': 'not out', r: 52, b: 70 },
    { batsman: { id: '3', name: 'Travis Head' }, 'dismissal-text': '', r: 0, b: 0 }] }] } };

test('the provider scorecard becomes a snapshot', () => {
  const s = toSnapshot(raw);
  assert.equal(s.innings[0].team, 'Australia');
  assert.deepEqual(s.innings[0].batters.map((b) => [b.name, b.runs, b.out]), [['David Warner', 30, true], ['Steve Smith', 52, false], ['Travis Head', 0, false]]);
  assert.equal(s.state, 'live');
  assert.equal(toSnapshot({ data: { ...raw.data, status: 'Australia won by 7 wkts' } }).state, 'done');
  assert.equal(toSnapshot({ data: { id: 'x', score: [] } }).state, 'pre');
});

test('the Test is found among the current matches by teams, format and date', () => {
  const t = { teams: ['Australia', 'New Zealand'], firstBall: '2026-12-09T02:20:00Z' };
  const list = [
    { id: 'odi', matchType: 'odi', teams: ['Australia', 'New Zealand'], dateTimeGMT: '2026-12-09T02:20:00' },
    { id: 'old', matchType: 'test', teams: ['Australia', 'New Zealand'], dateTimeGMT: '2026-03-01T02:20:00' },
    { id: 'yes', matchType: 'test', teams: ['New Zealand', 'Australia'], dateTimeGMT: '2026-12-09T02:20:00' }];
  assert.equal(pickMatch(list, t), 'yes');
  assert.equal(pickMatch([], t), null);
});
