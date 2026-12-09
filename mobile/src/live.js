import { File, Paths } from 'expo-file-system';
import { setTags } from './push';

// Live Test alerts: a master switch and one switch per kind of alert, kept on the phone. The server (src/lib/live) sends each
// alert only to people who have that kind switched on, by a OneSignal tag per kind (live_wickets and so on). With the master
// switch off every tag is removed, so nothing arrives. OneSignal's free plan allows six tags; these use five.
export const LIVE_KINDS = [
  ['wickets', 'Wickets', 'Every wicket: who, how, and the score.'],
  ['batter', 'Batter milestones', 'Fifties and hundreds, and on from there.'],
  ['team', 'Team totals', 'Every 50 runs: 50, 100, 150 and on.'],
  ['partnership', 'Partnerships', 'Every 50 from a hundred runs.'],
  ['match', 'Innings and results', 'An innings ends, and the result.'],
];

export const DEFAULT_LIVE = { on: false, kinds: Object.fromEntries(LIVE_KINDS.map(([k]) => [k, true])) };
const file = () => new File(Paths.document, 'live-alerts.json');

export async function loadLive() {
  try {
    const f = file();
    if (!f.exists) return DEFAULT_LIVE;
    const saved = JSON.parse(await f.text());
    return { on: !!saved.on, kinds: { ...DEFAULT_LIVE.kinds, ...(saved.kinds || {}) } };
  } catch (e) { return DEFAULT_LIVE; }
}

/** Saves the choices and tells OneSignal. */
export function saveLive(prefs) {
  try { const f = file(); if (!f.exists) f.create(); f.write(JSON.stringify(prefs)); } catch (e) { /* not saved: fine */ }
  const tag = ([k]) => `live_${k}`;
  const wanted = LIVE_KINDS.filter(([k]) => prefs.on && prefs.kinds[k]);
  const unwanted = LIVE_KINDS.filter(([k]) => !(prefs.on && prefs.kinds[k]));
  setTags(wanted.map(tag), unwanted.map(tag));
}
