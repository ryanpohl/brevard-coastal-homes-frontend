import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import { TownNeighborhoodsCompared } from '@/components/MerrittIslandNeighborhoods';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Neighborhoods in Indialantic" (2026-12-27, per Ryan: Google's AI
 * answer used Momentum Realty and Living Space Coast; we had no guide). Same
 * layout as /best-neighborhoods-satellite-beach. Neighborhoods were chosen
 * from two years of Space Coast MLS home sales with an Indialantic address
 * (339 sales, checked 2026-12-27). Gates, amenities, year built, HOA and
 * zoning come from those listings.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Indialantic, FL (2026): Gated, Riverfront & Walk-to-the-Beach Homes',
  description:
    'The best neighborhoods in Indialantic, Florida, with live MLS prices: walkable Indialantic by the Sea, gated Sanctuary, Cloisters and Oceanside Village, canal-front Rio Lindo, Rio Villa and the most affordable beach streets, with schools.',
  alternates: { canonical: '/best-neighborhoods-indialantic' },
});

const IN = { city: 'indialantic', propertyType: 'Home' };
const m = (name, like, href) => ({ key: like, name, href, filter: { ...IN, subdivisionLike: like } });

const AREAS = [
  {
    key: 'town',
    name: 'In town, near 5th Avenue and the boardwalk',
    lead: 'The original town streets and the ones just around them, from beach cottages to new construction, mostly with no HOA. From most of them you can walk or bike to the Indialantic Boardwalk and the 5th Avenue restaurants.',
    list: [
      m('Indialantic by the Sea', 'Indialantic By The Sea', '/neighborhoods/indialantic-by-the-sea'),
      m('Indialantic Heights', 'Indialantic Heights'),
      m('Tradewinds Terrace', 'Tradewinds Terrace'),
      m('Piper Palms', 'Piper Palms'),
    ],
  },
  {
    key: 'gated',
    name: 'Gated communities and larger homes',
    lead: 'North of town toward Paradise Beach: homes mostly from the 1980s to the early 2000s, all with an HOA. The Sanctuary, The Cloisters and Oceanside Village are gated and share a pool, clubhouse and tennis courts; Rio Villa is not gated and has lower yearly dues.',
    list: [
      m('The Sanctuary', 'Sanctuary'),
      m('The Cloisters', 'Cloisters'),
      m('Oceanside Village', 'Oceanside Village,Ocean Side Village'),
      m('Rio Villa', 'Rio Villa'),
    ],
  },
  {
    key: 'river',
    name: 'River and canal homes',
    lead: 'On the west side along the Indian River, with no HOA: riverfront and canal-front homes with docks, and inland homes a street or two back. Check canal depth and bridge clearances for your boat before you buy.',
    list: [m('Rio Lindo', 'Rio Lindo'), m('Shady Shores', 'Shady Shores')],
  },
  {
    key: 'value',
    name: 'Lower-priced streets near the beach',
    lead: 'Smaller homes, mostly from the 1950s to the 1970s, a few blocks from the ocean north of town, with no HOA.',
    list: [
      m('Ocean Park', 'Ocean Park'),
      m('Sea Isle Village', 'Sea Isle Village'),
      m('Atlantic Gardens', 'Atlantic Gardens'),
      m('Terrace Shores', 'Terrace Shores'),
      m('Stuart Terrace', 'Stuart Terrace'),
      m('Sandpines', 'Sandpines'),
    ],
  },
];

const PICKS = [
  ['Best for walking to the beach and restaurants', 'Indialantic by the Sea', 'town', 'The original town, between the river and the ocean around 5th Avenue, and the busiest neighborhood, with about 90 home sales in the past two years.'],
  ['Best gated community', 'The Sanctuary', 'gated', 'Guard-gated, with large homes (about 3,000 sq ft and up is typical), a pool, clubhouse, tennis courts and playground, less than a mile from Paradise Beach.'],
  ['Best smaller gated community', 'The Cloisters', 'gated', 'Gated, with homes from the 1990s and 2000s, some on lakes, and a pool, clubhouse and tennis courts.'],
  ['Best gated value', 'Oceanside Village', 'gated', 'Gated homes built mostly from 1998 to the mid-2000s, with a pool, clubhouse and tennis courts, usually priced below The Sanctuary and The Cloisters.'],
  ['Best for boaters', 'Rio Lindo', 'river', 'Riverfront and canal-front homes, many with docks and lifts, and some of the highest prices in Indialantic.'],
  ['Best for bigger homes without a gate', 'Rio Villa', 'gated', 'Homes from about 1979 to 2001, typically around 2,600 sq ft on a third of an acre, with HOA dues of roughly $500 to $600 a year.'],
  ['Most affordable near the beach', 'Ocean Park and Sea Isle Village', 'value', '1950s to 1970s homes of about 1,400 sq ft, a few blocks from the ocean, with no HOA.'],
];

