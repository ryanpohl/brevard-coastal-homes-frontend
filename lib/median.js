// The one median for asking prices, fees and the like (2026-12-27, per Ryan:
// numbers should match on every page). With an even count it's halfway between
// the two middle values; before, some boxes took the lower one and others the
// higher one, so one page could show two different medians.
export function medianOf(values) {
  const s = [...values].filter((v) => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);
  if (!s.length) return null;
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}
