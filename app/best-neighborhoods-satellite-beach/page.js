import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import { TownNeighborhoodsCompared } from '@/components/MerrittIslandNeighborhoods';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Neighborhoods in Satellite Beach" (2026-12-08, per Ryan). Same
 * area-by-area layout as /best-neighborhoods-merritt-island. Neighborhoods
 * were chosen from two years of Space Coast MLS home sales with a Satellite
 * Beach address (428 sales, checked 2026-12-08): the most-sold subdivisions,
 * grouped by kind. Elementary zoning, year built and the riverfront share
 * come from those sales. MLS "Satellite Beach" includes South Patrick Shores
 * (unincorporated) and a few streets at the south end toward Indian Harbour
 * Beach.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Satellite Beach, FL (2026): Canal Homes, Gated Communities & Prices',
  description:
    'The best neighborhoods in Satellite Beach, Florida, with live MLS prices: canal-front Tortoise Island, Waterway Estates and The Moorings, gated Montecito, new homes at Vue, and affordable South Patrick Shores, with schools for each.',
  alternates: { canonical: '/best-neighborhoods-satellite-beach' },
});

const SB = { city: 'satellite-beach', propertyType: 'Home' };
const m = (name, like, href) => ({ key: like, name, href, filter: { ...SB, subdivisionLike: like } });

const AREAS = [
  {
    key: 'waterfront',
    name: 'Canal and riverfront neighborhoods',
    lead: 'On the west side of the island, on canals off the Banana River, for boaters. Check canal depth, bridge clearances and the seawall for your boat before you buy.',
    list: [
      m('Tortoise Island', 'Tortoise Island', '/neighborhoods/tortoise-island'),
      m('Waterway Estates', 'Waterway Estates', '/neighborhoods/waterway-estates'),
      m('The Moorings', 'Moorings'),
      m('The Fountains', 'Fountains'),
      m('Emerald Isles', 'Emerald Isles'),
    ],
  },
  {
    key: 'newer',
    name: 'Newer communities with an HOA',
    lead: 'Satellite Beach is mostly 1950s–1970s homes, so these are the places to look for something newer: built since the 1990s, with an HOA, near Sea Park Elementary.',
    list: [
      m('Montecito', 'Montecito', '/neighborhoods/montecito'),
      m('Vue at Satellite Beach', 'Vue at Satellite'),
      m('Lighthouse Landing', 'Lighthouse Landing'),
    ],
  },
  {
    key: 'north',
    name: 'North end and South Patrick Shores',
    lead: 'The most affordable part of Satellite Beach: 1950s and early-1960s concrete-block homes on quiet streets, close to Patrick Space Force Base and the Pineda Causeway, with no HOA.',
    list: [
      m('South Patrick Shores', 'South Patrick Shores,S Patrick Shores'),
      m('South Patrick Park', 'South Patrick Park'),
      m('Sea Park Homes', 'Sea Park Homes'),
      m('Ocean Spray Estates', 'Ocean Spray'),
      m('Amherst Gardens', 'Amherst Gardens'),
    ],
  },
  {
    key: 'central',
    name: 'Central and south Satellite Beach',
    lead: 'Established family streets of 1960s–1970s homes, many remodeled, a short drive or bike ride to the beach, with no HOA. Zoned for Surfside, Holland or Ocean Breeze Elementary depending on the street.',
    list: [
      m('Michigan Beach', 'Michigan Beach'),
      m('Eau Gallie Shores', 'Eau Gallie Shores'),
      m('Villa Del Mar', 'Villa Del Mar'),
      m('De Soto Park', 'De Soto Park'),
      m('Cresthaven', 'Cresthaven'),
      m('Satellite Beach Estates', 'Satellite Beach Estates'),
      m('Flamingo Homes', 'Flamingo Homes'),
      m('Eau Gallie By The Sea', 'Eau Gallie By The Sea'),
    ],
  },
];

const PICKS = [
  ['Best for boaters and luxury', 'Tortoise Island', 'waterfront', 'A 24-hour guard-gated community on deep-water canals and the river, where most homes have private docks; the priciest neighborhood in Satellite Beach.'],
  ['Best canal-front value', 'Waterway Estates', 'waterfront', '1960s homes on canals off the Banana River, most with seawalls and docks, with no mandatory HOA.'],
  ['Best gated community near the beach', 'Montecito', 'newer', 'Gated homes and townhomes built from the mid-2000s, with a private beach path, clubhouse and pool.'],
  ['Best new construction', 'Vue at Satellite Beach', 'newer', 'New single-family homes built since 2023, one of the few places to buy new in Satellite Beach.'],
  ['Most affordable', 'South Patrick Shores', 'north', '1950s homes at the north end, with the lowest prices in Satellite Beach and Sea Park Elementary zoning.'],
  ['Most choices', 'Michigan Beach', 'central', 'The busiest neighborhood in Satellite Beach, with 44 home sales in the past two years, on lots of about a quarter acre.'],
  ['Best on the south end', 'Villa Del Mar and De Soto Park', 'central', 'Larger 1960s–1970s homes zoned for Ocean Breeze Elementary, toward Indian Harbour Beach.'],
];

