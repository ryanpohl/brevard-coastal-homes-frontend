import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import { TownNeighborhoodsCompared } from '@/components/MerrittIslandNeighborhoods';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { neighborhoodListingsFilter } from '@/lib/neighborhoodFilters';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Neighborhoods in Indian Harbour Beach" (2026-12-27, per Ryan:
 * Google's AI answer used Momentum Realty and Living Space Coast; we had no
 * guide). Same layout as /best-neighborhoods-satellite-beach. Neighborhoods
 * were chosen from two years of Space Coast MLS home sales (153 sales,
 * checked 2026-12-27); lots, year built, HOA, canals and zoning come from
 * those listings and from our neighborhood pages. Lansing Island, Harbour
 * Isles and Harbour Lights use their neighborhood pages' filters, which also
 * catch homes listed with a Satellite Beach address.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Indian Harbour Beach, FL (2026): Waterfront, HOA & Beach Streets',
  description:
    'The best neighborhoods in Indian Harbour Beach, Florida, with live MLS prices: guard-gated Lansing Island, canal-front Harbour Isles, Martesia, Seacoast Shores near the beach and the streets around Gleason Park, with schools.',
  alternates: { canonical: '/best-neighborhoods-indian-harbour-beach' },
});

const IHB = { city: 'indian-harbour-beach', propertyType: 'Home' };
const m = (name, like) => ({ key: like, name, filter: { ...IHB, subdivisionLike: like } });
// Neighborhoods with their own page: same homes as on that page.
const p = (name, slug) => ({ key: slug, name, href: `/neighborhoods/${slug}`, filter: { ...neighborhoodListingsFilter(slug), propertyType: 'Home' } });

const AREAS = [
  {
    key: 'waterfront',
    name: 'Waterfront neighborhoods',
    lead: 'On the west side, with boating access to the Banana River. Check canal depth, bridge clearances and the seawall for your boat before you buy.',
    list: [p('Lansing Island', 'lansing-island'), p('Harbour Isles', 'harbour-isles')],
  },
  {
    key: 'newer',
    name: 'Newer communities',
    lead: 'Most of Indian Harbour Beach was built in the 1960s and 1970s. These are the places to look for something newer, with homes mostly from the 1980s to the early 2000s. All but Bay Village have an HOA.',
    list: [p('Harbour Lights', 'harbour-lights'), m('Martesia', 'Martesia'), m('Windward Cove', 'Windward Cove'), m('Bay Village', 'Bay Village')],
  },
  {
    key: 'central',
    name: 'Established streets near Gleason Park and the beach',
    lead: 'Single-family homes from the late 1950s to the 1970s, many remodeled, with no HOA. Gleason Park, the city’s recreation center and the beach parks on A1A are close by. Some homes back to canals that aren’t navigable, so ask before you count on a dock.',
    list: [
      m('Indian Harbour Beach (original sections)', 'Indian Harbour Beach Sec'),
      m('Golden Beach Estates', 'Golden Beach Estates'),
      m('Seacoast Shores', 'Seacoast Shores'),
    ],
  },
];

const PICKS = [
  ['Best luxury waterfront', 'Lansing Island', 'waterfront', 'A guard-gated island reached by a covered drawbridge, with estate homes on large lots, nearly all with direct water access; the priciest neighborhood in Indian Harbour Beach.'],
  ['Best for boaters', 'Harbour Isles', 'waterfront', 'Mostly 1960s and 1970s homes, more than half on deep-water canals off the Banana River, with no mandatory HOA.'],
  ['Best newer homes with amenities', 'Martesia', 'newer', '1990s homes of about 2,250 sq ft on quarter-acre lots, with tennis courts and an HOA of roughly $320 to $350 a quarter.'],
  ['Best near Gleason Park', 'Golden Beach Estates and the original Indian Harbour Beach streets', 'central', 'Homes mostly from the 1960s and 1970s around the park and recreation center, with no HOA and the most homes to choose from.'],
  ['Best for walking to the beach', 'Seacoast Shores', 'central', 'Homes from the late 1950s and early 1960s on the east side near A1A, a short walk to the beach, with no HOA.'],
];

