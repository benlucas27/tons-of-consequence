// Comparing app versions ("1.1.0" against "1.0.1"). No React Native here, so the site's tests can load it.

export const APP_STORE_ID = '6825257483';
export const APP_STORE_URL = `https://apps.apple.com/app/id${APP_STORE_ID}`;
// Apple's public lookup: the version that is live on the App Store. Australia first, as the app is listed there.
export const LOOKUP_URLS = [
  `https://itunes.apple.com/lookup?id=${APP_STORE_ID}&country=au`,
  `https://itunes.apple.com/lookup?id=${APP_STORE_ID}`,
];

const parts = (v) => String(v || '').trim().split('.').map((n) => parseInt(n, 10) || 0);

/** True if `store` is a later version than `mine`. Anything missing or unreadable counts as not newer. */
export function isNewer(store, mine) {
  if (!store || !mine) return false;
  const a = parts(store);
  const b = parts(mine);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] || 0;
    const y = b[i] || 0;
    if (x !== y) return x > y;
  }
  return false;
}

/** The live version from an Apple lookup answer, or null. */
export function storeVersion(json) {
  const r = json && Array.isArray(json.results) ? json.results[0] : null;
  return r && typeof r.version === 'string' ? r.version : null;
}
