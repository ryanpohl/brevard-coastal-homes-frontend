import Link from 'next/link';
import Faq from '@/components/Faq';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import MoreGuides from '@/components/MoreGuides';
import CondoBuildingComparison from '@/components/CondoBuildingComparison';
import { TO_COVE_MI } from '@/components/LivingInCapeCanaveral';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { condoBuildings, getCondoBuildingComparison } from '@/lib/condoBuildings';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * "Best Condo Buildings in Cape Canaveral" (2026-12-08, per Ryan: same format
 * as /best-condos-cocoa-beach). Fixed picks use only facts already on each
 * building's page (the `facts` in lib/condoBuildings.js) and the distances to
 * the Cove in TO_COVE_MI; the price, HOA and rental picks are worked out live
 * from the same building comparison the Cape Canaveral condos page shows.
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Best Condo Buildings in Cape Canaveral, FL (2026): Cruise Port, Rentals & HOA Fees Compared',
  description:
    'The best condo buildings in Cape Canaveral, Florida, compared with live MLS prices, HOA fees, rental minimums and distance to Port Canaveral: closest to the cruise port, short stays allowed, gated with launch views, oceanfront and riverfront.',
  alternates: { canonical: '/best-condos-cape-canaveral' },
});

const CC = '/cape-canaveral/condos/';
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
      <Link href={`${CC}${r.building.slug}`}>{r.building.name}</Link>
    </span>
  ));

const FIXED_PICKS = [
  {
    label: 'Closest to the cruise port',
    body: (
      <>
        <Link href={`${CC}puerto-del-rio`}>Puerto Del Rio</Link>, about {TO_COVE_MI['puerto-del-rio']} miles from the
        Cove at Port Canaveral: a riverfront community of about 304 larger condos (mostly 3 bedrooms) where residents
        watch cruise ships and rocket launches from their balconies. <Link href={`${CC}portside-villas`}>Portside Villas</Link>{' '}
        is about {TO_COVE_MI['portside-villas']} miles away.
      </>
    ),
  },
  {
    label: 'Best for short stays',
    body: (
      <>
        <Link href={`${CC}cape-winds`}>Cape Winds</Link>, oceanfront 1- and 2-bedroom condos where listings show a
        1-week minimum rental, so short stays are allowed. Most Cape Canaveral condos require a month or more.
      </>
    ),
  },
  {
    label: 'Best gated community with launch views',
    body: (
      <>
        <Link href={`${CC}solana-lake`}>Solana Lake</Link>, a gated community of 192 condos around a lake with
        fountains, steps from the beach with private beach access; many units see rocket launches and cruise ships
        leaving Port Canaveral.
      </>
    ),
  },
  {
    label: 'Best large oceanfront condos',
    body: (
      <>
        <Link href={`${CC}solana-shores`}>Solana Shores</Link>, oceanfront 3-bedroom condos of about 1,920–2,560 sq ft
        and among the priciest in Cape Canaveral, and <Link href={`${CC}flores-del-mar`}>Flores Del Mar</Link>, with
        oceanfront 3- and 4-bedroom condos.
      </>
    ),
  },
  {
    label: 'Most choices',
    body: (
      <>
        <Link href={`${CC}villages-of-seaport`}>The Villages of Seaport</Link>, a gated community of mostly 2-bedroom
        townhome-style condos and the busiest condo community in Cape Canaveral, with 52 sales in the past two years.
      </>
    ),
  },
  {
    label: 'Best on the Banana River',
    body: (
      <>
        <Link href={`${CC}costa-del-sol`}>Costa Del Sol</Link>, 12 buildings on 16.6 acres along the river with a
        community fishing dock, about two blocks from the beach; and{' '}
        <Link href={`${CC}solana-on-the-river`}>Solana on the River</Link>, newer riverfront 2- and 3-bedroom condos.
      </>
    ),
  },
];

export default async function BestCondosCapeCanaveralPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  const rows = (await getCondoBuildingComparison('cape-canaveral')) || [];
  const ocean = rows.filter((r) => r.building.oceanfront && !r.building.newConstruction);
  const cheapest = ocean.filter((r) => r.soldCount >= 3 && r.soldMedian).sort((a, b) => a.soldMedian - b.soldMedian).slice(0, 3);
  const lowFee = rows.filter((r) => r.feeMedian).sort((a, b) => a.feeMedian - b.feeMedian).slice(0, 3);
  const shortRent = rows
    .map((r) => ({ r, d: rentalDays(r.rentalMinimum) }))
    .filter((x) => x.d != null && x.d <= 31)
    .sort((a, b) => a.d - b.d)
    .map((x) => x.r)
    .slice(0, 5);
  const value = rows.filter((r) => !r.building.oceanfront && r.soldCount >= 3 && r.soldMedian).sort((a, b) => a.soldMedian - b.soldMedian).slice(0, 3);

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
      label: 'Lowest HOA fees',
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
    value.length > 1 && {
      label: 'Best value off the ocean',
      body: <>{list(value)}, off the ocean, usually priced below the oceanfront buildings.</>,
    },
  ].filter(Boolean);

  const picks = [...FIXED_PICKS.slice(0, 2), ...livePicks.slice(0, 1), FIXED_PICKS[2], ...livePicks.slice(1), ...FIXED_PICKS.slice(3)];

  const near = Object.entries(TO_COVE_MI)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 4)
    .map(([slug, mi]) => `${condoBuildings('cape-canaveral').find((b) => b.slug === slug)?.name || slug} (${mi} mi)`);

  const faq = [
    {
      q: 'What are the best condo buildings in Cape Canaveral?',
      a: `It depends on what you want. Puerto Del Rio is the closest to the cruise port, Solana Lake is gated with launch views and private beach access, Solana Shores and Flores Del Mar have the largest oceanfront condos, Cape Winds allows short stays, and The Villages of Seaport has the most sales.${cheapest.length ? ` The most affordable oceanfront buildings right now are ${cheapest.map((r) => r.building.name).join(', ')}.` : ''} The table on this page compares every active building's prices, HOA fees, rental minimums and distance to the port, live from the MLS.`,
    },
    {
      q: 'Which Cape Canaveral condos are closest to the cruise port?',
      a: `Measured to the Cove restaurants at Port Canaveral, the closest condo communities are ${near.join(', ')}. The cruise terminals sit a little further west along the same harbor, a short drive from any of them.`,
    },
    {
      q: 'Which Cape Canaveral condos allow short-term rentals?',
      a: `Most Cape Canaveral condo communities require a minimum rental of a month or more, and several require three months. Cape Winds listings show a 1-week minimum, so short stays are allowed there.${shortRent.length ? ` Buildings where most listings show a minimum of a month or less include ${shortRent.map((r) => `${r.building.name} (${r.rentalMinimum})`).join(', ')}.` : ''} Rules change, so confirm with the association before you buy.`,
    },
    {
      q: 'What are typical HOA fees for Cape Canaveral condos?',
      a: `HOA fees vary a lot by community.${lowFee.length ? ` The lowest right now are ${lowFee.map((r) => `${r.building.name} (about $${r.feeMedian.toLocaleString('en-US')} a month)`).join(', ')}.` : ''} Oceanfront buildings often run about $550–$1,035 a month. Fees usually cover building insurance, exterior upkeep, reserves and amenities. Ask what's included, and about any special assessments: since 2022, Florida requires milestone inspections and reserve studies for condo buildings three stories or taller.`,
    },
    {
      q: 'Can you see rocket launches from Cape Canaveral condos?',
      a: 'Yes, from many of them. Solana Lake and Puerto Del Rio are known for views of rocket launches and of cruise ships leaving Port Canaveral, and launches from Cape Canaveral Space Force Station and Kennedy Space Center are visible from most of the city’s beaches and balconies.',
    },
  ];

  return (
    <div>
      <ContactBarMessage message="Hi Ryan, I'm looking at condos in Cape Canaveral. Can you help?" />
      <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 8px', maxWidth: 900 }}>
        <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
          Best Condo Buildings in Cape Canaveral, FL (2026)
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
          Cape Canaveral is a small beach city next to Port Canaveral, one of the busiest cruise ports in the world, with
          rocket launches from the Cape just to the north. Most of its homes are condos, on the ocean or the Banana
          River. Which building fits depends on your budget, the HOA fee, how close you want to be to the port, and
          whether you plan to rent it out. Here are our picks, with live prices, HOA fees and rental minimums from the
          Space Coast MLS, updated {asOf}.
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
        citySlug="cape-canaveral"
        cityName="Cape Canaveral"
        distances={TO_COVE_MI}
        distanceLabel="To the Cove (Port Canaveral)"
      />

      <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
        <p style={{ fontSize: 16, lineHeight: 1.6, margin: '0 0 28px' }}>
          See all <Link href="/cape-canaveral/condos-for-sale">Cape Canaveral condos for sale</Link>, read our{' '}
          <Link href="/florida-condo-laws">Florida condo laws guide</Link> (milestone inspections and reserve studies),
          or compare the <Link href="/best-condos-cocoa-beach">best condo buildings in Cocoa Beach</Link> next door. Want
          the rental rules, HOA budget or reserve study for a building? Call or text Ryan Pohl at{' '}
          <a href="tel:+13213507661">321-350-7661</a>.
        </p>
        <Faq items={faq} />
        <div style={{ marginTop: 32 }}>
          <RelocationGuidePromo townSlug="cape-canaveral" />
        </div>
        <MoreGuides current="/best-condos-cape-canaveral" />
      </div>
    </div>
  );
}
