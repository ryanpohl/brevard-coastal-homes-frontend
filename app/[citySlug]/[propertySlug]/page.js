import RyansTake from '@/components/RyansTake';
import IntroMore from '@/components/IntroMore';
import { notFound } from 'next/navigation';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import PageEmailPrompt from '@/components/PageEmailPrompt';
import { GUIDE_TOWNS } from '@/lib/relocationGuide';
import Link from 'next/link';
import * as api from '@/lib/api';
import {
  SLUG_TO_PROPERTY_TYPE,
  PROPERTY_TYPE_LABEL,
  CONDO_PRICE_BANDS,
  OCEANFRONT_SLUG_TO_PROPERTY_TYPE,
  waterLandPage,
  OCEANFRONT_CITY_SLUGS,
  OCEANFRONT_LISTINGS_SLUG,
  OCEANFRONT_PROPERTY_TYPE_TO_SLUG,
  RIVERFRONT_CITY_SLUGS,
  RIVERFRONT_LISTINGS_SLUG,
  CITY_AREA_GUIDE_SLUGS,
  CITY_LISTINGS_FAQ,
  cityListingsQueryParams,
  buildItemListSchema,
  CITY_PAGE_SEO,
  buildCityPlaceSchema,
  CITY_NEIGHBORHOOD_LINKS,
  formatPrice,
} from '@/lib/constants';
import { getMarketSnapshot } from '@/lib/marketSnapshot';
import { waterfrontPriceLine } from '@/lib/waterfrontFaq';
import { condoFeeFaq } from '@/lib/condoFeeFaq';
import { waterfrontHomesFaq } from '@/lib/waterfrontHomesFaq';
import { buildingsFromListings, exampleText, neighborhoodsFromListings, priceSpreadExamples, rentalPhrase } from '@/lib/listingExamples';
import { getCityMarketReport, showsMarketReport } from '@/lib/cityMarketReport';
import CityMarketReport from '@/components/CityMarketReport';
import CityAboutSection from '@/components/CityAboutSection';
import NeighborhoodLinkRow from '@/components/NeighborhoodLinkRow';
import CondoBuildingDirectory from '@/components/CondoBuildingDirectory';
import CondoBuildingJump from '@/components/CondoBuildingJump';
import CondoBuildingComparison from '@/components/CondoBuildingComparison';
import { condoBuildingHref, condoBuildings, getCondoBuildingComparison, VA_APPROVED_NO_PAGE, VA_CONDO_LIST_DATE, vaApprovedBuildings } from '@/lib/condoBuildings';
import FilterBar from '@/components/FilterBar';
import SearchMatchAlert from '@/components/SearchMatchAlert';
import ListingResultsLayout from '@/components/ListingResultsLayout';
import ListingAlertSignup, { AlertJumpLine } from '@/components/ListingAlertSignup';
import ReviewStrip from '@/components/ReviewStrip';
import GuideStrip from '@/components/GuideStrip';
import NeighborhoodGuideStrip from '@/components/NeighborhoodGuideStrip';
import { NEIGHBORHOOD_GUIDES, condoGuideForTown } from '@/lib/neighborhoodGuides';
import HarborIslandInquiryModals from '@/components/HarborIslandInquiryModals';
import BuildingInquiryModal from '@/components/BuildingInquiryModal';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import Faq from '@/components/Faq';
import RecentlySold from '@/components/RecentlySold';
import { getRecentlySold } from '@/lib/recentlySold';

// Cities whose Homes/Condos pages show Recently Sold (see showRecentlySold).
// Satellite Beach, Indialantic and Indian Harbour Beach added 2026-10-19,
// Cocoa Beach, Merritt Island and Viera West 2026-10-21, then Melbourne,
// Viera and Rockledge the same day, per Ryan.
const RECENTLY_SOLD_CITIES = new Set(['cape-canaveral', 'melbourne-beach', 'satellite-beach', 'indialantic', 'indian-harbour-beach', 'cocoa-beach', 'merritt-island', 'viera-west', 'melbourne', 'viera', 'rockledge']);
import { listingPreviewPhoto, withSocialPreview } from '@/lib/socialPreview';
import OceanfrontAtAGlance, { OCEANFRONT_GLANCE_CITIES } from '@/components/OceanfrontAtAGlance';
import CondosAtAGlance, { CONDO_GLANCE_CITIES, HOME_GLANCE_CITIES, PropertyAtAGlance } from '@/components/CondosAtAGlance';
import NeighborhoodsCompared, { MELBOURNE_BEACH_NEIGHBORHOODS, MB_BUILDING_DISTANCES } from '@/components/NeighborhoodsCompared';
import LivingInMelbourneBeach, { livingMelbourneBeachQa } from '@/components/LivingInMelbourneBeach';
import LivingInVieraWest, { livingVieraWestQa } from '@/components/LivingInVieraWest';
import MerrittIslandNeighborhoods, { TownNeighborhoodsCompared, COCOA_BEACH_NEIGHBORHOODS, SATELLITE_BEACH_NEIGHBORHOODS, INDIALANTIC_NEIGHBORHOODS, VIERA_WEST_NEIGHBORHOODS, INDIAN_HARBOUR_BEACH_NEIGHBORHOODS, VIERA_NEIGHBORHOODS } from '@/components/MerrittIslandNeighborhoods';
import LivingOnMerrittIsland, { livingMerrittIslandQa } from '@/components/LivingOnMerrittIsland';
import LivingInSatelliteBeach, { livingSatelliteBeachQa } from '@/components/LivingInSatelliteBeach';
import LivingInIndialantic, { livingIndialanticQa } from '@/components/LivingInIndialantic';
import LivingInIndianHarbourBeach, { livingIndianHarbourBeachQa } from '@/components/LivingInIndianHarbourBeach';
import { airportFaq } from '@/lib/airports';
import SoldReportSignup from '@/components/SoldReportSignup';
import LivingInCapeCanaveral, { TO_COVE_MI, livingCapeCanaveralQa } from '@/components/LivingInCapeCanaveral';
import LivingInCocoaBeach, { COCOA_LANDMARK_DISTANCES, livingCocoaBeachQa } from '@/components/LivingInCocoaBeach';
import LivingInCocoaBeachHomes, { livingCocoaBeachHomesQa } from '@/components/LivingInCocoaBeachHomes';
import { ContactBarMessage } from '@/components/MobileContactBar';
import HomeSearchRequest from '@/components/HomeSearchRequest';

// Towns with the "Tell Ryan what you're looking for" box on their Homes and
// Condos pages (2026-12-08, per Ryan). true = beach town (asks oceanfront or not).
const SEARCH_BOX_TOWNS = {
  'cocoa-beach': true,
  'cape-canaveral': true,
  'satellite-beach': true,
  'indian-harbour-beach': true,
  indialantic: true,
  'melbourne-beach': true,
  'merritt-island': false,
  melbourne: false,
  rockledge: false,
  viera: false,
  'viera-west': false,
};

// City page intro copy (2026-09-16, per Ryan, pasting one template and
// asking for it on every city page, with the city name and property type
// swapped in: "Discover homes for sale in Cocoa Beach, Florida, and let us
// make your home search easier. We'll help you compare properties, arrange
// private showings, negotiate with sellers, and guide you through every
// step from your initial search to closing. / Start your Cocoa Beach home
// search today. Contact Us Today to get started. ... Insert the correct
// cities & also insert homes, condos, or land depending on the page." —
// two small word-maps drive the per-propertyType substitution: the plural
// noun for "Discover ___ for sale" (homes/condos/land — matches Ryan's
// "homes, condos, or land" wording exactly) and the singular noun for the
// "___ search" phrase used twice further down (matches standard English
// compound-noun-modifier grammar — "home search"/"condo search", not
// "condos search" — same singular treatment Ryan's own template already
// used for "home search"). Declared as plain objects here (module scope,
// not exported) rather than added to PROPERTY_TYPE_LABEL above, since that
// map's "Single-Family Homes"/"Condos/Townhomes" wording is a page
// heading/label style, not the lowercase conversational copy this intro
// paragraph needs.
const CITY_PAGE_TYPE_NOUN = { Home: 'homes', Condo: 'condos', Land: 'land' };
const CITY_PAGE_SEARCH_NOUN = { Home: 'home', Condo: 'condo', Land: 'land' };

// "Land and lots" wording (2026-09-22, per Ryan, for SEO — asked after
// seeing the live Melbourne Beach Land page: "for SEO would you suggest
// adding lots in the description along with land that is already there?"
// then, once shown the proposed wording: "Can you add it to the melbourne
// beach land page along with the Merritt island land page & the aripeka
// land page where you can add the word land. Make all three of the
// webpages the same with land & lots" followed same-turn by "Also do it to
// the Cocoa Beach land page" — so 3 city Land pages plus the separate
// Aripeka neighborhood page (handled in app/neighborhoods/[slug]/page.js)
// get "lots" added alongside "land." Deliberately NOT a change to the
// shared CITY_PAGE_TYPE_NOUN/CITY_PAGE_SEARCH_NOUN maps above, which drive
// every city's Land page — Ryan named exactly these 4 pages, not every
// city, so this is a narrow override applied only when both the property
// type is Land and the city is one of these 4.
// Slugs match Nav.js's CITY_LOTS_NAV_SLUGS exactly (the 3 cities whose
// "Search by City" dropdown already gets a "Lots" link next to Homes/
// Condos, added 2026-08-30) — the same 3 cities that actually have a real
// dedicated Land page worth calling out lots on.
const LAND_AND_LOTS_CITY_SLUGS = ['merritt-island', 'cocoa-beach', 'melbourne-beach'];

// Live listing-count meta description prefix (2026-09-22, per Ryan — he
// asked "Is there a reason or a benefit" after seeing Zillow/Realtor.com/
// Compass/Redfin/Homes.com search snippets that all lead their description
// with a current listing count: "Zillow has 159 homes for sale in
// Melbourne Beach FL...", "Search 153 homes for sale in Melbourne Beach...
// ", "Search 162 Melbourne Beach homes on Compass...", etc. The answer —
// a concrete, current-looking number stands out against otherwise
// near-identical search snippets and tends to earn a higher click-through
// rate, which Google's ranking does take into account — is why this same
// treatment is added here, per Ryan's "yes" to implementing it. This is
// PREPENDED to whatever description text each generateMetadata branch
// below already builds (backend page_seo copy or the hand-written
// fallback text) — additive, not a rewrite of the existing copywriting.
// The count itself is a fresh, unfiltered `/api/listings` total for the
// page's own city+propertyType (mirroring the canonical URL's scope, not
// whatever price/beds/etc. filters a visitor's own querystring might add)
// — a separate request from the page component's own listings fetch
// below, since generateMetadata runs independently and pageSize:1 here
// keeps it cheap (only `total` is used, not the actual results).
// Noun mostly follows CITY_PAGE_TYPE_NOUN's Home/Condo wording, except
// Land uses "lots" for this specific count sentence — "125 land for sale"
// reads grammatically wrong since "land" doesn't pluralize with a count
// the way "lot" does, and real estate listings for raw land are commonly
// called "lots" anyway. Independent of LAND_AND_LOTS_CITY_SLUGS above
// (that constant only drives the on-page "land and lots" body copy for 3
// specific cities — this count noun is "lots" on every city's Land page).
// Singular/plural pairs (2026-09-24, SEO audit fix — see combineDescription's
// own comment below for the character-limit half of this fix): the count
// sentence previously always used the plural noun ("1 homes for sale in..."),
// grammatically wrong whenever a city/oceanfront/neighborhood combination's
// live total happens to be exactly 1 — caught live while fixing the length
// issue (Cocoa Beach's Oceanfront Homes page read "1 oceanfront homes for
// sale" at the time). pickNoun below picks the right form for the actual
// live count each time this runs.
const LISTING_COUNT_NOUN = {
  Home: { singular: 'home', plural: 'homes' },
  Condo: { singular: 'condo', plural: 'condos' },
  Land: { singular: 'lot', plural: 'lots' },
};
const DEFAULT_COUNT_NOUN = { singular: 'listing', plural: 'listings' };
function pickNoun(nounPair, total) {
  return total === 1 ? nounPair.singular : nounPair.plural;
}

