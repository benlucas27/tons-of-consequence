import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, TextInput, FlatList, Pressable, Modal, ScrollView, StyleSheet } from 'react-native';
import { rankAll, applyFilters, movementOf, FEATURED, ERAS, SCORE_BANDS, COUNTRIES } from '../../../src/lib/dataset';
import { PRESETS, NATIONS, LEVER_BY_KEY } from '../../../src/lib/scoring';
import { runsText, fmt1, context } from '../../../src/lib/format';
import { useWeighting } from '../weighting';
import { useLayout } from '../layout';
import InningsRow from '../InningsRow';
import Innings from './Innings';
import { Chip, ChipRow, WeightBar, Legend, BiasNote, Button, Small, P, PageTitle } from '../ui';
import { C, F } from '../theme';

function Customise({ visible, order, onClose, onApply }) {
  const [list, setList] = useState(order);
  React.useEffect(() => { if (visible) setList(order); }, [visible, order]);
  const move = (i, d) => { const n = [...list]; const j = i + d; if (j < 0 || j > 5) return; [n[i], n[j]] = [n[j], n[i]]; setList(n); };
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={s.sheet}>
        <PageTitle>Your weighting</PageTitle>
        <P>Put the six criteria in the order you care about. First place counts for most.</P>
        <WeightBar order={list} />
        {list.map((k, i) => (
          <View key={k} style={s.mRow}>
            <View style={[s.dot, { backgroundColor: LEVER_BY_KEY[k].hex }]} />
            <Text style={s.mName}>{i + 1}. {LEVER_BY_KEY[k].name}</Text>
            <Pressable onPress={() => move(i, -1)} disabled={i === 0} style={[s.arrowBox, i === 0 && s.off]} accessibilityLabel={`Move ${LEVER_BY_KEY[k].name} up`}><Text style={s.arrow}>▲</Text></Pressable>
            <Pressable onPress={() => move(i, 1)} disabled={i === 5} style={[s.arrowBox, i === 5 && s.off]} accessibilityLabel={`Move ${LEVER_BY_KEY[k].name} down`}><Text style={s.arrow}>▼</Text></Pressable>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <Button label="Cancel" onPress={onClose} style={{ flex: 1 }} />
          <Button label="Apply" primary onPress={() => { onApply(list); onClose(); }} style={{ flex: 1 }} />
        </View>
      </ScrollView>
    </Modal>
  );
}

/** The website's "latest century" card, on the reader's own weighting. */
function Latest({ c, onPress }) {
  return (
    <Pressable style={s.spot} onPress={() => onPress(c.id)}>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={s.kickRow}><View style={s.live} /><Text style={s.kick}>{(c.spotlight?.kicker || 'Latest century').split('ToC').map((x) => x.toUpperCase()).join('ToC')}</Text></View>
        <Text style={s.spotName}>{c.name} <Text style={{ color: C.red }}>{runsText(c)}</Text></Text>
        <Small>{context(c)}</Small>
      </View>
      <View style={{ alignItems: 'center' }}>
        <Text style={s.spotScore}>{fmt1(c.toc)}</Text>
        <Small>#{c.rank.toLocaleString()}</Small>
      </View>
    </Pressable>
  );
}

export default function Rankings({ navigation }) {
  const { order, bias, preset, setPreset, setOrder } = useWeighting();
  const { wide, split } = useLayout();
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState(null);
  const [era, setEra] = useState(null);
  const [band, setBand] = useState(null);
  const [custom, setCustom] = useState(false);
  const [more, setMore] = useState(false);
  const [selected, setSelected] = useState(null);
  // the tapped preset lights up at once; the ranking itself (4,628 innings re-scored) catches up a moment later
  const [chosen, setChosen] = useState(undefined);
  const shown = chosen === undefined ? preset : chosen;
  const pick = (name) => { setChosen(name); setTimeout(() => { setPreset(name); setChosen(undefined); }, 60); };

  const ranked = useMemo(() => rankAll(order, bias), [order, bias]);
  const rows = useMemo(() => applyFilters(ranked, { country, era, band, query }), [ranked, country, era, band, query]);
  const isDefault = preset === 'Default';
  const filtersOn = [country, era, band].filter(Boolean).length;
  const latest = FEATURED && !query && !filtersOn ? ranked.find((c) => c.id === FEATURED.id) : null;

  // iPad landscape shows the innings beside the list; everywhere else it opens as its own screen.
  const openInnings = useCallback((id) => (split ? setSelected(id) : navigation.navigate('Innings', { id })), [navigation, split]);
  const shownId = split ? selected ?? latest?.id ?? rows[0]?.id : null;
  const paneNav = useMemo(() => ({ navigate: (...a) => navigation.navigate(...a), push: (_, params) => setSelected(params.id) }), [navigation]);

  const header = (
    <View style={{ gap: 12, paddingBottom: 8, paddingTop: 12 }}>
      <View style={s.searchRow}>
        <TextInput style={s.search} value={query} onChangeText={setQuery} placeholder="Search batter, team, ground, year" placeholderTextColor={C.mute} autoCorrect={false} clearButtonMode="while-editing" />
        <Pressable style={[s.filterBtn, (more || filtersOn > 0) && s.filterOn]} onPress={() => setMore(!more)} accessibilityState={{ expanded: more }}>
          <Text style={s.filterText}>Filters{filtersOn ? ` (${filtersOn})` : ''}</Text>
        </Pressable>
      </View>
      {more ? (
        <View style={{ gap: 4 }}>
          <ChipRow>{[null, ...COUNTRIES].map((c) => <Chip small key={c || 'all'} label={c ? (NATIONS[c] || c) : 'All teams'} on={country === c} onPress={() => setCountry(c)} />)}</ChipRow>
          <ChipRow>{[null, ...ERAS.map((e) => e.value)].map((v) => <Chip small key={v || 'all'} label={v ? ERAS.find((e) => e.value === v).label : 'Any era'} on={era === v} onPress={() => setEra(v)} />)}</ChipRow>
          <ChipRow>{[null, ...SCORE_BANDS.map((b) => b.value)].map((v) => <Chip small key={v || 'all'} label={v ? SCORE_BANDS.find((b) => b.value === v).label : 'Any score'} on={band === v} onPress={() => setBand(v)} />)}</ChipRow>
        </View>
      ) : null}
      {latest ? <Latest c={latest} onPress={openInnings} /> : null}
      <View style={{ gap: 8 }}>
        <ChipRow>
          {Object.keys(PRESETS).map((n) => <Chip key={n} label={n} on={shown === n} onPress={() => pick(n)} />)}
          <Chip label="Your own…" on={!preset} onPress={() => setCustom(true)} />
        </ChipRow>
        <Pressable style={{ paddingHorizontal: 14, gap: 2 }} onPress={() => setCustom(true)} accessibilityLabel="Change your weighting">
          <WeightBar order={order} />
          <Legend order={order} />
        </Pressable>
        {bias ? <View style={{ paddingHorizontal: 14 }}><BiasNote bias={bias} /></View> : null}
      </View>
      <View style={s.countRow}>
        <Text style={s.count}>{rows.length.toLocaleString()} hundreds</Text>
        <Text style={s.count}>Best first{isDefault ? '' : ', on your weighting'}</Text>
      </View>
    </View>
  );

  const list = (
    <FlatList
      data={rows}
      keyExtractor={(c) => String(c.id)}
      ListHeaderComponent={header}
      renderItem={({ item, index }) => (
        <InningsRow c={item} position={index + 1} move={isDefault ? 0 : movementOf(item)} onPress={openInnings} bars={wide && !split} selected={item.id === shownId} />
      )}
      extraData={`${shownId}-${wide}-${split}`}
      contentContainerStyle={wide && !split ? s.column : null}
      initialNumToRender={12}
      maxToRenderPerBatch={10}
      windowSize={7}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={<Text style={s.empty}>No hundreds match.</Text>}
    />
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, flexDirection: split ? 'row' : 'column' }}>
      <View style={split ? s.listPane : { flex: 1 }}>{list}</View>
      {split && shownId ? <View style={{ flex: 1 }}><Innings key={shownId} route={{ params: { id: shownId } }} navigation={paneNav} /></View> : null}
      <Customise visible={custom} order={order} onClose={() => setCustom(false)} onApply={setOrder} />
    </View>
  );
}

