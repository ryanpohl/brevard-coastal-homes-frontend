import Link from 'next/link';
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
  { slug: 'aquarina', name: 'Aquarina', setting: 'Gated, ocean to river', bestFor: 'Golf and a gated community, with homes and condos' },
  { slug: 'harbor-island-beach-club', name: 'Harbor Island Beach Club', setting: 'Gated, ocean to river', bestFor: 'Newer homes and condos with a beach club' },
  { slug: 'indian-landing', name: 'Indian Landing', setting: 'Gated, ocean to river', bestFor: 'Gated living with beach access, a fishing pier, boat ramp, clubhouse and pool' },
  { slug: 'turtle-bay', name: 'Turtle Bay', setting: 'Small gated, river to ocean', bestFor: 'A small gated community with a beachfront cabana, river dock and tennis' },
  { slug: 'sunnyland-beach', name: 'Sunnyland Beach', setting: 'Ocean to river, canals', bestFor: 'Boaters: canal-front, riverfront and oceanfront homes' },
  { slug: 'crystal-lakes', name: 'Crystal Lakes', setting: 'Canals and riverfront', bestFor: 'Boaters: deepwater canals to the Indian River, beach access across A1A' },
  { slug: 'melbourne-shores', name: 'Melbourne Shores', setting: 'Ocean to river', bestFor: 'A private ocean park plus a river park with a fishing pier and boat ramp' },
  { slug: 'floridana-beach', name: 'Floridana Beach', setting: 'River to ocean', bestFor: 'A quiet, residential street grid with deeded beach access' },
  { slug: 'beach-woods', name: 'Beach Woods', setting: 'Townhomes and condos', bestFor: 'Townhome and condo living' },
];

export default async function NeighborhoodsCompared({ cityName, neighborhoods, asOf }) {
  const rows = (
    await Promise.all(
      neighborhoods.map(async (n) => {
        const filter = { ...neighborhoodListingsFilter(n.slug), propertyType: ['Home', 'Condo'] };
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
        {cityName} Neighborhoods Compared
      </h2>
      <p className="glance-lead">
        How {cityName}&rsquo;s neighborhoods compare on price, setting and lifestyle, from the highest to the lowest
        median sale price over the past 12 months. Each name links to that neighborhood&rsquo;s homes and condos for
        sale.
      </p>
      <div className="glance-table-wrap">
        <table className="hibc-prices__table glance-table">
          <thead>
            <tr>
              <th scope="col">Neighborhood</th>
              <th scope="col">Setting</th>
              <th scope="col">For sale now</th>
              <th scope="col">Median sold, past 12 months</th>
              <th scope="col">Best for</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <th scope="row">
                  <Link href={`/neighborhoods/${r.slug}`}>{r.name}</Link>
                </th>
                <td>{r.setting}</td>
                <td>
                  {r.active?.count > 0
                    ? `${r.active.count}, ${r.active.low === r.active.high ? short(r.active.low) : `${short(r.active.low)}–${short(r.active.high)}`}`
                    : '—'}
                </td>
                <td>{med(r) ? `${short(r.sold.medianPrice)} (${r.sold.count} sold)` : r.sold?.count ? `${r.sold.count} sold` : '—'}</td>
                <td>{r.bestFor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hibc-prices__note">Homes and condos combined, from the Space Coast MLS as of {asOf}.</p>
    </section>
  );
}
