import Link from 'next/link';
import { getCondoBuildingComparison } from '@/lib/condoBuildings';

/**
 * Cape Canaveral: "Condos Closest to Port Canaveral" and "Living in Cape
 * Canaveral" (2026-11-30, per Ryan: tie the cruise port, the Cove and launch
 * views to the home-buying questions people ask AI tools). Distances are
 * straight-line miles from each building's center (the median map point of
 * its MLS listings, checked 2026-11-30) to the Cove restaurants on Glen Cheek
 * Drive (the same Census-geocoded point lib/nearby.js uses); the cruise
 * terminals sit a little further west along the same harbor. Prices, HOA and
 * rental minimums are live from the building comparison (MLS).
 */
const TO_COVE_MI = {
  'puerto-del-rio': 0.7,
  'portside-villas': 0.8,
  bayside: 0.9,
  bayport: 1.1,
  'solana-lake': 1.2,
  'treasure-island-club': 1.2,
  'villages-of-seaport': 1.2,
  'ocean-woods': 1.3,
  shorewood: 1.4,
  'canaveral-bay': 1.5,
  'ocean-oaks': 1.5,
  'royal-mansion': 1.5,
  'seaport-ocean-front': 1.5,
  'solana-shores': 1.5,
  'canaveral-sands': 1.6,
  'flores-del-mar': 1.6,
  'the-oaks': 1.6,
  'canaveral-towers': 1.9,
  'solana-on-the-river': 1.9,
  'cape-winds': 2.0,
  'sand-dunes-oceanfront': 2.1,
  'cape-shores': 2.2,
  'costa-del-sol': 2.6,
};
const short = (n) => (n >= 1e6 ? `$${parseFloat((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);

const QA = [
  {
    q: 'How close is Cape Canaveral to the cruise port?',
    a: (
      <>
        Very close: Port Canaveral, one of the busiest cruise ports in the world, sits at the north end of town, so most
        Cape Canaveral condos are a 5- to 10-minute drive from the cruise terminals, and the closest buildings are about
        a mile from the Cove. Many owners and visitors watch the ships sail out of the channel from Jetty Park or their
        balconies. The table below ranks the condo buildings by distance.
      </>
    ),
  },
  {
    q: 'What is the Cove at Port Canaveral?',
    a: (
      <>
        The waterfront dining area on Glen Cheek Drive, on the south side of the port, with restaurants such as
        Rusty&rsquo;s, Fishlips, Grills, Seafood Atlantic and Gator&rsquo;s Portside, plus fishing charters and boat
        tours. Jetty Park next door has a beach, a fishing pier, a campground and front-row views of ships entering the
        port.
      </>
    ),
  },
  {
    q: 'Can you see rocket launches from Cape Canaveral?',
    a: (
      <>
        Yes. Cape Canaveral Space Force Station and Kennedy Space Center are just north of the port, so launches are
        visible from the beach, Jetty Park and many oceanfront and upper-floor balconies, and you can often hear them.
        The Kennedy Space Center Visitor Complex is about a 25-minute drive.
      </>
    ),
  },
  {
    q: 'Can I rent out a Cape Canaveral condo to cruise passengers or vacationers?',
    a: (
      <>
        It depends on the building. Each condo association sets its own minimum rental period, from a few days in a
        handful of buildings to a month, three months or a year in most; the table below shows the minimum most often
        listed for each building. Short-term rentals also have to follow the City of Cape Canaveral&rsquo;s vacation
        rental rules and Florida&rsquo;s tourist tax registration. Confirm the current rules with the association and
        the city before you buy an investment condo.
      </>
    ),
  },
  {
    q: 'What is everyday life like in Cape Canaveral?',
    a: (
      <>
        It&rsquo;s a small beach town of about 2 square miles between the Atlantic and the Banana River, quieter than
        Cocoa Beach next door. The beach runs the length of town, with access at Cherie Down Park and the city&rsquo;s
        beach crossovers, and Manatee Sanctuary Park sits on the river. The nearest Publix is just south at Cornerstone
        Plaza in Cocoa Beach, and the Cocoa Beach Pier and Ron Jon Surf Shop are a few minutes&rsquo; drive. Health
        First is building its new Cape Canaveral Hospital campus on Merritt Island. Before you buy, see{' '}
        <Link href="/florida-condo-laws">Florida condo laws for buyers</Link> and{' '}
        <Link href="/florida-closing-costs">Florida closing costs</Link>.
      </>
    ),
  },
];

export default async function LivingInCapeCanaveral({ asOf }) {
  const rows = ((await getCondoBuildingComparison('cape-canaveral').catch(() => null)) || [])
    .filter((r) => TO_COVE_MI[r.building.slug] != null)
    .sort((a, b) => TO_COVE_MI[a.building.slug] - TO_COVE_MI[b.building.slug]);

  return (
    <>
      {rows.length >= 5 && (
        <section className="hibc-prices" aria-labelledby="closest-to-port-heading" style={{ maxWidth: 'none' }}>
          <h2 id="closest-to-port-heading" className="hibc-prices__title">
            Cape Canaveral Condos Closest to Port Canaveral
          </h2>
          <p className="glance-lead">
            Every Cape Canaveral condo building with its own page, from closest to farthest from the Cove at Port
            Canaveral (the cruise terminals are a little further west along the same harbor), with what&rsquo;s for
            sale, recent sale prices, HOA fees and the minimum rental period.
          </p>
          <div className="glance-table-wrap">
            <table className="hibc-prices__table glance-table">
              <thead>
                <tr>
                  <th scope="col">Building</th>
                  <th scope="col">To the Cove</th>
                  <th scope="col">Setting</th>
                  <th scope="col">For sale</th>
                  <th scope="col">Median sold, 12 mo.</th>
                  <th scope="col">HOA a month</th>
                  <th scope="col">Min. rental</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const b = r.building;
                  return (
                    <tr key={b.slug}>
                      <th scope="row" style={{ whiteSpace: 'nowrap' }}>
                        <Link href={`/cape-canaveral/condos/${b.slug}`}>{b.name}</Link>
                      </th>
                      <td style={{ whiteSpace: 'nowrap' }}>about {TO_COVE_MI[b.slug]} mi</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{b.oceanfront ? 'Oceanfront' : /river/i.test(b.near || '') ? 'River side' : /port/i.test(b.near || '') ? 'By the port' : 'In town'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {r.forSale ? `${r.forSale}${r.low ? `, ${r.low === r.high ? short(r.low) : `${short(r.low)}–${short(r.high)}`}` : ''}` : '—'}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{r.soldMedian ? `${short(r.soldMedian)} (${r.soldCount})` : '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{r.feeMedian ? `about $${Math.round(r.feeMedian).toLocaleString('en-US')}` : '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{r.rentalMinimum || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="hibc-prices__note">
            Distances are straight-line miles from each building to the Cove on Glen Cheek Drive. Prices, HOA fees and
            rental minimums are from the Space Coast MLS as of {asOf}; rental rules can change, so confirm them with the
            association.
          </p>
        </section>
      )}
      <section className="hibc-prices" aria-labelledby="living-cape-heading" style={{ maxWidth: 820 }}>
        <h2 id="living-cape-heading" className="hibc-prices__title">
          Living in Cape Canaveral: Cruise Port, Launches and What to Know
        </h2>
        {QA.map((item) => (
          <div key={item.q} style={{ marginTop: 12 }}>
            <h3 style={{ fontSize: 16.5, margin: '0 0 4px', color: 'var(--color-ink)' }}>{item.q}</h3>
            <p className="glance-lead" style={{ margin: 0 }}>
              {item.a}
            </p>
          </div>
        ))}
        <p className="hibc-prices__note" style={{ marginTop: 12 }}>
          Questions about a specific building? Call or text Ryan Pohl at 321-350-7661.
        </p>
      </section>
    </>
  );
}
