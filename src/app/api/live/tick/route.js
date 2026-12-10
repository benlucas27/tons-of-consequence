import { runTick } from '@/lib/live/tick';
import { cricketData, budgetedFetch } from '@/lib/live/cricketdata';
import { oneSignal } from '@/lib/live/onesignal';
import { databaseStore } from '@/lib/live/store';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * GET /api/live/tick : one check of the live Test, called every 7 minutes by the schedule in vercel.json.
 * Vercel sends "Authorization: Bearer <CRON_SECRET>"; anything else is turned away. Does nothing until all of
 * CRON_SECRET, CRICKETDATA_API_KEY, ONESIGNAL_APP_ID and ONESIGNAL_API_KEY are set (and a database), so deploying it is safe.
 * LIVE_DAILY_BUDGET (default 90) is the most requests it will make to CricketData in any 24 hours; its free plan allows 100.
 */
export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return json({ error: 'not allowed' }, 401);

  const { CRICKETDATA_API_KEY: cd, ONESIGNAL_APP_ID: appId, ONESIGNAL_API_KEY: osKey } = process.env;
  const store = databaseStore();
  if (!cd || !appId || !osKey || !store) return json({ status: 'off', why: 'live alerts are not set up yet' });

  const cap = Number(process.env.LIVE_DAILY_BUDGET) || 90;
  try {
    const result = await runTick({ store, provider: cricketData(cd, budgetedFetch(() => store.spend(cap))), sender: oneSignal(appId, osKey) });
    console.log('live tick', JSON.stringify(result)); // the only record of what each check did: see Vercel > Logs
    return json(result);
  } catch (e) {
    const message = String(e.message || e).slice(0, 200);
    console.error('live tick failed', message);
    return json({ status: 'error', message }, 502);
  }
}

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
