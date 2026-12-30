import * as api from './api';

// "{City} Housing Market: {Month}" on town pages (2026-12-30, per Ryan):
// last full month's closed sales next to the same month a year earlier.
// Fewer than MIN_FOR_MONTH sales in either month makes a jumpy median, so
// that type shows the last three months instead, or nothing under
// MIN_FOR_QUARTER. (Cocoa Beach condos, 18 sales in each November, read 14%
// down for the month and 2% down over three.) Moves to the next month by
// itself on the 5th.
const MIN_FOR_MONTH = 30;
const MIN_FOR_QUARTER = 10;

const enough = (p, min) => p?.medianPrice && p.lastYear?.medianPrice && p.count >= min && p.lastYear.count >= min;

function pickPeriod(data) {
  if (enough(data?.month, MIN_FOR_MONTH)) return data.month;
  if (enough(data?.quarter, MIN_FOR_QUARTER)) return data.quarter;
  return null;
}

const part = (iso, options) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });

// "November 2026", "September to November 2026", "November 2026 to January 2027"
export function periodLabel({ from, to }, month = 'long') {
  const end = part(to, { month, year: 'numeric' });
  if (from.slice(0, 7) === to.slice(0, 7)) return end;
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  return `${part(from, sameYear ? { month } : { month, year: 'numeric' })} to ${end}`;
}

export async function getCitySalesMonth(cityFilter) {
  const [home, condo] = await Promise.all(
    ['Home', 'Condo'].map((propertyType) => api.getSoldMonths({ ...cityFilter, propertyType }).catch(() => null))
  );
  const types = [
    { key: 'Home', plural: 'Homes', noun: 'single-family homes', single: 'home', data: home },
    { key: 'Condo', plural: 'Condos & townhomes', noun: 'condos and townhomes', single: 'condo or townhome', data: condo },
  ]
    .map(({ data, ...t }) => ({ ...t, period: pickPeriod(data) }))
    .filter((t) => t.period);
  if (!types.length) return null;
  // The heading names three months only when no type has a full month to show.
  const headline = types.find((t) => t.period === (t.key === 'Home' ? home : condo).month) || types[0];
  return { types, monthLabel: periodLabel(headline.period) };
}
