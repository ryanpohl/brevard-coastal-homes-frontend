import Link from 'next/link';
import * as api from '@/lib/api';
import Faq from '@/components/Faq';
import MoreGuides from '@/components/MoreGuides';
import { ContactBarMessage } from '@/components/MobileContactBar';
import { cityListingsQueryParams } from '@/lib/constants';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * Brevard County waterfront homes (2026-12-21, per Ryan). Built because
 * "waterfront homes brevard county fl" was shown 47 times in Google the week
 * of Dec 12–18 with no page answering it. One table of every town's
 * oceanfront and riverfront homes and condos for sale, live from the MLS
 * (the same waterfront tag the town Oceanfront/Riverfront pages use), with
 * links to those pages. Kept short on purpose (Ryan: "I don't want the site
 * to be too busy with info").
 */
export const revalidate = 3600;

export const metadata = withSocialPreview({
  title: 'Waterfront Homes for Sale in Brevard County, FL (2026): Oceanfront & Riverfront by Town',
  description:
    'Every oceanfront and riverfront home and condo for sale in Brevard County, FL, town by town, with live MLS prices: Cocoa Beach, Melbourne Beach, Merritt Island, Satellite Beach, Indialantic and more.',
  alternates: { canonical: '/brevard-county-waterfront-homes' },
});

// North to south. `ocean` / `river`: the town has that waterfront page.
const TOWNS = [
  { slug: 'cape-canaveral', name: 'Cape Canaveral', ocean: true, river: true },
  { slug: 'cocoa-beach', name: 'Cocoa Beach', ocean: true, river: true },
  { slug: 'merritt-island', name: 'Merritt Island', river: true },
  { slug: 'rockledge', name: 'Rockledge', river: true },
  { slug: 'satellite-beach', name: 'Satellite Beach', ocean: true, river: true },
  { slug: 'indian-harbour-beach', name: 'Indian Harbour Beach', ocean: true, river: true },
  { slug: 'indialantic', name: 'Indialantic', ocean: true, river: true },
  { slug: 'melbourne', name: 'Melbourne', river: true },
  { slug: 'melbourne-beach', name: 'Melbourne Beach', ocean: true, river: true },
];

const k = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.?0+$/, '')}M` : `$${Math.round(n / 1e3)}K`);

async function waterStats(citySlug, waterfront, tries = 2) {
  try {
    const res = await api.getListings({ ...cityListingsQueryParams(citySlug), propertyType: 'Home,Condo', waterfront, pageSize: 200 });
    const rows = (res.results || []).filter((l) => l.price > 0);
    const homes = rows.filter((l) => l.propertyType === 'Home').length;
    const condos = rows.filter((l) => l.propertyType === 'Condo').length;
    const prices = rows.map((l) => l.price).sort((a, b) => a - b);
    return { homes, condos, total: rows.length, low: prices[0], high: prices[prices.length - 1] };
  } catch {
    // One retry: a dropped MLS request would otherwise blank the cell.
    return tries > 1 ? waterStats(citySlug, waterfront, tries - 1) : null;
  }
}

// One town at a time, so the MLS requests don't time out (see the
// best-neighborhoods pages).
async function getAllStats() {
  const out = {};
  for (const t of TOWNS) {
    out[t.slug] = {
      ocean: t.ocean ? await waterStats(t.slug, 'Oceanfront') : null,
      river: t.river ? await waterStats(t.slug, 'Riverfront') : null,
    };
  }
  return out;
}

function countText(s) {
  const parts = [];
  if (s.homes) parts.push(`${s.homes} ${s.homes === 1 ? 'home' : 'homes'}`);
  if (s.condos) parts.push(`${s.condos} ${s.condos === 1 ? 'condo' : 'condos'}`);
  return parts.join(', ');
}

function Cell({ s, href, has }) {
  if (!has) return <span style={{ color: 'var(--color-muted)' }}>—</span>;
  if (!s) return <Link href={href}>See listings</Link>;
  if (!s.total) return <span style={{ color: 'var(--color-muted)' }}>None listed now</span>;
  return (
    <>
      <Link href={href}>{countText(s)}</Link>
      <div className="aripeka-builders__specs">
        {s.low === s.high ? k(s.low) : `${k(s.low)}–${k(s.high)}`}
      </div>
    </>
  );
}

export default async function BrevardWaterfrontPage() {
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  const stats = await getAllStats();
  const sum = (key, field) => TOWNS.reduce((n, t) => n + (stats[t.slug][key]?.[field] || 0), 0);
  const oceanTotal = sum('ocean', 'total');
  const riverTotal = sum('river', 'total');
  const oceanHomes = sum('ocean', 'homes');
  const oceanCondos = sum('ocean', 'condos');
  const range = (key) => {
    const all = TOWNS.map((t) => stats[t.slug][key]).filter((s) => s?.total);
    if (!all.length) return '';
    return `${k(Math.min(...all.map((s) => s.low)))} to ${k(Math.max(...all.map((s) => s.high)))}`;
  };
  const oceanRange = range('ocean');
  const riverRange = range('river');

  const faq = [
    {
      q: 'How many waterfront homes are for sale in Brevard County, FL?',
      a: `As of ${asOf}, the Space Coast MLS has ${oceanTotal} oceanfront homes and condos for sale in Brevard County${oceanRange ? ` (${oceanRange})` : ''} and ${riverTotal} riverfront homes and condos${riverRange ? ` (${riverRange})` : ''}, counting the towns in the table on this page. The table shows each town, updated hourly.`,
    },
    {
      q: 'Which Brevard County towns have oceanfront homes?',
      a: `Only the barrier-island towns on the Atlantic: Cape Canaveral, Cocoa Beach, Satellite Beach, Indian Harbour Beach, Indialantic and Melbourne Beach. Most of the oceanfront is condos (${oceanCondos} of the ${oceanTotal} oceanfront listings right now are condos); oceanfront single-family homes are mostly in Melbourne Beach.`,
    },
    {
      q: 'Where are riverfront and canal homes in Brevard County?',
      a: 'On the Indian River Lagoon and the Banana River: Merritt Island has the most, followed by the river side of the beach towns (Cocoa Beach, Satellite Beach, Melbourne Beach and others) and the mainland riverfront in Melbourne and Rockledge. Many have docks and canal access to the river; check canal depth and bridge clearances for your boat before you buy.',
    },
    {
      q: 'Is oceanfront or riverfront cheaper in Brevard County?',
      a: 'It depends on the type. Condos on both the ocean and the river start in the low $200,000s to $300,000s. Single-family homes are where the gap shows: oceanfront homes rarely list under about $1.2 million and are few, while riverfront and canal homes start lower and there are many more to choose from. The table on this page shows current prices for each town.',
    },
  ];

  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 900 }}>
      <ContactBarMessage message="Hi Ryan, I'm looking for a waterfront home in Brevard County. Can you help?" />
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Waterfront Homes for Sale in Brevard County, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 24 }}>
        Brevard County has two kinds of waterfront. <strong>Oceanfront</strong> is on the Atlantic, in the six
        barrier-island beach towns from Cape Canaveral to Melbourne Beach, and is mostly condos.{' '}
        <strong>Riverfront</strong> is on the Indian River Lagoon and the Banana River, on Merritt Island, the
        mainland and the river side of the beach towns, with many canal homes with docks. Here is every town, with
        live prices from the Space Coast MLS, updated {asOf}.
      </p>

      <h2 style={{ fontSize: 24, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Waterfront for sale by town</h2>
      <div className="aripeka-builders__scroll" style={{ marginBottom: 12 }}>
        <table className="aripeka-builders__table">
          <thead>
            <tr>
              <th scope="col">Town</th>
              <th scope="col">Oceanfront</th>
              <th scope="col">Riverfront</th>
            </tr>
          </thead>
          <tbody>
            {TOWNS.map((t) => (
              <tr key={t.slug}>
                <th scope="row">
                  <Link href={`/${t.slug}/homes-for-sale`}>{t.name}</Link>
                </th>
                <td data-label="Oceanfront">
                  <Cell has={t.ocean} s={stats[t.slug].ocean} href={`/${t.slug}/oceanfront-listings`} />
                </td>
                <td data-label="Riverfront">
                  <Cell has={t.river} s={stats[t.slug].river} href={`/${t.slug}/riverfront-listings`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="aripeka-builders__note" style={{ marginBottom: 28 }}>
        Homes and condos for sale tagged oceanfront or riverfront in the Space Coast MLS, updated hourly. Some listings
        aren&rsquo;t tagged, so ask Ryan if you don&rsquo;t see a building or street you&rsquo;re looking for.
      </p>

      <h2 style={{ fontSize: 24, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Oceanfront or riverfront?</h2>
      <ul style={{ paddingLeft: 22, marginBottom: 28, fontSize: 16.5, lineHeight: 1.6 }}>
        <li style={{ marginBottom: 10 }}>
          <strong>Oceanfront</strong> means the beach out your door. It&rsquo;s mostly condo buildings, so you get
          the view and a pool for less than an oceanfront house, which is rare and usually over $1 million.
        </li>
        <li style={{ marginBottom: 10 }}>
          <strong>Riverfront</strong> is for boaters: docks, seawalls and canals off the Indian River and Banana River,
          calmer water and sunsets over the river, with far more single-family homes to choose from.
        </li>
        <li>
          <strong>Both</strong> are in flood zones, so flood and wind insurance matter more than inland. See our{' '}
          <Link href="/flood-insurance">flood insurance</Link> and <Link href="/hurricane-insurance">hurricane insurance</Link>{' '}
          guides, or <Link href="/custom-waterfront-homes">building a custom home on the water</Link>.
        </li>
      </ul>

      <p style={{ fontSize: 16, lineHeight: 1.6, marginBottom: 28 }}>
        Not sure which town fits you? See our <Link href="/moving-to-brevard">Moving to Brevard County guide</Link>.
        Looking for a dock, a certain canal depth or a building on the beach? Call or text Ryan Pohl at{' '}
        <a href="tel:+13213507661">321-350-7661</a>.
      </p>

      <Faq items={faq} />
      <MoreGuides current="/brevard-county-waterfront-homes" />
    </div>
  );
}