// Google typically truncates a search result's description past roughly
// 155-160 characters, cutting off mid-word/mid-sentence rather than at a
// clean boundary. SEO audit finding (2026-09-24, per Ryan, pointing at the
// audit doc's "Trim meta descriptions running past ~160 characters" item):
// the count-prefix built above (added 2026-09-11 as a deliberate SEO
// enhancement — see buildListingCountPrefix's own comment) is *prepended*
// to each page's already-tuned base description without ever re-checking
// the combined length, so a live count with enough digits pushes several
// page types over the limit — confirmed live at 177 chars on Cocoa Beach's
// Homes page and 191 on its Oceanfront Homes page, both cut off mid-word in
// a real Google result per Ryan's own screenshot. Rather than shortening
// each hand-written/backend base description individually (which would
// still overflow again the moment a city's listing count grows another
// digit), this trims whichever of the two needs it at request time: the
// prefix (city name, live count) is always kept intact since it's the part
// carrying real-time information a static base description can't; the base
// description is truncated to whatever budget remains, cut at the last
// whole word rather than mid-word, and closed with a clean period.
const META_DESCRIPTION_MAX_LEN = 160;
function combineDescription(prefix, base, maxLen = META_DESCRIPTION_MAX_LEN) {
  if (!prefix) return base;
  const budget = maxLen - prefix.length;
  // Budget this thin only happens with an implausibly long city name/count
  // — the prefix itself already carries the essential info, so fall back to
  // it alone rather than gluing on an unreadable one-word fragment.
  if (budget <= 20) return prefix.trim();
  if (base.length <= budget) return `${prefix}${base}`;
  let truncated = base.slice(0, budget);
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > 0) truncated = truncated.slice(0, lastSpace);
  truncated = truncated.replace(/[.,;:\s]+$/, '');
  return `${prefix}${truncated}.`;
}

// `oceanfront` (boolean) generalized to `waterfront` (2026-09-29, alongside
// isRiverfrontCombined above) — was a plain boolean that could only ever
// mean "Oceanfront" (both the query param it built and the "oceanfront "
// noun prefix were hardcoded to that one word). Riverfront needs the exact
// same count-prefix treatment with a different word, so this now takes
// whichever Waterfront value the page actually wants (or none for a plain
// page) instead of special-casing one. Every existing call site below
// passes `waterfront: isOceanfront ? 'Oceanfront' : undefined` in place of
// its old `oceanfront: isOceanfront` — same behavior, just no longer
// oceanfront-only in the function itself.
async function buildListingCountPrefix({ citySlug, cityName, propertyType, waterfront, noun }) {
  if (!cityName || !propertyType) return '';
  const types = Array.isArray(propertyType) ? propertyType : [propertyType];
  try {
    const data = await api.getListings({
      // See cityListingsQueryParams's comment (lib/constants.js).
      ...cityListingsQueryParams(citySlug),
      propertyType: types,
      waterfront: waterfront || undefined,
      pageSize: 1,
    });
    const total = typeof data.total === 'number' ? data.total : null;
    if (total == null) return '';
    const nounPair = noun || LISTING_COUNT_NOUN[types[0]] || DEFAULT_COUNT_NOUN;
    const resolvedNoun = pickNoun(nounPair, total);
    const fullNoun = waterfront ? `${waterfront.toLowerCase()} ${resolvedNoun}` : resolvedNoun;
    return `${total} ${fullNoun} for sale in ${cityName}, FL. `;
  } catch {
    // Count fetch failed — render the description without the prefix
    // rather than losing the page's metadata entirely over this.
    return '';
  }
}

// "Request Information on Property Management" CTA (per Ryan, 2026-08-26)
// — the blue button/modal originally built for the Harbor Island Beach
// Club neighborhood page (see HarborIslandInquiryModals.js), added here to
// both the plain Condos pages AND the Oceanfront Condos pages for these 5
// cities
// (the second, Oceanfront-Condos ask came as a same-day follow-up) — the
// same 5 barrier-island cities as OCEANFRONT_CITY_SLUGS above, chosen
// after confirming with Ryan that "Cape Canaveral" (not an actual city on
// this site) meant Indialantic.
const PROPERTY_MANAGEMENT_CTA_CITY_SLUGS = [
  'cocoa-beach',
  'melbourne-beach',
  'satellite-beach',
  'indian-harbour-beach',
  'indialantic',
];

// Matches the reference design's "1-30 of 34 Homes" pagination — the
// backend defaults to 24 if this isn't passed.
const PAGE_SIZE = 30;

// Oceanfront page exclusions (2026-09-14, per Ryan) — 320 Las Olas Drive
// (MLS #1081189) and 3220 River Villa Way #121 (MLS #1084560), both
// Melbourne Beach, were showing up under Search Oceanfront > Melbourne
// Beach even though both actually front the river/Intracoastal (a canal
// lagoon and a literal "River Villa" building, not the Atlantic) — the
// MLS feed's WaterfrontFeatures data for these two apparently says
// otherwise, and mapWaterfront() in the backend's listingMapper.service.js
// just trusts that. No admin UI or established deploy path from this
// session for correcting the backend's per-listing `waterfront` value
// directly (same "override in the frontend" situation as
// HOMEPAGE_NEIGHBORHOOD_ORDER in app/page.js), so this filters them out of
// Oceanfront results here instead — same "Recommended" scope Ryan chose:
// they're only hidden from the dedicated Oceanfront pages/dropdown, not
// from Melbourne Beach's regular Homes/Condos pages, and the "Oceanfront"
// badge on their own cards there is unchanged. Keyed by mlsNumber (the
// public MLS#, not Spark's internal mls_id) since that's what's visible
// and stable from this side. If the MLS feed's own data is ever corrected
// upstream (or the backend gains a real per-listing override), this list
// stops being necessary but stays harmless — it just won't match anything.
//
// 5 more added (2026-09-26, per Ryan — screenshots of 5297 Solway Drive,
// 2912 Dockside Lane 2, 411 Hiawatha Way, 5357 Solway Drive, and 379
// Pentland Drive all showing up on the Melbourne Beach Oceanfront Homes
// page despite clearly not being oceanfront). Verified directly in
// Space Coast MLS/Flexmls (Ryan logged this session into his own MLS
// account) rather than guessed from the photos alone:
//   - 5297 Solway Drive (MLS #1087772) — Indian Landing Riverside
//     subdivision, Water Body "Canal Navigational to Indian River",
//     Waterfront Features "Canal Front; Deeded Beach Access;
//     Intracoastal; Navigable Water; Ocean Access; River Access".
//   - 2912 Dockside Lane 2 (MLS #1087148) — Outdoor Resorts subdivision,
//     Waterfront Features "Deeded Beach Access; Ocean Access; River
//     Access; River Front; Seawall"; public remarks literally open with
//     "DIRECT RIVERFRONT PROPERTY... overlooking the Indian River!".
//   - 411 Hiawatha Way (MLS #1086044) — Sunnyland Beach Sec 6
//     subdivision, Water Body "Indian River", Waterfront Features
//     "Deeded Beach Access; Navigable Water; Ocean Access; River
//     Access; River Front; Seawall".
//   - 5357 Solway Drive (MLS #1070031) — Indian Landing Riverside
//     subdivision, Water Body Access Type "Canal Non-Navigation",
//     Waterfront Features "Canal Front; Deeded Beach Access; Ocean
//     Access; River Access".
//   - 379 Pentland Drive (MLS #1063740) — Indian Landing Phase II
//     subdivision, Waterfront Features "Canal Front; Deeded Beach
//     Access; Ocean Access; River Access"; public remarks describe a
//     "peaceful canal" with "a short 5-7 minute walk" to the beach.
// Same root cause as the original two: every one of these is a
// canal/river-front home in a gated mainland community (Indian Landing,
// Outdoor Resorts, Sunnyland Beach) that happens to also carry "Ocean
// Access"/"Deeded Beach Access" among its MLS WaterfrontFeatures (meaning
// residents can walk or boat to the beach, not that the home fronts the
// Atlantic) — the backend's mapWaterfront() apparently treats any
// "Ocean Access" mention as qualifying for "Oceanfront". Excluding by
// MLS# here rather than trying to out-guess that logic for every future
// Indian Landing/Outdoor Resorts/Sunnyland Beach listing that lists the
// same amenity.
const OCEANFRONT_PAGE_EXCLUDED_MLS_NUMBERS = [
  '1081189',
  '1084560',
  '1087772',
  '1087148',
  '1086044',
  '1070031',
  '1063740',
];

/**
 * City listing page — one route covers all 10 cities x 3 property types
 * (homes-for-sale / condos-for-sale / land-for-sale), e.g. /cocoa-beach/homes-for-sale,
 * PLUS the 5-city x 2-type Oceanfront variant added 2026-08-22 (per Ryan)
 * — oceanfront-homes-for-sale/oceanfront-condos-for-sale, e.g.
 * /cocoa-beach/oceanfront-homes-for-sale — reusing this same dynamic
 * route rather than a separate one, since the URL shape
 * (/{citySlug}/{propertySlug}) already fits. See
 * OCEANFRONT_SLUG_TO_PROPERTY_TYPE/OCEANFRONT_CITY_SLUGS in
 * lib/constants.js for the gating.
 * SEO metadata (title/description/canonical) comes from the backend's
 * pre-generated /api/seo/city/:slug endpoint (or, for Oceanfront pages,
 * the computed-on-the-fly /api/seo/oceanfront/:citySlug endpoint) —
 * never hand-write per-page meta here.
 */
// Link preview card with this page's title and a current listing photo
// matching the page (oceanfront/riverfront/type) — see lib/socialPreview.js.
export async function generateMetadata(props) {
  const { citySlug, propertySlug } = await props.params;
  let filter;
  if (propertySlug === OCEANFRONT_LISTINGS_SLUG) filter = { ...cityListingsQueryParams(citySlug), propertyType: 'Home,Condo', waterfront: 'Oceanfront' };
  else if (OCEANFRONT_SLUG_TO_PROPERTY_TYPE[propertySlug])
    filter = { ...cityListingsQueryParams(citySlug), propertyType: OCEANFRONT_SLUG_TO_PROPERTY_TYPE[propertySlug], waterfront: 'Oceanfront' };
  else if (waterLandPage(citySlug, propertySlug))
    filter = { ...cityListingsQueryParams(citySlug), propertyType: 'Land', waterfront: waterLandPage(citySlug, propertySlug).waterfront };
  else if (propertySlug === RIVERFRONT_LISTINGS_SLUG) filter = { ...cityListingsQueryParams(citySlug), waterfront: 'Riverfront' };
  else filter = { ...cityListingsQueryParams(citySlug), propertyType: SLUG_TO_PROPERTY_TYPE[propertySlug] };
  const [meta, photo] = await Promise.all([buildMetadata(props), listingPreviewPhoto(filter)]);
  return withSocialPreview(meta, photo);
}

