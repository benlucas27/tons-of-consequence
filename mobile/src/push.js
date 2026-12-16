import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Push notifications through OneSignal. The OneSignal code only exists in a real build (TestFlight / App Store),
// not in Expo Go, so every call here quietly does nothing when it is not available.
const appId = Constants.expoConfig?.extra?.oneSignalAppId;
let OneSignal = null;
let started = false;

function load() {
  if (OneSignal !== null) return OneSignal;
  OneSignal = false;
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return OneSignal;
  if (!appId || appId.startsWith('REPLACE')) return OneSignal;
  try {
    const mod = require('react-native-onesignal');
    const os = mod.OneSignal || (mod.default && mod.default.OneSignal) || mod.default;
    if (os && os.Notifications) OneSignal = os;
  } catch (e) { /* Expo Go: no native module */ }
  return OneSignal;
}

export const pushAvailable = () => !!load();

/** Starts OneSignal (does not ask for permission; see offerAlerts) and calls onOpen(inningsId) when a notification is tapped. */
export function startPush(onOpen) {
  const os = load();
  if (!os || started) return;
  started = true;
  try {
    os.initialize(appId);
    os.Notifications.addEventListener('click', (event) => {
      const id = Number(event?.notification?.additionalData?.inningsId);
      if (id) onOpen(id);
    });
  } catch (e) { /* ignore */ }
}

/**
 * Alerts are on by default: on launch, ask iOS for permission. iOS only shows its "Allow notifications" pop-up the first
 * time (while the answer is still undecided); after that this does nothing, so it never nags. Allowing opts the reader in
 * explicitly (OneSignal does not always do it by itself, which left the switch under More off). Switching alerts off under
 * More is remembered: once permission is already granted this never opts anyone back in.
 */
export async function offerAlerts() {
  const os = load();
  if (!os) return;
  try {
    const had = !!(await os.Notifications.getPermissionAsync());
    const ok = await os.Notifications.requestPermission(false);
    if (ok && !had) os.User.pushSubscription.optIn(); // allowed just now
  } catch (e) { /* ignore */ }
}

/** Is the reader currently set up to get alerts? */
export async function alertsOn() {
  const os = load();
  if (!os) return false;
  // `pushSubscription.optedIn` is not a property in react-native-onesignal 5 (it was always undefined, so the switch read
  // as off after every relaunch). Ask the native side instead.
  try { return !!(await os.Notifications.getPermissionAsync()) && !!(await os.User.pushSubscription.getOptedInAsync()); } catch (e) { return false; }
}

/** Asks iOS for permission (the first time) and turns alerts on. Returns whether they are on. */
export async function turnAlertsOn() {
  const os = load();
  if (!os) return false;
  try {
    const ok = await os.Notifications.requestPermission(true);
    if (ok) os.User.pushSubscription.optIn();
    return !!ok;
  } catch (e) { return false; }
}

export async function turnAlertsOff() {
  const os = load();
  if (!os) return;
  try { os.User.pushSubscription.optOut(); } catch (e) { /* ignore */ }
}

/** Sets OneSignal tags: `on` is a list of tag names to set to "1", `off` a list to remove. Quietly does nothing in Expo Go. */
export function setTags(on = [], off = []) {
  const os = load();
  if (!os) return;
  try {
    if (on.length) os.User.addTags(Object.fromEntries(on.map((k) => [k, '1'])));
    if (off.length) os.User.removeTags(off);
  } catch (e) { /* ignore */ }
}
