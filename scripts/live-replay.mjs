#!/usr/bin/env node
/**
 * Shows what the live alerts would say, from a made-up run of play. Sends nothing and needs no keys:
 *   node scripts/live-replay.mjs
 * Edit the `play` list below to try other situations.
 */
import { deriveEvents } from '../src/lib/live/events.js';
import { buildLivePush } from '../src/lib/live/messages.js';

const bat = (name, runs, balls, how = '') => ({ name, runs, balls, out: Boolean(how), how });
const snap = (runs, wickets, overs, batters, extra = {}) => ({ matchId: 'demo', name: 'Australia v New Zealand, 1st Test', teams: ['Australia', 'New Zealand'], state: 'live', status: '', innings: [{ team: 'Australia', runs, wickets, overs, batters }], ...extra });

const play = [
  snap(88, 1, 24, [bat('Usman Khawaja', 12, 30, 'c Latham b Henry'), bat('Marnus Labuschagne', 38, 52), bat('Steve Smith', 4, 9)]),
  snap(112, 1, 31, [bat('Usman Khawaja', 12, 30, 'c Latham b Henry'), bat('Marnus Labuschagne', 44, 70), bat('Steve Smith', 22, 28)]),
  snap(119, 2, 33, [bat('Usman Khawaja', 12, 30, 'c Latham b Henry'), bat('Marnus Labuschagne', 51, 79, 'lbw b Jamieson'), bat('Steve Smith', 22, 30), bat('Travis Head', 1, 3)]),
  snap(203, 2, 52, [bat('Usman Khawaja', 12, 30, 'c Latham b Henry'), bat('Marnus Labuschagne', 51, 79, 'lbw b Jamieson'), bat('Steve Smith', 61, 90), bat('Travis Head', 68, 61)]),
  snap(262, 2, 66, [bat('Usman Khawaja', 12, 30, 'c Latham b Henry'), bat('Marnus Labuschagne', 51, 79, 'lbw b Jamieson'), bat('Steve Smith', 104, 150), bat('Travis Head', 75, 80)]),
];

let memo = {};
let prev = null;
for (const s of play) {
  const r = deriveEvents(prev, s, memo);
  for (const ev of r.events) {
    const p = buildLivePush(ev, s);
    console.log(`[${p.category.padEnd(11)}] ${p.title}\n              ${p.body}\n`);
  }
  memo = r.memo;
  prev = s;
}
