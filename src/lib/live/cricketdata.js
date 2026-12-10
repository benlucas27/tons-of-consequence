/**
 * The data provider: CricketData.org (the CricAPI service). Reads a match's scorecard and gives it back in the shape events.js uses.
 * Written from the provider's published documentation. NOT yet run against a real Test: check the endpoint names and the
 * not-out wording with a real key before relying on it (docs/LIVE-ALERTS.md, step 3). Everything here that depends on the
 * provider's wording is in this one file.
 */

const BASE = 'https://api.cricapi.com/v1';
// The scorecard is in the provider's "Fantasy" API (a paid-plan feature; the free key has a trial mode).
export const ENDPOINTS = { current: 'currentMatches', scorecard: 'match_scorecard' };
const PAGE = 25;     // currentMatches gives this many at a time, so a busy day spills onto later pages
const MAX_PAGES = 4; // each page is one request

const NOT_OUT = /^$|not\s*out|batting|did not bat|yet to bat/i;
const inningLabel = (s) => String(s || '').replace(/\s+Inning\s*\d*$/i, '').trim();

/** The provider's scorecard as a snapshot. Tolerant: a field it leaves out is zero, never a crash. */
export function toSnapshot(raw) {
  const d = raw && raw.data ? raw.data : raw || {};
  const score = Array.isArray(d.score) ? d.score : [];
  const card = Array.isArray(d.scorecard) ? d.scorecard : [];
  const status = d.status || '';
  const innings = score.map((s, i) => {
    const sheet = card[i] || {};
    const batters = (sheet.batting || []).map((b) => {
      const how = b['dismissal-text'] || b.dismissal || '';
      return { name: (b.batsman && b.batsman.name) || '', runs: Number(b.r) || 0, balls: Number(b.b) || 0, out: !NOT_OUT.test(String(how).trim()), how: NOT_OUT.test(String(how).trim()) ? '' : how };
    }).filter((b) => b.name);
    return { team: inningLabel(s.inning), runs: Number(s.r) || 0, wickets: Number(s.w) || 0, overs: Number(s.o) || 0, batters };
  });
  const finished = d.matchEnded === true || /\b(won by|match drawn|drawn|match tied|tied|abandoned)\b/i.test(status);
  return { matchId: d.id, name: d.name || '', teams: Array.isArray(d.teams) ? d.teams : [], status, state: finished ? 'done' : innings.length ? 'live' : 'pre', innings };
}

/** Finds the provider's id for a scheduled Test among the current matches, or null if it is not listed yet. */
export function pickMatch(list, test) {
  const first = Date.parse(test.firstBall);
  const wanted = test.teams.map((t) => t.toLowerCase());
  const hit = (list || []).find((m) => String(m.matchType).toLowerCase() === 'test'
    && wanted.every((t) => (m.teams || []).some((x) => String(x).toLowerCase() === t))
    && Math.abs(Date.parse(`${m.dateTimeGMT}Z`) - first) < 2 * 24 * 60 * 60 * 1000);
  return hit ? hit.id : null;
}

/** The provider, given an API key (and, in tests, stand-ins for fetch and the log). Never puts the key in an error message or the log. */
export function cricketData(apiKey, fetchImpl = fetch, log = console.log) {
  async function call(endpoint, params = {}) {
    const url = `${BASE}/${endpoint}?${new URLSearchParams({ apikey: apiKey, offset: '0', ...params })}`;
    const res = await fetchImpl(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`CricketData ${endpoint} answered ${res.status}`);
    const body = await res.json();
    if (body.status && body.status !== 'success') throw new Error(`CricketData ${endpoint}: ${String(body.reason || body.status).slice(0, 120)}`);
    return body;
  }
  // Walks the pages of current matches until `pick` finds what it wants.
  async function search(pick) {
    const seen = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const body = await call(ENDPOINTS.current, { offset: String(page * PAGE) });
      const list = body.data || [];
      seen.push(...list);
      const found = pick(list);
      if (found) return { found, seen };
      if (!list.length || !(body.info && body.info.totalRows > (page + 1) * PAGE)) break;
    }
    return { found: null, seen };
  }
  return {
    findMatchId: async (test) => {
      const { found, seen } = await search((list) => pickMatch(list, test));
      if (!found) {
        const close = seen.filter((m) => String(m.matchType).toLowerCase() === 'test' || (m.teams || []).some((t) => test.teams.includes(t)));
        log(`live: no match for ${test.label || test.teams.join(' v ')} among ${seen.length} current matches. Closest: ${close.slice(0, 6).map((m) => `${m.name} [${m.matchType}, ${m.dateTimeGMT}]`).join('; ') || 'none'}`);
      }
      return found;
    },
    // Falls back to team scores alone (no batters) if the scorecard is not available on this plan: wickets, team totals and results still work.
    snapshot: async (matchId) => {
      try {
        return toSnapshot(await call(ENDPOINTS.scorecard, { id: matchId }));
      } catch (e) {
        if (e.budget) throw e;
        log(`live: no scorecard (${e.message}), using team scores`);
        const { found: m } = await search((list) => list.find((x) => x.id === matchId));
        if (!m) throw e;
        return toSnapshot(m);
      }
    },
  };
}

/** Wraps fetch so that every request first asks `spend()` whether the day's allowance has room; if not, nothing is sent. */
export function budgetedFetch(spend, fetchImpl = fetch) {
  return async (...args) => {
    if (!(await spend())) throw Object.assign(new Error('daily request budget used up'), { budget: true });
    return fetchImpl(...args);
  };
}
