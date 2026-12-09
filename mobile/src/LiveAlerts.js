import React, { useEffect, useState } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { pushAvailable, turnAlertsOn } from './push';
import { LIVE_KINDS, DEFAULT_LIVE, loadLive, saveLive } from './live';
import { Small } from './ui';
import { C, F } from './theme';

/** The Live Test alerts card on the More screen. */
export default function LiveAlerts() {
  const [prefs, setPrefs] = useState(DEFAULT_LIVE);
  const can = pushAvailable();
  useEffect(() => { loadLive().then(setPrefs); }, []);
  const change = (next) => { setPrefs(next); saveLive(next); };
  const master = async (v) => {
    if (v && !(await turnAlertsOn())) return; // the reader said no to iOS's permission pop-up: stay off
    change({ ...prefs, on: v });
  };
  return (
    <View style={s.card}>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Live Test alerts</Text>
          <Small>{can ? 'During Australia’s home Test series: wickets, milestones and more, as they happen. They show on your Apple Watch too.' : 'Alerts work in the full app from the App Store or TestFlight, not in Expo Go.'}</Small>
        </View>
        <Switch value={prefs.on} onValueChange={master} disabled={!can} trackColor={{ true: C.red }} accessibilityLabel="Live Test alerts" />
      </View>
      {prefs.on ? LIVE_KINDS.map(([key, name, about]) => (
        <View key={key} style={[s.row, s.kind]}>
          <View style={{ flex: 1 }}><Text style={s.name}>{name}</Text><Small>{about}</Small></View>
          <Switch value={!!prefs.kinds[key]} onValueChange={(v) => change({ ...prefs, kinds: { ...prefs.kinds, [key]: v } })} trackColor={{ true: C.red }} accessibilityLabel={name} />
        </View>
      )) : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.panel, borderRadius: 12, padding: 16, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kind: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingTop: 10, marginTop: 10 },
  title: { color: C.ink, fontFamily: F.displayBold, fontSize: 22 },
  name: { color: C.ink, fontFamily: F.uiSemi, fontSize: 16 },
});
