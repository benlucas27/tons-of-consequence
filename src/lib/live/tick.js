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
const idle = (why) => ({ status: 'idle', why });

export async function runTick({ now = new Date(), store, provider, sender, tests = liveTests() }) {
  const test = activeTest(now, tests);
  if (!test) return idle('no play on');

  const state = (await store.getState(test.key)) || {};
  if (state.snapshot && state.snapshot.state === 'done') return idle('match finished');
  if (state.lastCheck && now.getTime() - state.lastCheck < MIN_GAP) return idle('checked a moment ago');

  try {
    return await check({ now, test, state, store, provider, sender });
  } catch (e) {
    if (e.budget) return idle('daily request budget used up');
    throw e;
  }
}

async function check({ now, test, state, store, provider, sender }) {
  let matchId = state.matchId || null;
  const save = (patch) => store.saveState(test.key, { ...state, matchId, lastCheck: now.getTime(), ...patch });

  if (!matchId) {
    if (state.lastSearch && now.getTime() - state.lastSearch < SEARCH_EVERY) return idle('match not listed yet');
    matchId = await provider.findMatchId(test);
    await save({ lastSearch: now.getTime() });
    if (!matchId) return idle('match not listed yet');
  }

  const next = await provider.snapshot(matchId);
  const prev = state.snapshot || null;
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
