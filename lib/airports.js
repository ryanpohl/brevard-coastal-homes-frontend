/**
 * "What are the closest airports to {place}?" FAQ answer for every town and
 * neighborhood page (2026-11-30, per Ryan: Melbourne Orlando (MLB) and
 * Orlando International (MCO) everywhere; Vero Beach (VRB) too for Melbourne
 * Beach and its communities, such as Aquarina and Harbor Island Beach Club).
 *
 * Distances are estimated from straight-line miles between the place's center
 * (the town's map point, or the middle of a neighborhood's MLS listings) and
 * each airport, times a road factor; drive times assume no traffic. Checked
 * against Google's own answers for Melbourne Beach (MLB about 15 min, MCO
 * about 1 hr 15 min) and the travel times in lib/nearby.js.
 */
// Melbourne Beach communities whose backend city isn't melbourne-beach
// (Harbor Island Beach Club is stored under Indian Harbour Beach).
export const MELBOURNE_BEACH_COMMUNITY_SLUGS = [
  'aquarina',
  'harbor-island-beach-club',
  'indian-landing',
  'turtle-bay',
  'sunnyland-beach',
  'crystal-lakes',
  'melbourne-shores',
  'floridana-beach',
  'island-shores',
  'beach-woods',
];
const MLB = [28.1028, -80.6453];
const MCO = [28.4312, -81.3081];
const VRB = [27.6556, -80.4179];

function miles(a, b) {
  const R = 3958.8;
  const r = (x) => (x * Math.PI) / 180;
  const dl = r(b[0] - a[0]);
  const dg = r(b[1] - a[1]);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dg / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const round5 = (m) => Math.max(10, Math.round(m / 5) * 5);
function driveText(min) {
  if (min < 60) return `${min} minutes`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h === 1 ? 'an hour' : `${h} hours`}${m ? ` and ${m} minutes` : ''}`;
}
function local(center, airport) {
  const road = miles(center, airport) * 1.35;
  return { mi: Math.max(1, Math.round(road)), min: round5((road / (road > 12 ? 40 : 35)) * 60) };
}
function highway(center, airport) {
  const road = miles(center, airport) * 1.25;
  return { mi: Math.round(road / 5) * 5, min: round5((road / 58) * 60 + 5) };
}

/** Median of the listings' map points, or null. */
export function listingsCenter(...lists) {
  const pts = lists.flat().filter((l) => l && l.latitude && l.longitude);
  if (!pts.length) return null;
  const med = (xs) => {
    const s = [...xs].sort((a, b) => a - b);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  return [med(pts.map((l) => Number(l.latitude))), med(pts.map((l) => Number(l.longitude)))];
}

/**
 * @param {string} name   place name, e.g. "Aquarina" or "Cocoa Beach"
 * @param {[number, number]} center  [lat, lng]
 * @param {{ vero?: boolean }} opts  vero: also list Vero Beach Regional (VRB)
 */
export function airportFaq(name, center, { vero = false } = {}) {
  if (!center || !Number.isFinite(center[0]) || !Number.isFinite(center[1])) return null;
  const mlb = local(center, MLB);
  const mco = highway(center, MCO);
  let a =
    `Melbourne Orlando International Airport (MLB) is the closest, about ${mlb.mi} ${mlb.mi === 1 ? 'mile' : 'miles'} ` +
    `or roughly ${driveText(mlb.min)} from ${name}, with short lines and on-site parking. ` +
    `Orlando International Airport (MCO), with the most airlines and nonstop domestic and international flights ` +
    `(and often lower fares), is about ${mco.mi} miles, roughly ${driveText(mco.min)}.`;
  if (vero) {
    const vrb = local(center, VRB);
    a +=
      ` Vero Beach Regional Airport (VRB), about ${vrb.mi} miles south (roughly ${driveText(vrb.min)}), has nonstop ` +
      'and connecting domestic flights on Breeze Airways, American Airlines and JetBlue.';
  }
  a += ' Drive times are estimates without traffic.';
  return { q: `What are the closest airports to ${name}?`, a };
}
