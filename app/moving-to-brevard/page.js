import Link from 'next/link';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';
import { ContactBarMessage } from '@/components/MobileContactBar';
import * as api from '@/lib/api';
import { cityListingsQueryParams } from '@/lib/constants';
import MoreGuides from '@/components/MoreGuides';

/**
 * Moving to Brevard County / Space Coast relocation guide (2026-09-25, per
 * Ryan — fifth evergreen guide page, same lightweight static pattern as
 * the down-payment-assistance/flood-insurance/hurricane-insurance/
 * property-taxes guides).
 *
 * Ryan sent 5 competitor URLs. One (cranecreekrealty.com) had no usable
 * content — metadata only, same issue as that same domain's page fetched
 * for the hurricane insurance guide. The rest gave a reasonable starting
 * point, but commute times, employer names, and new-resident logistics
 * were all independently verified against primary/official sources rather
 * than repeated as-is:
 *   - New Florida resident requirements (driver's license within 30 days,
 *     vehicle registration within 10 days, FL insurance required first):
 *     flhsmv.gov/new-resident/ (Florida Dept. of Highway Safety & Motor
 *     Vehicles — official)
 *   - Major employers/industries: spacecoastedc.org/data-downloads/
 *     industry-profile/ (Economic Development Commission of Florida's
 *     Space Coast — the region's official EDC). Confirmed L3Harris as the
 *     area's largest aerospace/defense employer (HQ Melbourne), plus
 *     Boeing, Lockheed Martin, Collins Aerospace, Leonardo DRS, Northrop
 *     Grumman, Embraer, Blue Origin, SpaceX, and OneWeb Satellites, all
 *     anchored around Kennedy Space Center / Cape Canaveral Space Force
 *     Station.
 *   - Commute time ranges (KSC/north county vs. Melbourne tech corridor)
 *     and the ~50-75 minute drive to Orlando International Airport are
 *     the one figure set pulled from competitor content rather than an
 *     official source (no county/DOT source gives area-to-area commute
 *     ranges) — kept as an approximate illustrative range, not exact
 *     quotes, consistent with how this guide handles unverifiable
 *     specifics elsewhere.
 * Deliberately does NOT repeat specific home-price-by-neighborhood figures
 * from competitor content (prices move too fast for a static page to
 * stay accurate) — points to each city's own Area Guide (live Market
 * Snapshot data) instead.
 */
export const metadata = withSocialPreview({
  title: 'Moving to Brevard County, FL (2026): Which Town Fits You, Home Prices & Commutes | Brevard Coastal Homes',
  description:
    'Moving to Brevard County, FL? Compare the Space Coast towns side by side: beachside vs. mainland, which town fits you, live median home and condo prices by town, commutes to Kennedy Space Center and Melbourne, airports, and becoming a Florida resident.',
  alternates: { canonical: '/moving-to-brevard' },
});

// Town comparison with live 12-month sold medians (2026-12-07, per Ryan: make
// this the page AI quotes for "moving to Brevard County"). "Side" and "Best
// for" follow the free relocation guide PDF (backend assets/guides) so the two
// agree. Prices come from the same sold-stats API as each city's market report.
const TOWNS = [
  { slug: 'cocoa-beach', name: 'Cocoa Beach', side: 'Beachside', bestFor: 'Beach lifestyle, surf-town energy, second homes, condo buyers' },
  { slug: 'cape-canaveral', name: 'Cape Canaveral', side: 'Beachside', bestFor: 'Oceanfront condos next to Port Canaveral, second homes' },
  { slug: 'satellite-beach', name: 'Satellite Beach', side: 'Beachside', bestFor: 'Families, established neighborhoods by the beach' },
  { slug: 'indian-harbour-beach', name: 'Indian Harbour Beach', side: 'Beachside', bestFor: 'Convenience, families, boaters' },
  { slug: 'indialantic', name: 'Indialantic', side: 'Beachside', bestFor: 'Small-town feel, walking to the beach, close to Melbourne' },
  { slug: 'melbourne-beach', name: 'Melbourne Beach', side: 'Beachside', bestFor: 'Privacy, nature, a slower pace' },
  { slug: 'merritt-island', name: 'Merritt Island', side: 'River island', bestFor: 'Boaters, KSC commuters, more space' },
  { slug: 'viera', name: 'Viera', side: 'Mainland', bestFor: 'Families, newer homes, 55+ communities, shopping and trails' },
  { slug: 'viera-west', name: 'Viera West', side: 'Mainland', bestFor: 'New construction, families, active adults' },
  { slug: 'rockledge', name: 'Rockledge', side: 'Mainland', bestFor: 'A central location, value, mature neighborhoods' },
  { slug: 'melbourne', name: 'Melbourne', side: 'Mainland', bestFor: 'The widest price range, jobs, the airport, downtown districts' },
];

