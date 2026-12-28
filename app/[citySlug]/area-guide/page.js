import { medianOf } from '@/lib/median';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import * as api from '@/lib/api';
import {
  CITY_AREA_GUIDE_SLUGS,
  CITY_AREA_GUIDE_CONTENT,
  CITY_LISTINGS_FAQ,
  formatPrice,
  cityListingsQueryParams,
} from '@/lib/constants';
import Faq from '@/components/Faq';
import ReviewedBy from '@/components/ReviewedBy';
import RyansTake from '@/components/RyansTake';
import { MOVING_TO } from '@/lib/movingTo';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { TownNeighborhoodsCompared, VIERA_NEIGHBORHOODS, VIERA_WEST_NEIGHBORHOODS } from '@/components/MerrittIslandNeighborhoods';
import { listingPreviewPhoto, withSocialPreview } from '@/lib/socialPreview';

// Built on first visit, then served from cache and refreshed in the background
// (2026-12-28): Viera's live neighborhood table makes about 20 MLS requests.
export function generateStaticParams() {
  return [];
}

// Viera's guide compares a short list from both sides of I-95; the full
// tables are on /best-neighborhoods-viera.
const VIERA_GUIDE_KEYS = ['adelaide', 'aripeka', 'summer-lakes', 'laurasia', 'del-webb-viera', 'heritage-isle', 'bridgewater-at-viera', 'pangea-park', 'arrivas-village', 'baytree', 'grand-haven', 'suntree'];
const VIERA_GUIDE_NEIGHBORHOODS = [...VIERA_WEST_NEIGHBORHOODS, ...VIERA_NEIGHBORHOODS].filter((n) => VIERA_GUIDE_KEYS.includes(n.key));

/**
 * City "Area Guide" page (2026-09-24, per Ryan — see CITY_AREA_GUIDE_SLUGS/
 * CITY_AREA_GUIDE_CONTENT/CITY_LISTINGS_FAQ in lib/constants.js for the
 * full backstory and rollout plan). This is the in-depth counterpart to
 * the clean, minimal Homes/Condos/Land listings pages
 * (app/[citySlug]/[propertySlug]/page.js) — schools, flood zones, HOA
 * fees, a live market snapshot, neighborhoods, and FAQs live here instead
 * of on the listings page itself, which links to this page rather than
 * carrying all of it directly. Piloting with Melbourne Beach only; a
 * citySlug not in CITY_AREA_GUIDE_SLUGS 404s rather than rendering an
 * empty page.
 *
 * A static route segment ("area-guide") under the dynamic [citySlug]
 * segment, sibling to [propertySlug] — Next.js matches the literal
 * segment first, so this never collides with the [propertySlug] catch-all
 * that handles homes-for-sale/condos-for-sale/etc.
 */
// Link preview card with this page's title and a current listing photo —
// see lib/socialPreview.js.
export async function generateMetadata(props) {
  const { citySlug } = await props.params;
  const [meta, photo] = await Promise.all([buildMetadata(props), listingPreviewPhoto(cityListingsQueryParams(citySlug))]);
  return withSocialPreview(meta, photo);
}

