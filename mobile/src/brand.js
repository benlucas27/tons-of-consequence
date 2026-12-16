import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// The same ball the website's header, favicon and share images are drawn from.
import { BALL } from '../../src/lib/ball';
import { C, F } from './theme';
import { UpdateBanner } from './update';

export function Ball({ size = 30 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Circle cx={BALL.c} cy={BALL.c} r={BALL.r} fill={BALL.leather} />
      <Ellipse cx="14" cy="12" rx="9" ry="6" transform="rotate(-30 14 12)" fill="#fff" opacity={0.14} />
      <Path d={BALL.seam} fill="none" stroke={BALL.leatherDark} strokeWidth={2.6} strokeLinecap="round" />
      <Path d={BALL.stitches} fill="none" stroke={BALL.thread} strokeWidth={1.35} strokeLinecap="round" />
      <Circle cx={BALL.c} cy={BALL.c} r={BALL.r} fill="none" stroke={BALL.rim} strokeWidth={1.4} />
    </Svg>
  );
}

const Wordmark = () => (
  <View style={s.brand} accessibilityRole="header">
    <Ball />
    <Text style={s.word} numberOfLines={1} maxFontSizeMultiplier={1.2}>TONS OF CONSEQUENCE</Text>
  </View>
);

/** The header on the five main screens (iPhone). */
export function BrandHeader() {
  const { top } = useSafeAreaInsets();
  return (
    <View>
      <View style={[s.bar, { paddingTop: top }]}><View style={s.in}><Wordmark /></View></View>
      <UpdateBanner />
    </View>
  );
}

/** The header on screens opened from another: back, the page name, and the ball as a way home. */
export function StackHeader({ navigation, options, back }) {
  const { top } = useSafeAreaInsets();
  const goHome = () => (navigation.canGoBack() ? navigation.popToTop() : navigation.navigate('Tabs'));
  return (
    <View style={[s.bar, { paddingTop: top }]}>
      <View style={s.in}>
        <Pressable style={s.side} onPress={() => (back ? navigation.goBack() : goHome())} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back">
          <Icon name="back" color={C.ink} size={20} />
          <Text style={s.back}>Back</Text>
        </Pressable>
        <Text style={s.title} numberOfLines={1} maxFontSizeMultiplier={1.2}>{options.title}</Text>
        <Pressable style={[s.side, { justifyContent: 'flex-end' }]} onPress={goHome} hitSlop={8} accessibilityRole="button" accessibilityLabel="Tons of Consequence, home">
          <Ball size={28} />
        </Pressable>
      </View>
    </View>
  );
}

const ICONS = {
  Rankings: ['M4 20V11', 'M12 20V4', 'M20 20v-6'],
  ToCs: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', 'M8 12.5l2.8 2.8L16.5 9.5'],
  Compare: ['M4 8h14', 'M14 4l4 4-4 4', 'M20 16H6', 'M10 12l-4 4 4 4'],
  Ask: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14', 'M20 20l-4-4'],
  More: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  back: ['M15 5l-7 7 7 7'],
};

export function Icon({ name, color, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {ICONS[name].map((d) => <Path key={d} d={d} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />)}
    </Svg>
  );
}

/** Main navigation: a bar along the bottom on iPhone, the website's header (logo and links) across the top on iPad. */
export function NavBar({ state, descriptors, navigation, top }) {
  const insets = useSafeAreaInsets();
  const items = state.routes.map((route, i) => {
    const focused = state.index === i;
    const label = descriptors[route.key].options.tabBarLabel;
    const color = focused ? C.ink : C.mute;
    const press = () => {
      const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
    };
    return (
      <Pressable key={route.key} onPress={press} style={top ? [s.link, focused && s.linkOn] : s.tab} accessibilityRole="tab" accessibilityState={{ selected: focused }}>
        {top ? null : <View style={[s.mark, focused && { backgroundColor: C.red }]} />}
        {top ? null : <Icon name={route.name} color={color} />}
        <Text style={[top ? s.linkText : s.tabText, { color }]} maxFontSizeMultiplier={1.2}>{label}</Text>
      </Pressable>
    );
  });
  if (top) {
    return (
      <View style={[s.bar, { paddingTop: insets.top }]}>
        <View style={[s.in, s.inWide]}>
          <Wordmark />
          <View style={s.links}>{items}</View>
        </View>
      </View>
    );
  }
  return <View style={[s.tabs, { paddingBottom: insets.bottom }]}>{items}</View>;
}

const s = StyleSheet.create({
  bar: { backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  in: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 54, paddingHorizontal: 14, gap: 8 },
  inWide: { paddingHorizontal: 24, flexWrap: 'wrap', minHeight: 62 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  word: { color: C.ink, fontFamily: F.displayBold, fontSize: 19, letterSpacing: 1.9 },
  side: { flexDirection: 'row', alignItems: 'center', width: 72 },
  back: { color: C.ink, fontFamily: F.uiMed, fontSize: 15 },
  title: { flex: 1, color: C.ink, fontFamily: F.displayBold, fontSize: 19, letterSpacing: 1.9, textAlign: 'center' },
  tabs: { flexDirection: 'row', backgroundColor: C.panel, borderTopWidth: 1, borderTopColor: C.line },
  tab: { flex: 1, alignItems: 'center', gap: 3, paddingBottom: 6 },
  mark: { width: 28, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, marginBottom: 4, backgroundColor: 'transparent' },
  tabText: { fontFamily: F.uiSemi, fontSize: 11 },
  links: { flexDirection: 'row', gap: 22 },
  link: { paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  linkOn: { borderBottomColor: C.red },
  linkText: { fontFamily: F.uiSemi, fontSize: 15 },
});
