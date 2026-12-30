import { notFound } from 'next/navigation';
import OutOfStateBuyers from '@/components/OutOfStateBuyers';
import NeighborhoodGuideStrip from '@/components/NeighborhoodGuideStrip';
import { NEIGHBORHOOD_GUIDES } from '@/lib/neighborhoodGuides';
import * as api from '@/lib/api';
import {
  cityListingsQueryParams,
  buildItemListSchema,
  CITY_LISTINGS_FAQ,
  CITY_PAGE_SEO,
  buildCityPlaceSchema,
  CITY_NEIGHBORHOOD_LINKS,
} from '@/lib/constants';
import { getMarketSnapshot, medianChangeText } from '@/lib/marketSnapshot';
import { getCityMarketReport } from '@/lib/cityMarketReport';
import { getCitySalesMonth } from '@/lib/citySalesMonth';
import CityMonthlySales from '@/components/CityMonthlySales';
import { waterfrontPriceLine } from '@/lib/waterfrontFaq';
import CityAboutSection from '@/components/CityAboutSection';
import NeighborhoodLinkRow from '@/components/NeighborhoodLinkRow';
import FilterBar from '@/components/FilterBar';
import SearchMatchAlert from '@/components/SearchMatchAlert';
import ListingResultsLayout from '@/components/ListingResultsLayout';
import HarborIslandInquiryModals from '@/components/HarborIslandInquiryModals';
import BuildingInquiryModal from '@/components/BuildingInquiryModal';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import Faq from '@/components/Faq';
import { formatPrice } from '@/lib/siteConstants';
import { listingPreviewPhoto, withSocialPreview } from '@/lib/socialPreview';
import { ContactBarMessage } from '@/components/MobileContactBar';

// Matches the reference design's "1-30 of 34 Homes" pagination — the
// backend defaults to 24 if this isn't passed. Same value as the sibling
// [propertySlug]/page.js.
const PAGE_SIZE = 30;

// Same 5-city allowlist as [propertySlug]/page.js's own
// PROPERTY_MANAGEMENT_CTA_CITY_SLUGS — kept as its own copy here rather
// than a shared import, matching this project's established "duplicate
// small page-specific logic" convention (see FavoriteButton.js/
// ListingCard.js's own duplicated favorite-toggle logic). This combined
// page always includes Condos (it shows every property type together), so
// it reuses the sibling page's same condition for showing the CTA.
const PROPERTY_MANAGEMENT_CTA_CITY_SLUGS = [
  'cocoa-beach',
  'melbourne-beach',
  'satellite-beach',
  'indian-harbour-beach',
  'indialantic',
];

// Same mainland-city exclusion as [propertySlug]/page.js's own
// CITIES_EXCLUDING_OCEANFRONT — Melbourne/Rockledge only front the Indian
// River, not the ocean, so "Oceanfront" isn't a real Waterfront option in
// either city regardless of property type.
const CITIES_EXCLUDING_OCEANFRONT = ['melbourne', 'rockledge'];

/**
 * City "Listings" page (2026-09-01, per Ryan: "make the Neighborhood, City
 * Listings, & Search Oceanfront live links ... When users click on the
 * Listings page show all the listings which include Homes, Condos, & Lots")
 * — the destination for the new "<City> Listings" header link at the top of
 * each city's Search by City dropdown entry (see Nav.js).
 *
 * Unlike the sibling app/[citySlug]/[propertySlug]/page.js (one property
 * type baked into the URL segment, e.g. /cocoa-beach/homes-for-sale), this
 * bare /{citySlug} route is entirely type-agnostic — same philosophy as
 * app/neighborhoods/[slug]/page.js, which has never baked a property type
 * into its URL and defaults to showing every type combined when no
 * ?propertyType= param narrows it. There's no backend SEO row for an "all
 * types" view (page_seo is keyed by a single propertyType per the sibling
 * page's getCitySeo/getNeighborhoodSeo calls), so this page's metadata is
 * hand-written from the city's own name rather than fetched.
 */
