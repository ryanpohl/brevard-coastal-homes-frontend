import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import { TownNeighborhoodsCompared } from '@/components/MerrittIslandNeighborhoods';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { withSocialPreview } from '@/lib/socialPreview';
import { allListings } from '@/components/CondosAtAGlance';

/**
 * "Best Neighborhoods in Cocoa Beach" (2026-12-10, per Ryan; held until the
 * Dec 8–15 indexing pause ends). Same area-by-area layout as
 * /best-neighborhoods-satellite-beach. Neighborhoods were chosen from two
 * years of Space Coast MLS single-family sales with a Cocoa Beach address
 * (264 sales, Oct 2024 to Nov 2026, checked 2026-12-10): the most-sold
 * subdivisions, grouped by where they are and what they're like. Elementary
 * zoning, year built and the riverfront share come from those sales. Condos
 * have their own guide (/best-condos-cocoa-beach).
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Cocoa Beach, FL (2026): Canal Homes, Beach Streets & Prices',
  description:
    'The best neighborhoods in Cocoa Beach, Florida, with live MLS prices: canal-front Cocoa Isles, River Isles and Snug Harbor Estates, walkable Downtown, beach streets at the north and south ends, and Cape Royal, with schools for each.',
  alternates: { canonical: '/best-neighborhoods-cocoa-beach' },
});

const CB = { city: 'cocoa-beach', propertyType: 'Home' };
const m = (name, like, href, extra = {}) => ({ key: like, name, href, filter: { ...CB, subdivisionLike: like, ...extra } });

// Downtown (2026-12-27, per Ryan: Google's AI answer names "The Original
// Plat/Downtown" as a top pick). The original "Cocoa Beach" plat and its
// additions, within about half a mile of Minutemen Causeway; the east edge
// leaves out the few oceanfront houses, which sell for several times more.
const DOWNTOWN_BOX = { latMin: 28.311, latMax: 28.3262, lngMax: -80.6086 };

const AREAS = [
  {
    key: 'downtown',
    name: 'Downtown Cocoa Beach',
    lead: 'The streets around Minutemen Causeway, where you can walk to shops, restaurants and the beach: mostly 1950s and 1960s homes on the city’s original streets, plus newer townhomes and small communities just to the south.',
    list: [
      { key: 'downtown', name: 'Downtown (original streets)', filter: { ...CB, subdivisionLike: 'Cocoa Beach', ...DOWNTOWN_BOX } },
      m('Del Real townhomes', 'Del Real'),
      m('Enclave at 3 Hundred', 'Enclave at 3 Hundred'),
    ],
  },
  {
    key: 'canals',
    name: 'Canal neighborhoods in central Cocoa Beach',
    lead: 'West of A1A, on canals off the Banana River: 1960s homes, many with seawalls and docks, a short drive or bike ride to the beach, with no HOA. Check canal depth and bridge clearances for your boat before you buy.',
    list: [
      m('Cocoa Isles', 'Cocoa Isles', '/neighborhoods/cocoa-isles', { excludeSubdivisionLike: 'Country Club,Cape Royal' }),
      m('River Isles', 'River Isles'),
      m('Yacht Haven', 'Yacht Haven'),
      m('Surfside', 'Surfside'),
      m('Sunset Island', 'Sunset Island'),
      m('Convair Cove', 'Convair Cove'),
    ],
  },
  {
    key: 'premium',
    name: 'Larger homes on the water and by the golf course',
    lead: 'Some of the priciest single-family neighborhoods in Cocoa Beach: bigger homes and lots, most on the Banana River or its canals, and one next to the city’s Cocoa Beach Country Club golf course.',
    list: [
      m('Cape Royal', 'Cape Royal'),
      m('Snug Harbor Estates', 'Snug Harbor'),
      m('West Point', 'West Point'),
      m('Cocoa Isles Country Club', 'Cocoa Isles Country Club'),
    ],
  },
  {
    key: 'north',
    name: 'North end, toward Cape Canaveral',
    lead: 'Quieter streets near the Cape Canaveral line, zoned for Cape View Elementary: 1950s beach cottages a short walk to the sand, and canal homes on the river side.',
    list: [
      m('Avon by the Sea', 'Avon By The Sea'),
      m('Cocoa Ocean Beach', 'Cocoa Ocean Beach'),
      m('Venetian Way', 'Venetian Way'),
      m('Bayview Park', 'Bayview Park'),
    ],
  },
  {
    key: 'south',
    name: 'South end beach streets',
    lead: 'Between A1A and the ocean toward Patrick Space Force Base: older 1950s homes on quiet streets, with some lots rebuilt with new homes in recent years.',
    list: [
      m('Crescent Beach', 'Crescent Beach'),
      m('Cleggmoor', 'Cleggmoor'),
      m('Harborview', 'Harborview'),
    ],
  },
];

const PICKS = [
  ['Best for boaters', 'River Isles', 'canals', 'Every home sold here in the past two years was on the water: 1960s homes on canals off the Banana River.'],
  ['Most choices', 'Cocoa Isles', 'canals', 'The busiest neighborhood in Cocoa Beach, with about 45 home sales in two years, roughly half of them on a canal.'],
  ['Best for walking to shops and restaurants', 'Downtown', 'downtown', 'Mostly 1950s and 1960s homes on the streets around Minutemen Causeway, a few blocks from the beach.'],
  ['Best high-end waterfront', 'Cape Royal', 'premium', 'Homes on the Banana River and its canals, all on the water, with some of the highest prices in Cocoa Beach.'],
  ['Best larger canal homes', 'Snug Harbor Estates and West Point', 'premium', 'Bigger homes (about 2,400–2,500 sq ft is typical), most on the water, at the south end.'],
  ['Best by the golf course', 'Cocoa Isles Country Club', 'premium', 'Next to the Cocoa Beach Country Club, the city’s golf course on the river.'],
  ['Most affordable near the beach', 'Cocoa Ocean Beach and Cleggmoor', 'north', '1950s homes a short walk to the beach, Cocoa Ocean Beach at the north end and Cleggmoor at the south end, with the lowest prices in Cocoa Beach.'],
  ['Best for newer homes by the beach', 'Crescent Beach', 'south', 'At the south end, where several recent sales were homes built in the 2020s.'],
];

const FAQ_ITEMS = [
  {
    q: 'What are the best neighborhoods in Cocoa Beach, FL?',
    a: 'It depends on what you want. For a boat dock, River Isles, Yacht Haven and Surfside are almost all on canals, and Cocoa Isles has the most homes to choose from. For the highest-end waterfront, Cape Royal, Snug Harbor Estates and West Point. To walk to shops and restaurants, Downtown, around Minutemen Causeway. To walk to the beach for less, Cocoa Ocean Beach at the north end and Cleggmoor at the south end. For newer homes near the beach, Crescent Beach at the south end. The tables on this page show current prices for each, live from the MLS.',
  },
  {
    q: 'Where are the canal homes in Cocoa Beach?',
    a: 'On the west side of the island along the Banana River: Cocoa Isles, River Isles, Yacht Haven, Surfside, Sunset Island and Convair Cove in the middle of town, Snug Harbor Estates and West Point at the south end, and Venetian Way at the north end. Canal depth and bridge clearances vary, so check them for your boat before you buy.',
  },
  {
    q: 'What is the most affordable neighborhood in Cocoa Beach?',
    a: 'For single-family homes, Cocoa Ocean Beach, Cleggmoor and Harborview usually have the lowest prices: mostly 1950s homes on quiet streets, a short walk to the beach. Condos cost less than houses in Cocoa Beach; see our Cocoa Beach condo guide for those. The tables on this page show what each neighborhood sells for now.',
  },
  {
    q: 'Are there oceanfront homes in Cocoa Beach?',
    a: 'A few. Most of the oceanfront in Cocoa Beach is condos, so oceanfront single-family homes are rare: about eight sold in the past two years, from roughly $1.85 million to $3.5 million. Ask Ryan to set an alert so you hear about the next one.',
  },
  {
    q: 'Which schools are Cocoa Beach neighborhoods zoned for?',
    a: 'Based on recent MLS sales: the north end (Avon by the Sea, Cocoa Ocean Beach, Venetian Way, Bayview Park and Cape Royal) is zoned for Cape View Elementary, and the rest of Cocoa Beach for Roosevelt Elementary. Almost every home then goes to Cocoa Beach Junior/Senior High. Zoning is set by address, so confirm it with Brevard Public Schools.',
  },
];

// "Do Cocoa Beach neighborhoods have HOAs?" from the past year's sales
// (2026-12-27, per Ryan). A blank MLS fee isn't proof there's no HOA, so the
// answer says how many listed one and to confirm.
// The numbers drop out, but the answer stays, when the sales can't be read
// (requests can time out during a busy build) or HOAs stop being rare.
async function hoaFaq() {
  const query = { ...CB, status: 'Sold', closedWithinDays: 365 };
  const sold = await allListings(query)
    .catch(() => allListings(query))
    .catch((err) => {
      console.error('Cocoa Beach HOA answer: sales request failed:', err?.message);
      return [];
    });
  const withFee = sold.filter((l) => l.assocFee > 0 || l.assocFee2 > 0).length;
  const numbers =
    sold.length >= 20 && withFee / sold.length <= 0.15
      ? `Of the ${sold.length} single-family homes sold in Cocoa Beach in the past 12 months, ${withFee === 0 ? 'none' : `only ${withFee}`} listed an HOA fee in the Space Coast MLS. `
      : '';
  return {
    q: 'Do Cocoa Beach neighborhoods have HOAs?',
    a:
      `Most single-family neighborhoods don’t. ${numbers}` +
      'The exceptions are mostly small communities such as Enclave at 3 Hundred, River Falls Estates and Bayview Park. Condos are different: expect a monthly fee. Confirm the fee and any deed restrictions on the specific home before you buy.',
  };
}

// One area at a time, so the MLS requests don't time out (see Melbourne's page).
async function AreaTables({ asOf }) {
  const out = [];
  for (const a of AREAS) {
    out.push(
      <div key={a.key} id={a.key} style={{ marginBottom: 28, scrollMarginTop: 90 }}>
        {await TownNeighborhoodsCompared({ cityName: a.name, townName: 'Cocoa Beach', heading: a.name, lead: a.lead, list: a.list, asOf, showWater: true, minRows: 2 })}
      </div>
    );
  }
  return out;
}

export default async function BestNeighborhoodsCocoaBeachPage() {
  const hoaItem = await hoaFaq();
  const faqItems = [FAQ_ITEMS[0], hoaItem, ...FAQ_ITEMS.slice(1)];
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking at neighborhoods in Cocoa Beach. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Cocoa Beach, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Cocoa Beach is a surf town on a barrier island between the Atlantic and the Banana River, known for its pier,
        its beaches, Port Canaveral next door and Orlando about an hour away. The oceanfront is mostly condos; single-family homes
        are on canals off the river and on quiet streets a few blocks from the beach, most built in the 1950s and 1960s.
        Here it is neighborhood by neighborhood, with our picks and live prices from the Space Coast MLS, updated {asOf}.
      </p>

      <h2 style={{ fontSize: 24, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Our picks</h2>
      <ol style={{ paddingLeft: 22, marginBottom: 28 }}>
        {PICKS.map(([label, name, area, why]) => (
          <li key={label} style={{ marginBottom: 14, fontSize: 16.5, lineHeight: 1.6 }}>
            <strong>{label}:</strong> <a href={`#${area}`}>{name}</a>. {why}
          </li>
        ))}
      </ol>

      <AreaTables asOf={asOf} />

      <p style={{ fontSize: 16, lineHeight: 1.6, margin: '20px 0 28px' }}>
        See all <Link href="/cocoa-beach/homes-for-sale">Cocoa Beach homes for sale</Link>,{' '}
        <Link href="/cocoa-beach/riverfront-listings">canal-front and riverfront homes</Link>,{' '}
        <Link href="/cocoa-beach/oceanfront-homes-for-sale">oceanfront homes</Link> and our{' '}
        <Link href="/best-condos-cocoa-beach">guide to the best Cocoa Beach condo buildings</Link>, our{' '}
        <Link href="/flood-insurance">flood insurance guide</Link>, or compare Cocoa Beach with the other towns in our{' '}
        <Link href="/moving-to-brevard">Moving to Brevard County guide</Link>. Questions about a neighborhood or a canal?
        Call or text Ryan Pohl at <a href="tel:+13213507661">321-350-7661</a>.
      </p>

      <Faq items={faqItems} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="cocoa-beach" />
      </div>
      <MoreGuides current="/best-neighborhoods-cocoa-beach" />
    </div>
  );
}
