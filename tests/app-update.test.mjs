import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isNewer, storeVersion, APP_STORE_ID } from '../mobile/src/version.js';

test('isNewer compares app versions part by part', () => {
  assert.equal(isNewer('1.1.0', '1.0.1'), true);
  assert.equal(isNewer('1.1.1', '1.1.0'), true);
  assert.equal(isNewer('1.10.0', '1.9.9'), true);
  assert.equal(isNewer('2.0', '1.9.9'), true);
  assert.equal(isNewer('1.1.0', '1.1.0'), false);
  assert.equal(isNewer('1.1', '1.1.0'), false);
  assert.equal(isNewer('1.0.1', '1.1.0'), false);
});

test('isNewer treats missing versions as not newer', () => {
  assert.equal(isNewer(null, '1.0.0'), false);
  assert.equal(isNewer('1.1.0', undefined), false);
  assert.equal(isNewer('', ''), false);
});

test('storeVersion reads Apple lookup answers', () => {
  assert.equal(storeVersion({ resultCount: 1, results: [{ version: '1.1.0' }] }), '1.1.0');
  assert.equal(storeVersion({ resultCount: 0, results: [] }), null);
  assert.equal(storeVersion(null), null);
});

test('the update check uses the same App Store app as the build settings', () => {
  const eas = JSON.parse(readFileSync('mobile/eas.json', 'utf8'));
  assert.ok(JSON.stringify(eas).includes(`"ascAppId":"${APP_STORE_ID}"`));
});