// Link preview card with this page's title and a current listing photo —
// see lib/socialPreview.js.
export async function generateMetadata(props) {
  const { citySlug } = await props.params;
  const [meta, photo] = await Promise.all([buildMetadata(props), listingPreviewPhoto(cityListingsQueryParams(citySlug))]);
  return withSocialPreview(meta, photo);
}

async function buildMetadata({ params }) {
  // Next.js 15 upgrade (2026-09-03) — `params`/`searchParams` became async
  // (Promises) in the App Router; await once at the top of each
  // function and leave every downstream `citySlug`/`searchParams.x`
  // reference in this file untouched, same pattern applied across every
  // dynamic route this session (see the other three page.js files with
  // this same comment).
  const { citySlug } = await params;
  // CITY_PAGE_SEO cities (2026-10-03) — hand-written title/description;
  // see that constant in lib/constants.js.
  const listingsSeo = CITY_PAGE_SEO[citySlug]?.pages.listings;
  if (listingsSeo) {
    return {
      title: listingsSeo.title,
      description: listingsSeo.description,
      keywords: listingsSeo.keywords,
      alternates: { canonical: `/${citySlug}` },
    };
  }
  try {
    const { city } = await api.getCity(citySlug);
    return {
      // Shortened (2026-09-24, per Ryan, pointing at the SEO audit doc's
      // "Shorten bare-city 'Listings' page titles" finding) — the previous
      // title ran 82–97 characters across all 10 cities (e.g. Indian
      // Harbour Beach's own 97-char version), well past the ~50–60
      // character point Google typically truncates a result's title at,
      // cutting off mid-word in search results ("...Homes, Condos & Land
      // For Sale | Brevard C" for Cocoa Beach). This form tops out at 57
      // characters for the longest city name (Indian Harbour Beach) and
      // as low as 42 for the shortest (Viera) — every city fits inside a
      // typical SERP without truncation. "Real Estate" still communicates
      // this page's all-property-types scope (homes, condos, and land
      // combined) in one word the way the old title spelled out in three,
      // matching this page's own meta description just below.
      title: `${city.name} Real Estate | Brevard Coastal Homes`,
      description: `Browse every available listing in ${city.name}, FL in one place — single-family homes, condos, and land, updated from the MLS.`,
      alternates: { canonical: `/${citySlug}` },
    };
  } catch {
    return {};
  }
}