const FITS = [
  ['Walk to the beach, surf-town energy', [['Cocoa Beach', '/cocoa-beach'], ['best Cocoa Beach neighborhoods', '/best-neighborhoods-cocoa-beach'], ['Indialantic', '/indialantic'], ['best Indialantic neighborhoods', '/best-neighborhoods-indialantic']]],
  ['Quiet, low-rise beach living', [['Melbourne Beach', '/melbourne-beach'], ['Satellite Beach', '/satellite-beach']]],
  ['Established family neighborhoods by the beach', [['Satellite Beach', '/satellite-beach'], ['best Satellite Beach neighborhoods', '/best-neighborhoods-satellite-beach'], ['Indian Harbour Beach', '/indian-harbour-beach'], ['best Indian Harbour Beach neighborhoods', '/best-neighborhoods-indian-harbour-beach']]],
  ['Boating and waterfront without the ocean price', [['Merritt Island', '/merritt-island'], ['best Merritt Island neighborhoods', '/best-neighborhoods-merritt-island']]],
  ['New construction and newer schools', [['Viera', '/viera'], ['Viera West', '/viera-west'], ['best Viera neighborhoods', '/best-neighborhoods-viera']]],
  ['55+ active-adult communities', [['Del Webb, Heritage Isle and Bridgewater in Viera', '/best-neighborhoods-viera']]],
  ['Commute to Kennedy Space Center', [['Merritt Island', '/merritt-island'], ['Rockledge', '/rockledge']]],
  ['Commute to the Melbourne tech corridor', [['Melbourne', '/melbourne'], ['Viera', '/viera'], ['Indialantic', '/indialantic']]],
  ['Oceanfront condo or second home', [['best Cocoa Beach condos', '/best-condos-cocoa-beach'], ['Cocoa Beach', '/cocoa-beach/condos-for-sale'], ['best Cape Canaveral condos', '/best-condos-cape-canaveral'], ['Cape Canaveral', '/cape-canaveral/condos-for-sale'], ['Satellite Beach', '/satellite-beach/condos-for-sale']]],
  ['Most home for the money', [['Melbourne', '/melbourne'], ['Rockledge', '/rockledge'], ['best Melbourne neighborhoods', '/best-neighborhoods-melbourne']]],
];