const FAQ_ITEMS = [
  {
    q: 'What are the best neighborhoods in Indian Harbour Beach, FL?',
    a: 'It depends on what you want. For luxury waterfront, Lansing Island is a guard-gated island where nearly every home has direct water access. For boating at a lower price, Harbour Isles has deep-water canals off the Banana River. For newer homes with an HOA, Martesia, Harbour Lights and Windward Cove. To be near Gleason Park, Golden Beach Estates and the original Indian Harbour Beach streets, and to walk to the beach, Seacoast Shores. The tables on this page show current prices for each, live from the MLS.',
  },
  {
    q: 'Where are the waterfront homes in Indian Harbour Beach?',
    a: 'Mostly on the west side: Lansing Island, where nearly every homesite has direct water access, and Harbour Isles, where more than half the homes are on deep-water canals off the Banana River. Some homes in Golden Beach Estates back to a canal, but recent listings describe it as non-navigable. Confirm depth, bridges and dock rights for your boat before you buy.',
  },
  {
    q: 'What are the most affordable neighborhoods in Indian Harbour Beach?',
    a: 'For single-family homes, Golden Beach Estates, Seacoast Shores and the original Indian Harbour Beach streets usually have the lowest prices. Townhomes and condos cost less: as of December 2026, communities such as The Gardens of Indian Harbour Beach, Townhouse Estates and South Harbor Estates had median sales from roughly $270,000 to $385,000 over the past year. Check the monthly fee and what it covers.',
  },
  {
    q: 'Do Indian Harbour Beach neighborhoods have HOAs?',
    a: 'Many don’t. Golden Beach Estates, Seacoast Shores, Bay Village and the original Indian Harbour Beach streets have no HOA fee on recent listings, and Harbour Isles has only an optional one. Lansing Island, Harbour Lights, Martesia and Windward Cove do have one. Confirm the fee and any deed restrictions on the specific home before you buy.',
  },
  {
    q: 'Which schools are Indian Harbour Beach neighborhoods zoned for?',
    a: 'Based on recent MLS sales, most of Indian Harbour Beach is zoned for Ocean Breeze Elementary, Hoover Middle and Satellite High. Harbour Lights and Bay Village are zoned for Surfside Elementary, and they, Lansing Island and Windward Cove for DeLaura Middle. Zoning is set by address, so confirm it with Brevard Public Schools.',
  },
];

// One area at a time, so the MLS requests don't time out (see Melbourne's page).
async function AreaTables({ asOf }) {
  const out = [];
  for (const a of AREAS) {
    out.push(
      <div key={a.key} id={a.key} style={{ marginBottom: 28, scrollMarginTop: 90 }}>
        {await TownNeighborhoodsCompared({ cityName: a.name, townName: 'Indian Harbour Beach', heading: a.name, lead: a.lead, list: a.list, asOf, showWater: true, minRows: 2 })}
      </div>
    );
  }
  return out;
}

export default function BestNeighborhoodsIndianHarbourBeachPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking at neighborhoods in Indian Harbour Beach. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Indian Harbour Beach, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Indian Harbour Beach is a small city on the barrier island between Satellite Beach and Indialantic, with beach
        parks on A1A, Gleason Park in the middle and the Banana River on the west side. Homes run from 1960s streets near
        the beach to waterfront estates on Lansing Island. Here it is neighborhood by neighborhood, with our picks and
        live prices from the Space Coast MLS, updated {asOf}.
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
        See all <Link href="/indian-harbour-beach/homes-for-sale">Indian Harbour Beach homes for sale</Link> and{' '}
        <Link href="/indian-harbour-beach/condos-for-sale">condos</Link>, our{' '}
        <Link href="/flood-insurance">flood insurance guide</Link>, the{' '}
        <Link href="/best-neighborhoods-satellite-beach">best neighborhoods in Satellite Beach</Link> next door, or
        compare towns in our <Link href="/moving-to-brevard">Moving to Brevard County guide</Link>. Questions about a
        neighborhood or a canal? Call or text Ryan Pohl at <a href="tel:+13213507661">321-350-7661</a>.
      </p>

      <Faq items={FAQ_ITEMS} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="indian-harbour-beach" />
      </div>
      <MoreGuides current="/best-neighborhoods-indian-harbour-beach" />
    </div>
  );
}