export default async function CityAllListingsPage({ params, searchParams: searchParamsPromise }) {
  // Next.js 15 upgrade (2026-09-03) — see generateMetadata's identical
  // comment above. Awaiting into the same `searchParams` name here keeps
  // every `searchParams.x` reference below unchanged.
  const { citySlug } = await params;
  const searchParams = await searchParamsPromise;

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

  // No query param narrows this down to one or two specific types (unlike
  // the sibling page, which always starts from one URL-segment-derived
  // type) — defaults to all three, same "no propertyType param = every
  // type" rule app/neighborhoods/[slug]/page.js already uses for its own
  // bare URL. A visitor can still narrow via the Property Type filter
  // below, which sets this same query param.
  const effectivePropertyTypes = searchParams.propertyType
    ? searchParams.propertyType.split(',')
    : ['Home', 'Condo', 'Land'];

  const page = Number(searchParams.page) || 1;

  let results = [];
  let total = 0;
  let totalPages = 1;
  try {
    const data = await api.getListings({
      // See cityListingsQueryParams's comment (lib/constants.js) — plain
      // `{ city: citySlug }` for every city except Viera West, whose real
      // MLS `city` field is never "Viera West".
      ...cityListingsQueryParams(citySlug),
      propertyType: effectivePropertyTypes,
      priceMin: searchParams.priceMin,
      priceMax: searchParams.priceMax,
      beds: searchParams.beds,
      baths: searchParams.baths,
      waterfront: searchParams.waterfront,
      // "55+ Communities" (2026-08-14) — only ever set from Viera West's
      // own filter control (see show55Filter below); forwarded
      // unconditionally like the sibling page does, since the backend's
      // buildWhereClause only applies a clause when it's 'exclude'/'only'.
      seniorCommunity: searchParams.seniorCommunity,
      sort: searchParams.sort,
      page,
      pageSize: PAGE_SIZE,
      // Pending + Sold-in-last-30-days listings too (2026-10-04, per Ryan),
      // shown after Active ones with a PENDING/SOLD badge.
      includeRecent: 1,
    });
    results = data.results || [];
    total = data.total ?? results.length;
    totalPages = data.totalPages || 1;
  } catch {
    // Backend unreachable or no matches — render an empty grid rather than crashing.
  }

  const excludeWaterfrontOptions = CITIES_EXCLUDING_OCEANFRONT.includes(citySlug) ? ['Oceanfront'] : undefined;

  // "55+ Communities" filter (2026-08-14, per Ryan) — Viera West only, same
  // city gate as the sibling page's own show55Filter (this combined page
  // always includes Homes/Condos, so there's no propertyType !== 'Land'
  // guard needed the way the sibling page has for its single-type routes).
  const show55Filter = citySlug === 'viera-west';

  // This combined page always includes both Condos and Land, so both of
  // the sibling page's single-type CTAs can apply here at once —
  // extraActions accepts any node, including a fragment with both buttons
  // (see FilterBar.js's `{extraActions}`).
  const showPropertyManagementCTA = PROPERTY_MANAGEMENT_CTA_CITY_SLUGS.includes(citySlug);

  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  // Real per-listing coordinates come from the Spark MLS sync (null until
  // then); the map center falls back to the city's own coordinate so it's
  // always centered on the right place even with zero pins to show yet.
  const mapCenter = city.latitude != null && city.longitude != null ? { lat: city.latitude, lng: city.longitude } : null;

  // ItemList structured data (2026-09-24, per Ryan: "Lets do this next" —
  // SEO audit doc's "Wire the backend's existing ItemList schema into
  // city/neighborhood listing pages" row; see buildItemListSchema's own
  // comment in lib/constants.js for the full reasoning). This page has no
  // backend SEO row to begin with (see generateMetadata's own comment
  // above — an "all types combined" view has no single-propertyType
  // page_seo row to fetch), so there's no existing BreadcrumbList jsonLd
  // here to merge with — this ItemList is the page's only structured data.
  // CITY_PAGE_SEO cities (2026-10-03) — page-specific H1/intro, an About
  // section with a live market snapshot, and town structured data; see
  // CITY_PAGE_SEO in lib/constants.js.
  const citySeo = CITY_PAGE_SEO[citySlug];
  const listingsSeo = citySeo?.pages.listings;
  const pageHeading = listingsSeo?.h1 || `${city.name} Listings — Homes, Condos & Land For Sale, FL`;
  const snapshot = listingsSeo
    ? await getMarketSnapshot({ ...cityListingsQueryParams(citySlug), propertyType: ['Home', 'Condo', 'Land'] })
    : null;
  const itemListSchema = buildItemListSchema({
    pageTitle: pageHeading,
    path: `/${citySlug}`,
    listings: results,
    total,
    pageStart: rangeStart,
  });

  // Collapsed FAQ (2026-09-24, per Ryan: "Move on to the next item" — SEO
  // audit doc's "Add FAQ schema + Q&A content to neighborhood pages and
  // bare city 'Listings' pages" row). Reuses the exact same
  // CITY_LISTINGS_FAQ content the sibling per-property-type pages
  // (app/[citySlug]/[propertySlug]/page.js) and each city's Area Guide
  // page already show — no new Q&A content to write. Only populated for
  // the cities CITY_LISTINGS_FAQ has content for today; Faq.js renders
  // nothing when items is undefined, so this is a no-op elsewhere.
  // Live price and pace answers (2026-11-05, per Ryan: Google's AI answer
  // for Melbourne Beach quoted Zillow's averages and days on market). Asking
  // prices from today's listings, sold numbers from the last 12 months of
  // Space Coast MLS sales; both update on their own.
  const cityParams = cityListingsQueryParams(citySlug);
  const [homeAsk, condoAsk, homeSold, homeReport, waterLine, salesMonth] = await Promise.all([
    getMarketSnapshot({ ...cityParams, propertyType: 'Home' }),
    getMarketSnapshot({ ...cityParams, propertyType: 'Condo' }),
    api.getSoldStats({ ...cityParams, propertyType: 'Home', includePrior: 1 }).catch(() => null),
    // Per-neighborhood 12-month sold prices, for "What are the neighborhoods?".
    getCityMarketReport({ citySlug, cityFilter: cityParams, propertyType: 'Home' }),
    waterfrontPriceLine({ citySlug, cityName: city.name }).catch(() => ''),
    getCitySalesMonth(cityParams),
  ]);
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  const liveFaqItems = [];
  const plural = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
  if (homeAsk?.count > 0 && homeAsk.median != null) {
    const parts = [
      `As of ${asOf}, ${plural(homeAsk.count, 'single-family home is', 'single-family homes are')} for sale in ${city.name}, with a median asking price of ${formatPrice(homeAsk.median)}` +
        (homeAsk.low != null && homeAsk.high != null && homeAsk.low !== homeAsk.high ? ` (from ${formatPrice(homeAsk.low)} to ${formatPrice(homeAsk.high)}).` : '.'),
    ];
    if (condoAsk?.count > 0 && condoAsk.median != null) {
      parts.push(`${plural(condoAsk.count, 'condo is', 'condos are')} listed, with a median asking price of ${formatPrice(condoAsk.median)}.`);
    }
    if (homeSold?.count >= 5 && homeSold.medianPrice) {
      parts.push(`Over the last 12 months, single-family homes in ${city.name} sold for a median of ${formatPrice(homeSold.medianPrice)}${medianChangeText(homeSold)}.`);
    }
    if (waterLine) parts.push(waterLine);
    parts.push('Prices update hourly from the Space Coast MLS.');
    liveFaqItems.push({ q: `How much do homes cost in ${city.name}?`, a: parts.join(' ') });
  }
  if (homeSold?.count >= 5 && homeSold.medianDaysOnMarket != null) {
    liveFaqItems.push({
      q: `How fast are homes selling in ${city.name}?`,
      a:
        `Over the last 12 months, ${plural(homeSold.count, 'single-family home', 'single-family homes')} sold in ${city.name}, ` +
        `with a median of ${homeSold.medianDaysOnMarket} days on market` +
        (homeSold.medianSaleToListPct ? `, selling for a median of ${homeSold.medianSaleToListPct}% of their asking price` : '') +
        '. Based on Space Coast MLS sales.',
    });
  }
  const hoods = (homeReport?.neighborhoods || []).filter((n) => n.stats?.count >= 3 && n.stats.medianPrice).slice(0, 10);
  if (hoods.length >= 3) {
    liveFaqItems.push({
      q: `What are the neighborhoods in ${city.name}?`,
      a:
        `${city.name} neighborhoods with their median single-family sold price over the last 12 months: ` +
        hoods.map((n) => `${n.label} (${formatPrice(n.stats.medianPrice)})`).join(', ') +
        `. Each has its own page on this site with homes for sale and recent sales.`,
    });
  }
  const listingsFaqItems = CITY_LISTINGS_FAQ[citySlug] || liveFaqItems.length
    ? [...liveFaqItems, ...(CITY_LISTINGS_FAQ[citySlug] || [])]
    : undefined;
  const pageJsonLd = [
    ...(itemListSchema ? [itemListSchema] : []),
    ...(listingsSeo ? buildCityPlaceSchema(citySlug, { latitude: city.latitude, longitude: city.longitude }) : []),
  ];

  return (
    <div>
      {/* Page-specific starter text for the phone Text bar (2026-12-07, per Ryan: make reaching out as easy as possible). */}
      {city?.name && <ContactBarMessage message={`Hi Ryan, I'm looking at homes in ${city.name}. Can you help?`} />}
      {pageJsonLd.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }} />
      )}
      <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 0' }}>
        <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 8, fontFamily: 'var(--font-inter-tight)' }}>
          {pageHeading}
        </h1>
        {/* Intro copy (2026-09-16, per Ryan, pasting the same "Search by
            City" dropdown screenshot that names this page — "Cocoa Beach
            Listings," "Indialantic Listings," etc. — from Nav.js): "Can you
            do it for these pages too. Just use properties in the place of
            homes, condos, & lots. Do it on all the city main pages." — same
            template already added to the sibling single-type page
            (app/[citySlug]/[propertySlug]/page.js's CITY_PAGE_TYPE_NOUN/
            CITY_PAGE_SEARCH_NOUN comment has the original request), but
            since this page always shows Homes + Condos + Land together
            (see effectivePropertyTypes above defaulting to all three),
            there's no single propertyType to pick a noun from — "properties"/
            "property" is hardcoded here instead of a per-type map, exactly
            matching Ryan's own substitution instruction. Uses this page's
            already-fetched city.name so it works correctly across every
            city with no hardcoded city list, same mechanism as the sibling
            page. "Contact Us Today" bold + underlined + a live link via
            ContactUsTrigger.js, identical <strong><ContactUsTrigger>
            pattern used everywhere else this copy has been added. */}
        <div style={{ marginBottom: 12 }}>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
            {listingsSeo?.intro || (
              <>
                Discover properties for sale in {city.name}, Florida, and let us make your property search easier.
                We&rsquo;ll help you compare properties, arrange private showings, negotiate with sellers, and guide
                you through every step from your initial search to closing.
              </>
            )}
          </p>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
            Start your {city.name} property search today.{' '}
            <strong>
              <ContactUsTrigger>Contact Us Today</ContactUsTrigger>
            </strong>{' '}
            to get started.
          </p>
        </div>
        <NeighborhoodLinkRow cityName={city.name} links={CITY_NEIGHBORHOOD_LINKS[citySlug]} />
        {/* Town guide near the top (2026-11-13), for towns that have one. */}
        {NEIGHBORHOOD_GUIDES[citySlug] && <NeighborhoodGuideStrip
            slug={citySlug}
            label={`${city.name} homes & condos`}
            filter={{ ...cityParams, propertyType: 'Home,Condo' }}
          />}
        <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 12 }}>
          {total} result{total === 1 ? '' : 's'}
        </p>
      </div>

      <FilterBar
        waterfrontFlags={city.filters}
        showZoning
        excludeWaterfrontOptions={excludeWaterfrontOptions}
        show55Filter={show55Filter}
        extraActions={
          <>
            {showPropertyManagementCTA && <HarborIslandInquiryModals areaLabel={city.name} />}
            <BuildingInquiryModal />
          </>
        }
      />

      <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px' }}>
        {/* "Email me new homes that match this search" (2026-11-15) — only once the visitor filters. */}
        {['priceMin', 'priceMax', 'beds', 'baths', 'waterfront'].some((k) => searchParams[k]) && (
          <SearchMatchAlert
            place={city.name}
            filter={{
              ...cityListingsQueryParams(citySlug),
              propertyType: effectivePropertyTypes,
              priceMin: searchParams.priceMin,
              priceMax: searchParams.priceMax,
              beds: searchParams.beds,
              baths: searchParams.baths,
              waterfront: searchParams.waterfront,
              seniorCommunity: searchParams.seniorCommunity,
            }}
          />
        )}
        <ListingResultsLayout
          mapCenter={mapCenter}
          results={results}
          resultsLabel={total === 0 ? '0 results' : `${rangeStart}-${rangeEnd} of ${total} Listings`}
          page={page}
          totalPages={totalPages}
        />
        {/* Out-of-state buyers: video tour + free relocation guide (2026-11-02). */}
        <OutOfStateBuyers townSlug={citySlug} />
      </div>

      <CityMonthlySales cityName={city.name} sales={salesMonth} />

      {listingsSeo && (
        <CityAboutSection config={citySeo} page={listingsSeo} currentPath={`/${citySlug}`} snapshot={snapshot} />
      )}

      {/* Collapsed FAQ (2026-09-24, per Ryan — see listingsFaqItems above).
          Placed after the listing grid/pagination, same "below the
          listings" spot the sibling property-type page already uses. */}
      {listingsFaqItems && (
        <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
          <Faq items={listingsFaqItems} />
        </div>
      )}
    </div>
  );
}
