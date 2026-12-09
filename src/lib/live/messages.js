/** The wording of each live alert. Pure: give it an event and the snapshot it came from. */

const score = (n) => `${n.team} ${n.wickets >= 10 ? `${n.runs} all out` : `${n.runs}/${n.wickets}`} (${n.overs} ov)`;
const ordinal = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]}`;
const surname = (name) => String(name).trim().split(/\s+/).slice(-1)[0];
const opponent = (snap, team) => (snap.teams || []).find((t) => t !== team);

/** { key, category, title, body } for one event. */
export function buildLivePush(ev, snap) {
  const n = snap.innings[ev.inn];
  const base = { key: ev.key, category: ev.category, matchId: snap.matchId };

  if (ev.kind === 'wicket') {
    const b = ev.batter;
    return b
      ? { ...base, title: `Wicket! ${b.name} ${b.runs}`, body: `${b.how ? `${b.how}. ` : ''}${b.runs} off ${b.balls}. ${score(n)}` }
      : { ...base, title: `Wicket! ${ordinal(ev.no)} wicket down`, body: score(n) };
  }
  if (ev.kind === 'batter') {
    const b = ev.batter;
    const hundred = ev.mark === 100; // the app's own question: was it a ton of consequence?
    // The score now can be past the milestone (a check is a minute long), so say where the batter is, not where he reached.
    const now = b.runs === ev.mark ? `${b.runs} off ${b.balls} balls` : `Now ${b.runs} off ${b.balls} balls`;
    return {
      ...base,
      title: b.out ? `${b.name} out after reaching ${ev.mark}` : `${b.name} reaches ${ev.mark}`,
      body: `${b.out ? `Out for ${b.runs} off ${b.balls} balls` : `${now}, still batting`}. ${score(n)}${hundred ? ' Could it be a ToC?' : ''}`,
    };
  }
  if (ev.kind === 'team') {
    return { ...base, title: `${n.team} reach ${ev.mark}`, body: `${score(n)} v ${opponent(snap, n.team) || 'the opposition'}` };
  }
  if (ev.kind === 'partnership') {
    const [a, b] = ev.pair;
    const who = a && b ? `${surname(a)} and ${surname(b)} have` : 'The batters have';
    return { ...base, title: `${ev.mark}-run partnership`, body: `${who} put on ${ev.mark} for the ${ordinal(n.wickets + 1)} wicket. ${score(n)}` };
  }
  if (ev.kind === 'innings') {
    return { ...base, title: n.wickets >= 10 ? `${n.team} all out for ${n.runs}` : `${n.team} close on ${n.runs}/${n.wickets}`, body: `Innings over. ${snap.name || ''}`.trim() };
  }
  // result
  return { ...base, title: 'Full time', body: snap.status || snap.name || 'The match is over.' };
}
