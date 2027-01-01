/**
 * What happens when a compared batter scores the next hundred? On 22 and 29 Dec 2026 Joe Root's 42nd stopped every update,
 * because tests had his old total written into them. This plays out the next hundred for every batter in the preset
 * comparisons, in a throwaway copy of the site, and runs the other tests against it. If a new test has a current total
 * written into it, this fails now rather than on the day someone scores a hundred.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { obj } from '../src/lib/reviewApply.js';
import { ALL } from '../src/lib/dataset.js';
import { COMPARE_SETS } from '../src/data/compare-sets.js';
import { CAREERS, CAREERS_AS_OF } from '../src/data/careers.js';
import { REFERENCE_POINTS } from '../src/data/reference-points.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const players = [...new Map(COMPARE_SETS.flatMap((s) => s.players).map((p) => [`${p.name}|${p.country}`, p])).entries()];
const COPIED = ['src', 'scripts', 'tests', 'package.json']; // everything else the tests read is linked, not copied

/** A copy of the site in which every compared batter has one more hundred. `refreshed`: the saved figures have caught up. */
function copyWithNextHundred(refreshed) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'next-hundred-'));
  for (const name of COPIED) fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  for (const name of fs.readdirSync(root)) if (!COPIED.includes(name) && !['.git', '.next'].includes(name)) fs.symlinkSync(path.join(root, name), path.join(dir, name));
  fs.rmSync(path.join(dir, 'tests', path.basename(fileURLToPath(import.meta.url)))); // or it would run itself

  const top = Math.max(...ALL.map((c) => c.id));
  const added = players.map(([, p], i) => {
    const { name, story, sourceLinks, featured, spotlight, ...row } = ALL.find((c) => c.name === p.name && c.country === p.country);
    return { ...row, id: top + 1 + i, runs: 111, balls: 222, notOut: true, opponent: p.country === 'ENG' ? 'Australia' : 'England', venue: 'Testville', year: 2031, matchResult: 'win', tags: [], story: 'A simulated hundred.' };
  });
  const file = path.join(dir, 'src/data/sample.js');
  const text = fs.readFileSync(file, 'utf8').trimEnd();
  assert.ok(text.endsWith('];'));
  fs.writeFileSync(file, `${text.slice(0, -2).trimEnd()},\n${added.map((r) => `  ${obj(r)}`).join(',\n')}\n];\n`);

  if (refreshed) {
    const careers = structuredClone(CAREERS);
    const ref = structuredClone(REFERENCE_POINTS);
    for (const [key] of players) {
      const c = careers[key];
      Object.assign(c, { matches: c.matches + 1, innings: c.innings + 1, notOuts: c.notOuts + 1, runs: c.runs + 111, balls: c.balls + 222, hundreds: c.hundreds + 1 });
      if (c.partial) c.datasetHundreds += 1;
      ref[key].hundreds += 1;
      ref[key].results.known += 1;
      ref[key].results.won += 1;
    }
    fs.writeFileSync(path.join(dir, 'src/data/careers.js'), `export const CAREERS_AS_OF = ${JSON.stringify(CAREERS_AS_OF)};\nexport const CAREERS_THROUGH_ID = ${top + added.length};\nexport const CAREERS = ${JSON.stringify(careers)};\n`);
    fs.writeFileSync(path.join(dir, 'src/data/reference-points.js'), `export const REFERENCE_POINTS = ${JSON.stringify(ref)};\n`);
  }
  return dir;
}

const runTests = (dir) => new Promise((resolve) => {
  const { NODE_TEST_CONTEXT, ...env } = process.env; // so the inner run reports as a run of its own
  const files = fs.readdirSync(path.join(dir, 'tests')).filter((f) => f.endsWith('.test.mjs')).map((f) => path.join('tests', f));
  execFile(process.execPath, ['--test', '--test-reporter=tap', ...files], { cwd: dir, env, maxBuffer: 1 << 26 }, (err, stdout) => {
    resolve({ ok: !err, ran: Number(/^# pass (\d+)/m.exec(stdout)?.[1] || 0), failed: stdout.split('\n').filter((l) => /^\s*not ok/.test(l)).join('\n') });
  });
});

describe('the next hundred', { concurrency: true }, () => {
  for (const [when, refreshed] of [['the scan adds it before the career figures catch up', false], ['the update refreshes the career figures too', true]]) {
    test(`the next hundred by any compared batter breaks nothing: ${when}`, async () => {
      const dir = copyWithNextHundred(refreshed);
      try {
        const r = await runTests(dir);
        assert.ok(r.ok, `these tests fail when a compared batter scores again:\n${r.failed}`);
        assert.ok(r.ran > 150, `only ${r.ran} tests ran`);
        const { compareCareers, setById } = await import(pathToFileURL(path.join(dir, 'src/lib/careerCompare.js')).href);
        const { DEFAULT_ORDER } = await import(pathToFileURL(path.join(dir, 'src/lib/scoring.js')).href);
        const big4 = compareCareers(setById('big-four'), DEFAULT_ORDER);
        // the page names every hundred its career figures do not have yet, and only those
        assert.deepEqual(big4.pending.map((p) => [p.name, p.innings.some((c) => c.year === 2031)]), refreshed ? [] : big4.players.map((p) => [p.name, true]));
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
  }
});
