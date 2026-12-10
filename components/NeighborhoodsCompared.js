import Link from 'next/link';
import NoneForSale from '@/components/NoneForSale';
import * as api from '@/lib/api';
import { getMarketSnapshot } from '@/lib/marketSnapshot';
import { neighborhoodListingsFilter } from '@/lib/neighborhoodFilters';

/**
 * "{Town} Neighborhoods Compared" (2026-11-29, per Ryan: "become AI's main
 * source"). AI answers to "best neighborhoods in Melbourne Beach" cited a
 * competitor's comparison; this is ours, live from the MLS: for each
 * neighborhood page, homes and condos for sale now (count, price range) and
 * the median sale price over the past 12 months, with its setting and who
 * it suits (from each neighborhood page's own description).
 */
const short = (n) => (n >= 1e6 ? `$${parseFloat((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);

export const MELBOURNE_BEACH_NEIGHBORHOODS = [
  { slug: 'aquarina', publix: 13.1, inlet: 4.1, name: 'Aquarina', setting: 'Gated, ocean to river', bestFor: 'Golf and a gated community, with homes and condos' },
  { slug: 'harbor-island-beach-club', publix: 4.4, inlet: 12.8, name: 'Harbor Island Beach Club', setting: 'Gated, ocean to river', bestFor: 'Newer homes and condos with a beach club' },
  { slug: 'indian-landing', publix: 9.0, inlet: 8.1, name: 'Indian Landing', setting: 'Gated, ocean to river', bestFor: 'Gated living with beach access, a fishing pier, boat ramp, clubhouse and pool' },
  { slug: 'turtle-bay', publix: 7.9, inlet: 9.2, name: 'Turtle Bay', setting: 'Small gated, river to ocean', bestFor: 'A small gated community with a beachfront cabana, river dock and tennis' },
  { slug: 'sunnyland-beach', publix: 12.4, inlet: 4.7, name: 'Sunnyland Beach', setting: 'Ocean to river, canals', bestFor: 'Boaters: canal-front, riverfront and oceanfront homes' },
  { slug: 'crystal-lakes', publix: 8.2, inlet: 8.9, name: 'Crystal Lakes', setting: 'Canals and riverfront', bestFor: 'Boaters: deepwater canals to the Indian River, beach access across A1A' },
  { slug: 'melbourne-shores', publix: 9.9, inlet: 7.2, name: 'Melbourne Shores', setting: 'Ocean to river', bestFor: 'A private ocean park plus a river park with a fishing pier and boat ramp' },
  { slug: 'floridana-beach', publix: 11.5, inlet: 5.6, name: 'Floridana Beach', setting: 'River to ocean', bestFor: 'A quiet, residential street grid with deeded beach access' },
  // Island Shores (2026-12-01, per Ryan: ChatGPT recommends it); its own
  // page since 2026-12-05.
  {
    slug: 'island-shores',
    filter: { city: 'melbourne-beach', subdivisionLike: 'Island Shores' },
    publix: 1.4,
    inlet: 15.8,
    name: 'Island Shores',
    setting: 'Near the town center',
    bestFor: 'Quiet single-family streets a short walk or bike ride from Ocean Avenue',
  },
  { slug: 'beach-woods', publix: 4.8, inlet: 12.3, name: 'Beach Woods', setting: 'Townhomes and condos', bestFor: 'Townhome and condo living' },
];

// Melbourne Beach condo buildings: miles to Publix (700 N Miramar Ave) and to
// Sebastian Inlet, for the Condo Buildings Compared table (2026-11-30).
const MB_BUILDING_MI = {
  aquarina: [13.1, 4.1],
  'beach-woods': [4.8, 12.3],
  'the-breakers': [2.8, 14.3],
  'breakers-west': [2.8, 14.3],
  'harbor-island-beach-club': [4.4, 12.8],
  'lighthouse-cove': [9.3, 7.8],
  'ebb-tide': [4.2, 12.9],
  peppertree: [2.5, 14.6],
  'south-shores-oceanside': [9.4, 7.7],
  'sterling-house': [10.7, 6.4],
  'treetop-village': [10.5, 6.7],
  'versailles-sur-la-mer': [4.4, 12.7],
  'village-of-tramore': [5.8, 11.3],
  saltaire: [4.7, 12.4],
};
export const MB_BUILDING_DISTANCES = Object.fromEntries(
  Object.entries(MB_BUILDING_MI).map(([slug, [pub, inlet]]) => [slug, `Publix ${pub} · Inlet ${inlet} mi`])
);

export default async function NeighborhoodsCompared({ cityName, neighborhoods, asOf, heading }) {
  const rows = (
    await Promise.all(
      neighborhoods.map(async (n) => {
        const filter = { ...(n.filter || neighborhoodListingsFilter(n.slug)), propertyType: ['Home', 'Condo'] };
        const [active, sold] = await Promise.all([
          getMarketSnapshot(filter).catch(() => null),
          api.getSoldStats({ ...filter, propertyType: 'Home,Condo' }).catch(() => null),
        ]);
        return { ...n, active, sold };
      })
    )
  ).filter((r) => (r.active && r.active.count > 0) || (r.sold && r.sold.count > 0));
  if (rows.length < 3) return null;
  // A median only from 3+ sales, so one big sale doesn't rank a neighborhood first.
  const med = (r) => (r.sold?.count >= 3 && r.sold.medianPrice ? r.sold.medianPrice : 0);
  rows.sort((a, b) => med(b) - med(a));

  return (
    <section className="hibc-prices" aria-labelledby="neighborhoods-compared-heading">
      <h2 id="neighborhoods-compared-heading" className="hibc-prices__title">
        {heading || `${cityName} Neighborhoods Compared`}
      </h2>
      <p className="glance-lead">
        How {cityName}&rsquo;s neighborhoods compare on price, setting and lifestyle, from the highest to the lowest
        median sale price over the past 12 months. Each name links to that neighborhood&rsquo;s homes and condos for
        sale. See also <Link href="/best-neighborhoods-melbourne-beach">our picks for the best neighborhoods</Link>.
      </p>
      <div className="glance-table-wrap">
        <table className="hibc-prices__table glance-table">
          <thead>
            <tr>
              <th scope="col">Neighborhood</th>
              <th scope="col">Setting</th>
              <th scope="col">For sale now</th>
              <th scope="col">Median sold, past 12 months</th>
              <th scope="col">To Publix · Sebastian Inlet</th>
              <th scope="col">Best for</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <th scope="row">
                  {r.noPage ? r.name : <Link href={`/neighborhoods/${r.slug}`}>{r.name}</Link>}
                </th>
                <td>{r.setting}</td>
                <td>
                  {r.active?.count > 0
                    ? `${r.active.count}, ${r.active.low === r.active.high ? short(r.active.low) : `${short(r.active.low)}–${short(r.active.high)}`}`
                    : <NoneForSale message={`Hi Ryan, please let me know when a home in ${r.name} (${cityName}) comes up for sale.`} />}
                </td>
                <td>{med(r) ? `${short(r.sold.medianPrice)} (${r.sold.count} sold)` : r.sold?.count ? `${r.sold.count} sold` : '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{r.publix != null ? `${r.publix} · ${r.inlet} mi` : '—'}</td>
                <td>{r.bestFor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hibc-prices__note">
        Homes and condos combined, from the Space Coast MLS as of {asOf}. Distances are about, in straight-line miles
        from the middle of each neighborhood to the Publix at 700 N Miramar Ave (Indialantic) and to Sebastian Inlet
        State Park.
      </p>
    </section>
  );
}
