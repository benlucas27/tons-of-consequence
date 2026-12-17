/**
 * One check of the live match, run every few minutes by the site (see vercel.json). Looks at the scorecard, works out what is
 * new, and sends each new alert once. All the outside parts (store, provider, sender) are handed in, so it is tested with stand-ins.
 * It is written to stay inside the data service's free allowance: it only asks during play, never twice within 3 minutes,
 * stops for good when the match is over, and the provider is wrapped in a daily cap (see budgetedFetch). See docs/LIVE-ALERTS.md.
 */
import { activeTest, liveTests } from './schedule.js';
import { deriveEvents, isBehind } from './events.js';
import { buildLivePush } from './messages.js';

const SEARCH_EVERY = 30 * 60 * 1000; // while the provider has not listed the match, ask at most this often
const MIN_GAP = 3 * 60 * 1000;       // two checks closer than this are one check run twice
const SCORECARD_RETRY = 2 * 60 * 60 * 1000; // once the scorecard is missing for a match, ask for it again at most this often
/** CricketData's day starts at midnight GMT (11am in Sydney in summer): the next one after `now`. */
const nextGmtMidnight = (now) => { const d = new Date(now); d.setUTCHours(24, 0, 0, 0); return d.getTime(); };
const idle = (why) => ({ status: 'idle', why });

export async function runTick({ now = new Date(), store, provider, sender, tests = liveTests() }) {
  const test = activeTest(now, tests);
  if (!test) return idle('no play on');

  const state = (await store.getState(test.key)) || {};
  if (state.snapshot && state.snapshot.state === 'done') return idle('match finished');
  if (state.lastCheck && now.getTime() - state.lastCheck < MIN_GAP) return idle('checked a moment ago');
  // After CricketData says the day's allowance is gone, every further request only extends its block: wait for its new day.
  if (state.blockedUntil && now.getTime() < state.blockedUntil) return idle('CricketData limit reached, waiting for its new day');

  try {
    return await check({ now, test, state, store, provider, sender });
  } catch (e) {
    if (e.budget) return idle('daily request budget used up');
    if (e.limited) {
      await store.saveState(test.key, { ...state, lastCheck: now.getTime(), blockedUntil: nextGmtMidnight(now) });
      return idle(`CricketData limit reached (${e.message}), waiting for its new day`);
    }
    throw e;
  }
}

async function check({ now, test, state, store, provider, sender }) {
  let matchId = state.matchId || null;
  const save = (patch) => store.saveState(test.key, { ...state, matchId, lastCheck: now.getTime(), blockedUntil: null, ...patch });

  if (!matchId) {
    if (state.lastSearch && now.getTime() - state.lastSearch < SEARCH_EVERY) return idle('match not listed yet');
    matchId = await provider.findMatchId(test);
    await save({ lastSearch: now.getTime() });
    if (!matchId) return idle('match not listed yet');
  }

  const prev = state.snapshot || null;
  // The scorecard was missing last time: go straight to team scores, and only try the scorecard again every 2 hours.
  const missingSince = prev && prev.source === 'teams' ? prev.scorecardTriedAt || 0 : 0;
  const skipScorecard = Boolean(missingSince) && now.getTime() - missingSince < SCORECARD_RETRY;
  const next = await provider.snapshot(matchId, { skipScorecard });
  if (next.source === 'teams') next.scorecardTriedAt = skipScorecard ? missingSince : now.getTime();
  if (isBehind(prev, next)) { await save({}); return idle('provider went backwards'); }

  const { events, memo } = deriveEvents(prev, next, state.memo || {});
  const sent = [];
  const failed = [];
  for (const ev of events) {
    const push = buildLivePush(ev, next);
    if (!(await store.claim(push.key))) continue; // already sent by an earlier or overlapping check
    try {
      await sender.send(push);
      sent.push(push.title);
    } catch (e) {
      await store.unclaim(push.key);
      failed.push(`${push.title}: ${e.message}`);
    }
  }
  // If any alert failed, the scorecard is not advanced, so the next check finds the same events and tries again.
  await save(failed.length ? {} : { snapshot: next, memo });
  return { status: failed.length ? 'partial' : 'ok', test: test.label, sent, failed };
}
