import React, { useEffect, useState } from 'react';
import { Pressable, Text, View, StyleSheet, Platform } from 'react-native';
import Constants from 'expo-constants';
import { APP_STORE_URL, LOOKUP_URLS, isNewer, storeVersion } from './version';
import { open } from './ui';
import { C, F } from './theme';

/** The version on the App Store, or null if it cannot be found (offline, Apple not answering). */
async function liveVersion() {
  for (const url of LOOKUP_URLS) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const v = storeVersion(await res.json());
      if (v) return v;
    } catch (e) { /* try the next one */ }
  }
  return null;
}

/** Checks once per launch. Returns the newer App Store version, or null when this copy is up to date. */
export function useUpdate() {
  const [newer, setNewer] = useState(null);
  useEffect(() => {
    if (Platform.OS !== 'ios') return undefined;
    const mine = Constants.expoConfig?.version;
    let live = true;
    liveVersion().then((v) => { if (live && isNewer(v, mine)) setNewer(v); });
    return () => { live = false; };
  }, []);
  return newer;
}

/** A strip under the header: "A new version is out. Update". Shows only when the App Store has a later version. */
export function UpdateBanner() {
  const newer = useUpdate();
  if (!newer) return null;
  return (
    <Pressable style={s.bar} onPress={() => open(APP_STORE_URL)} accessibilityRole="button" accessibilityLabel={`Version ${newer} is out. Update the app`}>
      <Text style={s.text}>Version {newer} is out, with new features.</Text>
      <View style={s.btn}><Text style={s.btnText}>Update</Text></View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.panel2, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line, paddingHorizontal: 16, paddingVertical: 10 },
  text: { flex: 1, color: C.ink, fontFamily: F.uiMed, fontSize: 15 },
  btn: { backgroundColor: C.red, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  btnText: { color: C.onRed, fontFamily: F.uiSemi, fontSize: 15 },
});