async function buildMetadata({ params }) {
  // Next.js 15 upgrade (2026-09-03) — `params`/`searchParams` became async
  // (Promises) in the App Router; await once at the top of each function
  // and leave every downstream reference untouched, same pattern applied
  // across every dynamic route this session.
  const { citySlug, propertySlug } = await params;
  // Combined Oceanfront "Listings" page (2026-09-01, per Ryan) — see
  // OCEANFRONT_LISTINGS_SLUG in lib/constants.js. Checked before the normal
  // isOceanfront/propertyType lookups below since this slug isn't a key in
  // either OCEANFRONT_SLUG_TO_PROPERTY_TYPE or SLUG_TO_PROPERTY_TYPE — it
  // has no single property type of its own, it's always Home+Condo together.
  const isOceanfrontCombined = propertySlug === OCEANFRONT_LISTINGS_SLUG;
  const isOceanfront = Boolean(OCEANFRONT_SLUG_TO_PROPERTY_TYPE[propertySlug]);
  // Combined Riverfront "Listings" page (2026-09-29, per Ryan) — see
  // RIVERFRONT_LISTINGS_SLUG in lib/constants.js. Same shape as
  // isOceanfrontCombined above, but it's the ONLY Riverfront page (no
  // RIVERFRONT_SLUG_TO_PROPERTY_TYPE split into per-type pages — Ryan
  // asked for one combined Home+Condo+Land link per city, not a
  // type-by-type breakdown, so there's nothing analogous to isOceanfront
  // to check here).
  const isRiverfrontCombined = propertySlug === RIVERFRONT_LISTINGS_SLUG;
  // Waterfront lot pages (2026-11-08) — see WATER_LAND_PAGES in lib/constants.js.
  const waterLand = waterLandPage(citySlug, propertySlug);
  const propertyType = waterLand ? 'Land' : isOceanfront ? OCEANFRONT_SLUG_TO_PROPERTY_TYPE[propertySlug] : SLUG_TO_PROPERTY_TYPE[propertySlug];
  if (!propertyType && !isOceanfrontCombined && !isRiverfrontCombined) return {};
  if ((isOceanfront || isOceanfrontCombined) && !OCEANFRONT_CITY_SLUGS.includes(citySlug)) return {};
  if (isRiverfrontCombined && !RIVERFRONT_CITY_SLUGS.includes(citySlug)) return {};
  // CITY_PAGE_SEO pages (2026-10-03) — hand-written title/description,
  // replacing the backend's (whose Oceanfront titles run past its 65-
  // character cap and get cut off with an ellipsis); see CITY_PAGE_SEO in
  // lib/constants.js. Canonical is the same bare path the backend uses.
  const pageSeoMeta = CITY_PAGE_SEO[citySlug]?.pages[propertySlug];
  if (pageSeoMeta) {
    // liveCount (2026-10-11): start the description with the live listing
    // count, e.g. "37 homes for sale in Melbourne Beach, FL." The combined
    // riverfront/oceanfront pages count every type as "properties"
    // (2026-10-16).
    const isCombined = isRiverfrontCombined || isOceanfrontCombined;
    const countPrefix = pageSeoMeta.liveCount
      ? await buildListingCountPrefix({
          citySlug,
          cityName: CITY_PAGE_SEO[citySlug].name,
          propertyType: isCombined ? ['Home', 'Condo', 'Land'] : propertyType,
          waterfront: waterLand ? waterLand.waterfront : isOceanfront || isOceanfrontCombined ? 'Oceanfront' : isRiverfrontCombined ? 'Riverfront' : undefined,
          noun: isCombined ? { singular: 'property', plural: 'properties' } : undefined,
        })
      : '';
    return {
      title: pageSeoMeta.title,
      description: `${countPrefix}${pageSeoMeta.description}`,
      keywords: pageSeoMeta.keywords,
      alternates: { canonical: `/${citySlug}/${propertySlug}` },
    };
  }

  // Fetched once up front (2026-09-22, added alongside the listing-count
  // prefix above) — every branch below now wants the city's display name,
  // where before only the hand-written fallback branches fetched it. A
  // failure here still lets the main backend-SEO branch below render fine
  // (just without the new count prefix, since the backend's own
  // title/description already embed the city name) — only the
  // isOceanfrontCombined and backend-SEO-failure branches actually require
  // it, same as before this change.
  let city = null;
  try {
    ({ city } = await api.getCity(citySlug));
  } catch {
    // Handled per-branch below.
  }

  // No backend SEO row exists for a combined-type view (page_seo is keyed
  // by a single propertyType, same limitation as app/[citySlug]/page.js's
  // own combined "Listings" page) — hand-write it from the city's own name
  // instead of calling api.getOceanfrontSeo.
  if (isOceanfrontCombined) {
    if (!city) return {};
    const countPrefix = await buildListingCountPrefix({
      citySlug,
      cityName: city.name,
      propertyType: ['Home', 'Condo'],
      waterfront: 'Oceanfront',
      noun: { singular: 'property', plural: 'properties' },
    });
    return {
      title: `Oceanfront Homes & Condos For Sale in ${city.name}, FL | Brevard Coastal Homes`,
      description: combineDescription(
        countPrefix,
        `Browse every oceanfront home and condo listing in ${city.name}, FL in one place — updated from the MLS.`
      ),
      // Canonical added 2026-09-25 (SEO audit finding: this hand-written
      // branch — the combined "Listings" view for each of the 5 oceanfront
      // cities — was the one generateMetadata branch in this file that
      // never set alternates.canonical at all, unlike the backend-SEO
      // branch and its own fallback branch just below, both of which do.
      // Bare city+slug path, matching how every other canonical in this
      // file points at the un-filtered URL regardless of query-string
      // state.
      alternates: { canonical: `/${citySlug}/${OCEANFRONT_LISTINGS_SLUG}` },
    };
  }

  // No backend SEO row exists for Riverfront either (same limitation as
  // isOceanfrontCombined just above) — hand-written from the city's own
  // name. "properties" noun (not "homes") since this always covers Home +
  // Condo + Land together.
  if (isRiverfrontCombined) {
    if (!city) return {};
    const countPrefix = await buildListingCountPrefix({
      citySlug,
      cityName: city.name,
      propertyType: ['Home', 'Condo', 'Land'],
      waterfront: 'Riverfront',
      noun: { singular: 'property', plural: 'properties' },
    });
    return {
      title: `Riverfront Homes, Condos & Land For Sale in ${city.name}, FL | Brevard Coastal Homes`,
      description: combineDescription(
        countPrefix,
        `Browse every riverfront home, condo, and lot listing in ${city.name}, FL in one place — updated from the MLS.`
      ),
      alternates: { canonical: `/${citySlug}/${RIVERFRONT_LISTINGS_SLUG}` },
    };
  }

  try {
    let { seo } = isOceanfront
      ? await api.getOceanfrontSeo(citySlug, propertyType)
      : await api.getCitySeo(citySlug, propertyType);
    // "Viera East" -> "Viera" fix (2026-09-24, found during a full redo of
    // the SEO audit per Ryan: "can you redo the SEO & AI Visibility Audit
    // to make sure we have everything completed" — live check turned up
    // /viera/homes-for-sale|condos-for-sale|land-for-sale all still
    // reading "Viera East, FL Homes For Sale | Viera East Realtors" in
    // both title and H1, even though the city itself was renamed back to
    // "Viera" the same day (2026-09-24, per Ryan: "Lets do Viera then
    // instead of viera east" — see lib/constants.js's VIERA_LAT_MIN
    // comment). That rename fixed every neighborhood parented to this city
    // (Aripeka/Adelaide/Summer Lakes, via each one's own frontend-side
    // seo.h1.replace('Viera East', 'Viera') a few lines below in the
    // sibling app/neighborhoods/[slug]/page.js) and the hand-written
    // bare-city/Area Guide pages (app/[citySlug]/page.js,
    // app/[citySlug]/area-guide/page.js), but missed this city's own
    // property-type pages — their title/h1/description/keywords all come
    // straight from the backend's page_seo table via getCitySeo, which was
    // seeded before the rename and still literally stores "Viera East"
    // today. The original audit doc (written the same day) misdiagnosed
    // this as the known 1-hour SEO fetch cache still catching up — it
    // wasn't; the stale text is in the database row itself, so no amount
    // of waiting fixes it. Same frontend-side string-replace pattern as
    // the neighborhood pages here too, rather than a backend page_seo
    // reseed — this project's own incident history flags backend seed
    // changes as risky for the live DB (see CLAUDE.md's "Apply changes"
    // incident) — scoped to citySlug === 'viera' only so no other city's
    // (correctly-seeded) SEO text is touched. isOceanfront is never true
    // for Viera (it's not in OCEANFRONT_CITY_SLUGS — Viera has no
    // waterfront pages), so this only ever needs to cover the
    // getCitySeo branch in practice, but it's applied unconditionally
    // here for safety in case that ever changes.
    if (citySlug === 'viera') {
      seo = {
        ...seo,
        title: seo.title?.replace(/Viera East/g, 'Viera'),
        h1: seo.h1?.replace(/Viera East/g, 'Viera'),
        metaDescription: seo.metaDescription?.replace(/Viera East/g, 'Viera'),
        keywords: Array.isArray(seo.keywords) ? seo.keywords.map((k) => k.replace(/Viera East/g, 'Viera')) : seo.keywords,
      };
    }
    const countPrefix = city
      ? await buildListingCountPrefix({ citySlug, cityName: city.name, propertyType, waterfront: isOceanfront ? 'Oceanfront' : undefined })
      : '';
    return {
      title: seo.title,
      description: combineDescription(countPrefix, seo.metaDescription),
      keywords: seo.keywords,
      alternates: { canonical: seo.canonicalUrl || seo.canonicalPath },
    };
  } catch {
    // Backend SEO endpoint unreachable (2026-09-11 SEO audit finding — the
    // live backend deploy predates this route entirely, see sitemap.js's
    // comment for the full story). Hand-write a reasonable per-page
    // fallback instead of returning {}, which would silently inherit the
    // generic sitewide "Brevard Coastal Homes" title/description from the
    // root layout on every city/oceanfront page site-wide — confirmed live
    // on /cocoa-beach/homes-for-sale before this fix, which rendered that
    // bare sitewide title instead of anything Cocoa-Beach- or Homes-specific.
    if (!city) return {};
    try {
      const typeLabel = PROPERTY_TYPE_LABEL[propertyType] || propertyType;
      const oceanPrefix = isOceanfront ? 'Oceanfront ' : '';
      const countPrefix = await buildListingCountPrefix({ citySlug, cityName: city.name, propertyType, waterfront: isOceanfront ? 'Oceanfront' : undefined });
      return {
        title: `${oceanPrefix}${typeLabel} For Sale in ${city.name}, FL | Brevard Coastal Homes`,
        description: combineDescription(
          countPrefix,
          `Browse ${oceanPrefix.toLowerCase()}${typeLabel.toLowerCase()} for sale in ${city.name}, FL — updated from the MLS.`
        ),
      };
    } catch {
      return {};
    }
  }
}

const CONDO_JUMP_CITIES = new Set(['cocoa-beach', 'cape-canaveral', 'satellite-beach', 'melbourne-beach', 'indialantic', 'indian-harbour-beach', 'merritt-island']);