const s = StyleSheet.create({
  searchRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12 },
  search: { flex: 1, minWidth: 0, minHeight: 44, paddingHorizontal: 12, borderRadius: 8, borderColor: C.line, borderWidth: 1, color: C.ink, fontFamily: F.ui, fontSize: 16 },
  filterBtn: { minHeight: 44, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: C.line, justifyContent: 'center' },
  filterOn: { backgroundColor: C.panel2 },
  filterText: { color: C.ink, fontFamily: F.uiSemi, fontSize: 14 },
  spot: { marginHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: C.panel },
  kickRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  live: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.red },
  kick: { color: C.red, fontFamily: F.uiSemi, fontSize: 11, letterSpacing: 1.6 },
  spotName: { color: C.ink, fontFamily: F.displayBold, fontSize: 26, lineHeight: 28, textTransform: 'uppercase' },
  spotScore: { color: C.ink, fontFamily: F.displayBold, fontSize: 34 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14 },
  count: { color: C.mute, fontFamily: F.ui, fontSize: 12 },
  column: { width: '100%', maxWidth: 900, alignSelf: 'center' },
  listPane: { width: 430, borderRightWidth: 1, borderRightColor: C.line },
  empty: { color: C.mute, textAlign: 'center', marginTop: 40, fontFamily: F.ui },
  sheet: { padding: 20, paddingTop: 28, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  mRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.panel, borderRadius: 10, padding: 8, paddingLeft: 12 },
  mName: { flex: 1, color: C.ink, fontFamily: F.uiSemi, fontSize: 16 },
  arrowBox: { width: 42, height: 42, borderRadius: 6, borderWidth: 1, borderColor: C.line, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.3 },
  arrow: { color: C.ink, fontSize: 13 },
  dot: { width: 12, height: 12, borderRadius: 3 },
});
