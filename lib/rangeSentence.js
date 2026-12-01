/**
 * One quotable price-range sentence for the top of a neighborhood's
 * "at a Glance" box (2026-12-01, per Ryan). Google's AI Overview for Aquarina
 * opened with "Homes and condos in Aquarina currently range from $259,000 to
 * $2,100,000" and credited REMAX, though the numbers were ours; this gives it
 * the exact sentence on our page.
 *
 * groups: [{ noun: 'homes' | 'condos' | 'villas' | 'lots' | …, count, low, high }]
 * Lots are given their own clause when there are also homes or condos.
 */
const dollars = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const span = (low, high) => (low === high ? `at ${dollars(low)}` : `from ${dollars(low)} to ${dollars(high)}`);
const list = (words) =>
  words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function rangeSentence(name, groups) {
  const gs = (groups || []).filter((g) => g && g.count > 0 && g.low > 0);
  if (!gs.length) return null;
  const built = gs.filter((g) => g.noun !== 'lots');
  const lots = gs.find((g) => g.noun === 'lots');
  const main = built.length ? built : [lots];
  const low = Math.min(...main.map((g) => g.low));
  const high = Math.max(...main.map((g) => g.high));
  const count = main.reduce((n, g) => n + g.count, 0);
  const nouns = [...new Set(main.map((g) => g.noun))];
  let s =
    count === 1
      ? `The one ${nouns[0].replace(/s$/, '')} for sale in ${name} is listed at ${dollars(low)}`
      : `${cap(list(nouns))} in ${name} ${low === high ? `are all listed at ${dollars(low)}` : `currently range ${span(low, high)}`} (${count} for sale)`;
  if (built.length && lots) {
    s += lots.count === 1 ? `, and one lot is listed at ${dollars(lots.low)}` : lots.low === lots.high ? `, and lots are listed at ${dollars(lots.low)}` : `, and lots ${span(lots.low, lots.high)}`;
  }
  return `${s}.`;
}
