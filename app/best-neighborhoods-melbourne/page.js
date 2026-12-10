import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import { TownNeighborhoodsCompared } from '@/components/MerrittIslandNeighborhoods';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { neighborhoodListingsFilter } from '@/lib/neighborhoodFilters';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Neighborhoods in Melbourne" (2026-12-07, per Ryan: Melbourne is too
 * big to list every grocery store and restaurant, so it's organized by area).
 * Areas and neighborhoods were chosen from two years of Space Coast MLS home
 * sales with a Melbourne address (Viera-zoned sales left out; Viera has its
 * own page): the most-sold subdivisions, grouped by where they sit. Picks are
 * by the numbers (price, lot size, year built) plus facts already on the
 * site (Suntree Country Club; downtown and Eau Gallie from the relocation
 * guide). Tables are live.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Melbourne, FL (2026): Areas, Prices & Who Each Suits',
  description:
    'The best neighborhoods in Melbourne, Florida, area by area with live MLS prices: Downtown, Eau Gallie, Wickham Road, Lake Washington, Suntree, West Melbourne and South Melbourne.',
  alternates: { canonical: '/best-neighborhoods-melbourne' },
});

const m = (name, like) => ({ key: like, name, filter: { city: 'melbourne', propertyType: 'Home', subdivisionLike: like } });

const AREAS = [
  {
    key: 'downtown',
    name: 'Historic Downtown Melbourne & Florida Tech',
    lead: 'Older neighborhoods near Historic Downtown Melbourne’s shops and restaurants on New Haven Avenue, the Indian River and Florida Tech. Mostly smaller homes built in the 1950s–1970s, with no HOA in most.',
    list: [m('Magnolia Park', 'Magnolia Park'), m('Southgate', 'Southgate'), m('University Park', 'University Park'), m('Forest Creek', 'Forest Creek')],
  },
  {
    key: 'eau-gallie',
    name: 'Eau Gallie',
    lead: 'North Melbourne around the Eau Gallie Arts District, with galleries and restaurants by the river. Some of Melbourne’s lowest prices, in established 1950s–1980s neighborhoods with no HOA, plus a few riverfront streets.',
    list: [m('Rivermont Estates', 'Rivermont Estates'), m('Loveridge Heights', 'Loveridge Heights'), m('Bowe Gardens', 'Bowe Gardens'), m('Ixora Park', 'Ixora Park'), m('Cresthaven', 'Cresthaven'), m('Sherwood Park', 'Sherwood Park')],
  },
  {
    key: 'wickham',
    name: 'Wickham Road & north-central Melbourne',
    lead: 'Family neighborhoods from the late 1980s and 1990s along Wickham Road and Post Road, close to shopping on Wickham Road and a short drive to I-95, the airport and the Eau Gallie Causeway to the beach.',
    list: [m('Windover Farms', 'Windover Farms'), m('Veranda Place', 'Veranda Place'), m('Greystone', 'Greystone'), m('Post Road Cascades', 'Post Road Cascades'), m('Wickham Forest', 'Wickham Forest'), m('Kingsmill', 'Kingsmill'), m('Lansing Ridge', 'Lansing Ridge')],
  },
  {
    key: 'lake-washington',
    name: 'Lake Washington',
    lead: (
      <>
        West of Wickham Road toward Lake Washington, Brevard County’s largest freshwater lake: Melbourne’s priciest newer
        homes, many on larger lots. See the <Link href="/neighborhoods/lake-washington">Lake Washington page</Link> for
        what’s for sale.
      </>
    ),
    list: [m('Woodshire Preserve', 'Woodshire Preserve'), m('Enclave at Lake Washington', 'Enclave at Lake Washington'), m('Indian River Groves and Gardens', 'Indian River Groves')],
  },
  {
    key: 'suntree',
    name: 'Suntree',
    lead: (
      <>
        A large, established master-planned community along North Wickham Road between Melbourne and Viera, centered on
        Suntree Country Club, with Viera’s shops a few minutes north. See the{' '}
        <Link href="/neighborhoods/suntree">Suntree page</Link> for what’s for sale.
      </>
    ),
    list: [
      { key: 'suntree', name: 'Suntree (all)', href: '/neighborhoods/suntree', filter: { ...neighborhoodListingsFilter('suntree'), propertyType: 'Home' } },
      m('Spanish Wells', 'Spanish Wells'),
      m('Summer Brook', 'Summer Brook'),
      m('Live Oak', 'Live Oak'),
      m('Holiday Springs', 'Holiday Springs'),
    ],
  },
  {
    key: 'west',
    name: 'West Melbourne',
    lead: 'The west side, toward I-95: newer subdivisions, including some of the area’s newest homes for the money, plus older neighborhoods with half-acre lots, close to shopping on US 192 and Palm Bay Road.',
    list: [m('Green Leaf', 'Green Leaf'), m('Brandywine Estates', 'Brandywine Estates'), m('Carriage Gate', 'Carriage Gate'), m('Melbourne Village', 'Melbourne Village'), m('Crystal Lakes West', 'Crystal Lakes West'), m('Manchester Lakes', 'Manchester Lakes'), m('Westbrooke', 'Westbrooke')],
  },
  {
    key: 'south',
    name: 'South Melbourne',
    lead: 'The south end toward Palm Bay: mostly 1980s–2000s subdivisions with HOAs, some of Melbourne’s lowest prices, and a few newer communities such as Laguna Village.',
    list: [m('Laguna Village', 'Laguna Village'), m('Bel Aire Palms', 'Bel Aire Palms'), m('South Oaks', 'South Oaks'), m('Alamanda Key', 'Alamanda Key'), m('Pine Creek', 'Pine Creek')],
  },
];