async function buildMetadata({ params }) {
  const { citySlug } = await params;
  if (!CITY_AREA_GUIDE_SLUGS.includes(citySlug)) return {};
  try {
    const { city } = await api.getCity(citySlug);
    return {
      // Shortened 2026-09-25 (per the SEO audit's Titles & meta descriptions
      // table — flagged as running 84-88+ chars, past the ~60-char point
      // Google truncates at in results) — dropped ", FL" and the itemized
      // "Schools, Flood Zones & HOA Fees" list from the <title> itself
      // (that detail still lives in the description below, so it's not
      // lost from the search snippet, just out of the truncation-prone
      // blue link) and matched the "${name} Real Estate | Brevard Coastal
      // Homes" pattern already used by the sibling bare-city Listings page
      // (app/[citySlug]/page.js) for consistency. Longest city name (Indian
      // Harbour Beach) comes to 55 chars this way — comfortably under the
      // limit for every one of the 10 cities in CITY_AREA_GUIDE_SLUGS.
      // "Moving to" title where the page has that section (2026-12-11).
      title: MOVING_TO[citySlug]?.title ? { absolute: MOVING_TO[citySlug].title } : MOVING_TO[citySlug]
        ? `Moving to ${city.name}, FL (2026): Area Guide | Brevard Coastal Homes`
        : `${city.name} Area Guide | Brevard Coastal Homes`,
      description: MOVING_TO[citySlug]?.description ? MOVING_TO[citySlug].description : MOVING_TO[citySlug]
        ? `Moving to ${city.name}, FL? Pros and cons, what homes cost (live from the MLS), shopping, commutes, schools, flood zones and HOA fees.`
        : `What to know before buying in ${city.name}, FL: schools, flood zones, HOA fees, current market stats, and neighborhoods.`,
      alternates: { canonical: `/${citySlug}/area-guide` },
    };
  } catch {
    return {};
  }
}

// Same shape as buildListingCountPrefix in the sibling [propertySlug]
// page, but returns count + median price for a compact "Market Snapshot"
// stat row instead of a single count used in a sentence. Pages through
// results (pageSize 100, capped at 8 pages / 800 listings — Melbourne
// alone has about 400) rather than trusting a single-page `total`, since
// the median needs every price, not just a count. lib/api.js's getListings
// already strips known rental/commercial data-quality artifacts from each
// page before this ever sees them (see its isDataQualityArtifact), so no
// separate filtering is needed here.
async function getMarketSnapshot(citySlug, propertyType) {
  let page = 1;
  let totalPages = 1;
  let results = [];
  try {
    do {
      // See cityListingsQueryParams's comment (lib/constants.js) — needed
      // here too, since this function is exactly what surfaced Viera
      // West's "0 results" bug in the first place (an empty Market
      // Snapshot on its own Area Guide page).
      const data = await api.getListings({ ...cityListingsQueryParams(citySlug), propertyType, page, pageSize: 100 });
      results = results.concat(data.results || []);
      totalPages = Math.min(data.totalPages || 1, 8);
      page += 1;
    } while (page <= totalPages);
  } catch {
    return { count: 0, median: null };
  }
  const prices = results.map((l) => l.price).filter((p) => typeof p === 'number').sort((a, b) => a - b);
  const median = medianOf(prices);
  return { count: results.length, median };
}

// Single-family homes sold in the last 12 months, for the Moving section's
// cost answer. Null unless every sale fits in the pages read.
async function getSoldHomes(citySlug) {
  try {
    let page = 1;
    let totalPages = 1;
    let results = [];
    let allPages = true;
    do {
      const data = await api.getListings({ ...cityListingsQueryParams(citySlug), propertyType: 'Home', status: 'Sold', closedWithinDays: 365, page, pageSize: 100 });
      results = results.concat(data.results || []);
      // getListings drops a few bad records, so compare pages, not counts.
      allPages = (data.totalPages || 1) <= 3;
      totalPages = Math.min(data.totalPages || 1, 3);
      page += 1;
    } while (page <= totalPages);
    if (!allPages) return null;
    const prices = results.map((l) => l.closePrice ?? l.price).filter((p) => typeof p === 'number' && p > 0).sort((a, b) => a - b);
    if (!prices.length) return null;
    const n = prices.length;
    const median = n % 2 ? prices[(n - 1) / 2] : Math.round((prices[n / 2 - 1] + prices[n / 2]) / 2);
    return { count: n, median };
  } catch {
    return null;
  }
}

