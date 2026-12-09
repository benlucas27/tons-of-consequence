/**
 * Sends a live alert through OneSignal, only to people who switched that category on in the app (the app sets a
 * tag per category: live_wickets, live_batter, live_team, live_partnership, live_match). The free OneSignal plan allows
 * six tags per person; five are used. Alerts for one match are grouped together on the lock screen.
 */
export function oneSignal(appId, apiKey, fetchImpl = fetch) {
  return {
    async send(p) {
      const res = await fetchImpl('https://api.onesignal.com/notifications?c=push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Key ${apiKey}` },
        body: JSON.stringify({
          app_id: appId,
          target_channel: 'push',
          filters: [{ field: 'tag', key: `live_${p.category}`, relation: '=', value: '1' }],
          headings: { en: p.title },
          contents: { en: p.body },
          thread_id: p.matchId,
          data: { live: true },
        }),
      });
      const reply = await res.text();
      let id; try { id = JSON.parse(reply).id; } catch { /* not JSON */ }
      // OneSignal can answer 200 and create nothing (no one has that tag on yet): that is not a failure.
      if (!res.ok) throw new Error(`OneSignal answered ${res.status}: ${reply.slice(0, 120)}`);
      return Boolean(id);
    },
  };
}
