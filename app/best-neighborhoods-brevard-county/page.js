import Link from 'next/link';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import MoreGuides from '@/components/MoreGuides';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * Best Neighborhoods in Brevard County (2026-12-25, per Ryan: "Build the hub
 * page"). A short county-wide hub over the six town guides. Every fact here
 * is taken from those guides' picks or the neighborhood pages in
 * lib/constants.js; prices are left to the town guides, which show live MLS
 * prices, so this page never goes stale. Kept light on purpose ("I don't
 * want the site to be too busy with info").
 */
export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Brevard County, FL (2026): Beach, Gated, 55+ & Waterfront | Brevard Coastal Homes',
  description:
    'The best neighborhoods in Brevard County, Florida, by what you want: gated beach communities, boating canals, 55+ living, luxury custom homes, new construction and value, with links to each town guide and live prices.',
  alternates: { canonical: '/best-neighborhoods-brevard-county' },
});

const PICKS = [
  ['Best gated beach community', 'Aquarina', '/neighborhoods/aquarina', 'Melbourne Beach', 'Gated, ocean to river near Sebastian Inlet, with golf, a beach club, and condos, villas and homes for most budgets.'],
  ['Best newer homes by the ocean', 'Harbor Island Beach Club', '/neighborhoods/harbor-island-beach-club', 'Melbourne Beach', 'Gated, ocean to river, with newer homes, villas and condos and a beach club and pool.'],
  ['Best for boaters (luxury)', 'Tortoise Island', '/neighborhoods/tortoise-island', 'Satellite Beach', 'A 24-hour guard-gated community on deep-water canals and the river, where most homes have private docks.'],
  ['Best for boaters (value)', 'Diana Shores and Catalina Isle Estates', '/best-neighborhoods-merritt-island', 'Merritt Island', 'Canal-front homes off the Banana River and Sykes Creek, without beachside prices.'],
  ['Best canal homes near the beach', 'Cocoa Isles and River Isles', '/best-neighborhoods-cocoa-beach', 'Cocoa Beach', '1960s canal homes off the Banana River, minutes from the beach and the pier.'],
  ['Best 55+ community for amenities', 'Del Webb at Viera', '/neighborhoods/del-webb-viera', 'Viera', 'Gated, with new and resale homes, a 30,000-square-foot clubhouse, a resort pool and 12 pickleball courts.'],
  ['Best established 55+ community', 'Heritage Isle', '/neighborhoods/heritage-isle', 'Viera', 'Gated, about 1,500 homes around a 21,000-square-foot clubhouse next to Duran Golf Club.'],
  ['Best 55+ club living', 'Indian River Colony Club', '/neighborhoods/indian-river-colony-club', 'Viera', 'A gated 55+ country club community with golf, dining and a home maintenance program, with many military veterans.'],
  ['Best for a custom home', 'Adelaide and Aripeka', '/neighborhoods/adelaide', 'Viera', 'Gated custom-home communities: Adelaide around Lake Adelaide, Aripeka among mature oaks.'],
  ['Best guard-gated golf community', 'Baytree', '/neighborhoods/baytree', 'Viera', 'About 650 homes behind a 24-hour gate, with championship golf, a clubhouse, pool and fitness center.'],
  ['Best new construction', 'Laurasia and Pangea Park', '/best-neighborhoods-viera', 'Viera', 'Viera Builders communities near The Avenue Viera: Laurasia gated, Pangea Park with low-maintenance twinhomes.'],
  ['Best gated community near the beach', 'Montecito', '/neighborhoods/montecito', 'Satellite Beach', 'Gated homes and townhomes from the mid-2000s, with a private beach path, clubhouse and pool.'],
  ['Best walk to the beach and town', 'Island Shores', '/best-neighborhoods-melbourne-beach', 'Melbourne Beach', 'Homes on big lots, most with no HOA, a few blocks from the beach and Ocean Avenue.'],
  ['Most home for the money', 'Eau Gallie and South Melbourne', '/best-neighborhoods-melbourne', 'Melbourne', 'Established neighborhoods where many homes sell for under $350K.'],
];

const TOWNS = [
  ['/best-neighborhoods-viera', 'Viera', '55+ communities, gated new construction, golf and custom homes'],
  ['/best-neighborhoods-melbourne-beach', 'Melbourne Beach', 'Gated ocean-to-river communities and quiet beach streets'],
  ['/best-neighborhoods-satellite-beach', 'Satellite Beach', 'Canal homes, Tortoise Island and family beach neighborhoods'],
  ['/best-neighborhoods-cocoa-beach', 'Cocoa Beach', 'Canal homes and walk-to-the-beach streets'],
  ['/best-neighborhoods-indialantic', 'Indialantic', 'Walk-to-the-beach town streets, gated communities and river homes'],
  ['/best-neighborhoods-indian-harbour-beach', 'Indian Harbour Beach', 'Lansing Island, canal homes and streets near Gleason Park'],
  ['/best-neighborhoods-merritt-island', 'Merritt Island', 'Canal homes, riverfront estates and space-center access'],
  ['/best-neighborhoods-melbourne', 'Melbourne', 'Downtown districts, big lots, golf and value'],
];

