/**
 * Live Test alerts: turns two scorecard snapshots (a minute apart) into the things worth a notification.
 * Pure: no network, no clock. See docs/LIVE-ALERTS.md.
 *
 * A snapshot is the scorecard in one fixed shape, whatever the data provider calls things:
 *   { matchId, name, teams: [a, b], state: 'pre' | 'live' | 'done', status,
 *     innings: [{ team, runs, wickets, overs, batters: [{ name, runs, balls, out, how }] }] }
 *
 * Categories (what the reader switches on and off in the app): wickets, batter, team, partnership, match.
 */

export const CATEGORIES = ['wickets', 'batter', 'team', 'partnership', 'match'];
const STEP = 50;               // batters and teams: every 50 (50, 100, 150 ...)
const PARTNERSHIP_FROM = 100;  // partnerships: 100, 150, 200 ...

/** The multiples of `step` passed going from `a` up to `b`, from `min`. crossed(49, 120, 50) is [50, 100]. */
export function crossed(a, b, step = STEP, min = step) {
  const out = [];
  for (let m = Math.max(min, (Math.floor(a / step) + 1) * step); m <= b; m += step) out.push(m);
  return out;
}

/** If several milestones went by in one check, only the highest is worth a notification. */
const highest = (marks) => marks.slice(-1);

const byName = (batters) => new Map(batters.map((b) => [b.name, b]));
const empty = { runs: 0, wickets: 0, batters: [] };

/** The two batters at the crease: not out and have faced a ball, in batting order. */
const atCrease = (batters) => batters.filter((b) => !b.out && (b.balls > 0 || b.runs > 0)).slice(0, 2);

/** A provider that has gone backwards (a stale cache) must not be mistaken for news. */
export function isBehind(prev, next) {
  if (!prev) return false;
  if (next.innings.length < prev.innings.length) return true;
  return prev.innings.some((p, i) => next.innings[i].runs < p.runs || next.innings[i].wickets < p.wickets);
}

/**
 * Events between prev (null the first time the match is seen) and next.
 * `memo` carries what a single snapshot cannot tell us (where the current partnership began); pass back what this returns.
 * The first look at a match gives no events: we never announce what already happened.
 */
export function deriveEvents(prev, next, memo = {}) {
  const events = [];
  const pairs = {};
  const id = next.matchId;

  next.innings.forEach((n, i) => {
    const p = prev ? prev.innings[i] || empty : null;
    const m = (memo.pairs || {})[i];

    // partnership: runs since the last wicket fell
    const here = atCrease(n.batters);
    let base = null;
    if (n.wickets === 0) base = 0;
    else if (m && m.w === n.wickets && m.base != null) base = m.base;
    else if (p) {
      // a wicket fell since we last looked: what the pair now at the crease has scored since then counts as theirs
      const was = byName(p.batters);
      const gain = here.reduce((t, b) => t + (b.runs - (was.has(b.name) ? was.get(b.name).runs : 0)), 0);
      base = n.runs - gain;
    }
    const pRuns = base == null ? null : n.runs - base;
    pairs[i] = { w: n.wickets, base, p: pRuns };

    if (!p) return; // first sight: baseline only

    // Batter names are only comparable when both looks have them (the data service sometimes gives team scores alone)
    const comparable = !prev.innings[i] || p.batters.length > 0;

    // wickets
    const newWickets = n.wickets - p.wickets;
    if (newWickets > 0) {
      const was = byName(p.batters);
      const gone = !comparable ? [] : n.batters.filter((b) => b.out && !(was.has(b.name) && was.get(b.name).out)).slice(0, newWickets);
      for (let k = 0; k < newWickets; k++) {
        const b = gone[k] || null;
        events.push({ kind: 'wicket', category: 'wickets', key: `${id}|w|${i}|${p.wickets + k + 1}`, inn: i, no: p.wickets + k + 1, batter: b });
      }
    }

    // batter milestones (an innings that ends on one still counts)
    const was = byName(p.batters);
    for (const b of comparable ? n.batters : []) {
      const before = was.has(b.name) ? was.get(b.name).runs : 0;
      for (const mark of highest(crossed(before, b.runs))) events.push({ kind: 'batter', category: 'batter', key: `${id}|b|${i}|${b.name}|${mark}`, inn: i, batter: b, mark });
    }

    // team milestones
    for (const mark of highest(crossed(p.runs, n.runs))) events.push({ kind: 'team', category: 'team', key: `${id}|t|${i}|${mark}`, inn: i, mark });

    // partnerships of 100 and more (only once we know where this one began)
    if (pRuns != null) {
      const before = m && m.w === n.wickets && m.p != null ? m.p : 0;
      for (const mark of highest(crossed(before, pRuns, STEP, PARTNERSHIP_FROM))) events.push({ kind: 'partnership', category: 'partnership', key: `${id}|p|${i}|${n.wickets}|${mark}`, inn: i, mark, pair: here.map((b) => b.name) });
    }

    // an innings ends: all out now, or a later innings has started
    const closedNow = (n.wickets >= 10 && p.wickets < 10) || (prev && next.innings.length > i + 1 && prev.innings.length <= i + 1);
    if (closedNow) events.push({ kind: 'innings', category: 'match', key: `${id}|inn|${i}`, inn: i });
  });

  if (prev && prev.state !== 'done' && next.state === 'done') events.push({ kind: 'result', category: 'match', key: `${id}|result` });
  return { events, memo: { pairs } };
}
