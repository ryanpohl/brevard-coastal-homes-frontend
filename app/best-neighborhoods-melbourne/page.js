import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import { TownNeighborhoodsCompared } from '@/components/MerrittIslandNeighborhoods';
import { allListings } from '@/components/CondosAtAGlance';
import { medianOf } from '@/lib/median';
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
 *
 * 2026-12-27 (per Ryan): picks, tables and the first answer now lead with whole
 * areas (Suntree and Baytree, Downtown, Eau Gallie, West and South Melbourne),
 * the way Google's AI answer does, with live medians, and point to Viera and
 * the beach towns next door.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Melbourne, FL (2026): Areas, Prices & Who Each Suits',
  description:
    'The best neighborhoods in Melbourne, Florida, area by area with live MLS prices: Suntree and Baytree, Downtown, the Eau Gallie Arts District, West Melbourne, South Melbourne and Lake Washington.',
  alternates: { canonical: '/best-neighborhoods-melbourne' },
});

const m = (name, like) => ({ key: like, name, filter: { city: 'melbourne', propertyType: 'Home', subdivisionLike: like } });

const AREAS = [
  {
    key: 'suntree',
    name: 'Suntree and Baytree',
    lead: (
      <>
        A large, established master-planned community along North Wickham Road between Melbourne and Viera, centered on
        Suntree Country Club, with Viera’s shops a few minutes north. Baytree, close by, is a guard-gated golf
        community of about 650 homes. See the <Link href="/neighborhoods/suntree">Suntree</Link> and{' '}
        <Link href="/neighborhoods/baytree">Baytree</Link> pages for what’s for sale.
      </>
    ),
    list: [
      { key: 'suntree', name: 'Suntree (all)', href: '/neighborhoods/suntree', filter: { ...neighborhoodListingsFilter('suntree'), propertyType: 'Home' } },
      { key: 'baytree', name: 'Baytree', href: '/neighborhoods/baytree', filter: { ...neighborhoodListingsFilter('baytree'), propertyType: 'Home' } },
      m('Spanish Wells', 'Spanish Wells'),
      m('Summer Brook', 'Summer Brook'),
      m('Live Oak', 'Live Oak'),
      m('Holiday Springs', 'Holiday Springs'),
    ],
  },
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
    key: 'west',
    name: 'West Melbourne',
    lead: 'The west side, toward I-95: newer subdivisions, including some of the area’s newest homes for the money, plus older neighborhoods with half-acre lots, close to shopping on US 192 and Palm Bay Road.',
    list: [m('Green Leaf', 'Green Leaf'), m('Brandywine Estates', 'Brandywine Estates'), m('Carriage Gate', 'Carriage Gate'), m('Melbourne Village', 'Melbourne Village'), m('Crystal Lakes West', 'Crystal Lakes West'), m('Manchester Lakes', 'Manchester Lakes'), m('Westbrooke', 'Westbrooke')],
  },
  {
    key: 'south',
    name: 'South Melbourne',
    lead: 'The south end toward Palm Bay, within about a mile and a half of Florida Tech: mostly 1980s–2000s subdivisions with HOAs, some of Melbourne’s lowest prices, and a few newer communities such as Laguna Village.',
    list: [m('Laguna Village', 'Laguna Village'), m('Bel Aire Palms', 'Bel Aire Palms'), m('South Oaks', 'South Oaks'), m('Alamanda Key', 'Alamanda Key'), m('Pine Creek', 'Pine Creek')],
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
    key: 'wickham',
    name: 'Wickham Road & north-central Melbourne',
    lead: 'Family neighborhoods from the late 1980s and 1990s along Wickham Road and Post Road, close to shopping on Wickham Road and a short drive to I-95, the airport and the Eau Gallie Causeway to the beach.',
    list: [m('Windover Farms', 'Windover Farms'), m('Veranda Place', 'Veranda Place'), m('Greystone', 'Greystone'), m('Post Road Cascades', 'Post Road Cascades'), m('Wickham Forest', 'Wickham Forest'), m('Kingsmill', 'Kingsmill'), m('Lansing Ridge', 'Lansing Ridge')],
  },
];