const FAQ_ITEMS = [
  {
    q: 'What is the best neighborhood in Brevard County, FL?',
    a: 'It depends on what you want. For a gated beach community, Aquarina and Harbor Island Beach Club in Melbourne Beach stand out. For boating, Tortoise Island in Satellite Beach is guard-gated on deep-water canals. For 55+ living, Del Webb at Viera and Heritage Isle are the most popular choices, and for new construction, Viera has the most options.',
  },
  {
    q: 'What are the best gated communities in Brevard County?',
    a: 'Popular gated communities include Aquarina, Harbor Island Beach Club and Beach Woods in Melbourne Beach; Tortoise Island and Montecito in Satellite Beach; and Baytree, Adelaide, Aripeka, Summer Lakes, Laurasia, Del Webb at Viera, Heritage Isle and Bridgewater in Viera.',
  },
  {
    q: 'What are the best 55+ communities in Brevard County?',
    a: 'The best-known 55+ communities are in Viera: Del Webb at Viera (new and resale homes, a 30,000-square-foot clubhouse), Heritage Isle (established, next to Duran Golf Club), Bridgewater at Viera (newer Lennar resales) and Indian River Colony Club (a 55+ country club with golf and dining).',
  },
  {
    q: 'Where should I live in Brevard County to be on the water?',
    a: 'For boat docks on canals, look at Tortoise Island and Waterway Estates in Satellite Beach, Cocoa Isles and River Isles in Cocoa Beach, and Diana Shores and Catalina Isle Estates on Merritt Island. For ocean-to-river communities, look at Aquarina and Harbor Island Beach Club in Melbourne Beach.',
  },
  {
    q: 'What is the most affordable area of Brevard County near the beach?',
    a: 'South Patrick Shores at the north end of Satellite Beach and Cocoa Ocean Beach and Cleggmoor in Cocoa Beach usually have the lowest home prices near the beach, mostly in 1950s homes. On the mainland, Eau Gallie and South Melbourne offer some of the most home for the money.',
  },
  {
    q: 'Which Brevard County area has the most new construction?',
    a: 'Viera has the most new construction, in Viera Builders communities like Laurasia and Pangea Park and at Del Webb for 55+ buyers. Other new-home areas include West Melbourne and the north end of Merritt Island.',
  },
];

export default function BestNeighborhoodsBrevardPage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 860 }}>
      <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 8 }}>
        <Link href="/buyer-resources" style={{ color: 'inherit' }}>Buyer Resources</Link> · By Ryan Pohl, updated December 2026
      </p>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Brevard County, FL
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 32 }}>
        The best neighborhood in Brevard County depends on what you want: a gated community on the beach, a canal home
        with a dock, a 55+ community, or new construction. Here are our picks for each, with links to the town guides
        that show live prices and every neighborhood compared.
      </p>

      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 22, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Our picks by what you want</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--color-border-light)' }}>
                <th style={{ padding: '8px 10px 8px 0' }}>Best for</th>
                <th style={{ padding: '8px 10px 8px 0' }}>Neighborhood</th>
                <th style={{ padding: '8px 10px 8px 0' }}>Town</th>
                <th style={{ padding: '8px 0' }}>Why</th>
              </tr>
            </thead>
            <tbody>
              {PICKS.map(([label, name, href, town, why]) => (
                <tr key={label} style={{ borderBottom: '1px solid var(--color-border-light)', verticalAlign: 'top' }}>
                  <td style={{ padding: '8px 10px 8px 0', fontWeight: 600 }}>{label}</td>
                  <td style={{ padding: '8px 10px 8px 0' }}>
                    <Link href={href} style={{ color: 'inherit', fontWeight: 600 }}>{name}</Link>
                  </td>
                  <td style={{ padding: '8px 10px 8px 0' }}>{town}</td>
                  <td style={{ padding: '8px 0', color: 'var(--color-muted-dark)' }}>{why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 22, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Neighborhood guides by town</h2>
        <ul style={{ paddingLeft: 20, lineHeight: 1.9, margin: 0, fontSize: 16 }}>
          {TOWNS.map(([href, town, note]) => (
            <li key={href}>
              <Link href={href} style={{ color: 'inherit', fontWeight: 600 }}>Best neighborhoods in {town}</Link>
              <span style={{ color: 'var(--color-muted-dark)' }}> — {note}</span>
            </li>
          ))}
        </ul>
        <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--color-muted-dark)', marginTop: 12 }}>
          Still choosing a town? Start with{' '}
          <Link href="/moving-to-brevard" style={{ color: 'inherit' }}>Moving to Brevard County</Link>, then compare{' '}
          <Link href="/brevard-schools-by-town" style={{ color: 'inherit' }}>schools by town</Link> and{' '}
          <Link href="/hoa-fees-brevard" style={{ color: 'inherit' }}>HOA fees</Link>.
        </p>
      </section>

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Frequently Asked Questions" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center', marginBottom: 36 }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Not sure which neighborhood fits? Tell me what matters to you.</p>
        <p style={{ fontSize: 15 }}>
          <strong>
            <ContactUsTrigger>Contact Ryan Pohl</ContactUsTrigger>
          </strong>{' '}
          or{' '}
          <Link href="/" style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
            search all listings →
          </Link>
        </p>
      </div>

      <MoreGuides current="/best-neighborhoods-brevard-county" />
    </div>
  );
}