const PICKS = [
  ['Best for luxury homes on larger lots', 'Woodshire Preserve and the Enclave at Lake Washington', 'lake-washington', 'Melbourne’s highest median prices, in homes built since 2015, near Lake Washington.'],
  ['Best established neighborhood with big lots', 'Windover Farms', 'wickham', 'One of Melbourne’s most-sold neighborhoods, with homes built from the late 1980s on, many on lots of more than half an acre.'],
  ['Best for golf', 'Suntree', 'suntree', 'Built around Suntree Country Club, between Melbourne and Viera.'],
  ['Best for new homes at a lower price', 'Green Leaf', 'west', 'New construction in West Melbourne, with a median price around $450K over the past two years.'],
  ['Best for walking to restaurants and the river', 'Historic Downtown Melbourne and Eau Gallie', 'downtown', 'Older, character homes near the two downtown districts, most with no HOA.'],
  ['Best for the most home for the money', 'Eau Gallie and South Melbourne', 'eau-gallie', 'Established neighborhoods where many homes sell for under $350K.'],
  ['Best for a big, wooded lot', 'Melbourne Village', 'west', 'A small, separately incorporated town inside Melbourne, with homes on wooded lots of about half an acre.'],
];

const FAQ_ITEMS = [
  {
    q: 'What are the best neighborhoods in Melbourne, FL?',
    a: 'It depends on what you want. For luxury homes on larger lots, Woodshire Preserve and the Enclave at Lake Washington have Melbourne’s highest prices. Windover Farms is a popular established neighborhood with big lots off Wickham Road, Suntree is built around a country club, Green Leaf in West Melbourne has new homes at lower prices, and the neighborhoods near Historic Downtown Melbourne and the Eau Gallie Arts District are best for walking to restaurants and the river. The tables on this page show current prices for each, live from the MLS.',
  },
  {
    q: 'What are the cheapest areas to buy a home in Melbourne, FL?',
    a: 'Eau Gallie and South Melbourne have many of the lowest-priced homes, in established neighborhoods built mostly from the 1950s to the 1990s, such as Bowe Gardens, Ixora Park, Sherwood Park and South Oaks. The tables on this page show each neighborhood’s median sale price over the past 12 months.',
  },
  {
    q: 'Where can I buy a newer home in Melbourne, FL?',
    a: 'Green Leaf in West Melbourne has new construction, Laguna Village in South Melbourne was built from 2020 on, and the Enclave at Lake Washington was built from 2021. For the most new construction in the area, see our best neighborhoods in Viera page, just north of Melbourne.',
  },
  {
    q: 'Is Melbourne, FL on the beach?',
    a: 'Mostly no. Melbourne is on the mainland along the Indian River, and the beach is a causeway drive away in Indialantic, Melbourne Beach or Indian Harbour Beach, usually 10 to 25 minutes from most Melbourne neighborhoods. Eau Gallie, downtown and the Wickham Road area are closest to the causeways.',
  },
  {
    q: 'What is the difference between Melbourne and West Melbourne?',
    a: 'West Melbourne is a separate city on Melbourne’s west side, toward I-95, with many newer subdivisions and shopping along US 192 and Palm Bay Road. Many West Melbourne homes have a Melbourne mailing address, so they show up in Melbourne searches.',
  },
];

// One area at a time (2026-12-07): all seven tables at once sent about 70
// MLS requests together and some timed out, leaving rows blank.
async function AreaTables({ asOf }) {
  const out = [];
  for (const a of AREAS) {
    out.push(
      <div key={a.key} id={a.key} style={{ marginBottom: 28, scrollMarginTop: 90 }}>
        {await TownNeighborhoodsCompared({ cityName: a.name, townName: 'Melbourne', heading: a.name, lead: a.lead, list: a.list, asOf, showWater: false, minRows: 2 })}
      </div>
    );
  }
  return out;
}

export default function BestNeighborhoodsMelbournePage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking at neighborhoods in Melbourne. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Melbourne, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Melbourne is Brevard County&apos;s largest city, on the mainland along the Indian River, with Melbourne Orlando
        International Airport, L3Harris&apos;s headquarters, Florida Tech and two downtown districts. It&apos;s too big
        to describe as one place, so here it is area by area, with our picks and live prices from the Space Coast MLS,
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

      <p style={{ fontSize: 16, lineHeight: 1.6, marginBottom: 24 }}>
        <strong>Melbourne&apos;s areas:</strong>{' '}
        {AREAS.map((a, i) => (
          <span key={a.key}>
            {i > 0 && ' · '}
            <a href={`#${a.key}`}>{a.name}</a>
          </span>
        ))}
      </p>

      <AreaTables asOf={asOf} />

      <p style={{ fontSize: 16, lineHeight: 1.6, margin: '20px 0 28px' }}>
        See all <Link href="/melbourne/homes-for-sale">Melbourne homes for sale</Link>, the{' '}
        <Link href="/best-neighborhoods-viera">best neighborhoods in Viera</Link> just north, or compare Melbourne with
        the beach towns in our <Link href="/moving-to-brevard">Moving to Brevard County guide</Link>. Questions about a
        neighborhood? Call or text Ryan Pohl at <a href="tel:+13213507661">321-350-7661</a>.
      </p>

      <Faq items={FAQ_ITEMS} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="melbourne" />
      </div>
      <MoreGuides current="/best-neighborhoods-melbourne" />
    </div>
  );
}
