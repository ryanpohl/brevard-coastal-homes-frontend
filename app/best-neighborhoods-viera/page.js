import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import { TownNeighborhoodsCompared, VIERA_WEST_NEIGHBORHOODS, VIERA_NEIGHBORHOODS } from '@/components/MerrittIslandNeighborhoods';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Neighborhoods in Viera" (2026-12-07, per Ryan), same pattern as
 * /best-neighborhoods-melbourne-beach: picks for different buyers, then the
 * live comparison tables already on the Viera West and Viera homes pages.
 * Facts in the picks come from each neighborhood page's own description in
 * lib/constants.js (COMMUNITY_SEO / neighborhood pages); prices are live.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Viera, FL (2026): 55+, New Construction & Gated Communities',
  description:
    'The best neighborhoods in Viera and Viera West, Florida, with live MLS prices: Del Webb, Heritage Isle and Bridgewater (55+), Summer Lakes, Adelaide, Aripeka, Laurasia, Pangea Park, Arrivas Village, Suntree and more.',
  alternates: { canonical: '/best-neighborhoods-viera' },
});

const PICKS = [
  {
    label: 'Best 55+ community for amenities and new homes',
    links: [['del-webb-viera', 'Del Webb at Viera']],
    why: 'Gated, with new and resale homes and villas on a network of ponds, a 30,000-square-foot clubhouse, a resort pool and 12 pickleball courts. Del Webb is still building, so you can pick a new home or a resale.',
  },
  {
    label: 'Best established 55+ community next to golf',
    links: [['heritage-isle', 'Heritage Isle']],
    why: 'A gated, 478-acre community of about 1,600 homes built between 2004 and 2017, centered on a 21,000-square-foot clubhouse next to Duran Golf Club. Resale only.',
  },
  {
    label: 'Best newer 55+ resales',
    links: [['bridgewater-at-viera', 'Bridgewater at Viera']],
    why: 'A gated, 408-acre community of about 870 Lennar homes built between 2017 and 2023, around a 23,000-square-foot clubhouse.',
  },
  {
    label: 'Best luxury lakefront estates',
    links: [['summer-lakes', 'Summer Lakes']],
    why: 'Gated, built around an approximately 80-acre central lake, with estate homes on nearly acre-sized lots.',
  },
  {
    label: 'Best for building a custom home',
    links: [['adelaide', 'Adelaide'], ['aripeka', 'Aripeka']],
    why: 'Both are gated custom-home communities: Adelaide (460 acres) is built around Lake Adelaide and a 25-acre preserve; Aripeka (about 400 acres) has roughly 250 wooded homesites among mature oaks, palms and pines.',
  },
  {
    label: 'Best gated new construction near The Avenue',
    links: [['laurasia', 'Laurasia']],
    why: 'A gated Viera Builders community of Mediterranean-style homes, close to Duran Golf Club, The Avenue Viera and the Brevard Zoo.',
  },
  {
    label: 'Best for walking to shops and golf',
    links: [['arrivas-village', 'Arrivas Village']],
    why: 'Just over 200 Spanish Colonial-style courtyard homes across from The Avenue Viera and directly behind Duran Golf Club.',
  },
  {
    label: 'Best maintenance-free living',
    links: [['pangea-park', 'Pangea Park'], ['avalonia', 'Avalonia']],
    why: 'Pangea Park’s new twinhomes (paired villas) come with a park, pool, and tennis and pickleball courts; Avalonia has single-family homes plus single-story paired and 4-plex villas near The Avenue Viera.',
  },
  {
    label: 'Best gated homes on the water',
    links: [['sonoma-at-viera', 'Sonoma at Viera']],
    why: 'A gated community of 384 homesites in northern Viera West near Summer Lakes, with Lennar and Burgoon-Berger homes, many on the water.',
  },
  {
    label: 'Best established golf community',
    links: [['suntree', 'Suntree']],
    why: 'A large, established master-planned community along North Wickham Road between Melbourne and Viera, centered on Suntree Country Club, usually with more mature landscaping and lower prices than the newest Viera West neighborhoods.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'What is the best neighborhood in Viera, FL?',
    a: 'It depends on what you want. For 55+ living, Del Webb at Viera has the most amenities and new homes, Heritage Isle is the established choice next to Duran Golf Club, and Bridgewater at Viera has newer resales. For luxury, Summer Lakes has lakefront estates on nearly acre lots; for a custom home, Adelaide and Aripeka; for new construction near The Avenue Viera, Laurasia; and for walking to shops and golf, Arrivas Village. The tables on this page show current prices and recent sales for each, live from the MLS.',
  },
  {
    q: 'What are the 55+ communities in Viera?',
    a: 'The main 55+ communities are Del Webb at Viera (gated, new and resale homes, a 30,000-square-foot clubhouse), Heritage Isle (gated, about 1,600 homes built 2004–2017, next to Duran Golf Club) and Bridgewater at Viera (gated, about 870 Lennar homes built 2017–2023), all in Viera West, plus Indian River Colony Club on the east side of I-95.',
  },
  {
    q: 'What is the difference between Viera and Viera West?',
    a: 'Viera is a master-planned community begun in 1989, with about half its land set aside for conservation. The original neighborhoods east of I-95, such as Baytree and Grand Haven, are more established. Viera West, west of I-95, is the newer, faster-growing half, with most of the new construction and the 55+ communities. Both share The Avenue Viera, Viera High School and more than 100 miles of trails.',
  },
  {
    q: 'Which Viera neighborhoods are gated?',
    a: 'Gated communities include Summer Lakes, Adelaide, Aripeka, Laurasia, Sonoma at Viera and the 55+ communities Del Webb at Viera, Heritage Isle and Bridgewater at Viera. Modern Duran is a private, gated cul-de-sac of 19 modern homesites overlooking Duran Golf Club.',
  },
  {
    q: 'Where can I buy new construction in Viera?',
    a: 'Viera Builders is building in communities such as Laurasia, Reeling Park, Atlin Cove and Pangea Park (twinhomes), Del Webb is still building in its 55+ community, and Adelaide and Aripeka offer custom homesites. Each neighborhood page on this site shows the new and resale homes listed on the MLS. Contact Ryan before your first visit to a model: when a buyer registers with a builder without an agent, the builder may not allow one to represent them later, and Ryan represents you at no cost to you.',
  },
];

export default async function BestNeighborhoodsVieraPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  // One table at a time (2026-12-27): together they slowed the MLS requests
  // enough to time some out and leave sold prices blank.
  const vieraWestTable = await TownNeighborhoodsCompared({ cityName: 'Viera West', list: VIERA_WEST_NEIGHBORHOODS, asOf, showWater: false });
  const vieraTable = await TownNeighborhoodsCompared({ cityName: 'Viera', list: VIERA_NEIGHBORHOODS, asOf, showWater: false });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking at neighborhoods in Viera. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Viera, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Viera is a master-planned community in central Brevard County, built around The Avenue Viera, Duran Golf Club
        and more than 100 miles of trails. The established neighborhoods are east of I-95; Viera West, west of I-95, has
        most of the new construction and the 55+ communities. Here are the best neighborhoods for different buyers, with
        live prices and recent sales from the Space Coast MLS, updated {asOf}.
      </p>

      <h2 style={{ fontSize: 24, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Our picks</h2>
      <ol style={{ paddingLeft: 22, marginBottom: 28 }}>
        {PICKS.map((p) => (
          <li key={p.label} style={{ marginBottom: 14, fontSize: 16.5, lineHeight: 1.6 }}>
            <strong>{p.label}:</strong>{' '}
            {p.links.map(([slug, name], i) => (
              <span key={slug}>
                {i > 0 && ' and '}
                <Link href={`/neighborhoods/${slug}`}>{name}</Link>
              </span>
            ))}
            . {p.why}
          </li>
        ))}
      </ol>

      {vieraWestTable}
      <div style={{ height: 28 }} />
      {vieraTable}

      <p style={{ fontSize: 16, lineHeight: 1.6, margin: '20px 0 28px' }}>
        See all <Link href="/viera-west/homes-for-sale">Viera West homes for sale</Link> and{' '}
        <Link href="/viera/homes-for-sale">Viera homes for sale</Link>, the{' '}
        <Link href="/best-neighborhoods-melbourne">best neighborhoods in Melbourne</Link>, or compare Viera with the beach towns in our{' '}
        <Link href="/moving-to-brevard">Moving to Brevard County guide</Link>. Questions about a neighborhood or a
        builder? Call or text Ryan Pohl at <a href="tel:+13213507661">321-350-7661</a>.
      </p>

      <Faq items={FAQ_ITEMS} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="viera" />
      </div>
      <MoreGuides current="/best-neighborhoods-viera" />
    </div>
  );
}
