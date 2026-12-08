import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import NeighborhoodsCompared, { MELBOURNE_BEACH_NEIGHBORHOODS } from '@/components/NeighborhoodsCompared';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Neighborhoods in Melbourne Beach" (2026-12-01, per Ryan). ChatGPT's
 * answer to "best neighborhoods in Melbourne Beach FL" credited a competitor's
 * guide with guessed price ranges; this page gives the picks with live MLS
 * numbers (the same comparison table as the Melbourne Beach homes page).
 * Picks: ChatGPT's (Aquarina overall, Beach Woods gated value, Floridana
 * quieter beach life) plus ours from the data (Harbor Island Beach Club,
 * Turtle Bay, Indian Landing, Sunnyland Beach and Crystal Lakes for boating).
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Neighborhoods in Melbourne Beach, FL (2026): Prices & Who Each Suits',
  description:
    'The best neighborhoods in Melbourne Beach, Florida, compared with live MLS prices: Aquarina, Harbor Island Beach Club, Beach Woods, Indian Landing, Turtle Bay, Sunnyland Beach, Floridana Beach and more.',
  alternates: { canonical: '/best-neighborhoods-melbourne-beach' },
});

const PICKS = [
  {
    label: 'Best overall',
    slug: 'aquarina',
    name: 'Aquarina',
    why: 'A gated, ocean-to-river community near Sebastian Inlet with golf, a beach club, tennis and pickleball, and a mix of oceanfront condos, villas and riverfront homes, so it fits most budgets and lifestyles.',
  },
  {
    label: 'Best for newer homes and a beach club',
    slug: 'harbor-island-beach-club',
    name: 'Harbor Island Beach Club',
    why: 'A gated, ocean-to-river community of newer homes, villas and condos with a beach club and pool, closer to town; one of the few in Melbourne Beach that allows nightly rentals.',
  },
  {
    label: 'Best gated value',
    slug: 'beach-woods',
    name: 'Beach Woods',
    why: 'A gated, river-to-ocean community with townhomes, villas, single-family homes and condos, usually at lower prices than the other gated communities, a few minutes from Publix.',
  },
  {
    label: 'Best gated community with river amenities',
    slug: 'indian-landing',
    name: 'Indian Landing',
    why: 'Gated, with beach access, a river fishing pier, a boat ramp, a clubhouse and a pool.',
  },
  {
    label: 'Best small gated community',
    slug: 'turtle-bay',
    name: 'Turtle Bay',
    why: 'A small gated enclave with a private beachfront cabana, a river dock and tennis; homes rarely come up for sale.',
  },
  {
    label: 'Best for boaters',
    slug: 'sunnyland-beach',
    name: 'Sunnyland Beach and Crystal Lakes',
    also: { slug: 'crystal-lakes', name: 'Crystal Lakes' },
    why: 'Canal-front and riverfront homes with deep-water canals to the Indian River, and beach access across A1A.',
  },
  {
    label: 'Best for walking to the beach and town',
    slug: 'island-shores',
    name: 'Island Shores',
    why: 'Single-family homes on big lots between US 192 and Ocean Avenue, most with no HOA, a few blocks from the beach and a short bike or golf-cart ride to Ryckman Park, the pier and the restaurants on Ocean Avenue.',
  },
  {
    label: 'Best for a quieter beach life',
    slug: 'floridana-beach',
    name: 'Floridana Beach',
    why: 'A quiet, residential grid of homes between the river and the ocean, with deeded beach access, south of town near the Archie Carr refuge.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'What is the best neighborhood in Melbourne Beach, FL?',
    a: 'It depends on what you want. Aquarina is the best all-around choice for most buyers: gated, ocean to river, with golf and a beach club and homes from condos to riverfront estates. Harbor Island Beach Club is best for newer homes with a beach club closer to town, Island Shores is best for walking to the beach and town without an HOA, Beach Woods is the best gated value, and Sunnyland Beach and Crystal Lakes are best for boaters. The table on this page shows current prices and recent sales for each, live from the MLS.',
  },
  {
    q: 'What are the gated communities in Melbourne Beach?',
    a: 'Aquarina, Harbor Island Beach Club, Beach Woods, Indian Landing and Turtle Bay are the main gated communities in Melbourne Beach. All five run from the ocean to the Indian River, with beach access and river amenities such as docks, a fishing pier or a boat ramp.',
  },
  {
    q: 'Where should boaters live in Melbourne Beach?',
    a: 'Sunnyland Beach and Crystal Lakes have canal-front homes with deep-water canals to the Indian River, and riverfront homes line the west side of A1A in several neighborhoods. Indian Landing and Melbourne Shores have community boat ramps. Check canal depth and bridge clearances for your boat before you buy.',
  },
  {
    q: 'Which Melbourne Beach neighborhoods are closest to shopping?',
    a: 'Island Shores, Harbor Island Beach Club and Beach Woods are the closest to the Publix in Indialantic and the shops and restaurants on Ocean Avenue, a few miles away. The South Beaches communities, such as Aquarina, Sunnyland Beach and Floridana Beach, are farther from groceries but closer to Sebastian Inlet State Park. The table on this page lists each neighborhood’s distance to Publix and the inlet.',
  },
];

export default function BestNeighborhoodsMelbourneBeachPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Best Neighborhoods in Melbourne Beach, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Melbourne Beach runs from the town center on Ocean Avenue south along A1A to Sebastian Inlet, on the barrier
        island between the Atlantic and the Indian River. Here are its best neighborhoods for different buyers, with live
        prices and recent sales from the Space Coast MLS, updated {asOf}.
      </p>

      <h2 style={{ fontSize: 24, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Our picks</h2>
      <ol style={{ paddingLeft: 22, marginBottom: 28 }}>
        {PICKS.map((p) => (
          <li key={p.label} style={{ marginBottom: 14, fontSize: 16.5, lineHeight: 1.6 }}>
            <strong>{p.label}:</strong>{' '}
            {p.also ? (
              <>
                <Link href={`/neighborhoods/${p.slug}`}>Sunnyland Beach</Link> and{' '}
                <Link href={`/neighborhoods/${p.also.slug}`}>{p.also.name}</Link>
              </>
            ) : (
              <Link href={`/neighborhoods/${p.slug}`}>{p.name}</Link>
            )}
            . {p.why}
          </li>
        ))}
      </ol>

      <NeighborhoodsCompared
        cityName="Melbourne Beach"
        neighborhoods={MELBOURNE_BEACH_NEIGHBORHOODS}
        asOf={asOf}
        heading="Melbourne Beach Neighborhoods Compared: Prices, Setting and Who Each Suits"
      />

      <p style={{ fontSize: 16, lineHeight: 1.6, margin: '20px 0 28px' }}>
        Before you buy on the barrier island, see{' '}
        <Link href="/melbourne-beach/homes-for-sale">Melbourne Beach homes for sale</Link> and its &ldquo;Living in
        Melbourne Beach&rdquo; questions (flood and hurricane insurance, property taxes, beaches, hospitals and
        airports), <Link href="/melbourne-beach/condos-for-sale">Melbourne Beach condos</Link> and{' '}
        <Link href="/flood-insurance">flood insurance in Brevard County</Link>. Questions about a neighborhood? Call or
        text Ryan Pohl at 321-350-7661.
      </p>

      <Faq items={FAQ_ITEMS} />
      <div style={{ marginTop: 32 }}>
        <RelocationGuidePromo townSlug="melbourne-beach" />
      </div>
      <MoreGuides current="/best-neighborhoods-melbourne-beach" />
    </div>
  );
}