const FAQ_ITEMS = [
  {
    q: 'What are the best neighborhoods in Satellite Beach, FL?',
    a: 'It depends on what you want. For boating, Tortoise Island is guard-gated on deep-water canals and Waterway Estates is the lower-priced canal option. For something newer, Montecito is gated with a beach path and Vue at Satellite Beach has new homes. For the lowest prices, South Patrick Shores at the north end. For established family streets, Michigan Beach, Villa Del Mar and De Soto Park. The tables on this page show current prices for each, live from the MLS.',
  },
  {
    q: 'Where are the canal homes in Satellite Beach?',
    a: 'On the west side of the island along the Banana River: Tortoise Island, Waterway Estates, The Moorings, The Fountains and Emerald Isles. Most homes that sell in these neighborhoods are on the water. Canal depth and bridge clearances vary, so check them for your boat before you buy.',
  },
  {
    q: 'What is the most affordable neighborhood in Satellite Beach?',
    a: 'South Patrick Shores and South Patrick Park at the north end, near Patrick Space Force Base, usually have the lowest prices: mostly 1950s and early-1960s concrete-block homes with no HOA. The table on this page shows what they sell for now.',
  },
  {
    q: 'Which elementary school is my Satellite Beach neighborhood zoned for?',
    a: 'Based on recent MLS sales: the north end, South Patrick Shores, Tortoise Island, Montecito and Vue are zoned for Sea Park Elementary; Michigan Beach, Cresthaven and Satellite Beach Estates for Surfside; Eau Gallie Shores and the southern part of Waterway Estates for Holland; and Villa Del Mar, De Soto Park and Eau Gallie By The Sea for Ocean Breeze. Most homes then go to DeLaura Middle and Satellite High. Zoning is set by address, so confirm it with Brevard Public Schools.',
  },
  {
    q: 'Are there new homes in Satellite Beach?',
    a: 'Only a few, because the city is almost fully built out. Vue at Satellite Beach has homes built since 2023, Montecito was built from the mid-2000s, and some older lots in neighborhoods like Michigan Beach are rebuilt with new homes. Ask Ryan to set an alert for new construction.',
  },
];

// One area at a time, so the MLS requests don't time out (see Melbourne's page).
async function AreaTables({ asOf }) {
  const out = [];
  for (const a of AREAS) {
    out.push(
      <div key={a.key} id={a.key} style={{ marginBottom: 28, scrollMarginTop: 90 }}>
        {await TownNeighborhoodsCompared({ cityName: a.name, townName: 'Satellite Beach', heading: a.name, lead: a.lead, list: a.list, asOf, showWater: true, minRows: 2 })}
      </div>
    );
  }
  return out;
}

export default function BestNeighborhoodsSatelliteBeachPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking at neighborhoods in Satellite Beach. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Satellite Beach, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Satellite Beach is a small barrier-island city between the Atlantic and the Banana River, known for its schools,
        quiet streets and beach parks. It&apos;s mostly single-family homes from the 1950s to the 1970s, with canal homes
        on the river side and a few newer communities. Here it is neighborhood by neighborhood, with our picks and live
        prices from the Space Coast MLS, updated {asOf}.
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
        See all <Link href="/satellite-beach/homes-for-sale">Satellite Beach homes for sale</Link>,{' '}
        <Link href="/satellite-beach/riverfront-listings">canal-front and riverfront homes</Link> and{' '}
        <Link href="/satellite-beach/condos-for-sale">condos</Link>, our{' '}
        <Link href="/flood-insurance">flood insurance guide</Link>, or compare Satellite Beach with the other towns in our{' '}
        <Link href="/moving-to-brevard">Moving to Brevard County guide</Link>. Questions about a neighborhood or a canal?
        Call or text Ryan Pohl at <a href="tel:+13213507661">321-350-7661</a>.
      </p>

      <Faq items={FAQ_ITEMS} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="satellite-beach" />
      </div>
      <MoreGuides current="/best-neighborhoods-satellite-beach" />
    </div>
  );
}
