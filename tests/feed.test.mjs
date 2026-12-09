import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { buildFeed, FEED_SCHEMA } from '../src/lib/feed.js';

test('feed is valid JSON with the expected shape', () => {
  const { json, version, counts } = buildFeed();
  const feed = JSON.parse(json);
  assert.equal(feed.schema, FEED_SCHEMA);
  assert.equal(feed.version, version);
  assert.ok(feed.counts.hundreds > 4000 && feed.counts.tons > 300);
  assert.equal(feed.data.sample.SAMPLE_CENTURIES.length, counts.hundreds);
  assert.equal(feed.data['ton-ids'].TON_IDS.$set.length, counts.tons);
});

test('feed version only changes when the data does', () => {
  assert.equal(buildFeed().version, buildFeed().version);
});

// The app compiles the website's own rule files, and only gets their data from the feed: a data file that is
// imported there but missing here stops the app from building.
test('every data file the app reads is in the feed', () => {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  const queue = walk('mobile/src').map((f) => resolve(f));
  const seen = new Set();
  const wanted = new Set();
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    for (const [, spec] of readFileSync(file, 'utf8').matchAll(/(?:from\s+|require\()['"](\.[^'"]+)['"]/g)) {
      const data = /(?:^|\/)(?:data|doors)\/([a-z-]+)(?:\.js)?$/.exec(spec);
      if (data) { wanted.add(data[1]); continue; }
      const next = [spec, `${spec}.js`].map((s) => resolve(dirname(file), s)).find((p) => p.endsWith('.js') && existsSync(p));
      if (next && !next.includes(`${sep}node_modules${sep}`)) queue.push(next);
    }
  }
  const have = Object.keys(JSON.parse(buildFeed().json).data);
  assert.ok(wanted.size > 10);
  assert.deepEqual([...wanted].filter((n) => !have.includes(n)), []);
});