const FAQ_ITEMS = [
  {
    q: 'What are the best neighborhoods in Indialantic, FL?',
    a: 'It depends on what you want. To walk to the beach and restaurants, Indialantic by the Sea, the original town around 5th Avenue. For a gated community, The Sanctuary, The Cloisters or the lower-priced Oceanside Village. For boating, Rio Lindo on the river and canals. For a bigger home without a gate, Rio Villa. For the lowest prices near the beach, Ocean Park and Sea Isle Village. The tables on this page show current prices for each, live from the MLS.',
  },
  {
    q: 'Which neighborhoods in Indialantic are gated?',
    a: 'The Sanctuary (guard-gated), The Cloisters and Oceanside Village, which includes The Dunes. All three are north of 5th Avenue and have a community pool, clubhouse and tennis courts. Recent MLS listings show dues of roughly $1,200 to $2,600 a year, depending on the community. Confirm the current fee on each home.',
  },
  {
    q: 'What is the most affordable neighborhood in Indialantic?',
    a: 'For single-family homes, Ocean Park, Sea Isle Village and Atlantic Gardens usually have some of the lowest prices: smaller homes, mostly from the 1950s to the 1970s, a few blocks from the beach with no HOA. The table on this page shows what they sell for now.',
  },
  {
    q: 'Do Indialantic neighborhoods have HOAs?',
    a: 'Most of the older ones don’t, including nearly all of Indialantic by the Sea, Indialantic Heights, Ocean Park, Stuart Terrace, Rio Lindo and Shady Shores. The gated communities do, and so does Rio Villa. Confirm the fee and any deed restrictions on the specific home before you buy.',
  },
  {
    q: 'Which schools are Indialantic neighborhoods zoned for?',
    a: 'Based on recent MLS sales, almost every home with an Indialantic address is zoned for Indialantic Elementary, Hoover Middle and Melbourne High. Zoning is set by address, so confirm it with Brevard Public Schools.',
  },
];

// One area at a time, so the MLS requests don't time out (see Melbourne's page).
async function AreaTables({ asOf }) {
  const out = [];
  for (const a of AREAS) {
    out.push(
      <div key={a.key} id={a.key} style={{ marginBottom: 28, scrollMarginTop: 90 }}>
        {await TownNeighborhoodsCompared({ cityName: a.name, townName: 'Indialantic', heading: a.name, lead: a.lead, list: a.list, asOf, showWater: true, minRows: 2 })}
      </div>
    );
  }
  return out;
}

export default function BestNeighborhoodsIndialanticPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking at neighborhoods in Indialantic. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Indialantic, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Indialantic is a small beach town between the Atlantic and the Indian River, at the east end of the Melbourne
        Causeway, with a boardwalk, a surf break and restaurants on 5th Avenue. Downtown Melbourne is just across the
        bridge. Here it is neighborhood by neighborhood, with our picks and live prices from the Space Coast MLS,
        updated {asOf}. Homes north of the town limits also carry an Indialantic address, so they&apos;re included.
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
        See all <Link href="/indialantic/homes-for-sale">Indialantic homes for sale</Link> and{' '}
        <Link href="/indialantic/condos-for-sale">condos</Link>, our{' '}
        <Link href="/flood-insurance">flood insurance guide</Link>, or compare Indialantic with the other towns in our{' '}
        <Link href="/moving-to-brevard">Moving to Brevard County guide</Link>. Questions about a neighborhood?
        Call or text Ryan Pohl at <a href="tel:+13213507661">321-350-7661</a>.
      </p>

      <Faq items={FAQ_ITEMS} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="indialantic" />
      </div>
      <MoreGuides current="/best-neighborhoods-indialantic" />
    </div>
  );
}