export default async function AreaGuidePage({ params }) {
  const { citySlug } = await params;
  if (!CITY_AREA_GUIDE_SLUGS.includes(citySlug)) notFound();

  const base = CITY_AREA_GUIDE_CONTENT[citySlug];
  if (!base) notFound();
  const { intro, lifestyle, schools, hoa } = MOVING_TO[citySlug] || {};
  const content = { ...base, ...(intro ? { intro, lifestyle, schools, hoa } : {}) };

  let city;
  try {
    ({ city } = await api.getCity(citySlug));
  } catch (err) {
    // Only a real "not found" from the API is a 404; a timeout or server
    // hiccup throws so the page errors (and Google retries) instead of
    // being recorded as a missing page.
    if ([404, 410].includes(err?.status)) notFound();
    throw err;
  }

  const [homes, condos, land] = await Promise.all([
    getMarketSnapshot(citySlug, 'Home'),
    getMarketSnapshot(citySlug, 'Condo'),
    getMarketSnapshot(citySlug, 'Land'),
  ]);

  const moving = MOVING_TO[citySlug];
  // Viera's guide covers Viera West too (2026-12-28).
  const isViera = citySlug === 'viera';
  const [westHomes, westCondos, westLand] = isViera
    ? await Promise.all(['Home', 'Condo', 'Land'].map((t) => getMarketSnapshot('viera-west', t)))
    : [];
  const west = isViera ? { homes: westHomes, condos: westCondos, land: westLand } : null;
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  const neighborhoodTable = isViera
    ? await TownNeighborhoodsCompared({
        cityName: 'Viera',
        list: VIERA_GUIDE_NEIGHBORHOODS,
        asOf,
        showWater: false,
        heading: 'Viera Neighborhoods and Prices',
        lead: (
          <>
            A dozen of the best-known neighborhoods in and next to Viera, on both sides of I-95. See{' '}
            <Link href="/best-neighborhoods-viera">our picks and the full list of Viera neighborhoods</Link>.
          </>
        ),
      })
    : null;
  const soldHomes = moving && !isViera ? await getSoldHomes(citySlug) : null;
  const movingItems = moving ? moving.items({ homes, condos, land, soldHomes, west }) : [];
  // The town FAQ's own "good place to live" question would repeat the
  // Moving section's first one.
  const movingQs = new Set(movingItems.map((i) => i.q));
  const faqItems = (CITY_LISTINGS_FAQ[citySlug] || []).filter((i) => !movingQs.has(i.q));

  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
      {/* Back-to-listings link (2026-09-27, per Ryan: "make the 'View
          Laurasia Homes for Sale' link larger & make it stand out" —
          applied to every city AND neighborhood Area Guide page, both
          sharing this same template). Was a plain 15px underlined text
          link, easy to miss above the H1 — restyled as a pill/chip
          (card-style background + border, matching the site's existing
          .card treatment) with a larger, bolder label so it reads as a
          clear "go back to the listings" affordance rather than
          incidental text. */}
      <p style={{ marginBottom: 24 }}>
        <Link
          href={`/${citySlug}/homes-for-sale`}
          className="card"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 17,
            fontWeight: 700,
            color: '#000',
            textDecoration: 'none',
            padding: '10px 20px',
            borderRadius: 999,
          }}
        >
          ← View {city.name} Homes For Sale
        </Link>
      </p>

      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        {moving?.h1 ? moving.h1 : moving ? `Moving to ${city.name}, FL: Area Guide` : `${city.name}, FL Area Guide`}
      </h1>
      <ReviewedBy path={`/${citySlug}/area-guide`} name={moving?.h1 || `${city.name}, FL Area Guide`} />
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 36 }}>
        {content.intro}
      </p>

      <GuideSection title="Lifestyle & Character" text={content.lifestyle} />
      <RyansTake slug={`eat-${citySlug}`} />
      <GuideSection title="Schools" text={content.schools} />
      <GuideSection title="Flood Zones & Insurance" text={content.floodZones} />
      {/* Cross-link to the full Flood Insurance guide (2026-09-25, per
          Ryan) — right under the per-city flood blurb above, since a buyer
          reading about THIS city's flood zones is exactly who wants the
          fuller guide next. Gated on content.floodZones so it never shows
          up under an empty section (matches GuideSection's own text-gating
          below). */}
      {content.floodZones && (
        <p style={{ fontSize: 14, marginTop: -20, marginBottom: 28 }}>
          <Link href="/flood-insurance" style={{ color: '#000', textDecoration: 'underline' }}>
            Read our full flood insurance guide →
          </Link>
        </p>
      )}
      <GuideSection title="HOA & Community Fees" text={content.hoa} />
      <RyansTake slug={`buy-${citySlug}`} />

      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 22, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>Market Snapshot</h2>
        {west && <h3 style={{ fontSize: 16, margin: '0 0 8px' }}>Viera (east of I-95)</h3>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          <StatTile label="Homes For Sale" count={homes.count} median={homes.median} href={`/${citySlug}/homes-for-sale`} />
          <StatTile label="Condos For Sale" count={condos.count} median={condos.median} href={`/${citySlug}/condos-for-sale`} />
          <StatTile label="Land For Sale" count={land.count} median={land.median} href={`/${citySlug}/land-for-sale`} />
        </div>
        {west && (
          <>
            <h3 style={{ fontSize: 16, margin: '18px 0 8px' }}>Viera West</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
              <StatTile label="Homes For Sale" count={west.homes.count} median={west.homes.median} href="/viera-west/homes-for-sale" />
              <StatTile label="Condos For Sale" count={west.condos.count} median={west.condos.median} href="/viera-west/condos-for-sale" />
              <StatTile label="Land For Sale" count={west.land.count} median={west.land.median} href="/viera-west/land-for-sale" />
            </div>
          </>
        )}
        <p style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 8 }}>
          Live counts and median list prices, updated continuously from the MLS.
        </p>
      </section>

      {moving && (
        <section style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 22, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>{moving.heading}</h2>
          {/* Tap-to-open like the site's other FAQs (2026-12-11, per Ryan:
              keep the page from getting too busy). The answers stay in
              the HTML and in the FAQPage schema. */}
          <div>
            {movingItems.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {neighborhoodTable && <div style={{ marginBottom: 36 }}>{neighborhoodTable}</div>}
      {!neighborhoodTable && content.neighborhoods && content.neighborhoods.length > 0 && (
        <section style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 22, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
            Neighborhoods in {city.name}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {content.neighborhoods.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="card"
                style={{ display: 'block', padding: '14px 16px', color: 'inherit', textDecoration: 'none' }}
              >
                <div style={{ fontFamily: 'var(--font-inter-tight)', fontWeight: 600, marginBottom: 2 }}>{n.name} →</div>
                <div style={{ fontSize: 14, color: 'var(--color-muted-dark)' }}>{n.blurb}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {(faqItems.length > 0 || movingItems.length > 0) && (
        <section style={{ marginBottom: 36 }}>
          <Faq items={faqItems} schemaExtra={movingItems} heading={`Frequently Asked Questions About ${city.name}`} />
        </section>
      )}

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Ready to start your search?</p>
        <p style={{ fontSize: 15 }}>
          <Link href={`/${citySlug}/homes-for-sale`} style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
            View {city.name} Homes For Sale →
          </Link>
        </p>
        <p style={{ fontSize: 15, marginTop: 10 }}>
          Have a question first?{' '}
          <strong>
            <ContactUsTrigger>Contact Us</ContactUsTrigger>
          </strong>
        </p>
      </div>
    </div>
  );
}

function GuideSection({ title, text }) {
  if (!text) return null;
  return (
    <section style={{ marginBottom: 28 }}>
      <h2 style={{ fontSize: 22, marginBottom: 8, fontFamily: 'var(--font-inter-tight)' }}>{title}</h2>
      <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>{text}</p>
    </section>
  );
}

function StatTile({ label, count, median, href }) {
  return (
    <Link href={href} className="card" style={{ display: 'block', padding: '14px 12px', color: 'inherit', textDecoration: 'none' }}>
      <div style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-inter-tight)' }}>{count}</div>
      {median != null && (
        <div style={{ fontSize: 13, color: 'var(--color-muted-dark)', marginTop: 2 }}>Median {formatPrice(median)}</div>
      )}
    </Link>
  );
}
