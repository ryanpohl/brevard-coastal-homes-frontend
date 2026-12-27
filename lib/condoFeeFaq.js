import * as api from './api';
import { hoaMonthlyTotal, formatPrice } from './siteConstants';

// "How much are HOA fees for {City} condos?" (2026-12-27, per Ryan: Google's
// AI answers for Cocoa Beach and Melbourne Beach condos cover typical fees
// and reserve studies; our written answer had old numbers). Fees come from
// today's listings, including a second (master/club) fee when there is one.
// Law facts match app/florida-condo-laws/page.js.
const MIN_FEES = 8;
const PAGE = 100;
const toTen = (n) => formatPrice(Math.round(n / 10) * 10);

async function condoFees(params) {
  const query = { ...params, propertyType: 'Condo', sort: 'price_desc', pageSize: PAGE };
  const first = await api.getListings({ ...query, page: 1 });
  const pages = Math.min(Math.ceil((first.total || 0) / PAGE), 5);
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => api.getListings({ ...query, page: i + 2 })));
  return [first, ...rest]
    .flatMap((d) => d.results || [])
    .map(hoaMonthlyTotal)
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
}

export async function condoFeeFaq({ cityName, params, oceanfront = false, asOf }) {
  let fees;
  try {
    fees = await condoFees(oceanfront ? { ...params, waterfront: 'Oceanfront' } : params);
  } catch {
    return null;
  }
  if (fees.length < MIN_FEES) return null;
  const mid = fees.length / 2;
  const median = fees.length % 2 ? fees[Math.floor(mid)] : (fees[mid - 1] + fees[mid]) / 2;
  const low = fees[Math.floor(fees.length * 0.1)];
  const high = fees[Math.ceil(fees.length * 0.9) - 1];
  const noun = oceanfront ? 'oceanfront condos' : 'condos';
  return {
    q: `How much are HOA fees for ${cityName} ${noun}?`,
    a:
      `As of ${asOf}, the typical HOA fee for ${noun} for sale in ${cityName} is about ${toTen(median)} a month, and about 8 in 10 run from ${toTen(low)} to ${toTen(high)}. ` +
      'Before you buy, ask about the building’s reserves too. Florida condo buildings three stories or taller need a structural reserve study, plus a milestone inspection once they reach 30 years old, ' +
      'and either one can lead to higher fees or a special assessment. Ryan can request the reports and reserve figures for any building.',
    link: { href: '/florida-condo-laws', label: 'Florida condo laws for buyers' },
  };
}
