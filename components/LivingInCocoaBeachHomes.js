import Link from 'next/link';
import QAAccordion from './QAAccordion';
import { qaText } from '@/lib/jsxText';

/**
 * "Living in Cocoa Beach" Q&A for the Homes page (2026-12-31, per Ryan). The
 * condos page has its own (LivingInCocoaBeach.js); these are the questions
 * house buyers ask. Counts are the 129 Space Coast MLS single-family sales in
 * the 12 months to 2026-12-31: 98 built before 1970, 124 with no HOA fee
 * listed, 53 riverfront/canal and 5 oceanfront. Rental registration from
 * cityofcocoabeach.com/VacationRentals.
 */
const QA = [
  {
    q: 'Can I keep a boat behind my house in Cocoa Beach?',
    a: (
      <>
        In many neighborhoods, yes. About 4 in 10 Cocoa Beach houses sold in 2026 were on the Banana River or one of its
        canals, in neighborhoods such as Cocoa Isles, River Isles and Snug Harbor Estates. To reach the ocean, boats go
        north on the Banana River and through the Canaveral Locks at Port Canaveral. Before you buy, check the
        canal&rsquo;s depth and any bridge clearance for your boat, and have a marine contractor or engineer look at the
        seawall. See the <Link href="/best-neighborhoods-cocoa-beach">best neighborhoods in Cocoa Beach</Link>.
      </>
    ),
  },
  {
    q: 'How old are the houses in Cocoa Beach?',
    a: (
      <>
        Most are from the 1950s and 1960s. About 3 in 4 houses sold in 2026 were built before 1970. Many insurers ask for
        a 4-point inspection on a home that age, covering the roof, electrical, plumbing and air conditioning, and a wind
        mitigation inspection may lower the premium. Get insurance quotes before your inspection period ends. More on{' '}
        <Link href="/hurricane-insurance">hurricane insurance and wind mitigation</Link>.
      </>
    ),
  },
  {
    q: 'Can I rent out a house in Cocoa Beach short-term?',
    a: (
      <>
        Check with the city first. Every vacation rental in Cocoa Beach has to be registered with the city, with a fee.
        &ldquo;No Minimum&rdquo; under Rental
        Restrictions on a listing is what the listing agent entered in the MLS, not city approval. Confirm the rules for
        the exact address with the city&rsquo;s Development Services office before you buy.
      </>
    ),
  },
  {
    q: 'What hospitals are near Cocoa Beach?',
    a: (
      <>
        Health First&rsquo;s Cape Canaveral Hospital (701 W Cocoa Beach Causeway) is in Cocoa Beach, with a 24-hour
        emergency department. Its replacement, at 255 Borman Drive on Merritt Island, is scheduled to open in early 2027,
        and the current hospital stays open until then.
      </>
    ),
  },
];

export function livingCocoaBeachHomesQa() {
  return qaText(QA);
}

export default function LivingInCocoaBeachHomes() {
  return (
    <section className="hibc-prices" aria-labelledby="living-cbh-heading" style={{ maxWidth: 820 }}>
      <h2 id="living-cbh-heading" className="hibc-prices__title">
        Living in Cocoa Beach: Boating, Older Homes and What to Know
      </h2>
      <QAAccordion items={QA} />
      <p className="hibc-prices__note" style={{ marginTop: 12 }}>
        Questions about a specific home? Call or text Ryan Pohl at 321-350-7661.
      </p>
    </section>
  );
}
