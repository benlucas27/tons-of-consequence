import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LEVERS, tierOf } from '../../src/lib/scoring';
import { runsText, fmt1, context } from '../../src/lib/format';
import { TON_IDS } from '../doors/ton-ids';
import { TIER_COLOR } from './ui';
import { C, F } from './theme';

const RESULT = { win: ['WON', C.green, '#2d6a45'], draw: ['DRAWN', C.gold, '#6a5a24'], loss: ['LOST', '#e08a7a', '#7a3a30'], live: ['IN PROGRESS', C.sky, '#2d5f7c'] };

const Tag = ({ label, color, border }) => <Text style={[s.tag, { color, borderColor: border }]}>{label}</Text>;

/** One innings in a ranked list, laid out like the website's rows. `bars` adds the six criteria (wide screens). */
export default React.memo(function InningsRow({ c, position, move = 0, onPress, bars, selected }) {
  const tier = tierOf(c.toc);
  const result = RESULT[c.matchResult];
  return (
    <Pressable onPress={() => onPress(c.id)} style={({ pressed }) => [s.row, (pressed || selected) && s.on, selected && { borderLeftColor: C.red }]}>
      <Text style={[s.rank, position === 1 && { color: C.red }]}>{position}</Text>
      <View style={{ flex: 1, gap: 3 }}>
        {/* The country sits on the name line in a muted outline, like the website's rows (not with the coloured ToC and result tags). */}
        <View style={s.nameRow}>
          <Text style={s.name}>{c.name} <Text style={s.runs}>{runsText(c)}</Text></Text>
          {c.country ? <Text style={s.cc} accessibilityLabel={`Country: ${c.country}`}>{c.country}</Text> : null}
        </View>
        <Text style={s.ctx}>{context(c)}</Text>
        <View style={s.tags}>
          {TON_IDS.has(c.id) ? <Tag label="ToC" color={C.gold} border={C.gold} /> : null}
          {result ? <Tag label={result[0]} color={result[1]} border={result[2]} /> : null}
          {Math.abs(move) >= 3 ? <Text style={[s.move, { color: move > 0 ? C.green : C.red }]}>{move > 0 ? '▲' : '▼'} {Math.abs(move)}</Text> : null}
        </View>
      </View>
      {bars ? (
        <View style={s.bars}>
          {LEVERS.map((l) => <View key={l.key} style={{ width: 5, borderRadius: 1, backgroundColor: l.hex, height: `${Math.max(8, c.levers[l.key] || 0)}%` }} />)}
        </View>
      ) : null}
      <View style={s.scoreBox}>
        <Text style={s.score}>{fmt1(c.toc)}</Text>
        <Text style={[s.tier, { color: TIER_COLOR[tier.key] }]}>{tier.label.toUpperCase()}</Text>
      </View>
    </Pressable>
  );
});

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 11, borderTopWidth: 1, borderTopColor: C.lineSoft, borderLeftWidth: 3, borderLeftColor: 'transparent', gap: 10 },
  on: { backgroundColor: C.panel },
  rank: { width: 32, color: C.mute, fontFamily: F.display, fontSize: 21, textAlign: 'right', fontVariant: ['tabular-nums'] },
  name: { color: C.ink, fontFamily: F.uiSemi, fontSize: 17, lineHeight: 22 },
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 7, rowGap: 2 },
  cc: { color: C.mute, borderColor: C.line, fontFamily: F.uiSemi, fontSize: 11, letterSpacing: 0.9, borderWidth: 1, borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1, overflow: 'hidden' },
  runs: { color: C.red, fontFamily: F.displayBold, fontSize: 21 },
  ctx: { color: C.mute, fontFamily: F.ui, fontSize: 13 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  tag: { fontFamily: F.uiSemi, fontSize: 10, letterSpacing: 1.2, borderWidth: 1, borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1 },
  move: { fontFamily: F.uiSemi, fontSize: 12 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 30, marginRight: 10 },
  scoreBox: { alignItems: 'flex-end', minWidth: 62 },
  score: { color: C.ink, fontFamily: F.displayBold, fontSize: 31, lineHeight: 33, fontVariant: ['tabular-nums'] },
  tier: { fontFamily: F.uiSemi, fontSize: 9.5, letterSpacing: 1.2 },
});
