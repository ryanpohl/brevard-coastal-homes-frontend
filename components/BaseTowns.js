import Link from 'next/link';
import * as api from '@/lib/api';
import { cityListingsQueryParams } from '@/lib/constants';
import { formatPrice } from '@/lib/siteConstants';

// Towns around Patrick Space Force Base with the past 12 months of sales, on
// the VA loans page (2026-12-30, per Ryan). Locations only: gates and their
// hours change, and drive times depend on the gate.
const TOWNS = [
  { slug: 'satellite-beach', name: 'Satellite Beach', where: 'Next to the base, south side' },
  { slug: 'cocoa-beach', name: 'Cocoa Beach', where: 'North of the base on A1A' },
  { slug: 'indian-harbour-beach', name: 'Indian Harbour Beach', where: 'Just south of Satellite Beach' },
  { slug: 'viera', name: 'Viera', where: 'Mainland, over the Pineda Causeway' },
  { slug: 'melbourne', name: 'Melbourne', where: 'Mainland, over the Pineda or Eau Gallie Causeway' },
];

export default async function BaseTowns() {
  const rows = await Promise.all(
    TOWNS.map(async (t) => {
      const base = cityListingsQueryParams(t.slug);
      const [homes, condos] = await Promise.all(
        ['Home', 'Condo'].map((propertyType) => api.getSoldStats({ ...base, propertyType }).catch(() => null))
      );
      return { ...t, homes, condos };
    })
  );
  const price = (s) => (s?.count >= 10 && s.medianPrice ? formatPrice(s.medianPrice) : '—');
  const hasPrices = rows.some((r) => price(r.homes) !== '—');
  return (
    <>
      <div>
        <table className="hibc-prices__table glance-table" style={{ width: '100%', minWidth: 0 }}>
          <thead>
            <tr>
              <th scope="col">Town</th>
              {hasPrices && <th scope="col">Homes</th>}
              {hasPrices && <th scope="col">Condos & townhomes</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <th scope="row">
                  <Link href={`/${r.slug}`}>{r.name}</Link>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 400, color: 'var(--color-muted-dark)' }}>{r.where}</span>
                </th>
                {hasPrices && <td>{price(r.homes)}</td>}
                {hasPrices && <td>{price(r.condos)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasPrices && (
        <p style={{ fontSize: 13, color: 'var(--color-muted)' }}>
          Median sale prices for closed sales over the past 12 months from the Space Coast MLS, updated daily.
        </p>
      )}
    </>
  );
}
