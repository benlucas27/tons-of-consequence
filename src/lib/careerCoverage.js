/**
 * Keeps the career figures honest against the ranking.
 *
 * src/data/careers.js is a snapshot: it was worked out when the dataset's newest row was CAREERS_THROUGH_ID. The weekly
 * scan can add a hundred before the career figures can be refreshed (it only touches src/data/sample.js, and Cricsheet
 * publishes a match some days later), so a batter may have hundreds newer than the snapshot. Those are "pending": the
 * Compare page and the connector name them. Everything the snapshot does cover must still match the ranking exactly.
 */

/** The batter's hundreds added to the dataset after the career figures were worked out. */
export const pendingHundreds = (rows, throughId) => rows.filter((c) => c.id > throughId);

/**
 * Do a batter's career figures agree with their hundreds in the dataset? Returns null if they do, or what is wrong.
 * `rows` is every hundred the dataset holds for them. Hundreds newer than the snapshot are left out of the comparison.
 */
export function coverageProblem(career, rows, throughId) {
  const covered = rows.length - pendingHundreds(rows, throughId).length;
  if (career.partial) {
    // a career that began before the archive is complete: fewer hundreds in the archive is expected, and it is flagged
    return career.hundreds < covered && career.datasetHundreds === covered ? null : `partial flag does not match the dataset (${career.hundreds} of ${career.datasetHundreds} recorded, ${covered} in the dataset)`;
  }
  return career.hundreds === covered ? null : `${career.hundreds} hundreds in the career figures but ${covered} in the dataset`;
}

/** Is the archive simply behind: short of the dataset by no more than the hundreds added since the last snapshot? */
export function archiveIsBehind(archiveHundreds, rows, throughId) {
  const short = rows.length - archiveHundreds;
  return short > 0 && short <= pendingHundreds(rows, throughId).length;
}

/** "Joe Root's 148* v South Africa (2026)", for the note beside the figures. */
export const pendingText = (pending) => pending
  .map((p) => `${p.name}'s ${p.innings.map((c) => `${c.runs}${c.notOut ? '*' : ''} v ${c.opponent} (${c.year})`).join(' and ')}`)
  .join(', ');
