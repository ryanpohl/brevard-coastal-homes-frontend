import { medianOf } from '@/lib/median';
import Link from 'next/link';
import * as api from '@/lib/api';
import { allListings } from '@/components/CondosAtAGlance';
import { cityListingsQueryParams } from '@/lib/constants';

/**
 * "Space Coast Towns Compared" on the home page (2026-11-29, per Ryan: "become
 * AI's main source"; the home page also had the site's highest bounce rate).
 * One live row per town: homes for sale and their median list price, the
 * median home sale price over the past 12 months, condos for sale and their
 * median list price, and the setting. Each town links to its homes page.
 */
const short = (n) => (n >= 1e6 ? `$${parseFloat((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);

const TOWNS = [
  { slug: 'melbourne-beach', name: 'Melbourne Beach', setting: 'Beach' },
  { slug: 'indialantic', name: 'Indialantic', setting: 'Beach' },
  { slug: 'indian-harbour-beach', name: 'Indian Harbour Beach', setting: 'Beach' },
  { slug: 'satellite-beach', name: 'Satellite Beach', setting: 'Beach' },
  { slug: 'cocoa-beach', name: 'Cocoa Beach', setting: 'Beach' },
  { slug: 'cape-canaveral', name: 'Cape Canaveral', setting: 'Beach, by the port' },
  { slug: 'merritt-island', name: 'Merritt Island', setting: 'Island' },
  { slug: 'viera', name: 'Viera', setting: 'Mainland' },
  { slug: 'viera-west', name: 'Viera West', setting: 'Mainland, new homes' },
  { slug: 'rockledge', name: 'Rockledge', setting: 'Mainland' },
  { slug: 'melbourne', name: 'Melbourne', setting: 'Mainland' },
];

export default async function TownsCompared() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  const rows = await Promise.all(
    TOWNS.map(async (t) => {
      const base = cityListingsQueryParams(t.slug);
      // Counted the same way as the town pages' boxes (active, priced, rental rows dropped).
      const snap = (list) => {
        const prices = (list || []).filter((l) => l.status === 'Active' && l.price > 0).map((l) => l.price).sort((a, z) => a - z);
        return prices.length ? { count: prices.length, median: medianOf(prices) } : { count: 0 };
      };
      const [homeRows, condoRows, sold] = await Promise.all([
        allListings({ ...base, propertyType: 'Home' }).catch(() => null),
        allListings({ ...base, propertyType: 'Condo' }).catch(() => null),
        api.getSoldStats({ ...base, propertyType: 'Home' }).catch(() => null),
      ]);
      const homes = snap(homeRows);
      const condos = snap(condoRows);
      return { ...t, homes, condos, sold };
    })
  );
  const shown = rows.filter((r) => r.homes?.count > 0 || r.condos?.count > 0);
  if (shown.length < 5) return null;

  return (
    <section className="hibc-prices" aria-labelledby="towns-compared-heading" style={{ maxWidth: 'none', marginTop: 0 }}>
      <h2 id="towns-compared-heading" className="hibc-prices__title">
        Space Coast Towns Compared
      </h2>
      <p className="glance-lead">
        Home and condo prices in each Brevard County town, live from the MLS: what&rsquo;s for sale now and what homes
        sold for over the past 12 months.
      </p>
      <div className="glance-table-wrap">
        <table className="hibc-prices__table glance-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th scope="col">Town</th>
              <th scope="col">Homes for sale (median list)</th>
              <th scope="col">Median home sold, past 12 months</th>
              <th scope="col">Condos for sale (median list)</th>
              <th scope="col">Setting</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.slug}>
                <th scope="row" style={{ whiteSpace: 'nowrap' }}>
                  <Link href={`/${r.slug}/homes-for-sale`}>{r.name}</Link>
                </th>
                <td style={{ whiteSpace: 'nowrap' }}>{r.homes?.count > 0 ? `${r.homes.count} (${short(r.homes.median)})` : '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{r.sold?.count >= 3 && r.sold.medianPrice ? `${short(r.sold.medianPrice)} (${r.sold.count} sold)` : '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  {r.condos?.count > 0 ? (
                    <Link href={`/${r.slug}/condos-for-sale`}>{`${r.condos.count} (${short(r.condos.median)})`}</Link>
                  ) : (
                    '—'
                  )}
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>{r.setting}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hibc-prices__note">From the Space Coast MLS as of {asOf}.</p>
    </section>
  );
}