export default async function CityListingsPage({ params, searchParams: searchParamsPromise }) {
  // Next.js 15 upgrade (2026-09-03) — see generateMetadata's identical
  // comment above. Awaiting into the same `searchParams` name here keeps
  // every `searchParams.x` reference below unchanged.
  const { citySlug, propertySlug } = await params;
  const searchParams = await searchParamsPromise;
  // Combined Oceanfront "Listings" page (2026-09-01, per Ryan) — see
  // OCEANFRONT_LISTINGS_SLUG in lib/constants.js and the matching
  // generateMetadata branch above.
  const isOceanfrontCombined = propertySlug === OCEANFRONT_LISTINGS_SLUG;
  const isOceanfront = Boolean(OCEANFRONT_SLUG_TO_PROPERTY_TYPE[propertySlug]);
  // Combined Riverfront "Listings" page (2026-09-29, per Ryan) — same shape
  // as isOceanfrontCombined above, but it's the ONLY Riverfront page (see
  // this same flag's comment in generateMetadata above for the full
  // reasoning). propertyType stays undefined for this branch (no
  // RIVERFRONT_SLUG_TO_PROPERTY_TYPE lookup exists), same as
  // isOceanfrontCombined leaves it undefined.
  const isRiverfrontCombined = propertySlug === RIVERFRONT_LISTINGS_SLUG;
  // Waterfront lot pages (2026-11-08) — see WATER_LAND_PAGES in lib/constants.js.
  const waterLand = waterLandPage(citySlug, propertySlug);
  const propertyType = waterLand ? 'Land' : isOceanfront ? OCEANFRONT_SLUG_TO_PROPERTY_TYPE[propertySlug] : SLUG_TO_PROPERTY_TYPE[propertySlug];
  if (!propertyType && !isOceanfrontCombined && !isRiverfrontCombined) notFound();
  // Oceanfront cross-link (2026-09-26, per Ryan — he asked whether it'd be
  // worth adding oceanfront links across all 5 barrier-island city pages;
  // this is the "Looking for oceanfront homes/condos in {city}?" line he
  // asked for on the plain Homes/Condos pages themselves, in addition to
  // the Footer links added the same day). Only shown on the plain Home/
  // Condo pages (never Land, and never the oceanfront pages themselves —
  // no point telling someone already looking at oceanfront listings to go
  // look at oceanfront listings) for the 5 OCEANFRONT_CITY_SLUGS cities,
  // where OCEANFRONT_PROPERTY_TYPE_TO_SLUG actually has a matching page to
  // send them to.
  const showOceanfrontCrossLink =
    OCEANFRONT_CITY_SLUGS.includes(citySlug) &&
    !isOceanfront &&
    !isOceanfrontCombined &&
    Boolean(OCEANFRONT_PROPERTY_TYPE_TO_SLUG[propertyType]);
  // Area Guide link + collapsed FAQ (2026-09-24, per Ryan — see
  // CITY_AREA_GUIDE_SLUGS/CITY_LISTINGS_FAQ in lib/constants.js for the
  // full story and rollout plan). Gated on citySlug alone, not
  // propertyType — the guide covers the whole city, so it's relevant from
  // the Homes, Condos, Land, and Oceanfront pages alike, same as this
  // page's own city-level intro copy above.
  const showAreaGuideLink = CITY_AREA_GUIDE_SLUGS.includes(citySlug);
  const listingsFaqItems = CITY_LISTINGS_FAQ[citySlug];
  // Oceanfront pages (combined "Listings" included) only exist for the 5
  // barrier-island cities named by Ryan (2026-08-22) — e.g.
  // /melbourne/oceanfront-homes-for-sale (or /melbourne/oceanfront-listings)
  // 404s rather than silently rendering an unfiltered/mislabeled page.
  if ((isOceanfront || isOceanfrontCombined) && !OCEANFRONT_CITY_SLUGS.includes(citySlug)) notFound();
  // Riverfront's combined page only exists for the 8 cities Ryan named
  // (2026-09-29) — see RIVERFRONT_CITY_SLUGS in lib/constants.js and this
  // same gate's mirror in generateMetadata above.
  if (isRiverfrontCombined && !RIVERFRONT_CITY_SLUGS.includes(citySlug)) notFound();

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

  let seo = null;
  let jsonLd = null;
  if (!isOceanfrontCombined && !isRiverfrontCombined) {
    // Skipped for both combined pages — there's no backend SEO row for a
    // combined-type view (see generateMetadata above), so this would just
    // be a guaranteed-to-fail request every time.
    try {
      ({ seo, jsonLd } = isOceanfront
        ? await api.getOceanfrontSeo(citySlug, propertyType)
        : await api.getCitySeo(citySlug, propertyType));
      // "Viera East" -> "Viera" fix — same normalization as generateMetadata
      // above (see the long comment there for the full history). Needed here
      // too since this seo object independently feeds pageTitle (used for
      // buildItemListSchema below) and the actual <h1> JSX render further
      // down this component.
      if (citySlug === 'viera' && seo) {
        seo = {
          ...seo,
          title: seo.title?.replace(/Viera East/g, 'Viera'),
          h1: seo.h1?.replace(/Viera East/g, 'Viera'),
          metaDescription: seo.metaDescription?.replace(/Viera East/g, 'Viera'),
          keywords: Array.isArray(seo.keywords) ? seo.keywords.map((k) => k.replace(/Viera East/g, 'Viera')) : seo.keywords,
        };
      }
    } catch {
      // No SEO row yet (e.g. seed:seo hasn't run) — render with sensible fallbacks below.
    }
  }

  // The URL segment picks the primary property type; SearchBar/FilterBar can widen
  // the filter to multiple types via the `propertyType` query param (comma-joined).
  // The combined Oceanfront "Listings" page has no single URL-segment-derived
  // type at all — it always covers both Home and Condo, the only two
  // Oceanfront types that exist (see OCEANFRONT_PROPERTY_TYPE_TO_SLUG).
  const effectivePropertyTypes = searchParams.propertyType
    ? searchParams.propertyType.split(',')
    : isOceanfrontCombined
      ? ['Home', 'Condo']
      : isRiverfrontCombined
        ? ['Home', 'Condo', 'Land']
        : [propertyType];

  const pageWaterfront = waterLand ? waterLand.waterfront : isOceanfront || isOceanfrontCombined ? 'Oceanfront' : isRiverfrontCombined ? 'Riverfront' : searchParams.waterfront;
  const page = Number(searchParams.page) || 1;

  let results = [];
  let total = 0;
  let totalPages = 1;
  try {
    const data = await api.getListings({
      // See cityListingsQueryParams's comment (lib/constants.js).
      ...cityListingsQueryParams(citySlug),
      propertyType: effectivePropertyTypes,
      priceMin: searchParams.priceMin,
      priceMax: searchParams.priceMax,
      beds: searchParams.beds,
      baths: searchParams.baths,
      // Oceanfront pages (per Ryan, 2026-08-22), combined "Listings" view
      // included, force the Waterfront filter to Oceanfront server-side,
      // ignoring any ?waterfront= a visitor's URL might otherwise carry —
      // there's no Waterfront dropdown on these pages to set it from
      // anyway (see hideWaterfront on FilterBar below).
      waterfront: pageWaterfront,
      // "55+ Communities" (2026-08-14) — the control only ever renders on
      // Viera West's Homes/Condos pages (see show55Filter below), so this
      // param will only be set there in practice. Forwarded unconditionally
      // like every other param here rather than gated on isVieraWest — no
      // harm if it were ever set on another city's URL, since the backend's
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

    // See OCEANFRONT_PAGE_EXCLUDED_MLS_NUMBERS above. Only applied on the
    // Oceanfront-filtered pages themselves — a plain city Homes/Condos page
    // still shows these two normally. `total`/`totalPages` are adjusted by
    // however many were excluded from *this* page's results; with only two
    // known exclusions and PAGE_SIZE=30, both will realistically land on
    // page 1 of any city's Oceanfront results, so this stays accurate in
    // practice even though it isn't a true sitewide recount.
    if (isOceanfront || isOceanfrontCombined) {
      const beforeCount = results.length;
      results = results.filter((listing) => !OCEANFRONT_PAGE_EXCLUDED_MLS_NUMBERS.includes(String(listing.mlsNumber)));
      const excludedCount = beforeCount - results.length;
      if (excludedCount > 0) {
        total = Math.max(0, total - excludedCount);
        totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      }
    }
  } catch {
    // Backend unreachable or no matches — render an empty grid rather than crashing.
  }

  // Melbourne and Rockledge (per Ryan, 2026-08-06): drop Oceanfront from
  // the Waterfront dropdown on their Homes and Condos pages specifically —
  // both are mainland cities that only front the Indian River, not the
  // ocean (unlike barrier-island cities such as Indialantic/Melbourne
  // Beach/Satellite Beach). Land wasn't mentioned for either, so it's left
  // with the full Oceanfront+Riverfront set from city.filters. Same
  // excludeWaterfrontOptions prop FilterBar already supports for Lansing
  // Island/Tortoise Island on the neighborhood pages.
  const CITIES_EXCLUDING_OCEANFRONT = ['melbourne', 'rockledge'];
  const excludeWaterfrontOptions =
    CITIES_EXCLUDING_OCEANFRONT.includes(citySlug) && propertyType !== 'Land' ? ['Oceanfront'] : undefined;

  // "55+ Communities" filter (2026-08-14, per Ryan) — Viera West's
  // Homes/Condos pages only, not Land. See FilterBar.js's show55Filter
  // prop and listings.controller.js's buildWhereClause for the rest of
  // the plumbing.
  const show55Filter = citySlug === 'viera-west' && propertyType !== 'Land';

  // See PROPERTY_MANAGEMENT_CTA_CITY_SLUGS above — every Condos page (both
  // the plain city page and, per Ryan's 2026-08-26 follow-up, the
  // Oceanfront Condos variant) for these 5 cities. Not gated on
  // `!isOceanfront` — PROPERTY_MANAGEMENT_CTA_CITY_SLUGS is exactly the
  // same 5-city set as OCEANFRONT_CITY_SLUGS, so this naturally covers
  // both /condos-for-sale and /oceanfront-condos-for-sale for each.
  // Combined "Listings" view always includes Condos (Home+Condo together),
  // so it gets this CTA on the same 5 cities too.
  const showPropertyManagementCTA =
    (propertyType === 'Condo' || isOceanfrontCombined) && PROPERTY_MANAGEMENT_CTA_CITY_SLUGS.includes(citySlug);

  // "Interested in Building?" CTA (2026-08-29, per Ryan) — every city's
  // dedicated Land ("Lot/Land") page, i.e. every /[citySlug]/land-for-sale
  // route (this same dynamic route file handles all 10 cities x 3
  // property types, so `propertyType === 'Land'` alone covers all of
  // them — there's no separate Oceanfront Land variant to also check,
  // per OCEANFRONT_SLUG_TO_PROPERTY_TYPE above only mapping Home/Condo).
  // See BuildingInquiryModal.js.
  const showBuildingCTA = propertyType === 'Land';

  const typeLabel = isOceanfrontCombined
    ? 'Oceanfront Listings'
    : isRiverfrontCombined
      ? 'Riverfront Listings'
      : isOceanfront
        ? `Oceanfront ${PROPERTY_TYPE_LABEL[propertyType] || 'Homes'}`
        : PROPERTY_TYPE_LABEL[propertyType] || 'Homes';

  // Intro copy word choice for the 5-city Oceanfront pages (2026-09-16, per
  // Ryan, pasting a screenshot of the Search Oceanfront nav dropdown —
  // "<City> Listings" plus each city's "Oceanfront Homes"/"Oceanfront
  // Condos" sub-links: "Can you do these changes for all of the search
  // oceanfront pages also.") — same CITY_PAGE_TYPE_NOUN/CITY_PAGE_SEARCH_NOUN
  // maps as the plain city pages, just prefixed with "oceanfront " so the
  // copy correctly says "oceanfront homes"/"oceanfront condos" rather than
  // plain "homes"/"condos" on a page that's specifically about waterfront
  // listings. The combined "Listings" view (isOceanfrontCombined) has no
  // single propertyType of its own (always Home+Condo together — see
  // effectivePropertyTypes above), so it reuses the same "properties"/
  // "property" wording the sibling combined city-Listings page
  // (app/[citySlug]/page.js) already uses for the identical reason.
  // See LAND_AND_LOTS_CITY_SLUGS above — Land is never an Oceanfront
  // property type (no OCEANFRONT_SLUG_TO_PROPERTY_TYPE.Land, no combined
  // Oceanfront Land view either), so `propertyType === 'Land'` alone is
  // enough to identify these cities' plain Land pages, same reasoning
  // showBuildingCTA above already relies on.
  const useLandAndLotsWording = propertyType === 'Land' && LAND_AND_LOTS_CITY_SLUGS.includes(citySlug);
  const introTypeNoun = useLandAndLotsWording
    ? 'land and lots'
    : isOceanfrontCombined
      ? 'oceanfront properties'
      : isRiverfrontCombined
        ? 'riverfront properties'
        : isOceanfront
          ? `oceanfront ${CITY_PAGE_TYPE_NOUN[propertyType]}`
          : CITY_PAGE_TYPE_NOUN[propertyType];
  const introSearchNoun = useLandAndLotsWording
    ? 'land or lot'
    : isOceanfrontCombined
      ? 'oceanfront property'
      : isRiverfrontCombined
        ? 'riverfront property'
        : isOceanfront
          ? `oceanfront ${CITY_PAGE_SEARCH_NOUN[propertyType]}`
          : CITY_PAGE_SEARCH_NOUN[propertyType];
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  // ItemList structured data (2026-09-24, per Ryan: "Lets do this next" —
  // see buildItemListSchema's own comment in lib/constants.js for the full
  // "why build this here instead of calling the backend's GET
  // /api/seo/listing-collection endpoint" reasoning). pageTitle duplicates
  // the <h1> ternary just below — kept in sync manually, same "two
  // separate functions, no shared state" convention already used between
  // this file's generateMetadata and page component.
  // CITY_PAGE_SEO pages (2026-10-03) — page-specific H1/intro, an About
  // section with a live market snapshot, and town structured data; see
  // CITY_PAGE_SEO in lib/constants.js. The snapshot always describes the
  // page's whole unfiltered set of Active listings (the grid's own total
  // now also counts Pending/recently Sold listings, so it isn't reused).
  const citySeo = CITY_PAGE_SEO[citySlug];
  const pageSeo = citySeo?.pages[propertySlug];
  let snapshot = null;
  if (pageSeo) {
    snapshot = await getMarketSnapshot({
      ...cityListingsQueryParams(citySlug),
      propertyType: isOceanfrontCombined ? ['Home', 'Condo'] : isRiverfrontCombined ? ['Home', 'Condo', 'Land'] : [propertyType],
      waterfront: waterLand ? waterLand.waterfront : isOceanfront || isOceanfrontCombined ? 'Oceanfront' : isRiverfrontCombined ? 'Riverfront' : undefined,
    });
  }
  // City market snapshot + neighborhood comparison (2026-10-07, per Ryan) on
  // the plain Homes and Condos pages of every city (see showsMarketReport).
  const showMarketReport =
    showsMarketReport(citySlug) &&
    !isOceanfront &&
    !isOceanfrontCombined &&
    !isRiverfrontCombined &&
    (propertyType === 'Home' || propertyType === 'Condo');
  // Condo building comparison table (2026-10-15) on the Condos and
  // Oceanfront Condos pages of cities in COMPARISON_CITIES.
  const comparisonOceanfront = propertySlug === 'oceanfront-condos-for-sale';
  const condoComparison =
    propertySlug === 'condos-for-sale' || comparisonOceanfront
      ? await getCondoBuildingComparison(citySlug, { oceanfrontOnly: comparisonOceanfront })
      : null;
  const marketReport = showMarketReport
    ? await getCityMarketReport({ citySlug, cityFilter: cityListingsQueryParams(citySlug), propertyType })
    : null;
  // Recently Sold + live FAQ answers (2026-10-19, per Ryan: push Melbourne
  // Beach homes/condos from page 2 onto page 1 — the neighborhood pages
  // that rank #1, like Adelaide, all have a Recently Sold section). Plain
  // Homes and Condos pages of RECENTLY_SOLD_CITIES; more cities can be
  // added once Melbourne Beach shows whether it helps.
  const showRecentlySold = RECENTLY_SOLD_CITIES.has(citySlug) && !isOceanfront && (propertySlug === 'homes-for-sale' || propertySlug === 'condos-for-sale');
  const recentlySold = showRecentlySold ? await getRecentlySold({ ...cityListingsQueryParams(citySlug), propertyType }) : null;
  const soldNoun = propertyType === 'Condo' ? 'condo' : 'home';
  const liveSoldFaq =
    recentlySold && recentlySold.count > 0
      ? [
          recentlySold.medianPrice && {
            q: `What is the median sold price of a ${soldNoun} in ${city.name}?`,
            a: `Over the last 12 months, ${city.name} ${soldNoun}s sold at a median price of ${formatPrice(recentlySold.medianPrice)}${
              recentlySold.medianPerSqft ? `, about ${formatPrice(recentlySold.medianPerSqft)} per square foot` : ''
            }, based on closed sales in the Space Coast MLS. Prices vary a lot ${
              OCEANFRONT_CITY_SLUGS.includes(citySlug) ? `between oceanfront, riverfront and in-between ${soldNoun}s` : `by neighborhood, size and age`
            }, so ask Ryan Pohl for a price range on a specific ${soldNoun}.`,
          },
          {
            q: `How many ${soldNoun}s sold in ${city.name} in the last year?`,
            a: `${recentlySold.count.toLocaleString('en-US')} ${soldNoun}${recentlySold.count === 1 ? '' : 's'} sold in ${city.name} in the last 12 months${
              recentlySold.activeCount != null ? `, and ${recentlySold.activeCount} ${recentlySold.activeCount === 1 ? 'is' : 'are'} for sale now` : ''
            }. See the most recent sales in the Recently Sold section on this page.`,
          },
        ].filter(Boolean)
      : [];
  // New-listing & price-drop alerts on the oceanfront pages (2026-10-24,
  // per Ryan) — narrow enough to stay occasional, unlike citywide alerts,
  // which Ryan turned down. Only when something is for sale there now.
  const oceanfrontNoun = isOceanfrontCombined ? 'homes & condos' : propertyType === 'Condo' ? 'condos' : 'homes';
  const oceanfrontAlert =
    (isOceanfront || isOceanfrontCombined) && (snapshot ? snapshot.count > 0 : total > 0)
      ? {
          label: `${city.name} oceanfront ${oceanfrontNoun}`,
          filter: {
            ...cityListingsQueryParams(citySlug),
            propertyType: isOceanfrontCombined ? 'Home,Condo' : propertyType,
            waterfront: 'Oceanfront',
          },
        }
      : null;
  // Riverfront page search box (2026-12-22, per Ryan): homes and condos
  // (lots have their own pages), only when something is for sale there now.
  const riverfrontAlert =
    isRiverfrontCombined && total > 0
      ? { filter: { ...cityListingsQueryParams(citySlug), propertyType: 'Home,Condo', waterfront: 'Riverfront' } }
      : null;
  // Town-wide alerts on the plain homes/condos pages (2026-11-13, per Ryan:
  // Melbourne Beach homes for sale, the busiest page, had no "new listings
  // in Melbourne Beach" offer except at the very bottom). Oceanfront pages
  // keep their own oceanfront alert above.
  const townAlert =
    !oceanfrontAlert && !waterLand && !isRiverfrontCombined && (propertyType === 'Home' || propertyType === 'Condo') && total > 0
      ? {
          kind: propertyType === 'Condo' ? 'condo' : 'home',
          label: `${city.name} ${propertyType === 'Condo' ? 'condos' : 'homes'}`,
          filter: { ...cityListingsQueryParams(citySlug), propertyType },
        }
      : null;
  // Asking prices, condo communities and pace (2026-11-05, per Ryan:
  // Google's AI answer for Melbourne Beach condos quoted Zillow and
  // Realtor.com for price ranges and named the condo communities). Plain
  // Homes and Condos pages; all numbers live.
  const plainTypePage = !isOceanfront && (propertySlug === 'homes-for-sale' || propertySlug === 'condos-for-sale');
  const typePlural = propertyType === 'Condo' ? 'condos' : 'homes';
  // Oceanfront and riverfront pages too (2026-11-05, per Ryan: Google's
  // answer for Melbourne Beach oceanfront homes quoted Zillow's range).
  const waterPage = isOceanfront || isOceanfrontCombined || isRiverfrontCombined;
  const askSnap = plainTypePage
    ? snapshot || (await getMarketSnapshot({ ...cityListingsQueryParams(citySlug), propertyType: [propertyType] }))
    : waterPage
      ? snapshot ||
        (await getMarketSnapshot({
          ...cityListingsQueryParams(citySlug),
          propertyType: isOceanfrontCombined ? ['Home', 'Condo'] : isRiverfrontCombined ? ['Home', 'Condo', 'Land'] : [propertyType],
          waterfront: isRiverfrontCombined ? 'Riverfront' : 'Oceanfront',
        }))
      : null;
  // Current listings on the water pages (2026-11-06, per Ryan: Google's AI
  // answer for Melbourne Beach oceanfront listed specific homes and condo
  // buildings): a few examples across the price range, and on oceanfront
  // condo pages the buildings with units for sale.
  // Towns without a curated building list (lib/condoBuildings.js) get the
  // building answer from MLS names on the plain Condos page too (2026-11-07,
  // Cape Canaveral).
  const condoListings =
    propertySlug === 'condos-for-sale' && !(condoComparison || []).length
      ? await api
          .getListings({ ...cityListingsQueryParams(citySlug), propertyType: 'Condo', sort: 'price_desc', pageSize: 100 })
          .then((d) => d.results || [])
          .catch(() => [])
      : [];
  // Homes for sale on the plain Homes page (2026-11-08, per Ryan's ranking
  // report: beach-town homes searches rank on page 3+): examples across the
  // price range and the neighborhoods with homes for sale, by MLS name.
  const homeListings =
    propertySlug === 'homes-for-sale'
      ? await api
          .getListings({ ...cityListingsQueryParams(citySlug), propertyType: 'Home', sort: 'price_desc', pageSize: 100 })
          .then((d) => d.results || [])
          .catch(() => [])
      : [];
  const waterListings = waterPage
    ? await api
        .getListings({
          ...cityListingsQueryParams(citySlug),
          propertyType: isOceanfrontCombined ? 'Home,Condo' : isRiverfrontCombined ? 'Home,Condo,Land' : propertyType,
          waterfront: isRiverfrontCombined ? 'Riverfront' : 'Oceanfront',
          sort: 'price_desc',
          pageSize: 100,
        })
        .then((d) => d.results || [])
        .catch(() => [])
    : [];
  const askNoun = isOceanfrontCombined
    ? ['oceanfront home or condo', 'oceanfront homes and condos']
    : isRiverfrontCombined
      ? ['riverfront property', 'riverfront properties']
      : isOceanfront
        ? [`oceanfront ${soldNoun}`, `oceanfront ${typePlural}`]
        : [soldNoun, typePlural];
  const asOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
  const liveTypeFaq = [];
  const typeWaterLine = askSnap?.count > 0 && !waterPage ? await waterfrontPriceLine({ citySlug, cityName: city.name, propertyType }).catch(() => '') : '';
  if (askSnap?.count > 0 && askSnap.median != null) {
    liveTypeFaq.push({
      q: `How much do ${askNoun[1]} cost in ${city.name}?`,
      a:
        `As of ${asOf}, ${askSnap.count.toLocaleString('en-US')} ${askSnap.count === 1 ? askNoun[0] : askNoun[1]} ${askSnap.count === 1 ? 'is' : 'are'} for sale in ${city.name}, ` +
        `with a median asking price of ${formatPrice(askSnap.median)}` +
        (askSnap.low != null && askSnap.high != null && askSnap.low !== askSnap.high ? ` (from ${formatPrice(askSnap.low)} to ${formatPrice(askSnap.high)})` : '') +
        `.${typeWaterLine ? ` ${typeWaterLine}` : ''}` +
        (waterListings.length >= 3
          ? ` Current examples: ${priceSpreadExamples(waterListings)
              .map((l) => exampleText(l, isOceanfrontCombined || isRiverfrontCombined))
              .join('; ')}.`
          : homeListings.length >= 3
            ? ` Current examples: ${priceSpreadExamples(homeListings).map((l) => exampleText(l)).join('; ')}.`
            : '') +
        // Mobile and manufactured homes aren't listed on the site (2026-11-09,
        // per Ryan: Google's AI quoted Melbourne Beach homes "from $40,000"
        // from sites that include 55+ mobile home parks).
        (propertyType === 'Home' && plainTypePage ? ' These figures leave out mobile and manufactured homes.' : '') +
        ' Prices update hourly from the Space Coast MLS.',
    });
  }
  const buildingsForSale = (condoComparison || []).filter((r) => r.forSale > 0 && r.low != null).slice(0, 8);
  if ((propertySlug === 'condos-for-sale' || comparisonOceanfront) && buildingsForSale.length >= 2) {
    liveTypeFaq.push({
      q: comparisonOceanfront
        ? `Which oceanfront condo buildings in ${city.name} have units for sale?`
        : `Which condo communities in ${city.name} have units for sale?`,
      a:
        `As of ${asOf}: ` +
        buildingsForSale
          .map((r) => {
            const rent = rentalPhrase(r.rentalMinimum);
            return `${r.building.name}, ${r.forSale} for sale${r.high != null && r.high !== r.low ? ` from ${formatPrice(r.low)} to ${formatPrice(r.high)}` : ` at ${formatPrice(r.low)}`}${rent ? `, ${rent}` : ''}`;
          })
          .join('; ') +
        '. Each rental minimum is the one most often shown in that building’s MLS listings; confirm the current rules with the association. See the condo community comparison on this page for sold prices, HOA fees and rental rules.',
    });
  }
  // Oceanfront condo buildings from the MLS names where the building list
  // (lib/condoBuildings.js) doesn't cover the town.
  if ((comparisonOceanfront || propertySlug === 'condos-for-sale') && buildingsForSale.length < 2) {
    const mlsBuildings = buildingsFromListings(comparisonOceanfront ? waterListings : condoListings).slice(0, 8);
    if (mlsBuildings.length >= 2) {
      liveTypeFaq.push({
        q: comparisonOceanfront
          ? `Which oceanfront condo buildings in ${city.name} have units for sale?`
          : `Which condo communities in ${city.name} have units for sale?`,
        a:
          `As of ${asOf}: ` +
          mlsBuildings
            .map((b) => {
              const rent = rentalPhrase(b.rentalMinimum);
              return `${b.name}, ${b.count} for sale${b.high !== b.low ? ` from ${formatPrice(b.low)} to ${formatPrice(b.high)}` : ` at ${formatPrice(b.low)}`}${rent ? `, ${rent}` : ''}`;
            })
            .join('; ') +
          '. Building names and rental minimums are from MLS listings; confirm the current rules with the association, and ask Ryan about HOA fees for any building.',
      });
    }
  }
  // Oceanfront vs. river vs. canal homes on the riverfront page (2026-12-27, per Ryan).
  const waterfrontItem = isRiverfrontCombined ? await waterfrontHomesFaq({ citySlug, cityName: city.name, asOf }) : null;
  if (waterfrontItem) liveTypeFaq.push(waterfrontItem);
  // Typical HOA fees and reserves on the condo pages (2026-12-27, per Ryan);
  // takes the place of the town's written HOA answer there.
  const feeItem =
    propertySlug === 'condos-for-sale' || comparisonOceanfront
      ? await condoFeeFaq({ cityName: city.name, params: cityListingsQueryParams(citySlug), oceanfront: comparisonOceanfront, asOf })
      : null;
  if (feeItem) liveTypeFaq.push(feeItem);
  // The town's own name ("Indian Harbour Beach Sec 3") isn't a neighborhood.
  const homeNeighborhoods = neighborhoodsFromListings(homeListings)
    .filter((n) => n.name.toLowerCase() !== city.name.toLowerCase())
    .slice(0, 8);
  if (homeNeighborhoods.length >= 3) {
    liveTypeFaq.push({
      q: `Which neighborhoods in ${city.name} have homes for sale?`,
      a:
        `As of ${asOf}: ` +
        homeNeighborhoods
          .map((n) => `${n.name}, ${n.count} for sale${n.high !== n.low ? ` from ${formatPrice(n.low)} to ${formatPrice(n.high)}` : ` at ${formatPrice(n.low)}`}`)
          .join('; ') +
        `. Neighborhood names are from MLS listings and update hourly; ask Ryan about any ${city.name} neighborhood.`,
    });
  }
  const pace = marketReport?.city;
  if (plainTypePage && pace?.count >= 5 && pace.medianDaysOnMarket != null) {
    liveTypeFaq.push({
      q: `How fast are ${typePlural} selling in ${city.name}?`,
      a:
        `Over the last 12 months, ${typePlural} in ${city.name} sold after a median of ${pace.medianDaysOnMarket} days on market` +
        (pace.medianSaleToListPct ? `, for a median of ${pace.medianSaleToListPct}% of their asking price` : '') +
        '. Based on Space Coast MLS sales.',
    });
  }
  // Closest airports (2026-11-30, per Ryan) on each town's homes and condos
  // pages; Melbourne Beach homes already answers it in its Living Q&A.
  const airportItem =
    (propertySlug === 'homes-for-sale' || propertySlug === 'condos-for-sale') &&
    !(citySlug === 'melbourne-beach' && propertySlug === 'homes-for-sale') &&
    city.latitude != null &&
    city.longitude != null
      ? airportFaq(city.name, [Number(city.latitude), Number(city.longitude)], { vero: citySlug === 'melbourne-beach' })
      : null;
  if (airportItem) liveTypeFaq.push(airportItem);
  // "Living in …" Q&A shown on this page, for the FAQPage structured data;
  // and the written FAQ items it already covers are dropped (2026-11-30).
  const livingSchema =
    citySlug === 'melbourne-beach' && propertySlug === 'homes-for-sale'
      ? livingMelbourneBeachQa()
      : citySlug === 'cape-canaveral' && propertySlug === 'condos-for-sale'
        ? livingCapeCanaveralQa()
        : citySlug === 'cocoa-beach' && propertySlug === 'condos-for-sale'
          ? livingCocoaBeachQa()
          : citySlug === 'viera-west' && propertySlug === 'homes-for-sale'
            ? livingVieraWestQa()
            : citySlug === 'merritt-island' && propertySlug === 'homes-for-sale'
              ? livingMerrittIslandQa()
              : citySlug === 'satellite-beach' && propertySlug === 'homes-for-sale'
                ? livingSatelliteBeachQa()
                : citySlug === 'indialantic' && propertySlug === 'homes-for-sale'
                  ? livingIndialanticQa()
                  : citySlug === 'indian-harbour-beach' && propertySlug === 'homes-for-sale'
                    ? livingIndianHarbourBeachQa()
                    : citySlug === 'cocoa-beach' && propertySlug === 'homes-for-sale'
                      ? livingCocoaBeachHomesQa()
                      : [];
  const COVERED_BY_LIVING =
    citySlug === 'melbourne-beach' && propertySlug === 'homes-for-sale'
      ? ['What flood zones are in Melbourne Beach?', 'Is Melbourne Beach on a barrier island?']
      : [];
  // VA-approved condos Q&A (2026-12-20, per Ryan) — from the VA's Condo
  // Report, see VA_CONDO_LIST_DATE in lib/condoBuildings.js.
  if (propertySlug === 'condos-for-sale' && VA_APPROVED_NO_PAGE[citySlug]) {
    const vaNames = vaApprovedBuildings(citySlug).map((b) => b.name);
    liveTypeFaq.push({
      q: `Which ${city.name} condos are VA approved?`,
      a: `As of ${VA_CONDO_LIST_DATE}, the VA's official Condo Report lists ${vaNames.length} approved condominiums in ${city.name}: ${vaNames.slice(0, -1).join(', ')} and ${vaNames[vaNames.length - 1]}. A VA loan can only be used in a building on that list, and projects can drop off it, so have your lender confirm the building's current status before you make an offer. Every condo for sale in these buildings is on our VA-approved condos page: brevardcoastalhomes.com/${citySlug}/va-approved-condos.`,
    });
  }
  const writtenFaq = (listingsFaqItems || []).filter(
    (it) => !COVERED_BY_LIVING.includes(it.q) && !(feeItem && it.q.startsWith('Are there HOA fees'))
  );
  const faqItems =
    writtenFaq.length || liveSoldFaq.length || liveTypeFaq.length ? [...liveTypeFaq, ...liveSoldFaq, ...writtenFaq] : null;
  const pageTitle = isOceanfrontCombined
    ? `Oceanfront Homes & Condos For Sale in ${city.name}, FL`
    : isRiverfrontCombined
      ? `Riverfront Homes, Condos & Land For Sale in ${city.name}, FL`
      : pageSeo?.h1 ||
        seo?.h1 ||
        (isOceanfront
          ? `Oceanfront ${PROPERTY_TYPE_LABEL[propertyType]} For Sale in ${city.name}, FL`
          : `${PROPERTY_TYPE_LABEL[propertyType]} in ${city.name}, FL`);
  const itemListSchema = buildItemListSchema({
    pageTitle,
    path: `/${citySlug}/${propertySlug}`,
    listings: results,
    total,
    pageStart: rangeStart,
  });
  const combinedJsonLd = [
    ...(jsonLd || []),
    ...(itemListSchema ? [itemListSchema] : []),
    ...(pageSeo ? buildCityPlaceSchema(citySlug, { latitude: city.latitude, longitude: city.longitude }) : []),
  ];

  // Real per-listing coordinates come from the Spark MLS sync (null until
  // then); the map center falls back to the city's own coordinate so it's
  // always centered on the right place even with zero pins to show yet.
  const mapCenter = city.latitude != null && city.longitude != null ? { lat: city.latitude, lng: city.longitude } : null;

  // The homes box's closing paragraph (Viera West's community links,
  // Indian Harbour Beach's location line), shown in its details half.
  const homeGlanceExtra =
        citySlug === 'viera-west' ? (
          <>
            <strong>Communities:</strong> gated custom-home communities{' '}
            <Link href="/neighborhoods/adelaide">Adelaide</Link>, <Link href="/neighborhoods/aripeka">Aripeka</Link> and{' '}
            <Link href="/neighborhoods/summer-lakes">Summer Lakes</Link>; Viera Builders communities including{' '}
            <Link href="/neighborhoods/laurasia">Laurasia</Link>, <Link href="/neighborhoods/pangea-park">Pangea Park</Link>,{' '}
            <Link href="/neighborhoods/reeling-park">Reeling Park</Link> and <Link href="/neighborhoods/atlin-cove">Atlin Cove</Link>;
            and 55+ communities <Link href="/neighborhoods/del-webb-viera">Del Webb at Viera</Link>,{' '}
            <Link href="/neighborhoods/heritage-isle">Heritage Isle</Link> and{' '}
            <Link href="/neighborhoods/bridgewater-at-viera">Bridgewater at Viera</Link>.
          </>
        ) : citySlug === 'merritt-island' ? (
          <>
            <strong>Neighborhoods:</strong> Merritt Island spans ZIP codes 32953 (north) and 32952 (south), with
            similar median sale prices in both over the past year. The busiest neighborhoods for home sales
            include Surfside Estates, Diana Shores, Catalina Isle Estates, Villa de Palmas, The Savannahs, Hampton Homes
            and Sunset Lakes. Newer construction includes Island Forest Preserve, Egrets Landing and Savannah Landings.
            About one in four homes sold here is on the water, along canals and the Banana and Indian Rivers; gated
            waterfront communities include <Link href="/neighborhoods/lansing-island">Lansing Island</Link> and{' '}
            <Link href="/neighborhoods/tortoise-island">Tortoise Island</Link>, and{' '}
            <Link href="/neighborhoods/south-merritt-island">South Merritt Island</Link> covers the riverfront and canal homes
            along South Tropical Trail on the south end of the island.
          </>
        ) : citySlug === 'rockledge' ? (
          <>
            <strong>Neighborhoods:</strong> the busiest Rockledge neighborhoods for home sales over the past year
            include Viera North (part of Viera East), Buckingham at Levitt Park, Chelsea Park, Three Meadows, Pineland
            Park, Indigo Crossing and Pine Cove. New-construction communities include Catamaran Cove, Harvest Landing,
            Fiske Terrace and Brackenwood. Riverfront homes line historic Rockledge Drive along the Indian River, and
            Viera&rsquo;s gated custom-home community <Link href="/neighborhoods/adelaide">Adelaide</Link> also has
            Rockledge addresses.
          </>
        ) : citySlug === 'viera' ? (
          <>
            <strong>Communities:</strong> this page covers Viera east of I-95, including Viera East,{' '}
            <Link href="/neighborhoods/suntree">Suntree</Link> and{' '}
            <Link href="/neighborhoods/modern-duran">Modern Duran</Link>. Viera&rsquo;s newer gated and Viera Builders
            communities are west of I-95 on the <Link href="/viera-west/homes-for-sale">Viera West homes page</Link>:{' '}
            <Link href="/neighborhoods/adelaide">Adelaide</Link>, <Link href="/neighborhoods/aripeka">Aripeka</Link>,{' '}
            <Link href="/neighborhoods/summer-lakes">Summer Lakes</Link>, <Link href="/neighborhoods/pangea-park">Pangea Park</Link>,{' '}
            <Link href="/neighborhoods/laurasia">Laurasia</Link> and the 55+ communities{' '}
            <Link href="/neighborhoods/del-webb-viera">Del Webb at Viera</Link> and{' '}
            <Link href="/neighborhoods/heritage-isle">Heritage Isle</Link>.
          </>
        ) : citySlug === 'indian-harbour-beach' ? (
          <>
            <strong>Location:</strong> Indian Harbour Beach sits on the barrier island between the Atlantic Ocean and
            the Banana River, south of Satellite Beach and north of the Eau Gallie Causeway, with quick access to A1A
            and mainland Melbourne. Many homes are on residential canals with boat access to the river; others are a
            short walk to the beach, Bicentennial Beach Park and Gleason Park. Most homes are zoned for Ocean
            Breeze Elementary, Hoover Middle and Satellite High.
          </>
        ) : null;

  return (
    <div>
      {/* Page-specific starter text for the phone Text bar (2026-12-07, per Ryan: make reaching out as easy as possible). */}
      {city?.name && (
        <ContactBarMessage
          message={`Hi Ryan, I'm looking at ${
            isOceanfrontCombined
              ? 'oceanfront homes and condos'
              : isRiverfrontCombined
                ? 'riverfront homes'
                : waterLand
                  ? 'waterfront lots'
                  : `${isOceanfront ? 'oceanfront ' : ''}${{ Home: 'homes', Condo: 'condos', Land: 'land' }[propertyType] || 'homes'}`
          } in ${city.name}. Can you help?`}
        />
      )}
      {combinedJsonLd.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(combinedJsonLd) }} />
      )}

      <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 0' }}>
        {/* fontFamily: Inter Tight (2026-08-21, per Ryan: "Change the font
            to inter tight on all the pages city & neighborhood
            descriptions") — this H1 is the only "description"-style text
            on this page (no separate description paragraph exists, just
            this heading + the "N results" line below it). */}
        <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 8, fontFamily: 'var(--font-inter-tight)' }}>
          {isOceanfrontCombined
            ? `Oceanfront Homes & Condos For Sale in ${city.name}, FL`
            : isRiverfrontCombined
              ? `Riverfront Homes, Condos & Land For Sale in ${city.name}, FL`
              : pageSeo?.h1 ||
                seo?.h1 ||
                (isOceanfront
                  ? `Oceanfront ${PROPERTY_TYPE_LABEL[propertyType]} For Sale in ${city.name}, FL`
                  : `${PROPERTY_TYPE_LABEL[propertyType]} in ${city.name}, FL`)}
        </h1>
        {/* Intro copy — see CITY_PAGE_TYPE_NOUN/CITY_PAGE_SEARCH_NOUN's
            comment above for the original city-page request, and
            introTypeNoun/introSearchNoun's comment above for the 2026-09-16
            follow-up extending this to the 5-city Oceanfront pages too (per
            Ryan: "Can you do these changes for all of the search oceanfront
            pages also.") — now renders unconditionally across all 3 page
            shapes this route handles (plain city Homes/Condos/Land,
            Oceanfront Homes/Condos, and the combined Oceanfront "Listings"
            view), with introTypeNoun/introSearchNoun already carrying the
            right "oceanfront "-prefixed or "properties"/"property" wording
            for each. "Contact Us Today" bold + underlined + a live link via
            ContactUsTrigger.js (the same "Contact Us" popup Nav.js opens),
            per Ryan: "is a live link & underlined like you did in the
            neighborhood pages" — identical <strong><ContactUsTrigger>
            pattern already used on the Adelaide/Aripeka/Harbor Island Beach
            Club/Tortoise Island/Lansing Island/Summer Lakes/Aquarina/
            Suntree neighborhood-page blocks and the plain city pages. Same
            18px/muted-dark 2-paragraph styling throughout, for visual
            consistency across every listing page on the site. */}
        <div style={{ marginBottom: 12 }}>
          <IntroMore style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 0 }}>
            {pageSeo?.intro || (
              <>
                Discover {introTypeNoun} for sale in {city.name}, Florida, and let us make your {introSearchNoun}{' '}
                search easier. We&rsquo;ll help you compare properties, arrange private showings, negotiate with
                sellers, and guide you through every step from your initial search to closing.
              </>
            )}
          </IntroMore>
          {/* "Start your search today. Contact Us Today" line dropped 2026-12-08
              (per Ryan: declutter above the listings); the Call/Text bar covers it. */}
        </div>
        {/* Above the listings, one short line (2026-12-08, per Ryan: declutter
            above the listings). The full "at a Glance" boxes, the area guide and
            neighborhood links and the guide offer moved below the listings. */}
        {CONDO_GLANCE_CITIES.has(citySlug) && propertySlug === 'condos-for-sale' && (
          <CondosAtAGlance citySlug={citySlug} cityName={city.name} asOf={asOf} mode="line" />
        )}
        {/* "Jump to a building" dropdown (2026-12-20, per Ryan) — starting with
            Cocoa Beach; add towns to CONDO_JUMP_CITIES once Ryan likes it. */}
        {CONDO_JUMP_CITIES.has(citySlug) && propertySlug === 'condos-for-sale' && (
          <CondoBuildingJump
            cityName={city.name}
            buildings={condoBuildings(citySlug).map((b) => ({ name: b.name, href: condoBuildingHref(citySlug, b) }))}
          />
        )}
        {/* VA-approved condos link (2026-12-20, per Ryan): one plain line,
            not a banner, for buyers near Patrick Space Force Base. */}
        {VA_APPROVED_NO_PAGE[citySlug] && propertySlug === 'condos-for-sale' && (
          <p className="va-condos-link">
            Using a VA loan?{' '}
            <Link href={`/${citySlug}/va-approved-condos`}>See VA-approved {city.name} condos &rarr;</Link>
          </p>
        )}
        {HOME_GLANCE_CITIES.has(citySlug) && propertySlug === 'homes-for-sale' && (
          <PropertyAtAGlance citySlug={citySlug} cityName={city.name} asOf={asOf} propertyType="Home" mode="line" />
        )}
      </div>

      <FilterBar
        waterfrontFlags={city.filters}
        showZoning={propertyType === 'Land'}
        excludeWaterfrontOptions={excludeWaterfrontOptions}
        // Oceanfront pages (per Ryan, 2026-08-22) lock the Waterfront
        // filter to Oceanfront server-side (see the getListings call
        // above) — showing a Waterfront dropdown that could uncheck the
        // very filter defining the page wouldn't make sense, so it's
        // hidden entirely rather than just pre-checked.
        hideWaterfront={Boolean(waterLand) || isOceanfront || isOceanfrontCombined || isRiverfrontCombined}
        // Property Type stays visible (so a visitor can still narrow to
        // just Homes or just Condos, or view both together) but Land is
        // excluded from its options — Ryan's request was specifically
        // "Oceanfront Condos & Homes," and Land isn't part of these pages.
        propertyTypeOptions={isOceanfront || isOceanfrontCombined ? ['Home', 'Condo'] : undefined}
        priceBands={propertyType === 'Condo' ? CONDO_PRICE_BANDS : undefined}
        show55Filter={show55Filter}
        // "Acreage" sort option (per Ryan, 2026-08-15) — kept only on this
        // city's own Land route; hidden on its Homes/Condos routes, where
        // every listing's acreage is null anyway. See FilterBar.js's
        // hideAcreageSort comment.
        hideAcreageSort={propertyType !== 'Land'}
        extraActions={
          showPropertyManagementCTA ? (
            <HarborIslandInquiryModals areaLabel={city.name} />
          ) : showBuildingCTA ? (
            <BuildingInquiryModal />
          ) : undefined
        }
      />

      <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px' }}>
        {/* "Email me new homes that match this search" (2026-11-15) — only once the visitor filters. */}
        {['priceMin', 'priceMax', 'beds', 'baths'].some((k) => searchParams[k]) && (
          <SearchMatchAlert
            place={city.name}
            filter={{
              ...cityListingsQueryParams(citySlug),
              propertyType: effectivePropertyTypes,
              priceMin: searchParams.priceMin,
              priceMax: searchParams.priceMax,
              beds: searchParams.beds,
              baths: searchParams.baths,
              waterfront: pageWaterfront,
              seniorCommunity: searchParams.seniorCommunity,
            }}
          />
        )}
        <ListingResultsLayout
          mapCenter={mapCenter}
          results={results}
          resultsLabel={total === 0 ? '0 results' : `${rangeStart}-${rangeEnd} of ${total} ${typeLabel}`}
          // Hidden while the visitor filters: SearchMatchAlert offers the closer match (2026-11-15).
          labelExtra={(oceanfrontAlert || riverfrontAlert || townAlert) && !['priceMin', 'priceMax', 'beds', 'baths'].some((k) => searchParams[k]) ? (
            // One-line email box (2026-12-25, per Ryan: same on all pages).
            // Pages with the budget box below link to it, so alerts match the
            // visitor's price and bedrooms (2026-12-25, per Ryan).
            oceanfrontAlert || riverfrontAlert || SEARCH_BOX_TOWNS[citySlug] !== undefined ? (
              <AlertJumpLine />
            ) : (
              <ListingAlertSignup inline label={city.name} kind={townAlert.kind} filter={townAlert.filter} />
            )
          ) : undefined}
          page={page}
          totalPages={totalPages}
        />
        {/* Calls to action right under the listings (2026-11-30, per Ryan):
            new-listing alerts, then the free relocation guide. */}
        {/* Oceanfront and riverfront pages get the same "Tell us what you're
            looking for" box as the town pages (2026-12-22, per Ryan: "add this
            to ... oceanfront & riverfront pages too"), in place of the plain
            oceanfront email alert box. Email sign-ups still get the alerts. */}
        {oceanfrontAlert && (
          <HomeSearchRequest
            cityName={city.name}
            kind={isOceanfrontCombined ? 'any' : propertyType === 'Condo' ? 'condo' : 'home'}
            water="oceanfront"
            baseFilter={oceanfrontAlert.filter}
            place={`${citySlug.replace(/-/g, '_')}_oceanfront_search`}
          />
        )}
        {riverfrontAlert && (
          <HomeSearchRequest
            cityName={city.name}
            kind="any"
            water="riverfront"
            baseFilter={riverfrontAlert.filter}
            place={`${citySlug.replace(/-/g, '_')}_riverfront_search`}
          />
        )}
        {/* "Tell Ryan what you're looking for" (2026-12-08, per Ryan): price,
            bedrooms and, in the beach towns, oceanfront or not, in place of
            the plain email alert box. Email sign-ups still get the alerts. */}
        {townAlert && SEARCH_BOX_TOWNS[citySlug] !== undefined ? (
          <HomeSearchRequest
            cityName={city.name}
            kind={townAlert.kind}
            oceanfront={SEARCH_BOX_TOWNS[citySlug]}
            baseFilter={townAlert.filter}
            place={`${citySlug.replace(/-/g, '_')}_${townAlert.kind}_search`}
          />
        ) : townAlert ? (
          <ListingAlertSignup
            label={city.name}
            kind={townAlert.kind}
            filter={townAlert.filter}
            title={`Get new ${townAlert.label} & price drops by email`}
          />
        ) : null}
        {/* What clients say (2026-12-10, per Ryan), after the signup box. */}
        <ReviewStrip picks={['jeffrey', 'barbara']} className="review-strip--page" />
        {/* Free relocation guide offer, opening with this town (2026-10-11). */}
        <RelocationGuidePromo townSlug={citySlug} />
        {/* Moved from above the listings (2026-12-08, per Ryan: declutter). */}
        {/* Oceanfront "at a Glance" (2026-11-27) — live MLS numbers by type,
            see components/OceanfrontAtAGlance.js. */}
        {OCEANFRONT_GLANCE_CITIES.has(citySlug) &&
          (isOceanfront || isOceanfrontCombined || waterLand?.waterfront === 'Oceanfront') && (
            <OceanfrontAtAGlance citySlug={citySlug} cityName={city.name} asOf={asOf} />
          )}
        {/* Condos "at a Glance" (2026-11-27) — see components/CondosAtAGlance.js. */}
        {CONDO_GLANCE_CITIES.has(citySlug) && propertySlug === 'condos-for-sale' && (
          <CondosAtAGlance citySlug={citySlug} cityName={city.name} asOf={asOf} showBuildingsLink={Boolean(condoComparison?.length)} />
        )}
        {/* Homes "at a Glance" (2026-11-27). */}
        {HOME_GLANCE_CITIES.has(citySlug) && propertySlug === 'homes-for-sale' && (
          <PropertyAtAGlance
            citySlug={citySlug}
            cityName={city.name}
            asOf={asOf}
            propertyType="Home"
            extra={homeGlanceExtra}
          />
        )}
        {/* Details halves of the town "at a Glance" boxes (2026-11-28, per Ryan:
            too tall above the listings on phones). */}
        {CONDO_GLANCE_CITIES.has(citySlug) && propertySlug === 'condos-for-sale' && (
          <CondosAtAGlance citySlug={citySlug} cityName={city.name} asOf={asOf} showBuildingsLink={Boolean(condoComparison?.length)} mode="details" />
        )}
        {HOME_GLANCE_CITIES.has(citySlug) && propertySlug === 'homes-for-sale' && (
          <PropertyAtAGlance citySlug={citySlug} cityName={city.name} asOf={asOf} propertyType="Home" extra={homeGlanceExtra} mode="details" />
        )}
        {/* Area guide, neighborhood links and guide offer (moved below the listings 2026-12-08). */}
        {/* Area Guide link (2026-09-24, per Ryan: "Add a link to the top of
            the page... right under the intro text" — a single small text
            link, not a third button, per his "very easy to navigate
            without a lot of text" instruction, so it adds no visual weight
            to the listings page itself. */}
        {showAreaGuideLink && (
          <p style={{ fontSize: 15, marginBottom: 12 }}>
            <Link href={`/${citySlug}/area-guide`} style={{ color: '#000', textDecoration: 'underline' }}>
              {city.name} Area Guide →
            </Link>
          </p>
        )}
        <NeighborhoodLinkRow cityName={city.name} links={CITY_NEIGHBORHOOD_LINKS[citySlug]} />
        {/* Oceanfront cross-link (2026-09-26, per Ryan) — see
            showOceanfrontCrossLink's own comment above. Descriptive link
            text ("See Oceanfront Condos For Sale") rather than the "Click
            Here" Ryan first suggested, matching every other link's style on
            this page/site (better for SEO and for anyone using a screen
            reader, where link text needs to make sense out of context) —
            Ryan said to use whatever wording works best. */}
        {showOceanfrontCrossLink && (
          <p style={{ fontSize: 15, marginBottom: 12 }}>
            Looking for oceanfront {propertyType === 'Condo' ? 'condos' : 'homes'} in {city.name}?{' '}
            <Link
              href={`/${citySlug}/${OCEANFRONT_PROPERTY_TYPE_TO_SLUG[propertyType]}`}
              style={{ color: '#000', textDecoration: 'underline' }}
            >
              See Oceanfront {propertyType === 'Condo' ? 'Condos' : 'Homes'} For Sale →
            </Link>
          </p>
        )}
        {/* Condo-community cross-links (per Ryan, 2026-09-19 — see
            isMelbourneBeachCondos's comment above). Started with just Beach
            Woods (the new /neighborhoods/beach-woods page), then extended
            same day to also link Harbor Island Beach Club's and Aquarina's
            own Condo-filtered views (?propertyType=Condo, per Ryan's exact
            URLs) from this same page. Aquarina is a real Melbourne Beach
            neighborhood, so that one's a natural fit; Harbor Island Beach
            Club is actually seeded under Indian Harbour Beach (see
            NEIGHBORHOODS in the backend's seed.js) — linked here anyway
            since Ryan asked for it by name/URL specifically, not because it
            shares Melbourne Beach as its city.
            One combined sentence with all 3 links, not three separate
            paragraphs or the bold grid style used for the Viera Builders
            sibling links — this is a short "see also" list pointing off
            this page to related communities, not a cluster of sibling pages
            linking to each other, so the lighter treatment (matching the
            Adelaide/Aripeka/etc. "Contact Us Today" paragraph styling
            already on this same page) fits better than a big call-to-action
            block would. Order is Harbor Island Beach Club, then Aquarina,
            then Beach Woods last, per Ryan's explicit reorder request
            (2026-09-19, same day) — originally Beach Woods was listed
            first. */}
        {/* The "Looking for a specific community?" sentence (Harbor Island
            Beach Club, Aquarina, Beach Woods) moved into the Melbourne Beach
            Condo Communities & Buildings directory below the listings
            (2026-10-08, per Ryan) — see lib/condoBuildings.js. */}
        {/* Oceanfront tips (2026-12-28, per Ryan) — lib/ryansTake.js. */}
        {propertySlug === (citySlug === 'melbourne-beach' ? 'oceanfront-homes-for-sale' : 'oceanfront-condos-for-sale') && (
          <RyansTake slug={`ocean-${citySlug}`} />
        )}
        {/* Relocation guide near the top (2026-11-13) — GuideStrip.js. */}
        {/* Condo pages offer the town's condo guide (2026-11-14). */}
        {propertyType === 'Condo' && condoGuideForTown(citySlug) ? (
          <NeighborhoodGuideStrip
            slug={condoGuideForTown(citySlug)}
            label={(oceanfrontAlert || townAlert)?.label || `${city.name} condos`}
            filter={(oceanfrontAlert || townAlert)?.filter || { ...cityListingsQueryParams(citySlug), propertyType }}
          />
        ) : NEIGHBORHOOD_GUIDES[citySlug] ? (
          <NeighborhoodGuideStrip
            slug={citySlug}
            label={(oceanfrontAlert || townAlert)?.label || `${city.name} ${propertyType === 'Land' ? 'land' : 'homes'}`}
            filter={(oceanfrontAlert || townAlert)?.filter || { ...cityListingsQueryParams(citySlug), propertyType }}
          />
        ) : (
          GUIDE_TOWNS[citySlug] && <GuideStrip townSlug={citySlug} />
        )}
        {/* Neighborhoods compared (2026-11-29, per Ryan) — NeighborhoodsCompared.js. */}
        {citySlug === 'melbourne-beach' && propertySlug === 'homes-for-sale' && (
          <NeighborhoodsCompared cityName={city.name} neighborhoods={MELBOURNE_BEACH_NEIGHBORHOODS} asOf={asOf} />
        )}
        {/* Cape Canaveral: closest-to-the-port table and Living Q&A (2026-11-30, per Ryan) — LivingInCapeCanaveral.js. */}
        {citySlug === 'cape-canaveral' && propertySlug === 'condos-for-sale' && <LivingInCapeCanaveral />}
        {/* Living in Cocoa Beach Q&A (2026-11-30, per Ryan) — LivingInCocoaBeach.js. */}
        {citySlug === 'cocoa-beach' && propertySlug === 'condos-for-sale' && <LivingInCocoaBeach />}
        {/* Living in Melbourne Beach Q&A (2026-11-29, per Ryan) — LivingInMelbourneBeach.js. */}
        {citySlug === 'melbourne-beach' && propertySlug === 'homes-for-sale' && <LivingInMelbourneBeach />}
        {/* Living in Viera West Q&A + distances (2026-11-30, per Ryan). */}
        {citySlug === 'viera-west' && propertySlug === 'homes-for-sale' && (
          <TownNeighborhoodsCompared cityName="Viera West" list={VIERA_WEST_NEIGHBORHOODS} asOf={asOf} showWater={false} bestHref="/best-neighborhoods-viera" />
        )}
        {citySlug === 'viera-west' && propertySlug === 'homes-for-sale' && <LivingInVieraWest />}
        {/* Merritt Island neighborhoods compared + Living Q&A (2026-12-01, per Ryan). */}
        {citySlug === 'merritt-island' && propertySlug === 'homes-for-sale' && <MerrittIslandNeighborhoods asOf={asOf} />}
        {citySlug === 'merritt-island' && propertySlug === 'homes-for-sale' && <LivingOnMerrittIsland />}
        {citySlug === 'cocoa-beach' && propertySlug === 'homes-for-sale' && (
          <TownNeighborhoodsCompared cityName="Cocoa Beach" list={COCOA_BEACH_NEIGHBORHOODS} asOf={asOf} bestHref="/best-neighborhoods-cocoa-beach" bestName="Cocoa Beach" />
        )}
        {citySlug === 'cocoa-beach' && propertySlug === 'homes-for-sale' && <LivingInCocoaBeachHomes />}
        {citySlug === 'satellite-beach' && propertySlug === 'homes-for-sale' && (
          <TownNeighborhoodsCompared cityName="Satellite Beach" list={SATELLITE_BEACH_NEIGHBORHOODS} asOf={asOf} bestHref="/best-neighborhoods-satellite-beach" bestName="Satellite Beach" />
        )}
        {citySlug === 'satellite-beach' && propertySlug === 'homes-for-sale' && <LivingInSatelliteBeach />}
        {citySlug === 'viera' && propertySlug === 'homes-for-sale' && (
          <TownNeighborhoodsCompared cityName="Viera" list={VIERA_NEIGHBORHOODS} asOf={asOf} showWater={false} bestHref="/best-neighborhoods-viera" />
        )}
        {citySlug === 'indian-harbour-beach' && propertySlug === 'homes-for-sale' && (
          <TownNeighborhoodsCompared cityName="Indian Harbour Beach" list={INDIAN_HARBOUR_BEACH_NEIGHBORHOODS} asOf={asOf} bestHref="/best-neighborhoods-indian-harbour-beach" bestName="Indian Harbour Beach" />
        )}
        {citySlug === 'indian-harbour-beach' && propertySlug === 'homes-for-sale' && <LivingInIndianHarbourBeach />}
        {citySlug === 'indialantic' && propertySlug === 'homes-for-sale' && (
          <TownNeighborhoodsCompared cityName="Indialantic" list={INDIALANTIC_NEIGHBORHOODS} asOf={asOf} bestHref="/best-neighborhoods-indialantic" bestName="Indialantic" />
        )}
        {citySlug === 'indialantic' && propertySlug === 'homes-for-sale' && <LivingInIndialantic />}
        {/* Relocation guide as a gentle pop-up offer (2026-10-13) — PageEmailPrompt.js. */}
        {GUIDE_TOWNS[citySlug] && <PageEmailPrompt townSlug={citySlug} townName={GUIDE_TOWNS[citySlug]} />}
      </div>

      <CondoBuildingComparison
        rows={condoComparison}
        citySlug={citySlug}
        cityName={city.name}
        oceanfrontOnly={comparisonOceanfront}
        distances={citySlug === 'cape-canaveral' ? TO_COVE_MI : citySlug === 'cocoa-beach' && !comparisonOceanfront ? COCOA_LANDMARK_DISTANCES : citySlug === 'melbourne-beach' && !comparisonOceanfront ? MB_BUILDING_DISTANCES : null}
        distanceLabel={citySlug === 'cape-canaveral' ? 'To the Cove (Port Canaveral)' : citySlug === 'melbourne-beach' ? 'To Publix & Sebastian Inlet' : 'To Ron Jon & the Pier'}
        bestHref={citySlug === 'cocoa-beach' ? '/best-condos-cocoa-beach' : citySlug === 'cape-canaveral' ? '/best-condos-cape-canaveral' : null}
      />

      {/* Condo building directory (2026-10-08, per Ryan) — Condos page only;
          renders nothing for cities without buildings in lib/condoBuildings.js. */}
      {propertySlug === 'condos-for-sale' && (
        <CondoBuildingDirectory
          citySlug={citySlug}
          cityName={city.name}
          heading={citySlug === 'melbourne-beach' ? 'Melbourne Beach Condo Communities & Buildings' : undefined}
          intro={
            citySlug === 'melbourne-beach'
              ? 'Condo communities and buildings in Melbourne Beach with their own pages: listings, recent sales, HOA fees and rental rules, A–Z.'
              : undefined
          }
        />
      )}

      {marketReport && (
        <CityMarketReport cityName={city.name} typeLabel={propertyType === 'Condo' ? 'Condos' : 'Homes'} report={marketReport} />
      )}

      {recentlySold && <RecentlySold name={city.name} data={recentlySold} noun={soldNoun} />}
      {/* Monthly sold report signup, right after Recently Sold (2026-11-30, per Ryan). */}
      {pageSeo && (
        <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px)', maxWidth: 760 }}>
          <SoldReportSignup townName={city.name} filter={cityListingsQueryParams(citySlug)} listingsPath={`/${citySlug}`} />
        </div>
      )}

      {pageSeo && (
        <CityAboutSection
          config={citySeo}
          page={pageSeo}
          currentPath={`/${citySlug}/${propertySlug}`}
          snapshot={snapshot}
          soldReport={false}
        />
      )}

      {/* Collapsed FAQ (2026-09-24, per Ryan — see listingsFaqItems above).
          Placed after the listing grid/pagination, same "below the
          listings" spot Ryan asked for, so it never pushes the listings
          themselves down the page. */}
      {(faqItems || livingSchema.length > 0) && (
        <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
          <Faq items={faqItems} schemaExtra={livingSchema} />
        </div>
      )}
    </div>
  );
}
