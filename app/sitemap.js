import * as api from '@/lib/api';
import { CONDO_BUILDINGS } from '@/lib/condoBuildings';
import {
  COMMUNITY_PHOTOS,
  CITY_PAGE_SEO,
  PROPERTY_TYPE_TO_SLUG,
  OCEANFRONT_PROPERTY_TYPE_TO_SLUG,
  OCEANFRONT_CITY_SLUGS,
  OCEANFRONT_LISTINGS_SLUG,
  RIVERFRONT_CITY_SLUGS,
  RIVERFRONT_LISTINGS_SLUG,
  VIERA_BUILDERS_SUB_COMMUNITIES,
  NEIGHBORHOOD_AREA_GUIDE_CONTENT,
  NEIGHBORHOOD_LANDING_PAGES, CITY_AREA_GUIDE_SLUGS, WATER_LAND_PAGES } from '@/lib/constants';
import { MARKET_REPORTS } from '@/lib/marketReports';
import { REALTOR_PAGES } from '@/lib/realtorPages';
import { OPEN_HOUSE_CITIES, openHousePath } from '@/lib/openHousePages';
import { COMPARISONS, comparisonPath } from '@/lib/comparisons';
import { PAGE_UPDATED, hasDailyListings } from '@/lib/pageUpdates';

// Native Next.js sitemap.xml (2026-09-11, SEO audit finding: brevardcoastalhomes.com/sitemap.xml
// 404s). Same root cause as robots.js's comment: the backend DOES generate a real sitemap
// (seo.controller.js's sitemapXml), but it's mounted on the backend's own domain and, more
// importantly, the live backend deploy (listings-api-deploy-v13.zip, uploaded 2026-09-10) predates
// the GitHub commit that added that route at all — confirmed by comparing the live /api/health
// response (no `deployMarker` field) against GitHub main's server.js (which has one). Rather than
// wait on a backend redeploy — a manually-zip-uploaded deploy this session hasn't done before, and
// one that touches the same live process serving listings/auth/favorites — this generates the
// sitemap natively in the frontend via Next.js's app/sitemap.js convention, with no backend
// dependency for the route to exist at all (it still calls the backend's existing, working
// /api/cities, /api/neighborhoods, and /api/listings endpoints for the actual URL list).
const SITE_URL = 'https://brevardcoastalhomes.com';

// Cached for an hour (App Router route-segment convention) rather than
// regenerated on every crawler hit — this walks every listing page-by-page
// below, which isn't free, and listings don't change fast enough to need it
// live.
export const revalidate = 3600;

// Safety cap, not a real expected ceiling — the MLS Feed Data Quality Report
// (2026-09-10) counted ~2,207 usable listings site-wide, so 20 pages of 200
// (4,000) leaves comfortable headroom without risking an unbounded fetch loop
// if the backend's pagination ever misbehaves.
const LISTING_PAGE_SIZE = 200;
const MAX_LISTING_PAGES = 20;

