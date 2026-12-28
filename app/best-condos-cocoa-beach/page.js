import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import CondoBuildingComparison from '@/components/CondoBuildingComparison';
import { COCOA_LANDMARK_DISTANCES } from '@/components/LivingInCocoaBeach';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { getCondoBuildingComparison } from '@/lib/condoBuildings';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Condo Buildings in Cocoa Beach" (2026-12-07, per Ryan: most AI
 * visitors land on condo pages, and Cocoa Beach condos slipped in Google).
 * Fixed picks use only facts already on each building's page (the `facts`
 * in lib/condoBuildings.js, "per the MLS / association / community
 * sources"); the price, HOA and rental picks are worked out live from the
 * same building comparison the Cocoa Beach condos page shows.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Condo Buildings in Cocoa Beach, FL (2026): Rentals, HOA Fees & Prices Compared',
  description:
    'The best condo buildings in Cocoa Beach, Florida, compared with live MLS prices, HOA fees and rental minimums: short-term rental friendly, most affordable oceanfront, newest, pet-friendly and walkable to Ron Jon and the Pier.',
  alternates: { canonical: '/best-condos-cocoa-beach' },
});

const CB = '/cocoa-beach/condos/';
const short = (n) => (n >= 1e6 ? `$${parseFloat((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);

// "2 Weeks" / "1 Month" / "3 Months" → days, for sorting; null if unknown.
function rentalDays(s) {
  const m = /(\d+)\s*(day|week|month|year)/i.exec(s || '');
  if (!m) return /no min|none|daily|nightly/i.test(s || '') ? 1 : null;
  return Number(m[1]) * { day: 1, week: 7, month: 30, year: 365 }[m[2].toLowerCase()];
}

const list = (rows) =>
  rows.map((r, i) => (
    <span key={r.building.slug}>
      {i > 0 && (i === rows.length - 1 ? ' and ' : ', ')}
      <Link href={`${CB}${r.building.slug}`}>{r.building.name}</Link>
    </span>
  ));

const FIXED_PICKS = [
  {
    label: 'Best for nightly rentals',
    body: (
      <>
        <Link href={`${CB}the-diplomat`}>The Diplomat</Link>. One of the few Cocoa Beach oceanfront communities that allows
        short stays: per the association, oceanfront units can be rented by the night and other units have a 2-week
        minimum.
      </>
    ),
  },
  {
    label: 'Best new luxury oceanfront',
    body: (
      <>
        <Link href={`${CB}the-surf-at-cocoa-beach`}>The Surf at Cocoa Beach</Link>, 25 residences completed in 2024–2025
        downtown, walkable to shops and restaurants, with private 2-car garages; and{' '}
        <Link href={`${CB}kaia-residence`}>Kaia Residence</Link>, a boutique building of 15 residences now selling in
        pre-construction.
      </>
    ),
  },
  {
    label: 'Best amenities and security',
    body: (
      <>
        <Link href={`${CB}stonewood-towers`}>Stonewood Towers</Link>, a 16-story oceanfront building with a 24/7 guarded
        entry, a heated pool, fitness center, tennis and pickleball, and even a driving range and putting green.
      </>
    ),
  },
  {
    label: 'Best gated community with launch views',
    body: (
      <>
        <Link href={`${CB}emerald-seas`}>Emerald Seas</Link>, a gated oceanfront community of 104 larger condos (about
        1,600–2,400 sq ft) built in 1992, many with ocean views and launch views toward Cape Canaveral.
      </>
    ),
  },
  {
    label: 'Best for walking to Publix',
    body: (
      <>
        <Link href={`${CB}royale-towers`}>Royale Towers</Link> and <Link href={`${CB}twin-towers`}>Twin Towers</Link>,
        oceanfront buildings a short walk from Banana River Square (with Publix), with Lori Wilson Park and Sidney Fischer
        Park close by.
      </>
    ),
  },
  {
    label: 'Best for walking to Ron Jon',
    body: (
      <>
        <Link href={`${CB}conquistador`}>Conquistador</Link>, <Link href={`${CB}the-sea-oats`}>The Sea Oats</Link> and{' '}
        <Link href={`${CB}majestic-seas`}>Majestic Seas</Link>, all within about half a mile of Ron Jon Surf Shop near the
        Cocoa Beach Causeway.
      </>
    ),
  },
  {
    label: 'Best for pet owners',
    body: (
      <>
        <Link href={`${CB}beach-winds`}>Beach Winds</Link>, <Link href={`${CB}windrush`}>Windrush</Link> and{' '}
        <Link href={`${CB}windward-east`}>Windward East</Link>, which allow pets up to 30 lbs, per community sources.
        Always confirm the current pet rules with the association.
      </>
    ),
  },
];

export default async function BestCondosCocoaBeachPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  const rows = (await getCondoBuildingComparison('cocoa-beach')) || [];
  const ocean = rows.filter((r) => r.building.oceanfront && !r.building.newConstruction);
  const cheapest = ocean.filter((r) => r.soldCount >= 3 && r.soldMedian).sort((a, b) => a.soldMedian - b.soldMedian).slice(0, 3);
  const lowFee = ocean.filter((r) => r.feeMedian).sort((a, b) => a.feeMedian - b.feeMedian).slice(0, 3);
  const shortRent = rows
    .map((r) => ({ r, d: rentalDays(r.rentalMinimum) }))
    .filter((x) => x.d != null && x.d <= 31)
    .sort((a, b) => a.d - b.d)
    .map((x) => x.r)
    .slice(0, 5);
  const river = rows.filter((r) => !r.building.oceanfront && r.soldCount >= 3 && r.soldMedian).sort((a, b) => a.soldMedian - b.soldMedian).slice(0, 3);

  const livePicks = [
    cheapest.length > 1 && {
      label: 'Most affordable oceanfront',
      body: (
        <>
          {list(cheapest)}, with median sales over the past 12 months of{' '}
          {cheapest.map((r) => short(r.soldMedian)).join(', ')} respectively.
        </>
      ),
    },
    lowFee.length > 1 && {
      label: 'Lowest HOA fees on the ocean',
      body: (
        <>
          {list(lowFee)}, at about {lowFee.map((r) => `$${r.feeMedian.toLocaleString('en-US')}`).join(', ')} a month
          respectively in recent listings.
        </>
      ),
    },
    shortRent.length > 1 && {
      label: 'Shortest rental minimums',
      body: (
        <>
          {list(shortRent)}, where most listings show a minimum rental of a month or less. Confirm the current rules with
          the association before you buy to rent.
        </>
      ),
    },
    river.length > 1 && {
      label: 'Best value off the ocean',
      body: <>{list(river)}, off the ocean (most on or near the Banana River), usually priced below the oceanfront buildings.</>,
    },
  ].filter(Boolean);

  const picks = [...livePicks.slice(0, 1), ...FIXED_PICKS.slice(0, 2), ...livePicks.slice(1), ...FIXED_PICKS.slice(2)];

  const faq = [
    {
      q: 'What are the best condo buildings in Cocoa Beach?',
      a: `It depends on what you want. The Surf at Cocoa Beach is the newest luxury oceanfront building, Stonewood Towers has the most amenities and a guarded entry, Emerald Seas is gated with larger condos and launch views, and The Diplomat is one of the few oceanfront communities that allows nightly rentals.${cheapest.length ? ` The most affordable oceanfront buildings right now are ${cheapest.map((r) => r.building.name).join(', ')}.` : ''} The table on this page compares every active building's prices, HOA fees and rental minimums, live from the MLS.`,
    },
    {
      q: 'Which Cocoa Beach condos allow short-term rentals?',
      a: `Most Cocoa Beach condo buildings require a minimum rental of a month or more. The Diplomat is one of the few oceanfront communities that allows short stays: per the association, oceanfront units can be rented by the night and other units have a 2-week minimum.${shortRent.length ? ` Buildings where most listings show a minimum of a month or less include ${shortRent.map((r) => `${r.building.name} (${r.rentalMinimum})`).join(', ')}.` : ''} Rules change, so confirm with the association before you buy.`,
    },
    {
      q: 'What are typical HOA fees for Cocoa Beach condos?',
      a: `HOA fees vary a lot by building.${lowFee.length ? ` Among oceanfront buildings, the lowest right now are ${lowFee.map((r) => `${r.building.name} (about $${r.feeMedian.toLocaleString('en-US')} a month)`).join(', ')}.` : ''} Newer and full-amenity buildings often run about $800–$1,200 a month. Fees usually cover building insurance, exterior upkeep, reserves and amenities. Ask what's included, and about any special assessments: since 2022, Florida requires milestone inspections and reserve studies for condo buildings three stories or taller.`,
    },
    {
      q: 'What is the newest condo building in Cocoa Beach?',
      a: 'The Surf at Cocoa Beach, a five-story oceanfront building of 25 residences downtown, was completed in 2024–2025. Kaia Residence, a boutique oceanfront building of 15 residences, is selling in pre-construction with completion expected around 2029.',
    },
    {
      q: 'Which Cocoa Beach condos are closest to Ron Jon and the Pier?',
      a: 'Conquistador, The Sea Oats, Majestic Seas, Emerald Seas, Villa Vista and Kaia Residence are all within about half a mile of Ron Jon Surf Shop. Atlantique, Villa Vista and Avon by the Sea are within about half a mile of the Cocoa Beach Pier. The table on this page lists every building’s distance to both.',
    },
  ];

  return (
    <div>
      <ContactBarMessage message="Hi Ryan, I'm looking at condos in Cocoa Beach. Can you help?" />
      <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 8px', maxWidth: 900 }}>
        <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
          Best Condo Buildings in Cocoa Beach, FL (2026)
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
          Cocoa Beach has far more condos for sale than single-family homes, from 1960s oceanfront buildings to brand-new
          luxury residences. Which building fits depends on your budget, the HOA fee, and whether you plan to rent it
          out. Here are our picks, with live prices, HOA fees and rental minimums from the Space Coast MLS, updated{' '}
          {asOf}.
        </p>

        <h2 style={{ fontSize: 24, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Our picks</h2>
        <ol style={{ paddingLeft: 22, marginBottom: 20 }}>
          {picks.map((p) => (
            <li key={p.label} style={{ marginBottom: 14, fontSize: 16.5, lineHeight: 1.6 }}>
              <strong>{p.label}:</strong> {p.body}
            </li>
          ))}
        </ol>
      </div>

      <CondoBuildingComparison
        rows={rows}
        citySlug="cocoa-beach"
        cityName="Cocoa Beach"
        distances={COCOA_LANDMARK_DISTANCES}
        distanceLabel="To Ron Jon & the Pier"
      />

      <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
        <p style={{ fontSize: 16, lineHeight: 1.6, margin: '0 0 28px' }}>
          See all <Link href="/cocoa-beach/condos-for-sale">Cocoa Beach condos for sale</Link>, read our{' '}
          <Link href="/florida-condo-laws">Florida condo laws guide</Link> (milestone inspections and reserve studies),
          or compare nearby <Link href="/cape-canaveral/condos-for-sale">Cape Canaveral condos</Link>. Curious about
          the new resort? See <Link href="/westin-cocoa-beach">the Westin Cocoa Beach and the condos near it</Link>. Want the rental
          rules, HOA budget or reserve study for a building? Call or text Ryan Pohl at{' '}
          <a href="tel:+13213507661">321-350-7661</a>.
        </p>
        <Faq items={faq} />
        <div style={{ marginTop: 32 }}>
          <RelocationGuidePromo townSlug="cocoa-beach" />
        </div>
        <MoreGuides current="/best-condos-cocoa-beach" />
      </div>
    </div>
  );
}
