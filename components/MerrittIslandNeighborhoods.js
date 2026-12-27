import { medianOf } from '@/lib/median';
import Link from 'next/link';
import NoneForSale from '@/components/NoneForSale';
import * as api from '@/lib/api';
import { allListings } from '@/components/CondosAtAGlance';
import { SOUTH_MERRITT_ISLAND_LAT_MAX, cityListingsQueryParams } from '@/lib/constants';
import { neighborhoodListingsFilter } from '@/lib/neighborhoodFilters';

/**
 * "Merritt Island Neighborhoods Compared" (2026-12-01, per Ryan). ChatGPT's
 * answer to "merritt island homes for sale" named Diana Shores, Catalina Isle
 * Estates, Villa de Palmas, Indian Bay Estates and Newfound Harbor from other
 * sites; this table covers them live from the MLS: homes for sale now, the
 * median sale over the past 12 months, how many of the past two years' sales
 * were on the water, and when the homes were built.
 */
const BASE = { city: 'merritt-island', propertyType: 'Home' };
const CB = { city: 'cocoa-beach', propertyType: 'Home' };
const SB = { city: 'satellite-beach', propertyType: 'Home' };
const IN = { city: 'indialantic', propertyType: 'Home' };
const IHB = { city: 'indian-harbour-beach', propertyType: 'Home' };
// Viera, east of I-95 (2026-12-01, per Ryan: ChatGPT answered from Bex Realty
// and named Grand Haven, Baytree and Addison Village/Trasona).
const viera = (key, name, like) => ({ key, name, filter: { ...cityListingsQueryParams('viera'), propertyType: 'Home', subdivisionLike: like } });
export const VIERA_NEIGHBORHOODS = [
  viera('grand-haven', 'Grand Haven', 'Grand Haven'),
  viera('baytree', 'Baytree', 'Baytree'),
  viera('grand-isle', 'Grand Isle', 'Grand Isle'),
  viera('capron-ridge', 'Capron Ridge', 'Capron Ridge'),
  viera('six-mile-creek', 'Six Mile Creek', 'Six Mile Creek'),
  viera('st-andrews-manor', 'St. Andrews Manor', 'St Andrews Manor'),
  viera('bayhill', 'Bayhill at Viera East', 'Bayhill'),
  viera('crane-creek', 'Crane Creek', 'Crane Creek'),
  viera('indian-river-colony-club', 'Indian River Colony Club (55+)', 'Indian River Colony Club'),
  { key: 'suntree', name: 'Suntree', href: '/neighborhoods/suntree', filter: { ...neighborhoodListingsFilter('suntree'), propertyType: 'Home' } },
];
// Indian Harbour Beach (2026-12-01, per Ryan: ChatGPT answered from 7 Waves).
const page = (slug, name) => ({ key: slug, name, href: `/neighborhoods/${slug}`, filter: { ...neighborhoodListingsFilter(slug), propertyType: 'Home' } });
export const INDIAN_HARBOUR_BEACH_NEIGHBORHOODS = [
  page('lansing-island', 'Lansing Island'),
  page('harbour-isles', 'Harbour Isles'),
  page('harbour-lights', 'Harbour Lights'),
  { key: 'golden-beach-estates', name: 'Golden Beach Estates', filter: { ...IHB, subdivisionLike: 'Golden Beach Estates' } },
  { key: 'seacoast-shores', name: 'Seacoast Shores', filter: { ...IHB, subdivisionLike: 'Seacoast Shores' } },
  { key: 'martesia', name: 'Martesia', filter: { ...IHB, subdivisionLike: 'Martesia' } },
  { key: 'windward-cove', name: 'Windward Cove', filter: { ...IHB, subdivisionLike: 'Windward Cove' } },
  { key: 'bay-village', name: 'Bay Village', filter: { ...IHB, subdivisionLike: 'Bay Village' } },
];
// Viera West (2026-12-01, per Ryan): our own neighborhood pages, by price.
// Homes and villas (villas are listed as condos), so Avalonia and Pangea Park count.
const vw = (slug, name) => ({ key: slug, name, href: `/neighborhoods/${slug}`, filter: { ...neighborhoodListingsFilter(slug), propertyType: 'Home,Condo' } });
export const VIERA_WEST_NEIGHBORHOODS = [
  vw('adelaide', 'Adelaide'),
  vw('aripeka', 'Aripeka'),
  vw('laurasia', 'Laurasia'),
  vw('farallon-fields', 'Farallon Fields'),
  vw('crossmolina', 'Crossmolina'),
  vw('reeling-park', 'Reeling Park'),
  vw('atlin-cove', 'Atlin Cove'),
  vw('heritage-isle', 'Heritage Isle (55+)'),
  vw('del-webb-viera', 'Del Webb Viera (55+)'),
  vw('bridgewater-at-viera', 'Bridgewater at Viera (55+)'),
  vw('sonoma-at-viera', 'Sonoma at Viera'),
  vw('summer-lakes', 'Summer Lakes'),
  vw('pangea-park', 'Pangea Park'),
  vw('avalonia', 'Avalonia'),
  vw('arrivas-village', 'Arrivas Village'),
  vw('strom-park', 'Strom Park'),
  { key: 'trasona', name: 'Trasona', filter: { subdivisionLike: 'Trasona', propertyType: 'Home,Condo' } },
];
// Indialantic (2026-12-01, per Ryan: ChatGPT named Indialantic by the Sea,
// Ocean Side Village, Rio Villa, Highland Groves and The Sanctuary from 7 Waves).
export const INDIALANTIC_NEIGHBORHOODS = [
  { key: 'indialantic-by-the-sea', name: 'Indialantic by the Sea', href: '/neighborhoods/indialantic-by-the-sea', filter: { ...IN, subdivisionLike: 'Indialantic By The Sea' } },
  { key: 'rio-villa', name: 'Rio Villa', filter: { ...IN, subdivisionLike: 'Rio Villa' } },
  { key: 'oceanside-village', name: 'Ocean Side Village', filter: { ...IN, subdivisionLike: 'Oceanside Village,Ocean Side Village' } },
  { key: 'sanctuary', name: 'The Sanctuary', filter: { ...IN, subdivisionLike: 'Sanctuary' } },
  { key: 'ocean-park', name: 'Ocean Park', filter: { ...IN, subdivisionLike: 'Ocean Park' } },
  { key: 'stuart-terrace', name: 'Stuart Terrace', filter: { ...IN, subdivisionLike: 'Stuart Terrace' } },
  { key: 'indialantic-heights', name: 'Indialantic Heights', filter: { ...IN, subdivisionLike: 'Indialantic Heights' } },
  { key: 'cloisters', name: 'The Cloisters', filter: { ...IN, subdivisionLike: 'Cloisters' } },
  { key: 'rio-lindo', name: 'Rio Lindo', filter: { ...IN, subdivisionLike: 'Rio Lindo' } },
];
// Satellite Beach (2026-12-01, per Ryan: ChatGPT named Waterway Estates,
// Satellite Beach Estates, South Patrick Shores and Eau Gallie Shores from
// Movoto and Momentum). The busiest home subdivisions in the MLS.
export const SATELLITE_BEACH_NEIGHBORHOODS = [
  { key: 'tortoise-island', name: 'Tortoise Island', href: '/neighborhoods/tortoise-island', filter: { ...SB, subdivisionLike: 'Tortoise Island' } },
  { key: 'montecito', name: 'Montecito', href: '/neighborhoods/montecito', filter: { ...SB, subdivisionLike: 'Montecito' } },
  { key: 'waterway-estates', name: 'Waterway Estates', href: '/neighborhoods/waterway-estates', filter: { ...SB, subdivisionLike: 'Waterway Estates' } },
  { key: 'michigan-beach', name: 'Michigan Beach', filter: { ...SB, subdivisionLike: 'Michigan Beach' } },
  { key: 'south-patrick-shores', name: 'South Patrick Shores', filter: { ...SB, subdivisionLike: 'South Patrick Shores,S Patrick Shores' } },
  { key: 'eau-gallie-shores', name: 'Eau Gallie Shores', filter: { ...SB, subdivisionLike: 'Eau Gallie Shores' } },
  { key: 'villa-del-mar', name: 'Villa Del Mar', filter: { ...SB, subdivisionLike: 'Villa Del Mar' } },
  { key: 'satellite-beach-estates', name: 'Satellite Beach Estates', filter: { ...SB, subdivisionLike: 'Satellite Beach Estates' } },
];
// Cocoa Beach (2026-12-01, per Ryan: ChatGPT named Cocoa Isles, Venetian Way,
// River Isles and South Cocoa Beach from other sites).
export const COCOA_BEACH_NEIGHBORHOODS = [
  { key: 'cocoa-isles', name: 'Cocoa Isles', href: '/neighborhoods/cocoa-isles', filter: { ...CB, subdivisionLike: 'Cocoa Isles' } },
  { key: 'venetian-way', name: 'Venetian Way', filter: { ...CB, subdivisionLike: 'Venetian Way' } },
  { key: 'river-isles', name: 'River Isles', filter: { ...CB, subdivisionLike: 'River Isles' } },
  { key: 'avon-by-the-sea', name: 'Avon by the Sea', filter: { ...CB, subdivisionLike: 'Avon By The Sea' } },
  { key: 'snug-harbor', name: 'Snug Harbor Estates', filter: { ...CB, subdivisionLike: 'Snug Harbor' } },
  { key: 'west-point', name: 'West Point', filter: { ...CB, subdivisionLike: 'West Point' } },
  { key: 'yacht-haven', name: 'Yacht Haven', filter: { ...CB, subdivisionLike: 'Yacht Haven' } },
];
export const MERRITT_ISLAND_NEIGHBORHOODS = [
  { key: 'diana-shores', name: 'Diana Shores', href: '/neighborhoods/diana-shores', filter: { ...BASE, subdivisionLike: 'Diana Shores' } },
  { key: 'catalina-isle', name: 'Catalina Isle Estates', href: '/neighborhoods/catalina-isle', filter: { ...BASE, subdivisionLike: 'Catalina Isle' } },
  { key: 'villa-de-palmas', name: 'Villa de Palmas / Sykes Cove', href: '/neighborhoods/villa-de-palmas', filter: { ...BASE, subdivisionLike: 'Villa De Palmas' } },
  { key: 'indian-bay', name: 'Indian Bay Estates', filter: { ...BASE, subdivisionLike: 'Indian Bay Estates' } },
  { key: 'merritt-ridge', name: 'Merritt Ridge', filter: { ...BASE, subdivisionLike: 'Merritt Ridge' } },
  {
    key: 'south-merritt-island',
    name: 'South Merritt Island',
    href: '/neighborhoods/south-merritt-island',
    filter: { ...BASE, latMax: SOUTH_MERRITT_ISLAND_LAT_MAX },
  },
];

