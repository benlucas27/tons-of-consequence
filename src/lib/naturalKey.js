/**
 * A stable identity for a century that doesn't depend on database ids —
 * used to match/dedupe innings across the static dataset, the live
 * Supabase overlay, and freshly scraped rows from the monthly pipeline.
 * Deliberately excludes venue (small string variations between sources).
 */
import { canonicalPlayer } from '../data/name-aliases.js';

export function naturalKey(c) {
  return `${canonicalPlayer(c.player)}|${c.year}|${c.runs}|${c.opponent}`.trim().toLowerCase();
}

const surnameOf = (name) => String(name || '').trim().split(/\s+/).pop().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

/**
 * Is this the same innings under a different spelling of the player's name? Same year, runs, opponent (and country when both
 * rows have one), and surnames that differ by at most a letter or two ("Ackerman" / "Ackermann", "M Ackerman" / "MJ Ackerman").
 * The exact naturalKey check stays the first test; this only catches what a spelling difference would let through as a duplicate.
 */
export function sameInningsLoosely(a, b) {
  if (a.year !== b.year || a.runs !== b.runs || a.opponent !== b.opponent) return false;
  if (a.country && b.country && a.country !== b.country) return false;
  const [x, y] = [surnameOf(a.player), surnameOf(b.player)];
  if (!x || !y) return false;
  return editDistance(x, y) <= (Math.min(x.length, y.length) < 6 ? 1 : 2);
}
