import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import { TownNeighborhoodsCompared } from '@/components/MerrittIslandNeighborhoods';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { SOUTH_MERRITT_ISLAND_LAT_MAX } from '@/lib/constants';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Neighborhoods in Merritt Island" (2026-12-07, per Ryan). ChatGPT
 * answers "best neighborhoods in Merritt Island" from other agents' sites
 * (Diana Shores, Catalina Isle Estates, Villa de Palmas, Indian Bay Estates,
 * Newfound Harbor). Neighborhoods and areas were chosen from two years of
 * Space Coast MLS home sales on Merritt Island (1,184 sales): the most-sold
 * subdivisions, grouped by where they sit. "On the water" is the share of
 * listings and sales the MLS marks as riverfront, which includes canal-front.
 * Same area-by-area layout as /best-neighborhoods-melbourne.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Merritt Island, FL (2026): Canal Homes, New Construction & Prices',
  description:
    'The best neighborhoods in Merritt Island, Florida, area by area with live MLS prices: canal-front Diana Shores, Catalina Isle Estates and Sykes Cove, new homes near Kennedy Space Center, and riverfront South Merritt Island.',
  alternates: { canonical: '/best-neighborhoods-merritt-island' },
});

const MI = { city: 'merritt-island', propertyType: 'Home' };
const m = (name, like, href) => ({ key: like, name, href, filter: { ...MI, subdivisionLike: like } });

const AREAS = [
  {
    key: 'canals',
    name: 'Central Merritt Island canal neighborhoods',
    lead: 'The heart of the island for boaters: 1960s–1990s neighborhoods on canals off the Banana River and Sykes Creek, a few minutes from the SR 520 causeway to Cocoa Beach. Check canal depth and bridge clearances for your boat before you buy.',
    list: [
      m('Diana Shores', 'Diana Shores', '/neighborhoods/diana-shores'),
      m('Villa de Palmas / Sykes Cove', 'Villa De Palmas', '/neighborhoods/villa-de-palmas'),
      m('Catalina Isle Estates', 'Catalina Isle', '/neighborhoods/catalina-isle'),
      m('Surfside Estates', 'Surfside Estates'),
      m('Holiday Cove', 'Holiday Cove'),
      m('Riviera Isles', 'Riviera Isles'),
      m('Waterway Manor', 'Waterway Manor'),
      m('Vetter Isles', 'Vetter Isles'),
    ],
  },
  {
    key: 'north',
    name: 'North end, toward Kennedy Space Center',
    lead: 'Newer neighborhoods with HOAs on the north end of the island, the closest to Kennedy Space Center (about 15–25 minutes), including most of Merritt Island’s new construction.',
    list: [
      m('Island Forest Preserve', 'Island Forest Preserve'),
      m('Egrets Landing', 'Egrets Landing'),
      m('Savannah Landings', 'Savannah Landings'),
      m('Indian Bay Estates', 'Indian Bay Estates'),
      m('The Savannahs', 'Savannahs'),
      m('Sunset Lakes', 'Sunset Lakes'),
    ],
  },
  {
    key: 'central',
    name: 'Central Merritt Island, inland',
    lead: 'Established streets near shopping on SR 520 and Courtenay Parkway, with some of the island’s lowest prices: mostly 1950s–1980s single-family homes with no HOA.',
    list: [
      m('Ridge Manor Estates', 'Ridge Manor Estates'),
      m('Gateway', 'Gateway'),
      m('Carlton Groves', 'Carlton Groves'),
      m('Barony Estates', 'Barony Estates'),
      m('Hampton Homes', 'Hampton Homes'),
      m('Merritt Ridge', 'Merritt Ridge'),
    ],
  },
  {
    key: 'south',
    name: 'South Merritt Island',
    lead: (
      <>
        The quieter, residential south end between the Indian and Banana Rivers, with riverfront homes along
        South Tropical Trail and Banana River Drive, larger lots and some of the island’s highest prices. See the{' '}
        <Link href="/neighborhoods/south-merritt-island">South Merritt Island page</Link> for what’s for sale.
      </>
    ),
    list: [
      { key: 'smi', name: 'South Merritt Island (all)', href: '/neighborhoods/south-merritt-island', filter: { ...MI, latMax: SOUTH_MERRITT_ISLAND_LAT_MAX } },
      m('Banana River Drive', 'Banana River Dr'),
      m('Georgiana Settlement', 'Georgiana'),
      m('River Grove on the Trail', 'River Grove'),
      m('Bridgewater', 'Bridgewater'),
      m('Watermill', 'Watermill'),
      m('Rockwell Estates', 'Rockwell Estates'),
    ],
  },
];

