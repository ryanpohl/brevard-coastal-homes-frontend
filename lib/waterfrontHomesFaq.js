import * as api from './api';
import { cityListingsQueryParams } from './constants';
import { formatPrice } from './siteConstants';
import { medianOf } from './median';

// "What waterfront homes are for sale in {City}?" on the riverfront page
// (2026-12-27, per Ryan: Google's AI answer for "melbourne beach waterfront
// homes for sale" splits oceanfront from river and canals, and our riverfront
// page never said "waterfront"). Single-family homes, live from the MLS. The
// MLS files canal homes under Riverfront, so canals and docks are counted
// from the listing descriptions.
export const WATERFRONT_FAQ_CITIES = new Set(['melbourne-beach']);

const are = (n) => (n === 1 ? 'is' : 'are');
const homes = (n) => (n === 1 ? 'home' : 'homes');

function priceText(list) {
  const prices = list.map((l) => l.price).filter((p) => p > 0).sort((a, b) => a - b);
  if (!prices.length) return '';
  if (prices.length === 1) return ` at ${formatPrice(prices[0])}`;
  const range = ` from ${formatPrice(prices[0])} to ${formatPrice(prices[prices.length - 1])}`;
  return prices.length > 2 ? `${range} (median ${formatPrice(medianOf(prices))})` : range;
}

export async function waterfrontHomesFaq({ citySlug, cityName, asOf }) {
  if (!WATERFRONT_FAQ_CITIES.has(citySlug)) return null;
  const get = (waterfront) =>
    api
      .getListings({ ...cityListingsQueryParams(citySlug), propertyType: 'Home', waterfront, sort: 'price_asc', pageSize: 100 })
      .then((d) => (d.results || []).filter((l) => l.status === 'Active'));
  let ocean;
  let river;
  try {
    [ocean, river] = await Promise.all([get('Oceanfront'), get('Riverfront')]);
  } catch {
    return null;
  }
  if (!ocean.length || !river.length) return null;
  const mentions = (re) => river.filter((l) => re.test(l.description || '')).length;
  const canal = mentions(/\bcanals?\b/i);
  const dock = mentions(/\bdocks?\b/i);
  const extras = [canal && `${canal} mention${canal === 1 ? 's' : ''} a canal`, dock && `${dock} mention${dock === 1 ? 's' : ''} a dock`].filter(Boolean);
  const total = ocean.length + river.length;
  return {
    q: `What waterfront homes are for sale in ${cityName}?`,
    a:
      `As of ${asOf}, ${total} waterfront homes are for sale in ${cityName}: ` +
      `${ocean.length} oceanfront ${homes(ocean.length)}${priceText(ocean)}, and ${river.length} on the Indian River Lagoon or its canals${priceText(river)}. ` +
      (extras.length ? `Of the river and canal homes, ${extras.join(' and ')} in the listing. ` : '') +
      'Oceanfront homes sit directly on the Atlantic. Riverfront homes face the lagoon, and canal homes reach it by a side channel; the MLS lists both as riverfront. ' +
      'If you have a boat, confirm the water depth, any bridges and the dock permits before you buy.',
    link: { href: `/${citySlug}/oceanfront-homes-for-sale`, label: `See ${cityName} oceanfront homes` },
  };
}