const PICKS = [
  ['Best established master-planned area', 'Suntree and Baytree', 'suntree', 'Suntree has mature trees, lakes, trails and two golf courses at Suntree Country Club, with everything from villas to golf-course homes. Baytree, close by, is guard-gated with its own golf course.'],
  ['Best near downtown restaurants and nightlife', 'Historic Downtown Melbourne', 'downtown', 'Older neighborhoods within a mile or two of New Haven Avenue’s shops and restaurants, the river and Florida Tech, most with no HOA.'],
  ['Best for arts and lower prices', 'Eau Gallie', 'eau-gallie', 'Established 1950s and 1960s streets around the Eau Gallie Arts District, where many homes sell for under $350K. Rivermont Estates and Loveridge Heights are less than a mile from the district.'],
  ['Best for newer homes and shopping', 'West Melbourne', 'west', 'A separate city toward I-95 with shopping on US 192 and Palm Bay Road, new construction in Green Leaf, and older half-acre lots nearby in Melbourne Village.'],
  ['Best near Florida Tech', 'South Melbourne', 'south', '1980s to 2000s subdivisions within about a mile and a half of Florida Tech, many priced under $350K, plus newer homes in Laguna Village.'],
  ['Best for luxury homes on larger lots', 'Lake Washington', 'lake-washington', 'Woodshire Preserve and the Enclave at Lake Washington have Melbourne’s highest median prices, in homes built since 2015.'],
  ['Best established neighborhood with big lots', 'Windover Farms', 'wickham', 'One of Melbourne’s most-sold neighborhoods, off Wickham Road, with many homes on more than half an acre.'],
];

const FAQ_ITEMS = [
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

// The first answer, with each area's median sale over the past year from the
// same neighborhoods as its table. A price drops out if its sales can't be read.
const PRICED_AREAS = ['suntree', 'downtown', 'eau-gallie', 'west', 'south'];
async function bestFaq() {
  const med = {};
  for (const key of PRICED_AREAS) {
    const area = AREAS.find((a) => a.key === key);
    // Suntree's own row covers all of Suntree; the rest combine their rows.
    const filter =
      key === 'suntree'
        ? area.list[0].filter
        : { city: 'melbourne', propertyType: 'Home', subdivisionLike: area.list.map((n) => n.filter.subdivisionLike).join(',') };
    // Two years, like the tables, so Suntree's slow request is shared with its
    // row; then the past 12 months are picked out here.
    const query = { ...filter, status: 'Sold', closedWithinDays: 730 };
    let sold = [];
    for (const wait of [0, 1000, 3000]) {
      if (wait) await new Promise((r) => setTimeout(r, wait));
      try {
        sold = await allListings(query);
        break;
      } catch (err) {
        if (wait === 3000) console.error(`Melbourne answer: ${area.name} request failed:`, err?.message);
      }
    }
    const yearAgo = Date.now() - 365 * 864e5;
    const prices = sold.filter((l) => l.closeDate && Date.parse(l.closeDate) >= yearAgo).map((l) => l.closePrice || l.price).filter((v) => v > 0);
    med[key] = prices.length >= 5 ? ` (median about $${Math.round(medianOf(prices) / 1000)}K)` : '';
  }
  return {
    q: 'What are the best neighborhoods in Melbourne, FL?',
    a:
      `It depends on what you want. Suntree${med.suntree} is the best-known established master-planned area, with golf, trails and mature trees, and Baytree close by is guard-gated. ` +
      `Historic Downtown Melbourne${med.downtown} and the Eau Gallie Arts District${med['eau-gallie']} put you close to restaurants, nightlife and the river. ` +
      `West Melbourne${med.west} has newer homes and shopping, and South Melbourne${med.south} is close to Florida Tech. For luxury homes on larger lots, look near Lake Washington. ` +
      'Just outside Melbourne, Viera has the most new construction, and Indialantic and Melbourne Beach are across the causeways on the ocean. Medians are single-family homes sold in the past 12 months in the neighborhoods in our tables, from the Space Coast MLS.',
  };
}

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

export default async function BestNeighborhoodsMelbournePage() {
  const faqItems = [await bestFaq(), ...FAQ_ITEMS];
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking at neighborhoods in Melbourne. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Melbourne, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Melbourne is Brevard County&apos;s second-largest city, on the mainland along the Indian River, with Melbourne Orlando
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
        <li style={{ marginBottom: 14, fontSize: 16.5, lineHeight: 1.6 }}>
          <strong>Best just outside Melbourne:</strong> <Link href="/best-neighborhoods-viera">Viera</Link> for new
          construction and 55+ communities, or <Link href="/best-neighborhoods-indialantic">Indialantic</Link> and{' '}
          <Link href="/best-neighborhoods-melbourne-beach">Melbourne Beach</Link>, across the causeways, for the ocean.
        </li>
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

      <Faq items={faqItems} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="melbourne" />
      </div>
      <MoreGuides current="/best-neighborhoods-melbourne" />
    </div>
  );
}