const PICKS = [
  ['Best for boaters', 'Diana Shores', 'canals', 'Canal-front homes off the Banana River, on streets named for stars and planets; most homes that sell here are on the water.'],
  ['Best waterfront value', 'Catalina Isle Estates', 'canals', '1960s homes on canals off Sykes Creek, usually priced well below Diana Shores.'],
  ['Best for pool homes, with canal-front options', 'Villa de Palmas and Sykes Cove', 'canals', 'Single-family pool homes, with canal-front homes in the Sykes Cove section off Sykes Creek.'],
  ['Best for new construction near KSC', 'Island Forest Preserve and Egrets Landing', 'north', 'Homes built since 2018 (Island Forest Preserve since 2023), at the north end of the island, the closest to Kennedy Space Center.'],
  ['Best for larger lots in the north', 'Indian Bay Estates', 'north', 'Homes from the 1980s and 1990s on lots of about a third of an acre, with an HOA.'],
  // 2026-12-27: the course was renamed from The Savannahs (golf listings and
  // 2026 MLS remarks agree).
  ['Best golf community', 'The Savannahs', 'north', 'Homes built mostly from 1990 to 2003, with an HOA, around the 18-hole public Space Coast Golf Club (formerly The Savannahs golf course).'],
  ['Best riverfront and big lots', 'South Merritt Island', 'south', 'Riverfront homes along South Tropical Trail, Banana River Drive and historic Georgiana, the island’s priciest area, on larger lots.'],
  ['Best for the most home for the money', 'Hampton Homes and central Merritt Island', 'central', 'Established inland streets where many homes sell for under $400K, close to shopping. Hampton Homes, built mostly in the 1960s with no HOA, has some of the lowest prices on the island.'],
];

const FAQ_ITEMS = [
  {
    q: 'What are the best neighborhoods in Merritt Island, FL?',
    a: 'It depends on what you want. For boating, Diana Shores has canal-front homes off the Banana River, Catalina Isle Estates is the lower-priced canal option off Sykes Creek, and Villa de Palmas and Sykes Cove have canal pool homes. For new construction close to Kennedy Space Center, look at Island Forest Preserve and Egrets Landing on the north end, and for golf, The Savannahs. For riverfront homes and larger lots, South Merritt Island along South Tropical Trail and Banana River Drive. For the lowest prices, Hampton Homes and other inland streets in the middle of the island. The tables on this page show current prices for each, live from the MLS.',
  },
  {
    q: 'Where are the canal homes on Merritt Island?',
    a: 'Most are in the central part of the island: Diana Shores, Surfside Estates, Riviera Isles and Holiday Cove on canals off the Banana River, and Catalina Isle Estates, Villa de Palmas’ Sykes Cove section, Waterway Manor and Vetter Isles off Sykes Creek. Canal depth and bridge clearances vary, so check them for your boat before you buy.',
  },
  {
    q: 'Is Merritt Island a good place to live if I work at Kennedy Space Center?',
    a: 'Yes. Merritt Island is one of the closest places to live to Kennedy Space Center, and the north end of the island typically runs about 15–25 minutes to the KSC area, depending on your exact work site. Newer neighborhoods there include Island Forest Preserve, Egrets Landing and Savannah Landings.',
  },
  {
    q: 'Is Merritt Island on the ocean?',
    a: 'No. Merritt Island is a river island between the mainland and Cocoa Beach, bordered by the Indian River and the Banana River rather than the ocean. The beach in Cocoa Beach is a short drive across the SR 520 causeway, which is why Merritt Island is popular for boating and waterfront living at lower prices than oceanfront.',
  },
  {
    q: 'Do I need flood insurance on Merritt Island?',
    a: 'It depends on the address. Many canal-front and riverfront homes are in FEMA high-risk flood zones, where lenders require flood insurance, while higher ground inland is often in the lower-risk X zone. Check the exact address before you buy; see our flood insurance guide or ask Ryan to pull the flood zone for any home.',
  },
];

// One area at a time, so the MLS requests don't time out (see Melbourne's page).
async function AreaTables({ asOf }) {
  const out = [];
  for (const a of AREAS) {
    out.push(
      <div key={a.key} id={a.key} style={{ marginBottom: 28, scrollMarginTop: 90 }}>
        {await TownNeighborhoodsCompared({ cityName: a.name, townName: 'Merritt Island', heading: a.name, lead: a.lead, list: a.list, asOf, showWater: true, minRows: 2 })}
      </div>
    );
  }
  return out;
}

export default function BestNeighborhoodsMerrittIslandPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking at neighborhoods on Merritt Island. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Merritt Island, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Merritt Island is a large river island between the mainland and Cocoa Beach, with Kennedy Space Center and the
        Merritt Island National Wildlife Refuge at its north end. It&apos;s Brevard&apos;s best-known place for boating
        without oceanfront prices. Here it is area by area, with our picks and live prices from the Space Coast MLS,
        updated {asOf}.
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
        See all <Link href="/merritt-island/homes-for-sale">Merritt Island homes for sale</Link> and{' '}
        <Link href="/merritt-island/riverfront-listings">riverfront homes</Link>, our{' '}
        <Link href="/flood-insurance">flood insurance guide</Link>, or compare Merritt Island with the other towns in
        our <Link href="/moving-to-brevard">Moving to Brevard County guide</Link>. Questions about a neighborhood or a
        canal? Call or text Ryan Pohl at <a href="tel:+13213507661">321-350-7661</a>.
      </p>

      <Faq items={FAQ_ITEMS} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="merritt-island" />
      </div>
      <MoreGuides current="/best-neighborhoods-merritt-island" />
    </div>
  );
}
