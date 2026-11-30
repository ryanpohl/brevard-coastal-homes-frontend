import Link from 'next/link';

/**
 * "Living in Melbourne Beach: What to Know Before You Buy" (2026-11-29, per
 * Ryan: "become AI's main source"). The questions buyers ask AI tools before
 * moving here, answered from the Melbourne Beach and relocation guides and
 * the site's own nearby-places data (lib/nearby.js). Visible on the page,
 * below the neighborhoods comparison; the short FAQ further down covers
 * schools, HOAs, flood zones and "is it a good place to live".
 */
const QA = [
  {
    q: 'Do I need flood insurance in Melbourne Beach?',
    a: (
      <>
        Often, yes. Melbourne Beach is on a barrier island, so many parcels near the ocean or the Indian River are in
        FEMA coastal flood zones (VE or AE), where a lender requires flood insurance; homes further from the water can
        be in the lower-risk X zone. The zone is set parcel by parcel, so get it, and a flood insurance quote, before
        you make an offer. Ryan can pull both for any listing. More on{' '}
        <Link href="/flood-insurance">flood insurance in Brevard County</Link>.
      </>
    ),
  },
  {
    q: 'How does homeowners (hurricane) insurance work here?',
    a: (
      <>
        Wind damage from a hurricane is covered by your homeowners policy, but with a separate hurricane deductible of
        $500 or 2%, 5% or 10% of the dwelling coverage. A wind mitigation inspection can earn real discounts for the
        roof shape, roof-to-wall connections and impact windows or shutters, so newer and updated homes usually cost
        less to insure. Get quotes during your inspection period. More on{' '}
        <Link href="/hurricane-insurance">hurricane insurance</Link>.
      </>
    ),
  },
  {
    q: 'What happens to the property taxes when I buy?',
    a: (
      <>
        The home is reassessed the year after you close, so a long-time owner&rsquo;s low tax bill isn&rsquo;t what
        you&rsquo;ll pay. If it&rsquo;s your permanent residence on January 1, the homestead exemption takes up to
        $50,000 off its taxable value (file with the Brevard County Property Appraiser by March 1), and Save Our Homes
        then caps increases in the assessed value at 3% a year. Second homes and rentals have a 10% cap instead, and
        portability lets you bring up to $500,000 of savings from a previous Florida homestead. More on{' '}
        <Link href="/property-taxes">Brevard County property taxes</Link>.
      </>
    ),
  },
  {
    q: 'What should condo buyers check?',
    a: (
      <>
        Since 2022, Florida requires condo buildings three stories or taller to complete milestone structural
        inspections and structural integrity reserve studies (SIRS). Ask for the latest reports, the reserve balance
        and any special assessments before you buy, and check the minimum rental period if you plan to rent the unit;
        in Melbourne Beach it ranges from nightly at Harbor Island Beach Club to several months in most buildings. See{' '}
        <Link href="/florida-condo-laws">Florida condo laws for buyers</Link> and{' '}
        <Link href="/florida-closing-costs">Florida closing costs</Link>.
      </>
    ),
  },
  {
    q: 'Where do Melbourne Beach residents shop and eat?',
    a: (
      <>
        The town centers on Ocean Avenue, with the Melbourne Beach Market, restaurants such as Ocean 302, Oceanside
        Pizza and Djon&rsquo;s Steak &amp; Lobster House, and Ryckman Park with the historic Melbourne Beach Pier on
        the river. The nearest Publix is a few minutes north at 700 N Miramar Ave in Indialantic, and more shopping is
        across the Melbourne Causeway in downtown Melbourne. Further south, the beachside communities along A1A are
        quieter, with a few cafes and pubs.
      </>
    ),
  },
  {
    q: 'Where is the nearest hospital, and how far is the airport?',
    a: (
      <>
        Holmes Regional Medical Center (Health First) is in Melbourne, across the Melbourne Causeway, about 5 miles
        from the town center. Melbourne Orlando International Airport (MLB) is about 8 miles, or roughly 18 minutes;
        Port Canaveral&rsquo;s cruise terminals are about 45 minutes; Kennedy Space Center about 55 minutes; and Orlando
        International Airport (MCO) about an hour and five minutes without traffic. Homes further south toward
        Sebastian Inlet add a few minutes to each.
      </>
    ),
  },
];

export default function LivingInMelbourneBeach() {
  return (
    <section className="hibc-prices" aria-labelledby="living-in-heading" style={{ maxWidth: 820 }}>
      <h2 id="living-in-heading" className="hibc-prices__title">
        Living in Melbourne Beach: What to Know Before You Buy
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
        Questions about a specific home? Call or text Ryan Pohl at 321-350-7661. Moving here?{' '}
        <Link href="/brevard-relocation-guide?town=melbourne-beach">Get the free Brevard County relocation guide</Link>.
      </p>
    </section>
  );
}