// Image sitemap URLs (2026-10-18, per Ryan: get the site's photos into
// Google Images). Next writes <image:loc> values as-is, so escape them.
function sitemapImage(url) {
  return String(url).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
const LISTING_SITEMAP_PHOTOS = 3;

async function getAllListingIds() {
  const ids = [];
  let page = 1;
  try {
    // eslint-disable-next-line no-constant-condition
    while (page <= MAX_LISTING_PAGES) {
      const data = await api.getListings({ page, pageSize: LISTING_PAGE_SIZE });
      const results = (data && data.results) || [];
      if (!results.length) break;
      results.forEach((listing) => ids.push({ id: listing.id, photos: listing.photos || [] }));
      const totalPages = data.totalPages || 1;
      if (page >= totalPages) break;
      page += 1;
    }
  } catch {
    // Backend unreachable — the sitemap still returns every static/city/
    // neighborhood URL below, just without individual listing pages this run.
  }
  return ids;
}

export default async function sitemap() {
  let cities = [];
  let neighborhoods = [];
  try {
    [{ cities }, { neighborhoods }] = await Promise.all([api.getCities(), api.getNeighborhoods()]);
  } catch {
    // Backend unreachable at build/request time — fall back to the static entries below.
  }

  const now = new Date();
  const entries = [
    { url: SITE_URL, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/looking-to-sell`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // "What's My Home Worth" lead-capture page (2026-10-02, per Ryan) — see
    // app/home-value/page.js. Same priority tier as /looking-to-sell — both
    // are static lead-capture pages, not listing pages.
    { url: `${SITE_URL}/home-value`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.1 },
    // About / agent bio page (2026-09-25, per Ryan) — see app/about/page.js.
    // Same priority tier as Looking to Sell — both are informational,
    // non-listing static pages that link from every page's nav/footer.
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Down Payment Assistance guide (2026-09-25, per Ryan) — the site's
    // first evergreen guide page, see app/down-payment-assistance/page.js.
    // Priority in line with /looking-to-sell — both are informational,
    // non-listing static pages.
    { url: `${SITE_URL}/down-payment-assistance`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Flood Insurance guide (2026-09-25, per Ryan) — second evergreen
    // guide page, see app/flood-insurance/page.js. Same priority as the
    // down payment guide.
    { url: `${SITE_URL}/flood-insurance`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Out-of-state and second-home buyer guides (2026-12-23, per Ryan).
    { url: `${SITE_URL}/buying-a-home-in-brevard-from-out-of-state`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/buying-a-second-home-in-brevard`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/hoa-fees-brevard`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/best-neighborhoods-brevard-county`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/westin-cocoa-beach`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/brevard-schools-by-town`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/cost-of-living-brevard`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Monthly Brevard County market report (2026-10-07) — see lib/marketReports.js.
    { url: `${SITE_URL}/market-report`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    ...MARKET_REPORTS.slice(1).map((r) => ({ url: `${SITE_URL}/market-report/${r.slug}`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 })),
    // Hurricane Insurance guide (2026-09-25, per Ryan) — third evergreen
    // guide page, see app/hurricane-insurance/page.js. Same priority tier
    // as the other two guides.
    { url: `${SITE_URL}/hurricane-insurance`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Property Taxes & Homestead Exemption guide (2026-09-25, per Ryan) —
    // fourth evergreen guide page, see app/property-taxes/page.js. Same
    // priority tier as the other three guides.
    { url: `${SITE_URL}/property-taxes`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Florida closing costs and condo laws guides (2026-11-30, per Ryan).
    { url: `${SITE_URL}/florida-closing-costs`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/florida-condo-laws`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/best-neighborhoods-melbourne-beach`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/best-neighborhoods-viera`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/best-neighborhoods-melbourne`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/best-neighborhoods-merritt-island`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/best-neighborhoods-satellite-beach`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/best-neighborhoods-cocoa-beach`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/best-neighborhoods-indialantic`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/best-neighborhoods-indian-harbour-beach`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    // Brevard County waterfront homes by town (2026-12-21).
    { url: `${SITE_URL}/brevard-county-waterfront-homes`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${SITE_URL}/best-condos-cocoa-beach`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/best-condos-cape-canaveral`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    // Moving to Brevard County relocation guide (2026-09-25, per Ryan) —
    // fifth evergreen guide page, see app/moving-to-brevard/page.js. Same
    // priority tier as the other guides.
    { url: `${SITE_URL}/moving-to-brevard`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    // Free relocation guide landing page (2026-10-11), see app/brevard-relocation-guide.
    { url: `${SITE_URL}/brevard-relocation-guide`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Mortgage calculator (2026-10-11), see app/mortgage-calculator.
    { url: `${SITE_URL}/mortgage-calculator`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Client Reviews page (2026-09-25, per Ryan) — see app/reviews/page.js.
    // Same priority tier as the other static informational pages.
    { url: `${SITE_URL}/reviews`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // VA Home Loans guide (2026-09-25, per Ryan) — sixth evergreen guide
    // page, see app/va-loans/page.js. Same priority tier as the other
    // guides.
    { url: `${SITE_URL}/va-loans`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Buyer Resources hub page (2026-09-25, per Ryan — Task #68, built
    // after Ryan said to stop growing the footer's Buyer Guides column
    // past 6 links) — see app/buyer-resources/page.js. Same priority tier
    // as the guides it links to.
    { url: `${SITE_URL}/buyer-resources`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // /contact (2026-09-25, Ryan's checklist finding: this was the one
    // sitemap gap left after the city-hub-pages fix on 2026-09-24 — a
    // real, live, unique page that was simply never added to `entries`).
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  cities.forEach((city) => {
    Object.values(PROPERTY_TYPE_TO_SLUG).forEach((slug) => {
      entries.push({
        url: `${SITE_URL}/${city.slug}/${slug}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.8,
      });
    });
    // SEO audit fix (2026-09-24) — this loop only ever covered the
    // per-property-type pages above, so the bare "/{city}" combined
    // Listings page (app/[citySlug]/page.js, added 2026-09-01) and the
    // "/{city}/area-guide" page (app/[citySlug]/area-guide/page.js) were
    // both silently missing from the sitemap despite being real, live,
    // unique pages — 20 URLs across the 10 cities, zero of which search
    // engines could discover. Priorities: the combined Listings page sits
    // just under the single-property-type pages (0.75 vs 0.8) since it's
    // the broader, entry-point view; the Area Guide is informational
    // rather than transactional, matching the neighborhood pages' 0.7.
    entries.push({
      url: `${SITE_URL}/${city.slug}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.75,
    });
    // Only cities with an area guide (Cape Canaveral has none yet, 2026-11-07).
    if (CITY_AREA_GUIDE_SLUGS.includes(city.slug)) {
      entries.push({
        url: `${SITE_URL}/${city.slug}/area-guide`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
    // Oceanfront homes/condos + the combined "Listings" view only exist for
    // the 5 barrier-island cities — see OCEANFRONT_CITY_SLUGS's own comment
    // in lib/constants.js.
    if (OCEANFRONT_CITY_SLUGS.includes(city.slug)) {
      Object.values(OCEANFRONT_PROPERTY_TYPE_TO_SLUG).forEach((slug) => {
        entries.push({
          url: `${SITE_URL}/${city.slug}/${slug}`,
          lastModified: now,
          changeFrequency: 'daily',
          priority: 0.7,
        });
      });
      entries.push({
        url: `${SITE_URL}/${city.slug}/${OCEANFRONT_LISTINGS_SLUG}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.6,
      });
    }
    // Riverfront combined "Listings" page (2026-09-29, per Ryan — see
    // RIVERFRONT_CITY_SLUGS/RIVERFRONT_LISTINGS_SLUG in lib/constants.js).
    // Only one URL per city (unlike Oceanfront's per-type pages above) since
    // Riverfront is deliberately a single combined Home+Condo+Land view with
    // no per-type split. Same 0.6 priority tier as the Oceanfront combined
    // Listings page just above — both are the broader, combined-type
    // waterfront entry points for their respective city set.
    if (RIVERFRONT_CITY_SLUGS.includes(city.slug)) {
      entries.push({
        url: `${SITE_URL}/${city.slug}/${RIVERFRONT_LISTINGS_SLUG}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.6,
      });
    }
    // Waterfront lot pages (2026-11-08) — see WATER_LAND_PAGES.
    Object.entries(WATER_LAND_PAGES).forEach(([slug, page]) => {
      if (page.cities.includes(city.slug)) {
        entries.push({ url: `${SITE_URL}/${city.slug}/${slug}`, lastModified: now, changeFrequency: 'daily', priority: 0.6 });
      }
    });
  });

  neighborhoods.forEach((n) => {
    entries.push({
      url: `${SITE_URL}/neighborhoods/${n.slug}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.7,
    });
    // Neighborhood Area Guide pages (2026-09-24, per Ryan — see
    // NEIGHBORHOOD_AREA_GUIDE_CONTENT's own comment in lib/constants.js).
    // Same "don't submit a page that doesn't exist yet" gating as the
    // rollout itself — only added for a neighborhood that object actually
    // has content for, not all 16 neighborhood rows.
    if (NEIGHBORHOOD_AREA_GUIDE_CONTENT[n.slug]) {
      entries.push({
        url: `${SITE_URL}/neighborhoods/${n.slug}/area-guide`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.65,
      });
    }
  });

  // Viera Builders Communities Viera West's 6 sub-communities are real, live
  // pages (app/neighborhoods/[slug]/page.js special-cases these slugs) but
  // aren't rows in the backend's `neighborhoods` table — see
  // VIERA_BUILDERS_SUB_COMMUNITIES's own comment in lib/constants.js. Skip
  // Atlin Cove: it's marked "Coming Soon" and has no real listing data yet,
  // so it's not worth submitting to search engines until it does.
  VIERA_BUILDERS_SUB_COMMUNITIES.filter((c) => !c.comingSoon).forEach((c) => {
    entries.push({
      url: `${SITE_URL}/neighborhoods/${c.slug}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.6,
    });
    // Sub-community Area Guide pages (2026-09-24, per Ryan: "can you do the
    // same thing for the 6 communities listed under viera builders") — same
    // NEIGHBORHOOD_AREA_GUIDE_CONTENT gating as the real-neighborhoods loop
    // above, so a sub-community without content yet (or comingSoon, already
    // filtered out above) isn't submitted to search engines. Priority 0.6,
    // one notch below the real neighborhoods' 0.65 Area Guide priority,
    // matching how these 6 sub-communities' own bare listing pages already
    // sit a notch below real neighborhoods' 0.7 just above.
    if (NEIGHBORHOOD_AREA_GUIDE_CONTENT[c.slug]) {
      entries.push({
        url: `${SITE_URL}/neighborhoods/${c.slug}/area-guide`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.6,
      });
    }
  });

  // Beach Woods (Melbourne Beach) — same situation as the Viera Builders
  // sub-communities just above: a real, live page (per Ryan, 2026-09-19)
  // but not a `neighborhoods` table row, so it needs its own explicit
  // entry here or it'd be silently missing from the sitemap. Priority 0.7,
  // matching the real neighborhoods loop above rather than the Viera
  // Builders sub-communities' 0.6 — this one has active listings (unlike
  // most of those), same as every other real neighborhood page.
  entries.push({
    url: `${SITE_URL}/neighborhoods/beach-woods`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.7,
  });

  // Clean neighborhood property-type URLs (2026-10-05) that are their own
  // canonical pages (hand-written per-type SEO or backend per-type rows) —
  // see lib/neighborhoodViews.js. Views whose canonical is the main
  // neighborhood page aren't listed.
  [
    '/neighborhoods/aquarina/condos-for-sale',
    '/neighborhoods/harbor-island-beach-club/homes-for-sale',
    '/neighborhoods/harbor-island-beach-club/condos-for-sale',
    '/neighborhoods/aripeka/lots-for-sale',
  ].forEach((path) => {
    entries.push({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency: 'daily', priority: 0.6 });
  });

  // Viera West (2026-10-04) and Melbourne Beach (2026-10-05) neighborhood
  // pages — synthetic like Beach Woods (no `neighborhoods` row), so listed
  // explicitly.
  Object.keys(NEIGHBORHOOD_LANDING_PAGES).forEach((slug) => {
    entries.push({
      url: `${SITE_URL}/neighborhoods/${slug}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.7,
    });
  });

  // Condo building pages (2026-10-08) — see lib/condoBuildings.js.
  Object.entries(CONDO_BUILDINGS).forEach(([citySlug, buildings]) => {
    buildings.filter((b) => !b.href).forEach((b) => {
      entries.push({ url: `${SITE_URL}/${citySlug}/condos/${b.slug}`, lastModified: now, changeFrequency: 'daily', priority: 0.7 });
    });
  });

  // VA-approved condos pages (2026-12-20) — see app/[citySlug]/va-approved-condos.
  ['cocoa-beach', 'cape-canaveral', 'satellite-beach'].forEach((citySlug) => {
    entries.push({ url: `${SITE_URL}/${citySlug}/va-approved-condos`, lastModified: now, changeFrequency: 'daily', priority: 0.7 });
  });

  // Community photos on each community's own page (COMMUNITY_PHOTOS).
  entries.forEach((entry) => {
    const slug = entry.url.startsWith(`${SITE_URL}/neighborhoods/`) && entry.url.slice(`${SITE_URL}/neighborhoods/`.length);
    if (slug && COMMUNITY_PHOTOS[slug]) entry.images = [sitemapImage(`${SITE_URL}${COMMUNITY_PHOTOS[slug].src}`)];
    // City photos on each city's main and homes pages (CITY_PAGE_SEO photo).
    const cityMatch = entry.url.slice(SITE_URL.length).match(/^\/([a-z-]+)(?:\/homes-for-sale)?$/);
    const cityPhoto = cityMatch && CITY_PAGE_SEO[cityMatch[1]]?.photo;
    if (cityPhoto) entry.images = [sitemapImage(`${SITE_URL}${cityPhoto.src}`)];
  });

  // "{Area} Realtor" pages (lib/realtorPages.js).
  Object.values(REALTOR_PAGES).forEach((page) => {
    entries.push({ url: `${SITE_URL}${page.path}`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 });
  });

  // "{City} Open Houses" pages (lib/openHousePages.js) — change daily.
  Object.keys(OPEN_HOUSE_CITIES).forEach((citySlug) => {
    entries.push({ url: `${SITE_URL}${openHousePath(citySlug)}`, lastModified: now, changeFrequency: 'daily', priority: 0.7 });
  });

  const listingIds = await getAllListingIds();
  listingIds.forEach(({ id, photos }) => {
    entries.push({
      url: `${SITE_URL}/listings/${id}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.6,
      ...(photos.length && { images: photos.slice(0, LISTING_SITEMAP_PHOTOS).map(sitemapImage) }),
    });
  });

  // "X vs. Y" comparison guides (2026-10-29) — lib/comparisons.js.
  Object.keys(COMPARISONS).forEach((slug) => {
    entries.push({ url: `${SITE_URL}${comparisonPath(slug)}`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 });
  });
  // Send Google only true dates — see lib/pageUpdates.js.
  return entries.map(({ lastModified, ...entry }) => {
    const path = entry.url.slice(SITE_URL.length);
    if (PAGE_UPDATED[path]) return { ...entry, lastModified: PAGE_UPDATED[path] };
    return entry.changeFrequency === 'daily' && hasDailyListings(path) ? { ...entry, lastModified } : entry;
  });
}
