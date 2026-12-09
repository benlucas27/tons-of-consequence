import React, { useEffect, useState } from 'react';
import { Pressable, Text, View, StyleSheet, Switch } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Screen, PageTitle, Small } from '../ui';
import { pushAvailable, alertsOn, turnAlertsOn, turnAlertsOff } from '../push';
import LiveAlerts from '../LiveAlerts';
import { C, F } from '../theme';

const ITEMS = [
  ['PubTest', 'The Pub Test', 'Eight questions to find out how you rank a hundred.'],
  ['Womens', 'Women’s ToCs', 'Every hundred in women’s Tests, and the tons of consequence.'],
  ['HelloCricket', 'Hello Cricket', 'The moments the Hello Sport boys talk tons, with timestamps.'],
  ['About', 'How the ranking works', 'The six criteria, the 13 laws, where the data comes from.'],
];

function Alerts() {
  const [on, setOn] = useState(false);
  const can = pushAvailable();
  // Read the setting every time this tab is shown (and again a moment later, as the subscription can lag behind the pop-up).
  const focused = useIsFocused();
  useEffect(() => {
    if (!focused) return undefined;
    let live = true;
    const check = () => alertsOn().then((v) => { if (live) setOn(v); });
    check();
    const t = setTimeout(check, 1500);
    return () => { live = false; clearTimeout(t); };
  }, [focused]);
  const change = async (v) => { if (v) setOn(await turnAlertsOn()); else { await turnAlertsOff(); setOn(false); } };
  return (
    <View style={s.item}>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>New ToC alerts</Text>
        <Small>{can ? 'Get a notification when a new ton of consequence is added. Switch off any time.' : 'Alerts work in the full app from the App Store or TestFlight, not in Expo Go.'}</Small>
      </View>
      <Switch value={on} onValueChange={change} disabled={!can} trackColor={{ true: C.red }} />
    </View>
  );
}

export default function More({ navigation }) {
  return (
    <Screen>
      <PageTitle>More</PageTitle>
      <Alerts />
      <LiveAlerts />
      {ITEMS.map(([name, title, sub]) => (
        <Pressable key={name} style={s.item} onPress={() => navigation.navigate(name)}>
          <View style={{ flex: 1 }}><Text style={s.title}>{title}</Text><Small>{sub}</Small></View>
          <Text style={s.chev}>›</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.panel, borderRadius: 12, padding: 16, gap: 10 },
  title: { color: C.ink, fontFamily: F.displayBold, fontSize: 22 },
  chev: { color: C.red, fontSize: 28 },
});
