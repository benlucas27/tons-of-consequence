import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sameInningsLoosely } from '../src/lib/naturalKey.js';

const row = (o = {}) => ({ player: 'M Ackerman', country: 'SA', year: 2026, runs: 157, opponent: 'Bangladesh', ...o });

test('the same innings under a different spelling of the name is caught', () => {
  assert.ok(sameInningsLoosely(row(), row({ player: 'MJ Ackerman' })), 'different initials');
  assert.ok(sameInningsLoosely(row(), row({ player: 'Marques Ackermann' })), 'one extra letter');
  assert.ok(sameInningsLoosely(row({ player: 'Towhid Hridoy', country: 'BAN' }), row({ player: 'Tawhid Hridoy', country: 'BAN' })), 'first name spelt differently');
});

test('different innings are never merged', () => {
  assert.ok(!sameInningsLoosely(row(), row({ runs: 158 })));
  assert.ok(!sameInningsLoosely(row(), row({ year: 2025 })));
  assert.ok(!sameInningsLoosely(row(), row({ opponent: 'India' })));
  assert.ok(!sameInningsLoosely(row(), row({ country: 'AUS' })), 'other country');
  assert.ok(!sameInningsLoosely(row({ player: 'S Das', runs: 102 }), row({ player: 'R Rao', runs: 102 })), 'short surnames must be nearly identical');
  assert.ok(!sameInningsLoosely(row(), row({ player: 'T Bavuma' })));
});
