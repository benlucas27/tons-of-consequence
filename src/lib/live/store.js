/**
 * Where the alerts keep what they know between checks: the last scorecard seen per Test, the alerts already sent
 * (so two overlapping checks never send one twice), and a tally of requests made to the data service (for its daily cap).
 * Uses the site's existing database (src/lib/db.js).
 */
import { sql } from '../db.js';

let ready = false;
async function setup(db) {
  if (ready) return;
  await db`create table if not exists live_state (test_key text primary key, match_id text, snapshot jsonb, memo jsonb, last_search timestamptz, last_check timestamptz, updated_at timestamptz not null default now())`;
  await db`alter table live_state add column if not exists blocked_until timestamptz`;
  await db`create table if not exists live_sent (key text primary key, sent_at timestamptz not null default now())`;
  await db`create table if not exists live_calls (at timestamptz not null default now())`;
  await db`create index if not exists live_calls_at on live_calls (at)`;
  ready = true;
}

const ms = (t) => (t ? new Date(t).getTime() : 0);
const iso = (n) => (n ? new Date(n).toISOString() : null);

/** The store, or null when the site has no database set up. */
export function databaseStore() {
  const db = sql();
  if (!db) return null;
  return {
    async getState(testKey) {
      await setup(db);
      const [r] = await db`select match_id, snapshot, memo, last_search, last_check, blocked_until from live_state where test_key = ${testKey}`;
      return r ? { matchId: r.match_id, snapshot: r.snapshot, memo: r.memo, lastSearch: ms(r.last_search), lastCheck: ms(r.last_check), blockedUntil: ms(r.blocked_until) } : null;
    },
    async saveState(testKey, s) {
      await setup(db);
      await db`insert into live_state (test_key, match_id, snapshot, memo, last_search, last_check, blocked_until, updated_at)
        values (${testKey}, ${s.matchId || null}, ${JSON.stringify(s.snapshot || null)}::jsonb, ${JSON.stringify(s.memo || null)}::jsonb, ${iso(s.lastSearch)}, ${iso(s.lastCheck)}, ${iso(s.blockedUntil)}, now())
        on conflict (test_key) do update set match_id = excluded.match_id, snapshot = excluded.snapshot, memo = excluded.memo, last_search = excluded.last_search, last_check = excluded.last_check, blocked_until = excluded.blocked_until, updated_at = now()`;
    },
    /** True if this call is the one that gets to send the alert. */
    async claim(key) {
      await setup(db);
      const rows = await db`insert into live_sent (key) values (${key}) on conflict (key) do nothing returning key`;
      return rows.length === 1;
    },
    async unclaim(key) {
      await setup(db);
      await db`delete from live_sent where key = ${key}`;
    },
    /** Records one request to the data service and says yes, unless `cap` have already been made in the last 24 hours. */
    async spend(cap) {
      await setup(db);
      await db`delete from live_calls where at < now() - interval '2 days'`;
      const rows = await db`insert into live_calls (at) select now() where (select count(*) from live_calls where at > now() - interval '24 hours') < ${cap}::int returning at`;
      return rows.length === 1;
    },
  };
}