const short = (n) => (n >= 999500 ? `$${parseFloat((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);
const median = medianOf;

export default function MerrittIslandNeighborhoods({ asOf }) {
  return <TownNeighborhoodsCompared cityName="Merritt Island" list={MERRITT_ISLAND_NEIGHBORHOODS} asOf={asOf} bestHref="/best-neighborhoods-merritt-island" bestName="Merritt Island" />;
}

export async function TownNeighborhoodsCompared({ cityName, townName = cityName, list, asOf, showWater = true, bestHref, bestName = 'Viera', heading, lead, minRows = 3 }) {
  const headingId = `${cityName.toLowerCase().replace(/[^a-z]+/g, '-')}-neighborhoods-heading`;
  // A few at a time (2026-12-01): 15 neighborhoods at once timed some out.
  const inBatches = async (items, fn, size = 4) => {
    const out = [];
    for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
    return out;
  };
  const rows = (
    await inBatches(
      list,
      async (n) => {
        // One more try after a failure (2026-12-07): during a busy build some
        // requests time out even after lib/api.js's retries, leaving blanks.
        // The later tries wait first (2026-12-27): retrying at once hit the same
        // busy moment, and Viera's guide kept showing "—" for sold prices.
        const again = async (params) => {
          for (const wait of [0, 1000, 3000]) {
            if (wait) await new Promise((r) => setTimeout(r, wait));
            try {
              return await allListings(params);
            } catch (err) {
              if (wait === 3000) console.error(`Neighborhood table: ${n.name} request failed:`, err?.message);
            }
          }
          return [];
        };
        const [active, sold2] = await Promise.all([again(n.filter), again({ ...n.filter, status: 'Sold', closedWithinDays: 730 })]);
        const forSale = active.filter((l) => l.status === 'Active' && l.price > 0);
        const yearAgo = Date.now() - 365 * 864e5;
        const sold12 = sold2.filter((l) => l.closeDate && Date.parse(l.closeDate) >= yearAgo && (l.closePrice || l.price) > 0);
        const all = [...forSale, ...sold2];
        const onWater = all.filter((l) => l.waterfront === 'Riverfront' || l.waterfront === 'Oceanfront').length;
        const years = all.map((l) => l.yearBuilt).filter((y) => y > 1900).sort((a, b) => a - b);
        return {
          ...n,
          count: forSale.length,
          low: forSale.length ? Math.min(...forSale.map((l) => l.price)) : null,
          high: forSale.length ? Math.max(...forSale.map((l) => l.price)) : null,
          soldN: sold12.length,
          soldMed: sold12.length >= 3 ? median(sold12.map((l) => l.closePrice || l.price)) : null,
          waterPct: all.length >= 5 ? Math.round((onWater / all.length) * 100) : null,
          built: years.length >= 3 ? [years[Math.floor(years.length * 0.1)], years[Math.ceil(years.length * 0.9) - 1]] : null,
        };
      }
    )
  ).filter((r) => r.count > 0 || r.soldN > 0);
  if (rows.length < minRows) return null;
  rows.sort((a, b) => (b.soldMed || 0) - (a.soldMed || 0));

  return (
    <section className="hibc-prices" aria-labelledby={headingId}>
      <h2 id={headingId} className="hibc-prices__title">
        {heading || `${cityName} Neighborhoods Compared`}
      </h2>
      {lead ? <p className="glance-lead">{lead}</p> : <p className="glance-lead">
        {showWater ? 'Single-family homes' : 'Homes and villas'} in {cityName}&rsquo;s best-known neighborhoods, from the highest to the lowest median sale
        price over the past 12 months{showWater ? ', with how many of the past two years’ listings and sales were on the water (riverfront or on a canal to the river)' : ''} and when most of the homes were built.
        {bestHref && (
          <>
            {' '}See also <Link href={bestHref}>our picks for the best neighborhoods in {bestName}</Link>.
          </>
        )}
      </p>}
      <div className="glance-table-wrap">
        <table className="hibc-prices__table glance-table">
          <thead>
            <tr>
              <th scope="col">Neighborhood</th>
              <th scope="col">For sale now</th>
              <th scope="col">Median sold, past 12 months</th>
              {showWater && <th scope="col">On the water</th>}
              <th scope="col">Mostly built</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <th scope="row">{r.href ? <Link href={r.href}>{r.name}</Link> : r.name}</th>
                <td>{r.count > 0 ? `${r.count}, ${r.low === r.high ? short(r.low) : `${short(r.low)}–${short(r.high)}`}` : <NoneForSale message={`Hi Ryan, please let me know when a home in ${r.name} (${townName}) comes up for sale.`} />}</td>
                <td>{r.soldMed ? `${short(r.soldMed)} (${r.soldN} sold)` : r.soldN ? `${r.soldN} sold` : '—'}</td>
                {showWater && <td>{r.waterPct != null ? `${r.waterPct}%` : '—'}</td>}
                <td>{r.built ? (r.built[0] === r.built[1] ? r.built[0] : `${r.built[0]}–${r.built[1]}`) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hibc-prices__note">
        {showWater ? "Single-family homes" : "Homes and villas"} from the Space Coast MLS as of {asOf}.
        {showWater
          ? ' “On the water” counts homes the MLS lists as riverfront (including canal-front with river access) among the past two years’ listings and sales.'
          : ''}
      </p>
    </section>
  );
}
