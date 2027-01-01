/**
 * Works out career batting figures for every player in a preset comparison (src/data/compare-sets.js) from
 * Cricsheet's ball-by-ball Test archive, and writes them to src/data/careers.js.
 *
 *   node scripts/build-careers.mjs              # rebuild src/data/careers.js
 *   node scripts/build-careers.mjs --check      # report only, write nothing
 *
 * Safety net: each player's hundreds are compared with the centuries in the dataset (src/data/sample.js). If
 * they disagree the figures are not trusted and the script stops without writing. The one exception is a hundred added
 * since the last run that Cricsheet does not have yet: the old figures are kept (the site names the hundred beside them,
 * see src/lib/careerCoverage.js) and the script finishes normally, so a slow archive never blocks an update.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AdmZip from 'adm-zip';
import { addMatch, derived } from '../src/lib/careerStats.js';
import { COMPARE_SETS } from '../src/data/compare-sets.js';
import { ALL } from '../src/lib/dataset.js';
import { archiveIsBehind } from '../src/lib/careerCoverage.js';
import { CAREERS_THROUGH_ID } from '../src/data/careers.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'src/data/careers.js');
const checkOnly = process.argv.includes('--check');

const players = [...new Map(COMPARE_SETS.flatMap((s) => s.players).map((p) => [p.cricsheet, p])).values()];
const wanted = new Set(players.map((p) => p.cricsheet));

// The download goes in its own fresh folder and is only read, never run.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cricsheet-'));
const res = await fetch('https://cricsheet.org/downloads/tests_json.zip');
if (!res.ok) throw new Error(`Cricsheet download failed: ${res.status}`);
const zip = new AdmZip(Buffer.from(await res.arrayBuffer()));

const careers = {};
let matches = 0;
let latest = '';
for (const entry of zip.getEntries()) {
  if (!entry.entryName.endsWith('.json')) continue;
  const match = JSON.parse(entry.getData().toString('utf8'));
  if (match.info?.gender !== 'male') continue;
  matches += 1;
  const d = match.info?.dates?.[match.info.dates.length - 1] || '';
  if (d > latest) latest = d;
  addMatch(careers, match, wanted);
}
fs.rmSync(dir, { recursive: true, force: true });

let ok = true;
let behind = 0; // players with a brand-new hundred the archive does not have yet
const result = {};
for (const p of players) {
  const c = careers[p.cricsheet];
  if (!c) { console.log(`MISSING ${p.name}: no matches found for id ${p.cricsheet}`); ok = false; continue; }
  const rows = ALL.filter((x) => x.name === p.name && x.country === p.country);
  const inDataset = rows.length;
  if (archiveIsBehind(c.hundreds, rows, CAREERS_THROUGH_ID)) { behind += 1; console.log(`wait ${p.name.padEnd(16)} ${c.hundreds} hundreds in the archive, ${inDataset} in the dataset: the newest is not in the archive yet`); continue; }
  // Cricsheet is complete only from about 2006 (patchy 2001-05, none before), so a career that starts earlier is partial:
  // the archive may hold fewer hundreds than the dataset, never more.
  const earliest = Math.min(...rows.map((x) => x.year));
  const partial = earliest < 2006 && c.hundreds < inDataset;
  const agree = inDataset === c.hundreds || partial;
  if (!agree) ok = false;
  const d = derived(c);
  console.log(`${agree ? (partial ? 'part' : 'ok  ') : 'FAIL'} ${p.name.padEnd(16)} ${c.matches} Tests, ${c.innings} inns, ${c.runs} runs, avg ${d.average}, ${c.hundreds} hundreds (dataset ${inDataset}), ${c.fifties} fifties, converts ${d.conversion}%`);
  result[`${p.name}|${p.country}`] = { ...c, name: p.name, ...(partial ? { partial: true, datasetHundreds: inDataset } : {}) };
}
console.log(`${matches} men's Tests read; archive runs to ${latest}`);
if (!ok) { console.error('The figures disagree with the dataset, so nothing was written.'); process.exit(1); }
if (behind) { console.log(`Cricsheet has not caught up for ${behind} player(s), so the career figures were left as they are. The next run will refresh them.`); process.exit(0); }
if (checkOnly) process.exit(0);

fs.writeFileSync(out, `/**
 * Career batting figures for the players in src/data/compare-sets.js, worked out from Cricsheet's ball-by-ball
 * archive by scripts/build-careers.mjs. Generated: do not edit by hand. Hundreds are checked against the dataset.
 */
export const CAREERS_AS_OF = ${JSON.stringify(latest)};
/** The newest dataset row when these figures were worked out. Hundreds with a higher id are not in them yet. */
export const CAREERS_THROUGH_ID = ${Math.max(...ALL.map((c) => c.id))};
export const CAREERS = ${JSON.stringify(result, null, 2)};
`);
console.log(`wrote ${path.relative(root, out)}`);
