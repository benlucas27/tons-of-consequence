import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet } from 'react-native';
// The site's own leaderboard code, unchanged.
import { BOARD } from '../../../src/lib/batterBoard';
import { ALL } from '../../../src/lib/dataset';
import { verdictOf } from '../../../src/lib/consequence';
import { runsText } from '../../../src/lib/format';
import { SORTS, sortBoard } from '../../../src/lib/boardSort';
import { PageTitle, Chip, ChipRow, COLUMN } from '../ui';
import { C, F } from '../theme';

const LATEST = [...ALL].filter((c) => c.year >= 2026).sort((a, b) => b.id - a.id).slice(0, 6);
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '–');
const VALUE = {
  tons: (r) => `${r.tons} of ${r.measured}`,
  share: (r) => `${pct(r.tons, r.measured)}  (${r.tons} of ${r.measured})`,
  peak: (r) => (r.peak ? `${r.peak.score.toFixed(1)} · ${r.peak.runs}${r.peak.notOut ? '*' : ''} v ${r.peak.opponent} ${r.peak.year}` : '–'),
  wins: (r) => `${pct(r.wins, r.resultsKnown)}  (${r.wins} of ${r.resultsKnown})`,
};

export default function Leaderboard({ navigation }) {
  const [sort, setSort] = useState('tons');
  const [query, setQuery] = useState('');
  const rows = useMemo(() => sortBoard(BOARD, { sort, min: 8, query }), [sort, query]);
  return (
    <View style={s.wrap}>
      <FlatList
        contentContainerStyle={COLUMN}
        ListHeaderComponent={(
          <View style={{ gap: 12, paddingTop: 14, paddingBottom: 8 }}>
          <View style={{ paddingHorizontal: 12 }}>
            <PageTitle lede="The side needed the hundred, and it helped them win the match or avoid losing it. Who made the most of them?">Who made the most?</PageTitle>
          </View>
          <TextInput style={s.search} value={query} onChangeText={setQuery} placeholder="Search every batter" placeholderTextColor={C.mute} autoCorrect={false} clearButtonMode="while-editing" />
          <ChipRow>{Object.entries(SORTS).map(([key, v]) => <Chip key={key} label={v.label} on={sort === key} onPress={() => setSort(key)} />)}</ChipRow>
          {query ? null : (
          <View style={s.latest}>
            <Text style={s.latestTitle}>LATEST HUNDREDS</Text>
            {LATEST.map((c) => {
              const v = verdictOf(c.id);
              return (
                <Pressable key={c.id} onPress={() => navigation.navigate('Innings', { id: c.id })} style={s.latestRow}>
                  <Text style={s.latestName}>{c.name} {runsText(c)}</Text>
                  <Text style={s.latestSub}>v {c.opponent}, {c.year}</Text>
                  <Text style={[s.latestVerdict, v && v.passes && { color: C.gold }]}>{v ? (v.passes ? 'ToC' : 'good ton') : 'not measured yet'}</Text>
                </Pressable>
              );
            })}
          </View>
          )}
          </View>
        )}
        data={rows}
        keyExtractor={(r) => r.slug}
        keyboardDismissMode="on-drag"
        renderItem={({ item, index }) => (
          <Pressable style={s.row} onPress={() => navigation.navigate('Batter', { slug: item.slug })}>
            <Text style={s.rank}>{index + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.sub}>{item.hundreds} hundreds · {item.measured} measured</Text>
            </View>
            <Text style={s.value}>{VALUE[sort](item)}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={s.empty}>No batter matches that.</Text>}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg },
  search: { marginHorizontal: 12, minHeight: 44, paddingHorizontal: 12, borderRadius: 8, borderColor: C.line, borderWidth: 1, color: C.ink, fontFamily: F.ui, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, gap: 12 },
  rank: { width: 30, color: C.mute, fontFamily: F.display, fontSize: 18 },
  name: { color: C.ink, fontFamily: F.displayBold, fontSize: 20 },
  sub: { color: C.mute, fontFamily: F.ui, fontSize: 12 },
  value: { color: C.ink, fontFamily: F.display, fontSize: 16, maxWidth: 150, textAlign: 'right' },
  latest: { marginHorizontal: 12, padding: 12, backgroundColor: C.panel, borderRadius: 10, gap: 6 },
  latestTitle: { color: C.mute, fontFamily: F.displayBold, fontSize: 13, letterSpacing: 2 },
  latestRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  latestName: { color: C.ink, fontFamily: F.displayBold, fontSize: 16 },
  latestSub: { flex: 1, color: C.mute, fontFamily: F.ui, fontSize: 12 },
  latestVerdict: { color: C.soft, fontFamily: F.uiMed, fontSize: 12 },
  empty: { color: C.mute, textAlign: 'center', marginTop: 40, fontFamily: F.ui },
});