const MIN_SALES = 5;
const money = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(2).replace(/0$/, '')}M` : `$${Math.round(n / 1000)}K`);

async function getTownPrices() {
  const rows = await Promise.all(
    TOWNS.map(async (t) => {
      const filter = cityListingsQueryParams(t.slug);
      const [home, condo] = await Promise.all([
        api.getSoldStats({ ...filter, propertyType: 'Home' }).catch(() => null),
        api.getSoldStats({ ...filter, propertyType: 'Condo' }).catch(() => null),
      ]);
      return { ...t, home, condo };
    })
  );
  return rows;
}

const has = (s) => s && s.count >= MIN_SALES && s.medianPrice;

function buildFaq(rows) {
  const homes = rows.filter((r) => has(r.home)).sort((a, b) => a.home.medianPrice - b.home.medianPrice);
  const priceAnswer = homes.length
    ? `Over the last 12 months, the median sold price of a single-family home ranged from about ${money(homes[0].home.medianPrice)} in ${homes[0].name} to about ${money(homes[homes.length - 1].home.medianPrice)} in ${homes[homes.length - 1].name}, based on Space Coast MLS sales. Beachside towns cost more than the mainland, and oceanfront and riverfront homes cost the most. The table on this page shows the median home and condo price for each town, updated from the MLS.`
    : "Prices vary a lot by town: the beachside towns cost more than the mainland, and oceanfront and riverfront homes cost the most. Each town's page on this site shows live median prices from the Space Coast MLS.";
  return [
    { q: 'How much does a home cost in Brevard County, FL?', a: priceAnswer },
    {
      q: 'What is the best town to live in in Brevard County?',
      a: "It depends on what you want. For walking to the beach, people usually start in Cocoa Beach or Indialantic; for quiet, low-rise beach living, Melbourne Beach and Satellite Beach; for established family neighborhoods by the beach, Satellite Beach and Indian Harbour Beach; for boating without the oceanfront price, Merritt Island; for new construction, Viera and Viera West; and for the most home for the money, Melbourne and Rockledge.",
    },
    {
      q: 'Should I live beachside or on the mainland in Brevard County?',
      a: "Beachside towns (Cocoa Beach, Cape Canaveral, Satellite Beach, Indian Harbour Beach, Indialantic and Melbourne Beach) sit on the barrier island between the Atlantic and the river. They're mostly built out, with established neighborhoods, oceanfront condos and canal homes, and they cost more. The mainland (Melbourne, Viera, Rockledge, Cocoa, Titusville and Palm Bay) has more new construction, larger lots and a wider price range, with the beach a causeway drive away. Merritt Island, a river island in between, offers waterfront and boat access without being on the ocean.",
    },
    {
      q: 'Where are the 55+ communities in Brevard County?',
      a: "Most of the newer 55+ active-adult communities are in Viera: Del Webb Viera, Heritage Isle and Bridgewater. Florida has no state income tax on wages or retirement income, which is one reason Brevard County is popular with retirees.",
    },
    {
      q: 'What airports are near Brevard County?',
      a: "Melbourne Orlando International Airport (MLB) is in Melbourne, in the middle of the county. Orlando International Airport (MCO), with the most airlines and nonstop flights, is roughly 50–75 minutes west, depending on where you live. Port Canaveral, one of the world's busiest cruise ports, is in north-central Brevard.",
    },
    {
      q: 'What are the major employers in Brevard County?',
      a: "The Space Coast's identity comes from aerospace and defense: Kennedy Space Center, Cape Canaveral Space Force Station, and companies including L3Harris (headquartered in Melbourne and the region's largest employer in the industry), Northrop Grumman, Boeing, Lockheed Martin, Collins Aerospace, Blue Origin, and SpaceX. Health First is the region's major healthcare system, and Florida Institute of Technology anchors higher education in Melbourne.",
    },
    {
      q: "What's the commute like if I work at Kennedy Space Center or in the Melbourne tech corridor?",
      a: 'As a rough guide, North Merritt Island and Titusville run 15–25 minutes to the KSC area; Cocoa, Rockledge and Viera 25–35 minutes; and Cocoa Beach 30–45+ minutes. To the Melbourne tech corridor, Melbourne and West Melbourne run 10–20 minutes, and Suntree, Indialantic, Indian Harbour Beach and Satellite Beach 15–30 minutes. Times vary with causeway traffic and your exact work site.',
    },
    {
      q: 'Can I buy a home in Brevard County from out of state?',
      a: "Yes. Many buyers here are relocating. You can narrow down towns online, tour homes by live video, and use the inspection period (typically 10–15 days in Florida contracts) for the home inspection, wind mitigation and insurance quotes. Florida also allows mail-away and online notarized closings, so you don't have to fly in to close.",
    },
    {
      q: "How do I get a Florida driver's license and register my car after moving?",
      a: "By Florida law, you need a Florida driver's license within 30 days of establishing residency, and you need to title and register your vehicle within 10 days — which means getting Florida auto insurance first, since you can't register without it. Brevard County's local tax collector offices handle vehicle titling and registration.",
    },
    {
      q: 'What should I know about insurance and hurricanes before moving here?',
      a: "Hurricane season runs June through November. Homeowners insurance covers wind damage but with a separate hurricane deductible, and flood is always a separate policy. Get insurance quotes during your inspection period, not after: it's one of the biggest ongoing costs here and varies a lot by home. The barrier island and Merritt Island are usually told to evacuate first, so check any address on the state's Know Your Zone map. Our hurricane insurance and flood insurance guides cover the details.",
    },
  ];
}

export default async function MovingToBrevardPage() {
  const rows = await getTownPrices();
  const faq = buildFaq(rows);
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  const homes = rows.filter((r) => has(r.home)).sort((a, b) => a.home.medianPrice - b.home.medianPrice);

  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 860 }}>
      <ContactBarMessage message="Hi Ryan, I'm thinking about moving to Brevard County. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Moving to Brevard County, FL: Which Space Coast Town Fits You
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 16 }}>
        Brevard County, Florida&apos;s Space Coast, runs about 72 miles along the Atlantic, from Titusville to Palm Bay.
        The first choice most people make is which side of the water to live on: the <strong>beachside</strong> towns on
        the barrier island, <strong>Merritt Island</strong> in the river, or the <strong>mainland</strong>. Below is how
        the towns compare, what homes are selling for in each, and what to know before you move.
      </p>

      <div className="card" style={{ padding: '18px 22px', marginBottom: 28, fontSize: 16, lineHeight: 1.7 }}>
        <strong>Quick answer:</strong> For walking to the beach, start with Cocoa Beach or Indialantic. For quiet beach
        living, Melbourne Beach or Satellite Beach. For boating without the oceanfront price, Merritt Island. For new
        construction and 55+ communities, Viera. For the most home for the money, Melbourne or Rockledge.
        {homes.length > 1 && (
          <>
            {' '}
            Median single-family home prices over the last 12 months ran from about {money(homes[0].home.medianPrice)} (
            {homes[0].name}) to about {money(homes[homes.length - 1].home.medianPrice)} ({homes[homes.length - 1].name}).
          </>
        )}
      </div>

      <RelocationGuidePromo compact />

      <GuideSection title="Which town fits you?">
        <div style={{ overflowX: 'auto' }}>
          <table className="moving-table">
            <thead>
              <tr>
                <th>If you want…</th>
                <th>Start looking in</th>
              </tr>
            </thead>
            <tbody>
              {FITS.map(([want, towns]) => (
                <tr key={want}>
                  <td>{want}</td>
                  <td>
                    {towns.map(([name, href], i) => (
                      <span key={href}>
                        {i > 0 && ', '}
                        <Link href={href}>{name}</Link>
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Not sure yet? That&apos;s normal. Most people narrow it down after a weekend of driving the towns, and I&apos;m
          happy to put together a route for you or tour homes with you by live video.
        </p>
      </GuideSection>

      <GuideSection title="Home prices by town">
        <p>
          Median sold prices over the last 12 months from the Space Coast MLS, as of {asOf}. Click a town for what&apos;s
          for sale now.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table className="moving-table">
            <thead>
              <tr>
                <th>Town</th>
                <th>Side</th>
                <th>Median home</th>
                <th>Median condo</th>
                <th>Best for</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.slug}>
                  <td>
                    <Link href={`/${r.slug}`}>{r.name}</Link>
                  </td>
                  <td>{r.side}</td>
                  <td>{has(r.home) ? money(r.home.medianPrice) : '—'}</td>
                  <td>{has(r.condo) ? money(r.condo.medianPrice) : '—'}</td>
                  <td>{r.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: 14, color: 'var(--color-muted)' }}>
          &ldquo;—&rdquo; means fewer than {MIN_SALES} sales in the last 12 months. Titusville, Cocoa and Palm Bay, with
          generally lower prices than the beach towns, aren&apos;t covered on this site yet.
        </p>
      </GuideSection>

      <GuideSection title="Beachside vs. mainland">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8 }}>
          <li>
            <strong>Beachside (the barrier island):</strong> Cocoa Beach, Cape Canaveral, Satellite Beach, Indian
            Harbour Beach, Indialantic and Melbourne Beach sit between the Atlantic Ocean and the Indian or Banana River.
            Most are built out, with established neighborhoods, oceanfront condos and canal homes.
          </li>
          <li>
            <strong>Merritt Island:</strong> a river island in between, with waterfront living and boat access without
            being on the ocean.
          </li>
          <li>
            <strong>Mainland:</strong> Melbourne, Viera, Rockledge, Cocoa, Titusville and Palm Bay offer more new
            construction, larger lots and a wider price range, with the beach a causeway drive away.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Jobs & major employers">
        <p>
          Aerospace and defense dominate the local job market. L3Harris Technologies is headquartered in Melbourne
          and is the area&apos;s largest employer in the industry, alongside Northrop Grumman, Boeing, Lockheed
          Martin, Collins Aerospace, Leonardo DRS, Blue Origin, SpaceX, and OneWeb Satellites — most clustered around
          Kennedy Space Center and the Melbourne tech corridor. Outside aerospace, Health First is the region&apos;s
          major healthcare system, and Florida Institute of Technology (Florida Tech) anchors higher education in
          Melbourne.
        </p>
      </GuideSection>

      <GuideSection title="Getting around: commutes, airports & the cruise port">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8 }}>
          <li>
            <strong>To Kennedy Space Center:</strong> North Merritt Island and Titusville typically run 15–25 minutes;
            Port St. John, Cocoa, Rockledge, and Viera 25–35 minutes; Cape Canaveral and Cocoa Beach 30–45+ minutes
            depending on causeway traffic.
          </li>
          <li>
            <strong>To the Melbourne tech corridor:</strong> Melbourne, West Melbourne, and North Palm Bay typically run
            10–20 minutes; Suntree, Indialantic, Indian Harbour Beach, and Satellite Beach 15–30 minutes.
          </li>
          <li>
            <strong>Airports:</strong> Melbourne Orlando International (MLB) is in the county, in Melbourne. Orlando
            International (MCO) is roughly 50–75 minutes west.
          </li>
          <li>
            <strong>Port Canaveral</strong>, one of the world&apos;s busiest cruise ports, is in north-central Brevard,
            next to Cape Canaveral and Cocoa Beach.
          </li>
          <li>
            <strong>Orlando&apos;s theme parks:</strong> about an hour to 1 hour 20 minutes, depending on where you live.
          </li>
        </ul>
        <p>
          If you and a partner work at opposite ends of the county, Rockledge and Viera sit roughly in the middle.
        </p>
      </GuideSection>

      <GuideSection title="Climate & hurricane season">
        <p>
          Summers are hot and humid with predictable afternoon thunderstorms; winters are mild and sunny, with the
          ocean breeze keeping the barrier island a few degrees cooler than inland Central Florida year-round.
          Hurricane season runs June through November — worth reading about before you buy, not after. Our{' '}
          <Link href="/hurricane-insurance" style={{ color: 'inherit' }}>
            hurricane insurance guide
          </Link>{' '}
          and{' '}
          <Link href="/flood-insurance" style={{ color: 'inherit' }}>
            flood insurance guide
          </Link>{' '}
          cover what it actually costs and what&apos;s required.
        </p>
      </GuideSection>

      <GuideSection title="Becoming a Florida resident">
        <p>
          Florida has no state income tax on wages or retirement income. Once you&apos;ve established residency,
          Florida law gives you 30 days to get a Florida driver&apos;s license and 10 days to title and register your
          vehicle — which means lining up Florida auto insurance first, since you can&apos;t register without it.
          Brevard County&apos;s local tax collector offices handle titling and registration.
        </p>
        <p>
          It&apos;s also worth registering to vote and updating your driver&apos;s license address early: both are
          commonly used as proof of permanent residency when you file for the homestead exemption (by March 1), which
          can save you real money on property taxes. If you become a resident on or after January 1, 2027, you start with
          a smaller exemption (about $50,000) for the first four years. See our{' '}
          <Link href="/property-taxes" style={{ color: 'inherit' }}>
            property taxes &amp; homestead exemption guide
          </Link>{' '}
          for the full breakdown.
        </p>
      </GuideSection>

      <GuideSection title="Budget, schools and buying from out of state">
        <p>
          See what it costs to live here in our{' '}
          <Link href="/cost-of-living-brevard" style={{ color: 'inherit' }}>cost of living guide</Link>, which schools
          serve each town in{' '}
          <Link href="/brevard-schools-by-town" style={{ color: 'inherit' }}>schools by town</Link>, and how to buy
          before you move in{' '}
          <Link href="/buying-a-home-in-brevard-from-out-of-state" style={{ color: 'inherit' }}>
            buying from out of state
          </Link>
          .
        </p>
      </GuideSection>

      {/* 2026-12-27: was "A few practical things to know". Evacuation zones,
          tax-bill assessments, the $225 fee (s. 320.072, F.S.) and roof age
          (s. 627.7011, F.S.) added from county and state sources. */}
      <GuideSection title="What catches people off guard">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8 }}>
          <li>
            <strong>Evacuation zones:</strong> the barrier island and Merritt Island are usually told to evacuate first
            when a hurricane threatens, along with mobile homes and some low-lying mainland areas. The causeways can stay
            closed afterward until the bridges are inspected, so plan on a delay getting home. Look up any address on the
            state&rsquo;s{' '}
            <a href="https://www.floridadisaster.org/knowyourzone/" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
              Know Your Zone map
            </a>
            .
          </li>
          <li>
            <strong>Roof age and insurance:</strong> an older roof can raise the price or limit which companies will
            insure the home. In Florida, an insurer can&rsquo;t turn a home down only for the roof&rsquo;s age if the roof
            is under 15 years old. Ask the roof&rsquo;s age before you make an offer, and get insurance quotes early.
          </li>
          <li>
            <strong>Extra charges on the tax bill:</strong> besides property tax and HOA dues, some neighborhoods,
            including parts of Viera, have yearly district assessments. They&rsquo;re set amounts, not based on the
            home&rsquo;s value, so ask for the current tax bill on any home you like.
          </li>
          <li>
            <strong>Registering your car:</strong> Florida charges a one-time $225 fee, on top of the usual title and
            registration costs, when you don&rsquo;t already have a Florida plate to transfer. There&rsquo;s an exemption
            for some military members.
          </li>
          <li>
            <strong>Salt air:</strong> homes near the beach see faster wear on AC units, exterior finishes and metal
            fixtures.
          </li>
          <li>
            <strong>Termites:</strong> inspections matter even on concrete block homes, since interior framing and trim
            are often still wood.
          </li>
          <li>
            <strong>Condo and HOA rules</strong> vary a lot, from what the fees cover to rental minimums. See our{' '}
            <Link href="/florida-condo-laws" style={{ color: 'inherit' }}>
              Florida condo laws guide
            </Link>{' '}
            for the inspection and reserve rules.
          </li>
          <li>
            <strong>Schools are zoned by address,</strong> not by city, so check the specific home.
          </li>
        </ul>
      </GuideSection>

      <section style={{ marginBottom: 36 }}>
        <Faq items={faq} heading="Moving to Brevard County FAQ" />
      </section>

      <div style={{ marginBottom: 36 }}>
        <MoreGuides current="/moving-to-brevard" />
      </div>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>
          Moving here and not sure where to start? Call or text Ryan at{' '}
          <a href="tel:+13213507661" style={{ color: '#000', fontWeight: 600 }}>
            321-350-7661
          </a>
          , or{' '}
          <strong>
            <ContactUsTrigger>send a message</ContactUsTrigger>
          </strong>
          .
        </p>
        <p style={{ fontSize: 15 }}>
          <Link href="/" style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
            Browse Brevard County Listings →
          </Link>
        </p>
      </div>
    </div>
  );
}

function GuideSection({ title, children }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <h2 style={{ fontSize: 22, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>{title}</h2>
      <div style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--color-muted-dark)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {children}
      </div>
    </section>
  );
}
