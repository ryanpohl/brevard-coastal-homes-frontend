import { medianOf } from '@/lib/median';
import IntroMore from '@/components/IntroMore';
import { buildingsFromListings, rentalPhrase } from '@/lib/listingExamples';
import { notFound } from 'next/navigation';
import { COMPARISON_LINKS, comparisonPath } from '@/lib/comparisons';
import Link from 'next/link';
import * as api from '@/lib/api';
import { neighborhoodViewPath } from '@/lib/neighborhoodViews';
import {
  ADELAIDE_PRICE_BANDS,
  ADELAIDE_BED_OPTIONS,
  ADELAIDE_BATH_OPTIONS,
  ARIPEKA_PROPERTY_TYPE_OPTIONS,
  ARIPEKA_PRICE_BANDS,
  ARIPEKA_BED_OPTIONS,
  ARIPEKA_BATH_OPTIONS,
  HARBOR_ISLAND_BEACH_CLUB_PROPERTY_TYPE_OPTIONS,
  HARBOR_ISLAND_BEACH_CLUB_PRICE_BANDS,
  HARBOR_ISLAND_BEACH_CLUB_BED_OPTIONS,
  HARBOR_ISLAND_BEACH_CLUB_BATH_OPTIONS,
  VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_NEIGHBORHOOD_OPTIONS,
  VIERA_BUILDERS_SUB_COMMUNITIES,
  VIERA_BUILDERS_HUB_SUBDIVISIONS,
  VIERA_BUILDERS_GRID_EXTRAS,
  VIERA_BUILDERS_PRICE_BANDS,
  VIERA_BUILDERS_PROPERTY_TYPE_OPTIONS,
  SOUTH_MERRITT_ISLAND_PRICE_BANDS,
  BEACH_WOODS_SUBDIVISION_NAMES,
  AQUARINA_LISTINGS_FILTER,
  ARIPEKA_LISTINGS_FILTER,
  TORTOISE_ISLAND_SUBDIVISION_NAMES,
  SUMMER_LAKES_SUBDIVISION_NAMES,
  LANSING_ISLAND_LISTINGS_FILTER,
  SOUTH_MERRITT_ISLAND_LAT_MAX,
  SUNTREE_LISTINGS_FILTER,
  NEIGHBORHOOD_AREA_GUIDE_CONTENT,
  NEIGHBORHOOD_LISTINGS_FAQ,
  buildItemListSchema,
  COMMUNITY_SEO,
  COMMUNITY_PHOTOS,
  NEIGHBORHOOD_LANDING_PAGES,
  siblingNeighborhoodLinks,
  neighborhoodLandingFilter,
  VIERA_BUILDERS_HUB_SEO,
  buildCommunitySchema,
  formatPrice,
} from '@/lib/constants';
import FilterBar from '@/components/FilterBar';
import SearchMatchAlert from '@/components/SearchMatchAlert';
import HarborIslandInquiryModals from '@/components/HarborIslandInquiryModals';
import HarborIslandForeclosuresTrigger from '@/components/HarborIslandForeclosuresTrigger';
import ContactUsTrigger from '@/components/ContactUsTrigger';

import ModelTourButton from '@/components/ModelTourButton';
import ListingResultsLayout from '@/components/ListingResultsLayout';
import OutOfStateBuyers from '@/components/OutOfStateBuyers';
import GuideStrip from '@/components/GuideStrip';
import NeighborhoodGuideStrip from '@/components/NeighborhoodGuideStrip';
import BuilderIncentivesSignup from '@/components/BuilderIncentivesSignup';
import RyansTake from '@/components/RyansTake';
import CommunityAtAGlance from '@/components/CommunityAtAGlance';
import CondoBuildingDirectory from '@/components/CondoBuildingDirectory';
import { airportFaq, listingsCenter, MELBOURNE_BEACH_COMMUNITY_SLUGS } from '@/lib/airports';
import { rangeSentence } from '@/lib/rangeSentence';
import { hoaMonthlyTotal } from '@/lib/siteConstants';
import LivingInVieraWest, { VIERA_WEST_DISTANCE_SLUGS, livingVieraWestQa } from '@/components/LivingInVieraWest';
import { guideSlugForPage } from '@/lib/neighborhoodGuides';

// Relocation guide town for neighborhoods filed under the wrong city in the
// listings database (2026-11-13): Harbor Island Beach Club is south of
// Melbourne Beach on A1A, not in Indian Harbour Beach.
const GUIDE_TOWN_FOR_NEIGHBORHOOD = { 'harbor-island-beach-club': 'melbourne-beach' };
// Viera Builders communities with no build lots left (no new-construction
// incentives to offer), per Ryan 2026-11-26: "arrivas village doesn't have
// any more build lots available". These keep the Viera Builders Guide strip.
// Avalonia added 2026-11-27: Viera Builders has sold it out (its About text
// says so; Jack Jeffcoat's page, quoted by Google, says the same).
const INCENTIVES_SOLD_OUT = new Set(['arrivas-village', 'avalonia']);
import AripekaBuilderPrices from '@/components/AripekaBuilderPrices';
import AdelaideBuilderPrices from '@/components/AdelaideBuilderPrices';
import CommunityRequestBox from '@/components/CommunityRequestBox';

// Communities with the basic "Get new listings first" box (components/CommunityRequestBox.js).
const REQUEST_BOX_COMMUNITIES = new Set(['adelaide', 'aripeka', 'summer-lakes', 'harbor-island-beach-club']);
// Slim "Get them first" email line ABOVE the listings, in place of the box
// below them (2026-12-22, per Ryan): communities where homes rarely list.
const SLIM_SIGNUP_COMMUNITIES = new Set([
  'adelaide', 'aripeka', 'summer-lakes', 'harbor-island-beach-club', 'tortoise-island', 'lansing-island', 'laurasia',
]);
// Neighborhoods with the live sale-to-list FAQ answer (2026-12-11).
import { adelaideBuilderFaq } from '@/lib/adelaideBuilders';
import { ARIPEKA_BUILDERS, ARIPEKA_BUILDERS_AS_OF, aripekaBuilderFaq } from '@/lib/aripekaBuilders';
import VieraBuilderPrices from '@/components/VieraBuilderPrices';
import FloorPlanPrices from '@/components/FloorPlanPrices';
import ModelTourText, { modelTourTarget } from '@/components/ModelTourText';
import DelWebbVieraPrices from '@/components/DelWebbVieraPrices';
import { DEL_WEBB_VIERA_SLUG, delWebbVieraFaq, delWebbVieraPriceGuide } from '@/lib/delWebbViera';
import { showsVieraBuilderPrices, vieraBuilderFaq, vieraBuilderPriceGuide } from '@/lib/vieraBuilders';
import ListingAlertSignup, { AlertJumpLine } from '@/components/ListingAlertSignup';
import HomeSearchRequest from '@/components/HomeSearchRequest';
import ReviewStrip from '@/components/ReviewStrip';
import PageEmailPrompt from '@/components/PageEmailPrompt';
import Faq from '@/components/Faq';
import { REALTOR_PAGES } from '@/lib/realtorPages';
import NeighborhoodLinkRow from '@/components/NeighborhoodLinkRow';
import RecentlySold from '@/components/RecentlySold';
import NeighborhoodMarketStats from '@/components/NeighborhoodMarketStats';
import { getNeighborhoodMarketStats, showsNeighborhoodMarketStats } from '@/lib/neighborhoodMarketStats';
import { getRecentlySold, showsRecentlySold } from '@/lib/recentlySold';
import { neighborhoodListingsFilter } from '@/lib/neighborhoodFilters';
import { listingPreviewPhoto, withSocialPreview } from '@/lib/socialPreview';
import { ContactBarMessage } from '@/components/MobileContactBar';
// Prefilled message for the Aripeka off-MLS lots link (2026-10-12, per Ryan).
const ARIPEKA_LOTS_MESSAGE = "Hi Ryan, please send me the full list of Aripeka lots that aren't currently on the MLS.";

// Matches the reference design's "1-30 of 34 Homes" pagination — the
// backend defaults to 24 if this isn't passed.
const PAGE_SIZE = 30;

// Live listing-count meta description prefix (2026-09-22, per Ryan —
// extending the same treatment already added to the city pages, see
// LISTING_COUNT_NOUN's twin comment in
// app/[citySlug]/[propertySlug]/page.js for the full "why": a concrete,
// current-looking number in the search snippet — "125 homes for sale in
// X" — tends to stand out and earn a higher click-through rate versus the
// generic copy every competing result otherwise shows). PREPENDED to
// whatever description text each branch below already builds; additive,
// not a rewrite.
// Unlike the city pages (a distinct canonical URL per property type), a
// neighborhood page's type is driven entirely by the query string, so the
// count here always matches whatever searchParams.propertyType this exact
// request has (or every type combined, for the bare URL) rather than
// defaulting to a single fixed type.
const LISTING_COUNT_NOUN = {
  Home: { singular: 'home', plural: 'homes' },
  Condo: { singular: 'condo', plural: 'condos' },
  Land: { singular: 'lot', plural: 'lots' },
};
const DEFAULT_COUNT_NOUN = { singular: 'listing', plural: 'listings' };
function pickNoun(nounPair, total) {
  return total === 1 ? nounPair.singular : nounPair.plural;
}

// SEO audit fix (2026-09-24, per Ryan: "do these 2 suggestions next",
// pasting the "Trim meta descriptions running past ~160 characters" row —
// same overflow bug and same fix already applied to the sibling city page,
// app/[citySlug]/[propertySlug]/page.js; see that file's own
// META_DESCRIPTION_MAX_LEN/combineDescription comment for the full
// reasoning). This page's countPrefix is prepended to 4 different base
// descriptions below with no length check, so any of them can run past
// Google's ~155-160 character truncation point once a live listing count is
// spliced in — trims at a word boundary and appends a period rather than
// cutting off mid-word/mid-sentence.
const META_DESCRIPTION_MAX_LEN = 160;
function combineDescription(prefix, base, maxLen = META_DESCRIPTION_MAX_LEN) {
  if (!prefix) return base;
  const budget = maxLen - prefix.length;
  if (budget <= 20) return prefix.trim();
  if (base.length <= budget) return `${prefix}${base}`;
  // Prefer ending on a full sentence (2026-10-04) over cutting mid-phrase.
  const sentenceEnd = base.slice(0, budget).lastIndexOf('. ');
  if (sentenceEnd >= 40) return `${prefix}${base.slice(0, sentenceEnd + 1)}`;
  let truncated = base.slice(0, budget);
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > 0) truncated = truncated.slice(0, lastSpace);
  truncated = truncated.replace(/[.,;:—–\s]+$/, '');
  return `${prefix}${truncated}…`;
}

// Live price floor for Google descriptions (2026-10-04, per Ryan: no
// hand-typed prices that go stale). Lowest active list price and count for
// a page's listing filter; priceMin skips rentals the MLS feed includes.
async function fetchActivePriceFloor(listingsFilterParams, propertyType) {
  try {
    const data = await api.getListings({
      ...listingsFilterParams,
      propertyType,
      priceMin: 10000,
      sort: 'price_asc',
      pageSize: 1,
    });
    const total = typeof data.total === 'number' ? data.total : null;
    const low = data.results?.[0]?.price;
    return { total, low: typeof low === 'number' && low > 0 ? low : null };
  } catch {
    return null;
  }
}

// $725K, $1.2M, $1.25M — short enough for a search snippet.
function formatShortPrice(price) {
  if (price >= 1000000) return `$${Number((price / 1000000).toFixed(2))}M`;
  return `$${Math.round(price / 1000)}K`;
}

// "Browse Laurasia homes for sale — a gated…" becomes "9 Laurasia homes for
// sale from $725K — a gated…" while listings are active; otherwise the
// hand-written description is used as is.
// When the count includes lots (2026-12-15: Aquarina's "9 homes and condos"
// was 7 homes/condos + 2 lots), say "and lots" so the number reads right.
function withLivePriceFloor(description, floor, landTotal = 0) {
  if (!description || !floor?.low || !(floor.total >= 2)) return description;
  const match = description.match(/^Browse (.+?) for sale — (.+)$/);
  if (!match) return description;
  let what = match[1];
  if (landTotal > 0 && !/\b(lots?|homesites?|land)\b/i.test(what)) {
    what = / and condos$/.test(what) ? what.replace(/ and condos$/, ', condos and lots') : `${what} and lots`;
  }
  return `${floor.total} ${what} for sale from ${formatShortPrice(floor.low)} — ${match[2]}`;
}

async function buildNeighborhoodListingCountPrefix({ listingsFilterParams, propertyType, neighborhoodName }) {
  if (!neighborhoodName) return '';
  try {
    const floor = await fetchActivePriceFloor(listingsFilterParams, propertyType);
    const total = floor?.total ?? null;
    if (total == null) return '';
    const nounPair =
      Array.isArray(propertyType) && propertyType.length === 1 ? LISTING_COUNT_NOUN[propertyType[0]] || DEFAULT_COUNT_NOUN : DEFAULT_COUNT_NOUN;
    const noun = pickNoun(nounPair, total);
    const from = floor.low ? `, from ${formatShortPrice(floor.low)}` : '';
    return `${total} ${noun} for sale in ${neighborhoodName}, FL${from}. `;
  } catch {
    // Count fetch failed — render the description without the prefix
    // rather than losing the page's metadata entirely over this.
    return '';
  }
}

/**
 * Neighborhood listing page — one route covers all 8 neighborhoods, e.g.
 * /neighborhoods/pineda-landing. Unlike the city pages, property type isn't
 * baked into the URL segment; it's driven entirely by the FilterBar/query
 * string, defaulting to showing all types.
 */
// One-line model tour call to action near the top of the Adelaide and
// Aripeka pages (2026-10-04, per Ryan) — a short version of the fuller
// box in the About section, so buyers see it before scrolling.
// Who Ryan sets the model tours up with (2026-10-17, per Ryan): the number
// of builders only for Aripeka, so buyers see the legwork they skip (not
// Adelaide: Elan Builders has no model home there, per Ryan).
const MODEL_TOUR_WITH = {
  Aripeka: 'all 4 builders’ sales agents',
  Adelaide: 'AR Homes’ and Christopher Burton’s sales agents',
  'Pangea Park': 'Viera Builders’ sales team',
  'Reeling Park': 'Viera Builders’ sales team',
  Laurasia: 'Viera Builders’ sales team',
};
// Viera Builders link grid: the sub-communities with the extra Viera
// Builders communities (Avalonia) slotted in before any Coming Soon one.
const VIERA_BUILDERS_GRID = [
  ...VIERA_BUILDERS_SUB_COMMUNITIES.filter((c) => !c.comingSoon),
  ...VIERA_BUILDERS_GRID_EXTRAS,
  ...VIERA_BUILDERS_SUB_COMMUNITIES.filter((c) => c.comingSoon),
];

// The other Viera Builders communities as a 2-column link list — on the 6
// sub-community pages and on Avalonia (2026-10-25, per Ryan: Avalonia
// should match Reeling Park, Pangea Park & Laurasia).
function VieraBuildersLinks({ currentSlug, heading }) {
  return (
    <>
      <h2
        style={{
          fontSize: 'clamp(22px, 3vw, 30px)',
          marginBottom: 8,
          fontFamily: 'var(--font-inter-tight)',
          fontWeight: 800,
        }}
      >
        {heading}
      </h2>
      <ul
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))',
          maxWidth: 760,
          columnGap: 40,
          rowGap: 14,
          fontSize: 'clamp(19px, 3vw, 26px)',
          fontWeight: 600,
          lineHeight: 1.4,
          marginBottom: 20,
          paddingLeft: 22,
        }}
      >
        {VIERA_BUILDERS_GRID.filter((c) => c.slug !== currentSlug).map((c) => (
          <li key={c.slug}>
            <Link
              href={`/neighborhoods/${c.slug}`}
              style={{ color: '#000', textDecoration: 'underline', textUnderlineOffset: 3 }}
            >
              {c.name}
            </Link>
            {c.comingSoon ? ' (Coming Soon)' : ''}
          </li>
        ))}
      </ul>
    </>
  );
}

function modelTourWith(name) {
  return MODEL_TOUR_WITH[name] || 'the builders’ sales agents';
}

// Model tour card above the listings on Aripeka and Adelaide (2026-10-27,
// per Ryan: the top of the page "all blends together") — a white card with a
// gold edge and label so it reads as the page's main call to action. These
// pages skip the About section's copy of the card (MODEL_TOUR_AT_TOP).
const MODEL_TOUR_AT_TOP = new Set(['aripeka', 'adelaide']);
// Pages that link the Area Guide from the About section below the listings
// instead of above them (2026-10-27, per Ryan).
const GUIDE_LINK_BELOW = new Set(['aripeka', 'adelaide', 'harbor-island-beach-club', 'aquarina']);
// Pages that show the "Other {city} neighborhoods" row in the About section
// below the listings instead of above them (2026-10-28, per Ryan).
const SIBLING_LINKS_BELOW = new Set(['harbor-island-beach-club', 'aquarina']);

// Luxury facts strip under the heading (2026-10-27, per Ryan) — gold,
// letter-spaced facts between thin gold rules.
const COMMUNITY_FACTS = {
  'harbor-island-beach-club': ['Gated', 'Ocean to River', 'Private Beach', '42-Slip Marina', 'Resort-Style Pool & Spa', 'Gym', '54 Homes · 88 Condos · 4 Villas'],
  aquarina: ['Gated', 'Ocean to River with Boat Ramp', '18-Hole Golf', 'Tennis Club with 6 Courts', 'Private Beach Club', 'Fitness Center'],
  adelaide: ['Guard-Gated', '120-Acre Lake', 'Park & Community Pavilion', '2 Tennis Courts', 'Basketball Court', 'Jogging & Nature Trails'],
};

function CommunityFacts({ slug }) {
  const facts = COMMUNITY_FACTS[slug];
  if (!facts) return null;
  return (
    <div className="hibc-facts">
      {facts.map((fact, i) => (
        <span key={fact}>
          {i > 0 && <span className="hibc-facts__dot" aria-hidden="true">◆</span>}
          {fact}
        </span>
      ))}
    </div>
  );
}

// Harbor Island Beach Club "Prices & HOA Fees" box near the top (2026-11-26,
// per Ryan: "do these now") — price ranges and monthly HOA fees by type from
// the current listings, plus the amenities, so Google and AI answers find
// the key numbers without reading down to the FAQ. Rows without data are
// left out; the whole box is left out if there's no snapshot.
function HibcPricesHoa({ snapshot, sold = {}, asOf, mode = 'top' }) {
  // Upgraded 2026-11-27 (per Ryan: "upgrade the harbor island box") to the
  // newer "at a Glance" format: what sold in the past 12 months, days on
  // market and sold vs. asking for homes and condos, plus the community facts
  // from its area guide, so AI answers can quote one complete source.
  if (!snapshot || !snapshot.byType) return null;
  const k = (n) => (n >= 1e6 ? `$${parseFloat((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);
  const price = (t) => (t.low === t.high ? k(t.low) : `${k(t.low)}–${k(t.high)}`);
  const money = (n) => `$${n.toLocaleString('en-US')}`;
  const hoa = (h) => (h.low === h.high ? money(h.low) : `${money(h.low)}–${money(h.high)}`);
  const rows = [
    ['Homes', snapshot.byType.Home, snapshot.hoaByType?.Home, sold.Home],
    ['Condos', snapshot.byType.Condo, snapshot.hoaByType?.Condo, sold.Condo],
  ].filter(([, t, , sd]) => (t && t.count > 0) || (sd && sd.count > 0));
  if (!rows.length) return null;
  const forSale = rows.reduce((n, [, t]) => n + (t?.count || 0), 0);
  const allLow = Math.min(...rows.filter(([, t]) => t?.count).map(([, t]) => t.low));
  const allHigh = Math.max(...rows.filter(([, t]) => t?.count).map(([, t]) => t.high));
  const soldCount = rows.reduce((n, [, , , sd]) => n + (sd?.count || 0), 0);
  if (mode === 'details') {
    return (
      <section className="hibc-prices" aria-labelledby="hibc-details-heading">
        <h2 id="hibc-details-heading" className="hibc-prices__title">
          About Harbor Island Beach Club: Key Facts
        </h2>
        <ul className="glance-facts">
          {rows
            .filter(([, t]) => t?.count > 0)
            .map(([label, t]) => {
              const span = (xs, f = (x) => x) =>
                xs?.length ? (Math.min(...xs) === Math.max(...xs) ? f(Math.min(...xs)) : `${f(Math.min(...xs))}–${f(Math.max(...xs))}`) : null;
              const beds = span(t.beds);
              const sqft = span(t.sqft, (x) => x.toLocaleString('en-US'));
              const built = span(t.built);
              const avg = t.sum && t.count ? k(Math.round(t.sum / t.count)) : null;
              return (
                <li key={label}>
                  <strong>{label} for sale:</strong> average asking price {avg}
                  {beds ? `, ${beds} bedrooms` : ''}
                  {sqft ? `, ${sqft} sq ft` : ''}
                  {built ? `, built ${built}` : ''}.
                </li>
              );
            })}
          <li>
            <strong>Amenities:</strong> private Atlantic beach access, a private 42-slip marina with direct Intracoastal
            Waterway access, a resort-style pool and spa with shaded cabanas, and a fitness center. Golf-cart and pet
            friendly.
          </li>
          <li>
            <strong>Nightly rentals are allowed</strong>, which is uncommon in the Melbourne Beach area and a draw for
            investors and second-home buyers.
          </li>
          <li>
            <strong>Schools:</strong> Gemini Elementary, Hoover Middle and Melbourne High.
          </li>
        </ul>
        </section>
    );
  }
  return (
    <section className="hibc-prices" aria-labelledby="hibc-prices-heading">
      <h2 id="hibc-prices-heading" className="hibc-prices__title">
        Harbor Island Beach Club at a Glance: Prices &amp; HOA Fees
      </h2>
      <p className="glance-lead">
        <strong>Harbor Island Beach Club</strong> is a gated, 146-residence ocean-to-river community at 3034 S Highway
        A1A in Melbourne Beach, FL 32951, on Strand Drive and Hafen Lane: 54 single-family homes, 4 oceanfront villas and 88
        riverfront and ocean-view condos.
        {forSale > 0 ? ` ${forSale} are for sale right now, from ${k(allLow)} to ${k(allHigh)}` : ''}
        {forSale > 0 && soldCount > 0 ? `, and ${soldCount} sold in the past 12 months.` : forSale > 0 ? '.' : ''}
      </p>
      <div className="glance-table-wrap">
        <table className="hibc-prices__table glance-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">Type</span>
              </th>
              <th scope="col">For sale now</th>
              <th scope="col">Price range</th>
              <th scope="col">Median sold, past 12 months</th>
              <th scope="col">Days on market</th>
              <th scope="col">Sold vs. asking</th>
              <th scope="col">HOA a month</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, t, h, sd]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{t?.count || 0}</td>
                <td>{t?.count ? price(t) : '—'}</td>
                <td>{sd?.count > 0 && sd.medianPrice ? `${k(sd.medianPrice)} (${sd.count} sold)` : '—'}</td>
                <td>{sd?.count >= 3 && sd.medianDaysOnMarket != null ? `${sd.medianDaysOnMarket} days` : '—'}</td>
                <td>{sd?.count >= 3 && sd.medianSaleToListPct != null ? `${sd.medianSaleToListPct}%` : '—'}</td>
                <td>{h ? hoa(h) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hibc-prices__note" style={{ marginTop: 6 }}>
        <a href="#hibc-details-heading">More about Harbor Island Beach Club: sizes, amenities and rentals ↓</a>
      </p>
      <p className="hibc-prices__note">
        From the Space Coast MLS as of {asOf}. HOA is per month from current listings; confirm the exact fee and what it
        includes on each listing.
      </p>
    </section>
  );
}

// Adelaide "At a Glance" (2026-11-27, per Ryan: "our #1 priority should be
// that we get quoted on Google AI & ChatGPT"; Adelaide first). Google's AI
// Overview quoted Redfin for prices, Jack Jeffcoat for lot sizes and Zillow
// for the sections, so this puts those facts, confirmed by Ryan, at the top:
// live counts, prices and HOA from the MLS, then the community facts, then a
// short table of the homes for sale now. Facts confirmed by Ryan 2026-11-26/27:
// sections, guard gate staffed 24/7, model homes and hours, Rosewood Homes
// is the local AR Homes franchise, "over 120 homesites".
function AdelaideAtAGlance({ snapshot, asOf, mode = 'top' }) {
  if (mode === 'details') {
    return (
      <section className="hibc-prices" aria-labelledby="adelaide-details-heading">
        <h2 id="adelaide-details-heading" className="hibc-prices__title">
          About Adelaide: Key Facts
        </h2>
        <ul className="glance-facts">
            <li>
              <strong>173 homesites in five sections:</strong> The Reserve (18 homesites behind its own private gate),
              The Lakes (oversized homesites on or next to Lake Adelaide), The Preserve (homesites around a private 25-acre
              water-to-wetlands preserve), The Park (24 homesites near the front, about a quarter to a third of an acre)
              and The Ranch (also called Ranch View), the final phase, now selling. Most homesites are half an acre to over an acre, many with
              water views.
            </li>
                <li>
              <strong>Builders and model homes</strong> (models open Monday–Saturday 10 AM–5 PM, Sunday 12–5 PM):{' '}
              <strong>AR Homes</strong> (built locally by Rosewood Homes, Inc.), the Lumina model at 3639 Lake Adelaide
              Place, a one-story 4,485 sq ft home with 4 bedrooms and a 4-car garage (the home has sold but is still AR Homes&rsquo; model); <strong>Christopher Burton Luxury
              Homes</strong>, model at 3717 Upper Floridian Way; and <strong>Elan Builders</strong>, modern homes led by
              Christopher Burton and designed by architect Phil Kean, with no model home in Adelaide now. Contact Ryan
              before you visit and he&rsquo;ll go with you.
            </li>
                <li>
              <strong>Amenities:</strong> a community dock and boardwalk on Lake Adelaide for paddling and sailing,
              Tea Tree Park (a private 5-acre residents&rsquo; park with tennis courts, a basketball half-court, a pavilion
              and a playground) and jogging trails.
            </li>
            <li>
              <strong>Drive times in light traffic:</strong> about 5 minutes to Publix, 9 minutes to Whole Foods and
              Viera High School, 12 minutes to Viera Hospital, 16 minutes to Costco, 35 minutes to Cocoa Beach (17 miles) and
              40 to 45 minutes to Orlando International Airport (43 miles).
            </li>
            <li>
              <strong>Pets:</strong> dogs and cats are allowed.
            </li>
            </ul>
      </section>
    );
  }
  if (!snapshot) return null;
  const money = (n) => `$${n.toLocaleString('en-US')}`;
  const short = (n) => (n >= 1e6 ? `$${parseFloat((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);
  const homes = snapshot.byType?.Home;
  const lots = snapshot.byType?.Land;
  const hoa = snapshot.hoaByType?.Home;
  const list = snapshot.homesForSale || [];
  const median = medianOf(list.map((l) => l.price));
  return (
    <section className="hibc-prices" aria-labelledby="adelaide-glance-heading">
      <h2 id="adelaide-glance-heading" className="hibc-prices__title">
        Adelaide at a Glance
      </h2>
      <p className="glance-lead" style={{ marginTop: 0 }}>
        {rangeSentence('Adelaide', [
          homes && { noun: 'homes', count: homes.count, low: homes.low, high: homes.high },
          lots && { noun: 'lots', count: lots.count, low: lots.low, high: lots.high },
        ])}
      </p>
      <ul className="glance-stats">
        {homes && homes.count > 0 && (
          <li>
            <strong>{homes.count}</strong> {homes.count === 1 ? 'home' : 'homes'} for sale,{' '}
            {homes.low === homes.high ? short(homes.low) : `${short(homes.low)}–${short(homes.high)}`}
            {median ? `, median ${short(median)}` : ''}
          </li>
        )}
        <li>
          {lots && lots.count > 0 ? (
            <>
              <strong>{lots.count}</strong> {lots.count === 1 ? 'lot' : 'lots'} for sale,{' '}
              {lots.low === lots.high ? short(lots.low) : `${short(lots.low)}–${short(lots.high)}`}
            </>
          ) : (
            <>No lots listed on the MLS right now</>
          )}
        </li>
        {hoa && (
          <li>
            HOA about {hoa.low === hoa.high ? money(hoa.low) : `${money(hoa.low)}–${money(hoa.high)}`} a month
            {hoa.common ? ` (most are ${money(hoa.common.fee)} ${hoa.common.per})` : ''}
          </li>
        )}
      </ul>
      <ul className="glance-facts">
        <li>
          <strong>Custom homes start from about $1.2–$1.5 million.</strong> Adelaide is a 460-acre guard-gated community
          (the gate is staffed 24/7) in Viera West, Rockledge, FL 32955, around the 120-acre Lake Adelaide. Over a
          third of it is water or preserve.
        </li>
      </ul>
      <p className="hibc-prices__note" style={{ marginTop: 6 }}>
        <a href="#adelaide-details-heading">More about Adelaide: details ↓</a>
      </p>
      <p className="hibc-prices__note">Prices and HOA fees from current MLS listings as of {asOf}.</p>
    </section>
  );
}

// The "Adelaide homes for sale now" table, below the listings (2026-11-27,
// per Ryan: option B, so phones reach the listings sooner).
// "{Community} Homes for Sale Now" table (2026-11-27 for Adelaide; price per
// sq ft added 2026-12-01, per Ryan; Harbor Island Beach Club added the same
// day, with homes and condos in separate tables).
function ForSaleTable({ snapshot, asOf, name, slug, condos = false }) {
  const list = (condos ? snapshot?.condosForSale : snapshot?.homesForSale) || [];
  if (!list.length) return null;
  const money = (n) => `$${n.toLocaleString('en-US')}`;
  const street = (a) => String(a || '').split(',')[0];
  const headingId = `${slug}-${condos ? 'condos' : 'homes'}-forsale-heading`;
  return (
    <section className="hibc-prices" aria-labelledby={headingId}>
      <h2 id={headingId} className="hibc-prices__title">
        {name} {condos ? 'Condos' : 'Homes'} for Sale Now
      </h2>
      <div className="glance-table-wrap">
        <table className="hibc-prices__table glance-table">
          <thead>
            <tr>
              <th scope="col">Address</th>
              <th scope="col">Price</th>
              <th scope="col">Beds / baths</th>
              <th scope="col">Sq ft</th>
              <th scope="col">Price / sq ft</th>
              <th scope="col">Built</th>
            </tr>
          </thead>
          <tbody>
            {list.map((l) => (
              <tr key={l.id}>
                <th scope="row">
                  <Link href={`/listings/${l.id}`}>{street(l.address)}</Link>
                </th>
                <td>{money(l.price)}</td>
                <td>
                  {l.beds ?? '—'} / {l.baths ?? '—'}
                </td>
                <td>{l.sqft ? l.sqft.toLocaleString('en-US') : '—'}</td>
                <td>{l.sqft > 0 ? `$${Math.round(l.price / l.sqft).toLocaleString('en-US')}` : '—'}</td>
                <td>{l.yearBuilt || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hibc-prices__note">From current MLS listings as of {asOf}.</p>
    </section>
  );
}

// Aripeka "At a Glance" (2026-11-27, per Ryan's AI-visibility push). Google
// already quotes this site for Aripeka's builder prices; the gaps were the
// Gulf Coast town of Aripeka mixed into "aripeka homes for sale", and the
// community facts and schools, which it took from viera.com. Facts from
// viera.com/aripeka (2026-11-27): starting in the $1.2M's, four builders,
// gated, trails, pocket parks, lakes, central park with clubhouse; model
// homes and hours; zoned schools. Live counts and prices from the MLS.
function AripekaAtAGlance({ snapshot, sold, asOf, mode = 'top' }) {
  if (mode === 'details') {
    return (
      <section className="hibc-prices" aria-labelledby="aripeka-details-heading">
        <h2 id="aripeka-details-heading" className="hibc-prices__title">
          About Aripeka at Viera: Key Facts
        </h2>
        <ul className="glance-facts">
            <li>
              <strong>About 250 wooded homesites</strong> laid out around the community&rsquo;s mature oak, palm and pine
              trees, with nature trails, pocket parks and lakes, and a private central park with a clubhouse that has a
              catering kitchen and indoor and outdoor gathering spaces.
            </li>
                <li>
              <strong>Model homes:</strong> CDS Builders, the Live Oak at 1726 Gracewood Drive (Mon–Sat 10–6, Sun 12–6);
              LifeStyle Homes, the Key Largo at 1746 Gracewood Drive (Mon–Sat 10–5, Sun 12–5); Joyal Homes, the Sandhill
              Key at 1756 Gracewood Drive (Mon–Sat 10–5, Sun 12–5); and Stanley Homes, the Emerald at 8350 Waxwing Circle
              (Mon–Sat 10:30–5, Sun 12–4). Contact Ryan before your first model visit and he&rsquo;ll go with you.
            </li>
                <li>
              <strong>Schools:</strong> Viera Elementary (K–6), Viera Middle (7–8) and Viera High (9–12), with Viera
              Charter School (K–8) nearby.
            </li>
            </ul>
      </section>
    );
  }
  if (!snapshot) return null;
  const short = (n) => (n >= 1e6 ? `$${parseFloat((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);
  const range = (t) => (t.low === t.high ? short(t.low) : `${short(t.low)}–${short(t.high)}`);
  const homes = snapshot.byType?.Home;
  const lots = snapshot.byType?.Land;
  return (
    <section className="hibc-prices" aria-labelledby="aripeka-glance-heading">
      <h2 id="aripeka-glance-heading" className="hibc-prices__title">
        Aripeka at Viera at a Glance
      </h2>
      <p className="glance-lead" style={{ marginTop: 0 }}>
        {rangeSentence('Aripeka at Viera', [
          homes && { noun: 'homes', count: homes.count, low: homes.low, high: homes.high },
          lots && { noun: 'lots', count: lots.count, low: lots.low, high: lots.high },
        ])}
      </p>
      <ul className="glance-stats">
        {homes && homes.count > 0 && (
          <li>
            <strong>{homes.count}</strong> {homes.count === 1 ? 'home' : 'homes'} for sale, {range(homes)}
          </li>
        )}
        {lots && lots.count > 0 && (
          <li>
            <strong>{lots.count}</strong> {lots.count === 1 ? 'lot' : 'lots'} for sale, {range(lots)}
          </li>
        )}
        {sold?.count >= 3 && sold.medianPrice ? (
          <li>
            {sold.count} homes sold in the past 12 months, median {short(sold.medianPrice)}
          </li>
        ) : null}
      </ul>
      <ul className="glance-facts">
        <li>
          <strong>New custom homes start in the $1.2 millions</strong>, home and homesite, from four builders.
          Aripeka at Viera is a gated, roughly 400-acre community in Viera, in Brevard County on Florida&rsquo;s
          Space Coast (homes have Melbourne, FL 32940 addresses). It is not the Gulf Coast town of Aripeka in Pasco
          County.
        </li>
      </ul>
      <p className="hibc-prices__note" style={{ marginTop: 6 }}>
        <a href="#aripeka-details-heading">More about Aripeka at Viera: details ↓</a>
      </p>
      <p className="hibc-prices__note">Prices from current MLS listings as of {asOf}.</p>
    </section>
  );
}

function ModelTourLine({ name }) {
  return (
    <div className="model-tour-card" id="model-tours">
      <div className="model-tour-card__label">Model Home Tours</div>
      <p className="model-tour-card__text">
        {/* Reworded 2026-10-17 (per Ryan: the old line was confusing). */}
        {/* Shortened 2026-10-28 (per Ryan: less text above the listings). */}
        <strong>Contact Ryan before you visit the {name} model homes.</strong> He&rsquo;ll set up private tours with{' '}
        {modelTourWith(name)} and go with you, at no cost to you.
      </p>
      <ModelTourButton communityName={name} />
    </div>
  );
}

// Listing filter for generateMetadata — see lib/neighborhoodFilters.js.
const metadataListingsFilter = neighborhoodListingsFilter;

// Link preview card with this page's title and a current listing photo —
// see lib/socialPreview.js.
export async function generateMetadata(props) {
  const [{ slug }, searchParams] = await Promise.all([props.params, props.searchParams]);
  const filter = { ...metadataListingsFilter(slug, searchParams), propertyType: searchParams.propertyType };
  const [meta, photo] = await Promise.all([buildMetadata(props), listingPreviewPhoto(filter)]);
  return withSocialPreview(meta, photo);
}

async function buildMetadata({ params: paramsPromise, searchParams: searchParamsPromise }) {
  // Next.js 15 upgrade (2026-09-03) — `params`/`searchParams` became async
  // (Promises) in the App Router; await once at the top of each function
  // into the same `params`/`searchParams` names and leave every downstream
  // reference untouched, same pattern applied across every dynamic route
  // this session.
  const [params, searchParams] = await Promise.all([paramsPromise, searchParamsPromise]);
  const { slug } = params;
  const primaryType = (searchParams.propertyType || 'Home').split(',')[0];

  // COMMUNITY_SEO pages (2026-10-03, per Ryan) — hand-written title/
  // description/keywords targeting "{name} homes for sale" / "{name} {area}
  // real estate" instead of the backend's templated page_seo row; see
  // COMMUNITY_SEO in lib/constants.js for the reasoning. Aripeka's lots-only
  // and Aquarina's condos-only views keep their backend titles (homeOnly).
  // Harbor Island Beach Club also has per-view titles (seoByType).
  if (slug === 'viera-builders-communities-viera-west' && !searchParams.propertyType) {
    return { ...VIERA_BUILDERS_HUB_SEO, alternates: { canonical: `/neighborhoods/${slug}` } };
  }
  // Same flags/listingsFilterParams logic as the page component further
  // below (kept in sync manually — generateMetadata and the page component
  // run as two separate functions with no shared state). See
  // listingsFilterParams's own fuller comment down there for the
  // per-community reasoning.
  const subCommunity = VIERA_BUILDERS_SUB_COMMUNITIES.find((c) => c.slug === slug);
  const isBeachWoods = slug === 'beach-woods';
  const listingsFilterParams = metadataListingsFilter(slug, searchParams);
  const countPropertyType = searchParams.propertyType ? searchParams.propertyType.split(',') : undefined;

  const communitySeo = COMMUNITY_SEO[slug];
  if (communitySeo) {
    const viewSeo = searchParams.propertyType ? communitySeo.seoByType?.[primaryType] : null;
    if (viewSeo || !communitySeo.homeOnly || primaryType === 'Home') {
      const baseSeo = viewSeo || communitySeo.seo;
      const [floor, landFloor] = await Promise.all([
        fetchActivePriceFloor(listingsFilterParams, countPropertyType),
        countPropertyType ? null : fetchActivePriceFloor(listingsFilterParams, 'Land'),
      ]);
      return {
        ...baseSeo,
        description: withLivePriceFloor(baseSeo.description, floor, landFloor?.total || 0),
        alternates: {
          canonical: viewSeo
            ? neighborhoodViewPath(slug, searchParams.propertyType || primaryType) || `/neighborhoods/${slug}?propertyType=${primaryType}`
            : `/neighborhoods/${slug}`,
        },
      };
    }
  }


  // Display name for the count sentence — subCommunity/Beach Woods already
  // know their own name without a lookup; every other neighborhood
  // (Aquarina included — it's a real backend row) needs one. Fetched
  // unconditionally here, rather than only inside the old
  // failure-fallback branch, since the count prefix now needs it on the
  // successful-SEO path too.
  let neighborhoodName = subCommunity ? subCommunity.name : isBeachWoods ? 'Beach Woods' : null;
  if (!neighborhoodName) {
    try {
      const { neighborhood } = await api.getNeighborhood(slug);
      neighborhoodName = neighborhood.name;
    } catch {
      // No neighborhood row at all (real 404) — every branch below already
      // tolerates a null neighborhoodName by skipping the count prefix.
    }
  }

  if (!subCommunity && !isBeachWoods) {
    // Skipped for the 6 synthetic sub-community pages and Beach Woods —
    // there's no backend SEO row for any of them (they don't exist as real
    // neighborhoods), so this would just be a guaranteed-to-fail request
    // every time (same optimization the page component below already
    // makes).
    try {
      let { seo } = await api.getNeighborhoodSeo(slug, primaryType);
      // Tortoise Island "Melbourne Beach" -> "Satellite Beach" fix
      // (2026-09-26, per Ryan flagging the live neighborhood page's H1 —
      // "Tortoise island page says its located in Melbourne Beach when
      // its actually located in Satellite Beach"). Same root cause and
      // same frontend-only fix pattern as ARIPEKA_H1/
      // ADELAIDE_SUMMER_LAKES_H1 below: the backend's SEO title/
      // description for every neighborhood interpolates its parent city's
      // display name (see that comment for the full "why a .replace()
      // instead of a backend reseed" reasoning), and Tortoise Island's
      // `neighborhoods` seed row is parented to citySlug 'melbourne-beach'
      // — confirmed wrong: Tortoise Island is a real, independently
      // documented South Patrick Shores/Satellite Beach community (see
      // this file's own NEIGHBORHOOD_AREA_GUIDE_CONTENT['tortoise-island']
      // entry in lib/constants.js, sourced from the community's own
      // neighborhood-association site, which already correctly places it
      // in Satellite Beach — and Ryan himself flagged this same seed
      // mismatch once before, 2026-09-24, when removing Tortoise Island
      // from Melbourne Beach's own Area Guide "nearby neighborhoods" list
      // rather than re-homing it, per that constant's own comment). Scoped
      // to slug === 'tortoise-island' only — no other neighborhood shares
      // this particular seed mistake.
      if (slug === 'tortoise-island') {
        seo = {
          ...seo,
          title: seo.title?.replace('Melbourne Beach', 'Satellite Beach'),
          metaDescription: seo.metaDescription?.replace('Melbourne Beach', 'Satellite Beach'),
          keywords: Array.isArray(seo.keywords)
            ? seo.keywords.map((k) => k.replace('Melbourne Beach', 'Satellite Beach'))
            : seo.keywords,
        };
      }
      const countPrefix = await buildNeighborhoodListingCountPrefix({
        listingsFilterParams,
        propertyType: countPropertyType,
        neighborhoodName,
      });
      // COMMUNITY_SEO lots/condos views (2026-10-03) — the backend's title
      // for these repeats the community name and gets cut off at 70
      // characters ("Tortoise Island Land For Sale | Tortoise Island,
      // Satellite Beach FL…"); use a short "{name} Lots/Condos for Sale |
      // {area}, FL" title instead. Description stays the backend's.
      const typeCommunity = COMMUNITY_SEO[slug];
      const typeLabel = primaryType === 'Land' ? 'Lots' : primaryType === 'Condo' ? 'Condos' : null;
      const typeTitle =
        typeCommunity && typeLabel
          ? [
              `${typeCommunity.name} ${typeLabel} for Sale | ${typeCommunity.area || 'Viera'}, FL`,
              `${typeCommunity.name} ${typeLabel} for Sale | Brevard County, FL`,
              `${typeCommunity.name} ${typeLabel} for Sale`,
            ].find((t) => t.length <= 60)
          : null;
      return {
        title: typeTitle || seo.title,
        description: combineDescription(countPrefix, seo.metaDescription),
        keywords: seo.keywords,
        // Canonical (2026-10-05): a single-type view's canonical is its
        // clean URL (/neighborhoods/{slug}/condos-for-sale etc. — see
        // lib/neighborhoodViews.js). The backend's canonicalPath uses
        // /land-for-sale for Land, which the site serves as /lots-for-sale.
        alternates: {
          canonical: (seo.canonicalUrl || seo.canonicalPath || '').includes(`/neighborhoods/${slug}/`)
            ? neighborhoodViewPath(slug, searchParams.propertyType || primaryType) ||
              `/neighborhoods/${slug}?propertyType=${searchParams.propertyType || primaryType}`
            : seo.canonicalUrl || seo.canonicalPath,
        },
      };
    } catch {
      // The SEO call fails two different ways here: the backend endpoint
      // itself is unreachable (2026-09-11 audit finding — see sitemap.js's
      // comment for the full story), or there's simply no SEO row yet for
      // this neighborhood/property type. Either way, fall through to the
      // hand-written fallback below instead of returning {}, which would
      // otherwise inherit the generic sitewide title/description from the
      // root layout.
    }
  }

  // Beach Woods (per Ryan, 2026-09-19) and the 6 Viera Builders Communities
  // Viera West sub-community pages (e.g. Pangea Park) aren't real
  // `neighborhoods` table rows, so they never had a backend SEO row to
  // begin with — see lib/constants.js's BEACH_WOODS_SUBDIVISION_NAMES/
  // VIERA_BUILDERS_SUB_COMMUNITIES comments.
  const countPrefix = await buildNeighborhoodListingCountPrefix({
    listingsFilterParams,
    propertyType: countPropertyType,
    neighborhoodName,
  });
  // Canonical added to all 3 branches below (2026-09-25, SEO audit finding:
  // unlike the backend-SEO branch above them, none of these hand-written
  // fallbacks ever set alternates.canonical — meaning the 6 Viera Builders
  // sub-community pages, Beach Woods, and any neighborhood whose backend
  // SEO call fails/has no row yet were missing a canonical entirely, not
  // just client-side). Bare `/neighborhoods/${slug}` in every case — same
  // "ignore query-string filter state" convention as the successful branch
  // just above (seo.canonicalUrl/seo.canonicalPath), and as every other
  // canonical in this codebase.
  if (subCommunity) {
    return {
      title: `${subCommunity.name} Homes for Sale in Viera, FL | Viera Builders`,
      // Area-guide intro as the meta description (per Ryan, 2026-10-03) —
      // falls back to the previous count-prefixed sentence for a
      // sub-community with no NEIGHBORHOOD_AREA_GUIDE_CONTENT entry yet
      // (currently Atlin Cove).
      description: combineDescription(
        countPrefix,
        NEIGHBORHOOD_AREA_GUIDE_CONTENT[slug]?.intro ||
          `Browse listings in ${subCommunity.name}, a Viera Builders community in Viera West, FL.`
      ),
      alternates: { canonical: `/neighborhoods/${slug}` },
    };
  }
  if (isBeachWoods) {
    return {
      title: 'Beach Woods Condos & Townhomes | Melbourne Beach, FL | Brevard Coastal Homes',
      description: combineDescription(
        countPrefix,
        `Browse condos and townhomes for sale in Beach Woods, a gated riverfront-to-oceanfront community in Melbourne Beach, FL.`
      ),
      alternates: { canonical: `/neighborhoods/${slug}` },
    };
  }
  if (neighborhoodName) {
    return {
      title: `${neighborhoodName} Real Estate | Brevard Coastal Homes`,
      description: combineDescription(
        countPrefix,
        `Browse homes, condos, and land for sale in ${neighborhoodName}, FL — updated from the MLS.`
      ),
      alternates: { canonical: `/neighborhoods/${slug}` },
    };
  }
  return {};
}

export default async function NeighborhoodListingsPage({ params: paramsPromise, searchParams: searchParamsPromise }) {
  // Next.js 15 upgrade (2026-09-03) — see generateMetadata's identical
  // comment above. Awaiting into the same `params`/`searchParams` names
  // keeps every reference in this large function body unchanged.
  const [params, searchParams] = await Promise.all([paramsPromise, searchParamsPromise]);
  const { slug } = params;

  // Viera Builders Communities Viera West's 6 sub-communities (per Ryan,
  // 2026-08-05) aren't real rows in the backend's `neighborhoods` table
  // yet — see lib/constants.js's VIERA_BUILDERS_SUB_COMMUNITIES — so
  // api.getNeighborhood(slug) would 404 for them. Build a stand-in
  // neighborhood object instead when the slug matches one of these, so
  // this same page template renders for them exactly like every real
  // neighborhood. `city: { slug: 'viera-west' }` reuses that real city's
  // waterfront filter flags (none) and coordinates (as the map fallback
  // center, since these don't have their own lat/lng yet).
  const subCommunity = VIERA_BUILDERS_SUB_COMMUNITIES.find((c) => c.slug === slug);
  // Needed ahead of the listings fetch below too — see its subdivision/
  // neighborhood param logic. Declared once here; reused later for the H1/
  // FilterBar wiring instead of being recomputed.
  const isVieraBuildersCommunitiesVieraWest = slug === 'viera-builders-communities-viera-west';
  // Beach Woods (Melbourne Beach) — per Ryan (2026-09-19): same "stand-in
  // neighborhood, no backend row" treatment as the Viera Builders
  // sub-communities above, just a single page rather than a hub + 6 leaves.
  // See lib/constants.js's BEACH_WOODS_SUBDIVISION_NAMES for the full
  // reasoning and how its listings get matched.
  const isBeachWoods = slug === 'beach-woods';
  // Aquarina (Melbourne Beach) — per Ryan (2026-09-20). Unlike Beach Woods,
  // Aquarina IS a real `neighborhoods` table row, so the neighborhood
  // object/SEO content below still comes from the backend as normal for
  // it — only the listings query further down is overridden to filter by
  // an explicit subdivision list instead of neighborhood_id, since some of
  // Aquarina's sub-associations' MLS SubdivisionName values weren't getting
  // tied to it. See lib/constants.js's AQUARINA_SUBDIVISION_NAMES for the
  // full reasoning and how this was found. (isAquarina itself is declared
  // once, further below near AQUARINA_COMBINED_H1, and reused here — see
  // that declaration's own comment for the H1-driven reasoning it was
  // originally added for.)
  const isAquarina = slug === 'aquarina';
  // Viera West (2026-10-04) and Melbourne Beach (2026-10-05) neighborhood
  // pages — synthetic like Beach Woods; see NEIGHBORHOOD_LANDING_PAGES in
  // lib/constants.js.
  const landingPage = NEIGHBORHOOD_LANDING_PAGES[slug];
  // Pages with their own `related` links (Adelaide, Aripeka, Summer Lakes —
  // COMMUNITY_SEO) skip the sibling row; see `related` there. Avalonia
  // shows it anyway (2026-10-25, per Ryan: match Reeling Park).
  const isVieraBuildersExtra = VIERA_BUILDERS_GRID_EXTRAS.some((c) => c.slug === slug);
  const siblingLinks = COMMUNITY_SEO[slug]?.related && !isVieraBuildersExtra ? null : siblingNeighborhoodLinks(slug);

  let neighborhood;
  if (landingPage) {
    neighborhood = {
      slug,
      name: landingPage.name,
      city: { slug: landingPage.citySlug },
      latitude: landingPage.latitude ?? null,
      longitude: landingPage.longitude ?? null,
      mapZoom: null,
    };
  } else if (subCommunity) {
    neighborhood = {
      slug,
      name: subCommunity.name,
      city: { slug: 'viera-west' },
      latitude: null,
      longitude: null,
      mapZoom: null,
    };
  } else if (isBeachWoods) {
    neighborhood = {
      slug,
      name: 'Beach Woods',
      city: { slug: 'melbourne-beach' },
      // No dedicated lat/lng of its own (same as the Viera Builders
      // sub-communities) — the map center falls back to the parent city's
      // coordinate below, which is Melbourne Beach itself, close enough
      // for a single-community page like this one.
      latitude: null,
      longitude: null,
      mapZoom: null,
    };
  } else {
    try {
      ({ neighborhood } = await api.getNeighborhood(slug));
    } catch (err) {
      // Only a real "not found" from the API is a 404; a timeout or server
      // hiccup throws so the page errors (and Google retries) instead of
      // being recorded as a missing page.
      if ([404, 410].includes(err?.status)) notFound();
      throw err;
    }
  }

  // Tortoise Island parent-city fix (2026-09-26, per Ryan: "Tortoise
  // island page says its located in Melbourne Beach when its actually
  // located in Satellite Beach") — the backend's `neighborhoods` seed row
  // parents Tortoise Island to citySlug 'melbourne-beach', which is wrong
  // (see generateMetadata's identical fix above for the full sourcing —
  // this is a real South Patrick Shores/Satellite Beach community, and
  // Ryan flagged this same seed mismatch once before, 2026-09-24, on
  // Melbourne Beach's own Area Guide page). Overriding `neighborhood.city`
  // here — rather than only patching the H1 text below — fixes every
  // downstream use of it in one place: the parentCity fetch just below
  // (so waterfrontFlags and the map's fallback center both resolve to
  // Satellite Beach instead), not just the displayed text. No admin UI or
  // established path from this session to correct the backend seed row
  // directly (same "override in the frontend" situation as
  // OCEANFRONT_PAGE_EXCLUDED_MLS_NUMBERS in the sibling city page) — if
  // the backend seed is ever corrected upstream, this becomes a harmless
  // no-op (neighborhood.city.slug would already read 'satellite-beach').
  if (slug === 'tortoise-island' && neighborhood.city) {
    neighborhood = { ...neighborhood, city: { ...neighborhood.city, slug: 'satellite-beach' } };
  }

  // The neighborhood object itself doesn't carry waterfront filter flags —
  // those live on its parent city (and encode the Merritt Island /
  // Viera West special cases) — so fetch the city to get them. The parent
  // city's coordinate also doubles as the map's fallback center when the
  // neighborhood doesn't have its own (most don't — see backend/README.md).
  let waterfrontFlags = {};
  let parentCity = null;
  if (neighborhood.city) {
    try {
      ({ city: parentCity } = await api.getCity(neighborhood.city.slug));
      waterfrontFlags = parentCity.filters || {};
    } catch {
      // Hidden cities (Cocoa) have no city record; the page sets its own.
      if (landingPage?.filters) waterfrontFlags = landingPage.filters;
      // No parent city data available — FilterBar simply won't show a Waterfront option.
    }
  }

  const primaryType = (searchParams.propertyType || 'Home').split(',')[0];
  // True only when a visitor (or a Nav.js sub-link like "Homes"/"Condos")
  // explicitly set ?propertyType=; false for the bare /neighborhoods/{slug}
  // URL a page's own "<Name> Listings" header link goes to (see Nav.js) —
  // used below by both HARBOR_ISLAND_BEACH_CLUB_H1 and AQUARINA_COMBINED_H1
  // to tell "the main combined-view link" apart from a single-type sub-link,
  // since primaryType alone can't (it defaults to 'Home' in both cases).
  const hasExplicitPropertyTypeFilter = Boolean(searchParams.propertyType);

  let seo = null;
  let jsonLd = null;
  if (!subCommunity && !isBeachWoods && !landingPage) {
    // Skipped for the 6 synthetic sub-community pages and Beach Woods
    // above — there's no backend SEO row for any of them (they don't
    // exist as real neighborhoods), so this would just be a
    // guaranteed-to-fail request every time.
    try {
      ({ seo, jsonLd } = await api.getNeighborhoodSeo(slug, primaryType));
      // Tortoise Island breadcrumb JSON-LD fix (2026-09-26, per Ryan) —
      // see the `neighborhood.city` override above for the full sourcing.
      // The backend builds this BreadcrumbList schema from
      // `neighborhood.city_id` server-side (seo.controller.js's
      // getNeighborhoodSeo), independently of the `neighborhood` object
      // this file fetched above — so overriding `neighborhood.city` alone
      // doesn't reach this structured data; it still names "Melbourne
      // Beach" (linking to /melbourne-beach) as Tortoise Island's parent
      // in the breadcrumb a search engine reads, which is exactly the
      // wrong signal to leave uncorrected. Patched here rather than left
      // alone since JSON-LD is consumed by crawlers, not just displayed
      // text — same "don't ship a known-wrong structured-data claim"
      // standard as every other SEO fix in this file.
      if (slug === 'tortoise-island' && Array.isArray(jsonLd)) {
        jsonLd = jsonLd.map((schema) =>
          schema?.['@type'] === 'BreadcrumbList' && Array.isArray(schema.itemListElement)
            ? {
                ...schema,
                itemListElement: schema.itemListElement.map((item) =>
                  item.name === 'Melbourne Beach'
                    ? { ...item, name: 'Satellite Beach', item: item.item?.replace('/melbourne-beach', '/satellite-beach') }
                    : item
                ),
              }
            : schema
        );
      }
      // COMMUNITY_SEO breadcrumb (2026-10-03, per Ryan) — same pattern
      // as the Tortoise Island fix just above: the backend names Adelaide's
      // and Summer Lakes' parent city "Viera West", Aripeka's "Viera East",
      // and Harbor Island Beach Club's "Indian Harbour Beach", which
      // contradicts the town used in these pages' H1, title and Area Guide.
      // Point the parent crumb at the entry's area (default Viera).
      const crumbCommunity = COMMUNITY_SEO[slug];
      if (crumbCommunity && Array.isArray(jsonLd)) {
        const areaName = crumbCommunity.area || 'Viera';
        const areaPath = crumbCommunity.areaPath || '/viera';
        jsonLd = jsonLd.map((schema) =>
          schema?.['@type'] === 'BreadcrumbList' && Array.isArray(schema.itemListElement)
            ? {
                ...schema,
                itemListElement: schema.itemListElement.map((item) =>
                  item.position === 2 && item.name !== crumbCommunity.name
                    ? { ...item, name: areaName, item: item.item?.replace(/\/[^/]+$/, areaPath) }
                    : item
                ),
              }
            : schema
        );
      }
      // Breadcrumb URL (2026-10-05): a single-type view's last crumb points
      // at its clean URL (see lib/neighborhoodViews.js), mapping the
      // backend's /land-for-sale to the site's /lots-for-sale.
      if (Array.isArray(jsonLd)) {
        const viewUrlFragment = `/neighborhoods/${slug}/`;
        jsonLd = jsonLd.map((schema) =>
          schema?.['@type'] === 'BreadcrumbList' && Array.isArray(schema.itemListElement)
            ? {
                ...schema,
                itemListElement: schema.itemListElement.map((item) =>
                  item.item?.includes(viewUrlFragment)
                    ? {
                        ...item,
                        item: `${item.item.slice(0, item.item.indexOf(viewUrlFragment))}${
                          neighborhoodViewPath(slug, searchParams.propertyType || primaryType) ||
                          `/neighborhoods/${slug}?propertyType=${searchParams.propertyType || primaryType}`
                        }`,
                      }
                    : item
                ),
              }
            : schema
        );
      }
    } catch {
      // No SEO row yet for this neighborhood/property type — render with fallbacks below.
    }
  }

  const page = Number(searchParams.page) || 1;

  // Which of `neighborhood`/`subdivision` filters listings depends on the
  // page (per Ryan, 2026-08-05, once the backend gained a real
  // listings.subdivision column — see backend/src/db/schema.sql):
  //  - Every normal neighborhood page: `neighborhood: slug`, matched against
  //    the backend's neighborhoods table via neighborhood_id — unchanged.
  //  - The 6 synthetic sub-community pages (subCommunity, e.g. Pangea Park):
  //    these aren't real neighborhoods rows, so filter by `subdivision`
  //    instead, matching the MLS feed's SubdivisionName text for that one
  //    community exactly.
  //  - Viera Builders Communities Viera West itself: its own slug isn't
  //    expected to appear as a real listing's neighborhood_id or
  //    SubdivisionName (real MLS listings here are individually tagged
  //    with one of the 6 sub-community names, not this wrapper's) — so it
  //    filters by `subdivision` too, defaulting to the union of all 6
  //    community names (i.e. "show listings from any of them") unless the
  //    visitor has narrowed it via the page's own "Neighborhood" FilterBar
  //    dropdown, which sets the same `subdivision` URL param to a specific
  //    subset. This is a best-guess pending the real feed being connected
  //    next week — verify against it then per schema.sql's comment.
  //  - Aquarina: a real neighborhood row, but filters by `subdivision`
  //    too (per Ryan, 2026-09-20) rather than `neighborhood: slug` — see
  //    isAquarina's comment above and AQUARINA_SUBDIVISION_NAMES in
  //    lib/constants.js for why the neighborhood_id link can't be trusted
  //    to include every one of its sub-associations.
  const listingsFilterParams = landingPage
    ? neighborhoodLandingFilter(slug)
    : subCommunity
    ? { subdivisionLike: subCommunity.name }
    : isVieraBuildersCommunitiesVieraWest
      ? { subdivision: searchParams.subdivision || VIERA_BUILDERS_HUB_SUBDIVISIONS.join(',') }
      : isBeachWoods
        ? { subdivision: BEACH_WOODS_SUBDIVISION_NAMES.join(',') }
        : isAquarina
          ? AQUARINA_LISTINGS_FILTER
          : slug === 'tortoise-island'
            ? { subdivision: TORTOISE_ISLAND_SUBDIVISION_NAMES.join(',') }
            : slug === 'summer-lakes'
              ? { subdivision: SUMMER_LAKES_SUBDIVISION_NAMES.join(',') }
              : slug === 'lansing-island'
                ? LANSING_ISLAND_LISTINGS_FILTER
                : slug === 'south-merritt-island'
                  ? { city: 'merritt-island', latMax: SOUTH_MERRITT_ISLAND_LAT_MAX }
                  : slug === 'suntree'
                    ? SUNTREE_LISTINGS_FILTER
                    : slug === 'aripeka'
                      ? ARIPEKA_LISTINGS_FILTER
                      : { neighborhood: slug };
  // Listing-alert filter: this page's own listings (and its Homes/Condos
  // view), not the visitor's price/bed filters. Used by the Get Alerts box
  // and the pop-up offer.
  const alertKind = searchParams.__viewPropertyType === 'Condo' ? 'condo' : 'home';
  const alertFilter = Object.fromEntries(
    Object.entries({ ...listingsFilterParams, propertyType: searchParams.__viewPropertyType })
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v])
  );

  let results = [];
  let total = 0;
  let totalPages = 1;
  try {
    const data = await api.getListings({
      ...listingsFilterParams,
      propertyType: searchParams.propertyType ? searchParams.propertyType.split(',') : undefined,
      priceMin: searchParams.priceMin,
      priceMax: searchParams.priceMax,
      beds: searchParams.beds,
      baths: searchParams.baths,
      waterfront: searchParams.waterfront,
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

  // Search box kind (2026-12-22): the page's Homes/Condos view decides;
  // otherwise ask homes or condos only when this community lists both.
  const searchKind = searchParams.__viewPropertyType === 'Condo'
    ? 'condo'
    : searchParams.__viewPropertyType === 'Home'
      ? 'home'
      : results.some((l) => l.propertyType === 'Condo')
        ? (results.some((l) => l.propertyType === 'Home') ? 'any' : 'condo')
        : 'home';

  // One short line above the listings (2026-12-08, per Ryan: declutter): how
  // many are for sale and, when they all fit on this page, the price range.
  // "6 active, 7 pending" after the results count (2026-12-25, per Ryan: the
  // "6 for sale" line and "1-13 of 13 Homes" looked like they disagreed; the
  // grid also shows pending and contingent homes). Only when every result is
  // on this page, so the counts are exact.
  const statusBreakdown = (() => {
    if (!total || results.length < total) return '';
    const n = { active: 0, pending: 0, sold: 0 };
    for (const l of results) {
      if (l.status === 'Active') n.active += 1;
      else if (l.status === 'Pending') n.pending += 1;
      else if (l.status === 'Sold') n.sold += 1;
    }
    if (n.active === total) return '';
    const parts = [n.active && `${n.active} active`, n.pending && `${n.pending} pending`, n.sold && `${n.sold} sold`].filter(Boolean);
    return parts.length ? ` · ${parts.join(', ')}` : '';
  })();

  // Over one page of listings (Suntree), `total` also counts pending and
  // recently sold homes, so ask for the active count alone (2026-12-27).
  const activeTotal =
    total && results.length < total
      ? await api
          .getListings({
            ...listingsFilterParams,
            propertyType: searchParams.propertyType ? searchParams.propertyType.split(',') : undefined,
            priceMin: searchParams.priceMin,
            priceMax: searchParams.priceMax,
            beds: searchParams.beds,
            baths: searchParams.baths,
            waterfront: searchParams.waterfront,
            pageSize: 1,
          })
          .then((d) => d.total || 0)
          .catch(() => 0)
      : 0;

  const glanceLine = (() => {
    if (!total) return null;
    const k = (n) => (n >= 1e6 ? `$${Number((n / 1e6).toFixed(2))}M` : `$${Math.round(n / 1000)}K`);
    // Some pages also show recent sales in the grid (Adelaide), so only
    // active listings count, and only when they all fit on this page.
    const active = results.filter((l) => l.status === 'Active');
    if (results.length < total) return activeTotal ? { count: activeTotal, range: '' } : null;
    if (!active.length) return null;
    const prices = active.map((l) => l.price).filter((x) => typeof x === 'number' && x > 0).sort((a, b) => a - b);
    const range = prices.length >= 2 ? `${k(prices[0])}–${k(prices[prices.length - 1])}` : prices.length === 1 ? k(prices[0]) : '';
    return { count: active.length, range };
  })();

  // Adelaide (per Ryan, 2026-08-05) gets its own Price/Beds/Baths dropdown
  // options — a higher-end community than the site-wide defaults fit — and
  // hides Property Type entirely. See lib/constants.js's ADELAIDE_* exports.
  const isAdelaide = slug === 'adelaide';
  // Aripeka (per Ryan, 2026-08-05) gets its own Property Type (no
  // Condos/Townhomes), Price, and Beds/Baths dropdown options. See
  // lib/constants.js's ARIPEKA_* exports.
  const isAripeka = slug === 'aripeka';
  // Summer Lakes (per Ryan, 2026-08-05) hides Property Type entirely (like
  // Adelaide) and reuses Aripeka's Price/Beds/Baths options, since Ryan
  // specified the identical Under $1M / $1M-$1.5M / Above $1.5M price bands
  // and 3+ Beds / 2+ Baths starting points for this community too.
  const isSummerLakes = slug === 'summer-lakes';
  // Lansing Island (per Ryan, 2026-08-05): drops Condos/Townhomes from
  // Property Type (reuses Aripeka's Home/Land-only list), hides the Price
  // dropdown entirely, reuses Aripeka's 3+ Beds / 2+ Baths starting points,
  // and drops Oceanfront from Waterfront — its parent city (Indian Harbour
  // Beach) has both oceanfront and riverfront flags set, so without this
  // override Waterfront would show both; Lansing Island itself only faces
  // the Indian River, not the ocean.
  const isLansingIsland = slug === 'lansing-island';
  // Tortoise Island (per Ryan, 2026-08-05): identical treatment to Lansing
  // Island — drops Condos/Townhomes from Property Type (reuses Aripeka's
  // Home/Land-only list), hides the Price dropdown entirely, reuses
  // Aripeka's 3+ Beds / 2+ Baths starting points, and drops Oceanfront from
  // Waterfront — its parent city (Melbourne Beach) has both oceanfront and
  // riverfront flags set, so without this override Waterfront would show
  // both.
  const isTortoiseIsland = slug === 'tortoise-island';
  // Suntree (per Ryan, 2026-08-05): hides the Waterfront dropdown entirely,
  // via the same hideWaterfront prop as Harbor Island Beach Club below.
  // Suntree's parent city (Melbourne) has oceanfront/riverfront flags set
  // (they cover Melbourne's other neighborhoods), but Suntree itself is an
  // inland community along Wickham Rd — see CLAUDE.md's "Suntree" note.
  const isSuntree = slug === 'suntree';
  // South Merritt Island (per Ryan, 2026-08-05): drops Condos/Townhomes
  // from Property Type — reuses Aripeka's Home/Land-only list (same
  // ARIPEKA_PROPERTY_TYPE_OPTIONS constant; South Merritt Island doesn't
  // get its own dedicated constant since the values are identical). Every
  // other filter on this page (Price/Beds/Baths/Waterfront) is unaffected.
  const isSouthMerrittIsland = slug === 'south-merritt-island';
  // Harbor Island Beach Club (per Ryan, 2026-08-05): drops Land from
  // Property Type (keeps Home/Condo — its own HARBOR_ISLAND_BEACH_CLUB_*
  // options, not reused from Aripeka since Aripeka drops Condo instead),
  // uses its own price bands, drops 1+/2+ from BOTH Beds and Baths (Baths
  // starts at 3+ here, not 2+ like Aripeka/Adelaide), and hides the
  // Waterfront dropdown entirely via the new hideWaterfront prop — unlike
  // Lansing Island/Tortoise Island, which only exclude Oceanfront.
  const isHarborIslandBeachClub = slug === 'harbor-island-beach-club';
  // Harbor Island Beach Club also gets a custom H1 (per Ryan, 2026-08-05,
  // matching his reference screenshot exactly) instead of the backend SEO
  // h1/generic fallback used by every other neighborhood page, plus two
  // extra CTA buttons — see HarborIslandInquiryModals.js, rendered via
  // FilterBar's extraActions prop.
  //
  // Split into a Home-specific and Condo-specific version (2026-08-20, per
  // Ryan) instead of the one combined "Homes & Condos"/foreclosures H1 used
  // for both — the Home version drops the foreclosures mention entirely
  // (Ryan's own wording only paired "foreclosures" with the Condos text).
  // Picked via primaryType for Nav.js's single-type "Homes"/"Condos"
  // sub-links (which explicitly set ?propertyType=Home/Condo).
  //
  // Each variant keeps its own HEADING (rendered in the big bold H1,
  // unchanged below). The separate per-variant SUBTEXT constants that used
  // to sit here (Home/Condo/Combined, each with its own foreclosures-or-not
  // wording, plus the HARBOR_ISLAND_BEACH_CLUB_SUBTEXT ternary that picked
  // between them) were removed entirely 2026-09-16, per Ryan, who pasted
  // one universal replacement paragraph covering all three variants at
  // once: "Can you change the text on the harbor Island Beach Club to the
  // following & add a link to 'Contact Us Today' and make the words start
  // with caps like I did." — see the render section below (the same
  // isHarborIslandBeachClub block that used to read
  // HARBOR_ISLAND_BEACH_CLUB_SUBTEXT) for the new copy, styled to match the
  // Adelaide/Aripeka paragraph blocks rather than keeping the old bulleted
  // list (which no longer applies once every variant shares one paragraph).
  const HARBOR_ISLAND_BEACH_CLUB_HOME_HEADING = 'Harbor Island Beach Club, Melbourne Beach FL Homes for sale.';
  const HARBOR_ISLAND_BEACH_CLUB_CONDO_HEADING = 'Harbor Island Beach Club, Melbourne Beach FL Condos for sale.';
  // Combined heading (2026-09-01, per Ryan) — shown only for the "<Name>
  // Listings" header link's own bare /neighborhoods/harbor-island-beach-club
  // URL (no ?propertyType= param), the same hasExplicitPropertyTypeFilter
  // distinction AQUARINA_COMBINED_H1 below uses. Before this, that bare URL
  // fell through to the Home-specific heading above (primaryType defaults
  // to 'Home' whenever no param is present), which read as Homes-only even
  // though the page itself shows every type combined. The "Homes"/"Condos"
  // sub-links keep their own existing single-type heading untouched.
  // Ryan's 2026-09-16 pasted replacement text opened with this same
  // heading (en dash vs. comma) — read as restating page context rather
  // than a request to change it, same reasoning as the Adelaide
  // neighborhood-page H1 further below, so left as-is here.
  const HARBOR_ISLAND_BEACH_CLUB_COMBINED_HEADING =
    'Harbor Island Beach Club Homes & Condos For Sale, Melbourne Beach, Florida';
  const HARBOR_ISLAND_BEACH_CLUB_HEADING = !hasExplicitPropertyTypeFilter
    ? HARBOR_ISLAND_BEACH_CLUB_COMBINED_HEADING
    : primaryType === 'Condo'
      ? HARBOR_ISLAND_BEACH_CLUB_CONDO_HEADING
      : HARBOR_ISLAND_BEACH_CLUB_HOME_HEADING;
  // HARBOR_ISLAND_BEACH_CLUB_H1 kept as the heading-only value so every
  // other reference to "the H1" below (h1Text's ternary chain) needs no
  // further changes.
  const HARBOR_ISLAND_BEACH_CLUB_H1 = HARBOR_ISLAND_BEACH_CLUB_HEADING;
  // Aquarina (per Ryan, 2026-09-01: "make it Aquarina Homes & Condos For
  // Sale for the main Aquarina link") — one of only two neighborhoods with
  // its own "Condos" sub-link (see Nav.js's NEIGHBORHOOD_CONDO_PAGE_SLUGS,
  // Harbor Island Beach Club being the other). Its "<Name> Listings"
  // header link (Nav.js) goes to the bare /neighborhoods/aquarina URL with
  // no ?propertyType= param — the combined Home+Condo view — but that
  // inherited the backend's Home-only SEO h1 ("Aquarina Homes For Sale —
  // Melbourne Beach, FL") since primaryType defaults to 'Home' whenever no
  // param is present (same limitation ARIPEKA_H1/ADELAIDE_SUMMER_LAKES_H1
  // below already work around with a blind string replace on the
  // backend's own generated h1, rather than a backend reseed — see those
  // comments for why). Gated on hasExplicitPropertyTypeFilter so Aquarina's
  // own "Homes" and "Condos" sub-links (which explicitly set
  // ?propertyType=Home/Condo) still show their own correct single-type h1
  // instead of this combined one. (hasExplicitPropertyTypeFilter is
  // declared once, near primaryType above, and shared with
  // HARBOR_ISLAND_BEACH_CLUB_H1's identical combined-vs-single-type check.
  // isAquarina itself is now declared once, up near isBeachWoods — see that
  // declaration's comment for the 2026-09-20 subdivision-filtering reason
  // it moved up there — and reused here unchanged.)
  const AQUARINA_COMBINED_H1 = seo?.h1 ? seo.h1.replace('Homes For Sale', 'Homes & Condos For Sale') : seo?.h1;
  // Viera Builders Communities Viera West (per Ryan, 2026-08-05): drops a
  // new "Neighborhood" dropdown (before Property Type) listing its 6
  // sub-communities — see lib/constants.js's
  // VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_NEIGHBORHOOD_OPTIONS — plus a
  // custom H1 (exact text from Ryan's reference screenshot) styled with the
  // same bold sans-serif look as Harbor Island Beach Club's H1 below.
  // (isVieraBuildersCommunitiesVieraWest itself is declared earlier, above
  // the listings fetch, since that fetch's subdivision/neighborhood param
  // choice needs it too.)
  // Parenthetical "(Pangea Park, Laurasia, ...)" list dropped from the end
  // of this H1 (2026-09-15, per Ryan: "separate the neighborhoods into a
  // separate bullet point & keep the links below") — those 6 names now
  // duplicated the live bulleted link list rendered right below the H1
  // (added earlier the same day), so trimming this here removes that
  // redundancy rather than naming them twice. Original full sentence
  // (with the parenthetical) preserved in git history if ever needed.
  const VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_H1 =
    'Viera Builders Communities located in Viera West, FL Real Estate & Homes for Sale include the following neighborhoods';
  // True on the wrapper page AND all 6 individual sub-community pages (per
  // Ryan, 2026-08-05) — drives the shared VIERA_BUILDERS_PRICE_BANDS /
  // VIERA_BUILDERS_PROPERTY_TYPE_OPTIONS (drops Land) below, so every one
  // of these 7 pages gets the same Price/Property Type dropdown options.
  const isVieraBuilders = isVieraBuildersCommunitiesVieraWest || Boolean(subCommunity);
  // Aripeka's H1 (per Ryan, 2026-08-21: "Its supposed to just be Viera,
  // not Viera East. Can you delete the east on both aripeka pages.") —
  // the backend's SEO h1 for every neighborhood interpolates its parent
  // city's display name (see backend/src/services/seoContent.service.js's
  // buildNeighborhoodSeo), and Aripeka's parent city ('viera') was
  // renamed to "Viera East" as its display name on 2026-08-12/13 (see
  // CLAUDE.md's "Viera renamed to Viera East" section) — so every
  // Aripeka H1 picked up a "— Viera East, FL" suffix along with it.
  // Scoped to Aripeka only via isAripeka (Adelaide/Summer Lakes are
  // already re-parented to viera-west, so they're unaffected either
  // way); a plain string swap on the backend's own generated H1 — for
  // both the Home and Land pages, since it doesn't depend on
  // primaryType — rather than a backend reseed, which would mean
  // touching the same production DB this project's own incident history
  // (see CLAUDE.md's "Apply changes" incident) has already flagged as
  // risky to change casually.
  //
  // Same-day follow-up (per Ryan: "Can you change 'land' to 'Lots'") —
  // Aripeka's Land page H1 read "Aripeka Land For Sale — Viera, FL";
  // swapping the backend's "Land" property-type label to "Lots" here
  // too (Aripeka's nav dropdown link already says "Lots" — see Nav.js's
  // NEIGHBORHOOD_LOTS_PAGE_SLUGS — so this keeps the H1 consistent with
  // it). Safe as a blind .replace('Land', 'Lots') because "Land" only
  // ever appears in this H1 as the property-type label — neither
  // "Aripeka" nor "Viera" contain that substring — and it's a no-op on
  // the Home page's H1, which never contains "Land" to begin with.
  //
  // Follow-up (2026-09-24, per Ryan: "Lets do Viera then instead of viera
  // east") — the backend's `viera` city row was renamed back to "Viera"
  // (see the backend's renameVieraBackFromEast migration), so the
  // backend's own generated H1 no longer contains "Viera East" to begin
  // with and the `.replace('Viera East', 'Viera')` call below is now a
  // harmless no-op. Left in place rather than removed — costs nothing to
  // keep, and protects against the city name ever drifting back to
  // "Viera East" without this file being revisited.
  const ARIPEKA_H1 = seo?.h1 ? seo.h1.replace('Viera East', 'Viera').replace('Land', 'Lots') : seo?.h1;
  // Aripeka's "Aripeka Listings" main link H1 (per Ryan, 2026-09-02: "Can
  // you change the text to 'Aripeka Homes & Lots for sale - Viera,
  // Florida' on the main Aripeka link in the search by neighborhoods
  // dropdown menu") — the "main link" is the bare /neighborhoods/aripeka
  // URL (Nav.js's "Aripeka Listings" header link, no ?propertyType= param),
  // same hasExplicitPropertyTypeFilter gate used by
  // AQUARINA_COMBINED_H1/HARBOR_ISLAND_BEACH_CLUB_H1 above, so Aripeka's
  // own "Homes" (?propertyType=Home,Land) and "Lots" (?propertyType=Land)
  // sub-links keep showing ARIPEKA_H1's existing backend-derived text,
  // unaffected. Hand-written exact string per Ryan's wording, rather than
  // a .replace() on the backend h1 like ARIPEKA_H1 above, since there's no
  // single-type backend h1 that already contains "Homes & Lots" to derive
  // it from.
  const ARIPEKA_COMBINED_H1 = 'Aripeka Homes & Lots for sale - Viera, Florida';
  // Adelaide/Summer Lakes' H1 (per Ryan, 2026-08-21: "Can you change Viera
  // West to just Viera") — both neighborhoods are re-parented to
  // citySlug 'viera-west' in seed.js (per Ryan's 2026-08-11 boundary
  // extension), so the backend's SEO h1 interpolates their parent city's
  // display name, "Viera West" — giving every Adelaide/Summer Lakes H1 a
  // "— Viera West, FL" suffix. Ryan confirmed (via AskUserQuestion) this
  // should be scoped to just these two neighborhood pages' displayed
  // text, not a full "Viera West" city rename (nav, homepage grid, Viera
  // West's own city pages, SEO titles all stay "Viera West") — so this
  // follows the same frontend-only string-replace-on-seo.h1 pattern as
  // ARIPEKA_H1 above, rather than touching the backend cities table.
  const ADELAIDE_SUMMER_LAKES_H1 = seo?.h1 ? seo.h1.replace('Viera West', 'Viera') : seo?.h1;
  // Adelaide's own H1 (per Ryan, 2026-09-02: "can you change the text to
  // 'Adelaide Homes For Sale - Viera, Florida'") — hardcoded exact string
  // per Ryan's wording (em dash -> hyphen, "FL" -> "Florida"), since a
  // further .replace() on ADELAIDE_SUMMER_LAKES_H1 above would still leave
  // the old em dash and "FL" abbreviation Ryan wants gone. Scoped to
  // Adelaide only — Summer Lakes keeps using ADELAIDE_SUMMER_LAKES_H1
  // unchanged below, since this request's screenshot was Adelaide-only.
  const ADELAIDE_H1 = 'Adelaide Homes For Sale - Viera, Florida';
  // Beach Woods (per Ryan, 2026-09-19) — hand-written, same reasoning as
  // ARIPEKA_COMBINED_H1 above (no single-type backend h1 to derive this
  // from, since there's no backend row at all). "Condos & Townhomes"
  // rather than just "Condos" even though every unit here is Condo-typed
  // in the MLS (see BEACH_WOODS_SUBDIVISION_NAMES's comment) — Ryan's own
  // request called them "condos & townhomes," matching how the community's
  // own POA site describes its mix of town homes, villas, quads, and a
  // riverside condo building.
  const BEACH_WOODS_H1 = 'Beach Woods Condos & Townhomes For Sale - Melbourne Beach, Florida';
  // Tortoise Island's H1 (2026-09-26, per Ryan — see the `neighborhood.city`
  // override above for the full sourcing/reasoning). Same pattern as
  // ARIPEKA_H1/ADELAIDE_SUMMER_LAKES_H1: the backend's SEO h1 interpolates
  // its (wrong) parent city name, so this is a plain string swap on the
  // backend's own generated H1 rather than a backend reseed.
  const TORTOISE_ISLAND_H1 = seo?.h1 ? seo.h1.replace('Melbourne Beach', 'Satellite Beach') : seo?.h1;
  const h1Text = landingPage
    ? landingPage.h1
    : isHarborIslandBeachClub
    ? HARBOR_ISLAND_BEACH_CLUB_H1
    : isVieraBuildersCommunitiesVieraWest
      ? VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_H1
      : subCommunity
        ? `${neighborhood.name} Homes for Sale – Viera, FL${subCommunity.comingSoon ? ' (Coming Soon)' : ''}`
        : isAripeka
          ? (hasExplicitPropertyTypeFilter ? ARIPEKA_H1 : ARIPEKA_COMBINED_H1) ||
            `Homes for Sale in ${neighborhood.name}, FL`
          : isAdelaide
            ? ADELAIDE_H1
            : isSummerLakes
              ? ADELAIDE_SUMMER_LAKES_H1 || `Homes for Sale in ${neighborhood.name}, FL`
              : isAquarina && !hasExplicitPropertyTypeFilter
                ? AQUARINA_COMBINED_H1 || `Homes & Condos for Sale in ${neighborhood.name}, FL`
                : isBeachWoods
                  ? BEACH_WOODS_H1
                  : isTortoiseIsland
                    ? TORTOISE_ISLAND_H1 || `Homes for Sale in ${neighborhood.name}, FL`
                    : seo?.h1 || `Homes for Sale in ${neighborhood.name}, FL`;
  // Bold sans-serif H1 styling (per Ryan, 2026-08-05) — originally added for
  // Harbor Island Beach Club, now shared by Viera Builders Communities
  // Viera West per Ryan's follow-up request to match that same style. Every
  // other neighborhood/city page keeps the default serif Playfair Display
  // heading, unaffected by this flag.
  const useBoldSansSerifH1 = isHarborIslandBeachClub || isVieraBuildersCommunitiesVieraWest;

  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  // ItemList structured data (2026-09-24, per Ryan: "Lets do this next" —
  // see buildItemListSchema's own comment in lib/constants.js for the full
  // "why build this here instead of calling the backend's GET
  // /api/seo/listing-collection endpoint" reasoning, including why that
  // endpoint specifically can't be trusted for several of this page's own
  // neighborhoods/sub-communities). Reuses h1Text as-is rather than
  // duplicating it — this file already computes one h1Text covering every
  // branch (subCommunity, Beach Woods, Aquarina, Harbor Island Beach Club,
  // etc.), unlike the sibling city page which has no single shared title
  // variable to reuse.
  const itemListSchema = buildItemListSchema({
    pageTitle: h1Text,
    path: `/neighborhoods/${slug}`,
    listings: results,
    total,
    pageStart: rangeStart,
  });
  // Community market snapshot + community/agent schema for COMMUNITY_SEO
  // pages (Adelaide, Aripeka, Summer Lakes, Aquarina — 2026-10-03, per
  // Ryan). Uses
  // the page's own base listingsFilterParams (Summer Lakes matches by
  // subdivision name, not neighborhood), but a separate unfiltered
  // fetch (not `results` above, which reflects the visitor's price/beds/
  // baths/property-type filters and current page) so the "About {name}
  // Viera Real Estate" section below always describes the whole community.
  // Same median calculation as the Area Guide page's getMarketSnapshot.
  //
  // The 5 Viera Builders sub-community pages with Area Guide content get
  // the same About section, snapshot and structured data (2026-10-03, per
  // Ryan — they weren't showing up in Google), built from their existing
  // NEIGHBORHOOD_AREA_GUIDE_CONTENT (amenities + homesites; the intro is
  // already shown under the H1). Their titles/H1s are unchanged — they
  // aren't COMMUNITY_SEO entries, so generateMetadata's own subCommunity
  // branch still sets them. Atlin Cove (no Area Guide content yet) is
  // skipped. The "no active MLS listings as of this writing" sentence some
  // homesites entries carry is dropped here, since the live snapshot shows
  // the real count.
  const subCommunityGuide = subCommunity ? NEIGHBORHOOD_AREA_GUIDE_CONTENT[slug] : null;
  const community =
    COMMUNITY_SEO[slug] ||
    (subCommunityGuide
      ? {
          name: subCommunity.name,
          placeDescription: subCommunityGuide.intro,
          about: [
            subCommunityGuide.homesites.replace(/\s*Brevard Coastal Homes has no active MLS listings[^.]*\./, ''),
            subCommunityGuide.amenities,
          ],
          agentLine: `Ryan Pohl of Brevard Coastal Homes helps buyers compare ${subCommunity.name} real estate with Viera Builders’ other communities, tour model homes, and negotiate new construction and resale purchases in Viera.`,
        }
      : null);
  let communitySnapshot = null;
  if (community) {
    try {
      const data = await api.getListings({ ...listingsFilterParams, pageSize: 100 });
      const prices = (data.results || [])
        .map((l) => l.price)
        .filter((p) => typeof p === 'number' && p > 0)
        .sort((a, b) => a - b);
      // Price range by property type, for the "How much do homes cost?"
      // answer (2026-11-05): buyers compare villas with houses, homesites
      // with finished homes.
      const byType = {};
      for (const l of data.results || []) {
        if (typeof l.price !== 'number' || l.price <= 0 || !l.propertyType) continue;
        const t = (byType[l.propertyType] ||= { count: 0, low: l.price, high: l.price, sum: 0, beds: [], sqft: [], built: [] });
        t.count += 1;
        t.low = Math.min(t.low, l.price);
        t.high = Math.max(t.high, l.price);
        // Sizes and years built (2026-11-27, for Harbor Island's box: Google
        // quoted other sites for sizes, bedrooms and years built).
        t.sum += l.price;
        if (l.beds > 0) t.beds.push(l.beds);
        if (l.sqft > 0) t.sqft.push(l.sqft);
        if (l.yearBuilt > 1800) t.built.push(l.yearBuilt);
      }
      // Monthly HOA range by type (2026-11-26, for Harbor Island's "Prices &
      // HOA Fees" box): MLS fees come monthly, quarterly or yearly.
      const PER_MONTH = { Monthly: 1, Quarterly: 1 / 3, Annually: 1 / 12, Yearly: 1 / 12, 'Semi-Annually': 1 / 6 };
      const hoaByType = {};
      for (const l of data.results || []) {
        const per = PER_MONTH[l.assocFeeFrequency];
        if (!per || typeof l.assocFee !== 'number' || l.assocFee <= 0 || !l.propertyType) continue;
        const fee = hoaMonthlyTotal(l) || Math.round(l.assocFee * per);
        const h = (hoaByType[l.propertyType] ||= { low: fee, high: fee, raw: {} });
        h.low = Math.min(h.low, fee);
        h.high = Math.max(h.high, fee);
        const key = `${Math.round(l.assocFee)}|${l.assocFeeFrequency}`;
        h.raw[key] = (h.raw[key] || 0) + 1;
      }
      // The fee most listings show, as listed (e.g. "$1,225 a quarter"),
      // when at least 3 listings share it (2026-11-27: Google quoted Zillow's
      // "$1,225 per quarter" for Adelaide).
      const PER_LABEL = { Monthly: 'a month', Quarterly: 'a quarter', Annually: 'a year', Yearly: 'a year', 'Semi-Annually': 'every six months' };
      for (const h of Object.values(hoaByType)) {
        const [key, n] = Object.entries(h.raw).sort((a, b) => b[1] - a[1])[0] || [];
        const [fee, freq] = key ? key.split('|') : [];
        if (n >= 3 && PER_LABEL[freq]) h.common = { fee: Number(fee), per: PER_LABEL[freq] };
        delete h.raw;
      }
      // Homes for sale now, highest price first (2026-11-27, for Adelaide's
      // "At a Glance" table, which AI answers quote).
      const forSaleRow = (l) => ({ id: l.id, type: l.propertyType, address: l.address, price: l.price, beds: l.beds, baths: l.baths, sqft: l.sqft, yearBuilt: l.yearBuilt });
      const activeNow = (data.results || []).filter((l) => l.status === 'Active' && typeof l.price === 'number' && l.price > 0);
      const homesForSale = activeNow
        .filter((l) => l.propertyType === 'Home')
        .sort((a, b) => b.price - a.price)
        .slice(0, 10)
        .map(forSaleRow);
      // Condos for sale now (2026-12-01, for Harbor Island Beach Club's condo table).
      const condosForSale = activeNow
        .filter((l) => l.propertyType === 'Condo')
        .sort((a, b) => b.price - a.price)
        .slice(0, 15)
        .map(forSaleRow);
      communitySnapshot = {
        homesForSale,
        condosForSale,
        hoaByType,
        // Condo buildings with units for sale (2026-11-09, per Ryan's Cocoa
        // Village AI screenshot, which named the buildings from other sites).
        condoBuildings: buildingsFromListings((data.results || []).filter((l) => l.propertyType === 'Condo' && l.status !== 'Sold')),
        count: typeof data.total === 'number' ? data.total : prices.length,
        median: medianOf(prices),
        low: prices[0] ?? null,
        high: prices[prices.length - 1] ?? null,
        byType,
        complete: (data.results || []).length >= (data.total || 0),
      };
    } catch {
      // Leave the snapshot out rather than show wrong numbers.
    }
  }
  // Harbor Island sales by type for its box (2026-11-27).
  let hibcSold = {};
  if (slug === 'harbor-island-beach-club') {
    const [soldHome, soldCondo] = await Promise.all([
      api.getSoldStats({ ...listingsFilterParams, propertyType: 'Home' }).catch(() => null),
      api.getSoldStats({ ...listingsFilterParams, propertyType: 'Condo' }).catch(() => null),
    ]);
    hibcSold = { Home: soldHome, Condo: soldCondo };
  }
  const snapshotUpdated = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/New_York',
  });
  // Community "at a Glance" boxes (2026-11-27), one entry per page; the
  // top half renders above the listings, the details half below them.
  const GLANCE_PROPS = {
    // Modern Duran (2026-12-27): averaged about 10th on Google. hideHoaRange:
    // the homesite and homes list dues on different schedules.
    'modern-duran': {
      name: 'Modern Duran',
      hideHoaRange: true,
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [
        { type: 'Home', one: 'home', many: 'homes' },
        { type: 'Land', one: 'homesite', many: 'homesites' },
      ],
      facts: [
        <>
          A private, gated cul-de-sac of 19 modern homesites on the third fairway of Duran Golf Club in Viera (Melbourne,
          FL 32940). HOA dues run about $1,900 a quarter (about $633 a month), including lawn care and irrigation.
        </>,
        <>
          <strong>CDD fee:</strong> none on the 2026 property tax bill we checked.
        </>,
        <>
          <strong>Homes:</strong> designed by architect Phil Kean, AIA, and built by &Eacute;lan Builders. Homes sold since
          April 2025 had about 2,850&ndash;3,480 sq ft and four or five bedrooms.
        </>,
        <>
          <strong>Homesites:</strong> a homesite&rsquo;s price doesn&rsquo;t include the home. &Eacute;lan is the exclusive
          builder, and you need a building agreement with them to buy one.
        </>,
      ],
    },
    // Bridgewater at Viera (2026-12-27): same work as Heritage Isle below.
    'bridgewater-at-viera': {
      name: 'Bridgewater at Viera',
      hideHoaRange: true,
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
        <>
          A gated 55+ community of about 870 Lennar homes in Viera West (Melbourne, FL 32940), built 2017&ndash;2023 and
          now complete, so every home for sale is a resale. HOA dues run about $490&ndash;$550 a month for most homes.
        </>,
        <>
          <strong>CDD fee (yearly, on the property tax bill):</strong> $135.40 on the 2026 bills we checked, listed as
          &ldquo;Viera Stewardship CDD.&rdquo;
        </>,
        <>
          <strong>Three home types:</strong> Villas (about 1,560&ndash;1,920 sq ft), Grand Villas (about
          1,820&ndash;2,400 sq ft) and Classic homes (about 2,430 to more than 2,700 sq ft).
        </>,
        <>
          <strong>Amenities:</strong> a 23,000-square-foot clubhouse with a fitness center, theater and caf&eacute;, a
          resort-style pool, and courts for tennis, pickleball and bocce.
        </>,
        <>
          <strong>Compare:</strong> Viera West&rsquo;s other gated 55+ communities are{' '}
          <Link href="/neighborhoods/heritage-isle">Heritage Isle</Link>, with lower starting prices, and{' '}
          <Link href="/neighborhoods/del-webb-viera">Del Webb at Viera</Link>, with new and resale homes.
        </>,
      ],
    },
    // Heritage Isle (2026-12-27): on Google's page 2 with buyers searching
    // for homes there; the page had no prices or fees by home type. Sources
    // are in its COMMUNITY_SEO entry. hideHoaRange: some MLS dues are
    // entered with the wrong frequency.
    'heritage-isle': {
      name: 'Heritage Isle',
      hideHoaRange: true,
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [
        { type: 'Home', one: 'home', many: 'homes' },
        { type: 'Condo', one: 'condo or villa', many: 'condos and villas' },
      ],
      facts: [
        <>
          A gated 55+ community of about 1,600 homes in Viera West (Melbourne, FL 32940), next to Duran Golf Club. Every
          home for sale is a resale. HOA dues run about $380&ndash;$410 a month for most houses, $530&ndash;$555 for most
          villas and $650 for the golf-view condos.
        </>,
        <>
          <strong>CDD fee (yearly, on the property tax bill):</strong> $1,141&ndash;$1,144 for condos and villas, $1,284
          for duplexes and $1,400&ndash;$1,565 for single-family homes, from the Heritage Isle at Viera CDD&rsquo;s
          2026&ndash;27 budget.
        </>,
        <>
          <strong>Amenities:</strong> a 21,000-square-foot clubhouse with a fitness center, ballroom and library, a
          resort-style pool, and courts for tennis, pickleball, bocce and shuffleboard, with a full-time activities
          director.
        </>,
        <>
          <strong>Compare:</strong> Viera West&rsquo;s other gated 55+ communities are{' '}
          <Link href="/neighborhoods/del-webb-viera">Del Webb at Viera</Link>, with new and resale homes, and{' '}
          <Link href="/neighborhoods/bridgewater-at-viera">Bridgewater at Viera</Link>, built 2017&ndash;2023.
        </>,
      ],
    },
    'pangea-park': {
      name: "Pangea Park",
      hideHoaRange: true,
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [
              { type: 'Home', one: 'single-family home', many: 'single-family homes' },
              { type: 'Condo', one: 'villa', many: 'villas' },
            ],
      facts: [
              <>
                <strong>A Viera Builders community</strong> in South Viera (Melbourne, FL 32940), mixing single-family
                homes in Craftsman, Modern Coastal and Farmhouse styles with maintenance-free paired and multiplex villas
                (listed as condos on the MLS). HOA dues run about $1,225&ndash;$1,480 a quarter for villas and mostly
                $150&ndash;$240 for houses, or $640&ndash;$690 with lawn care.
              </>,
              <>
                <strong>CDD fee (yearly, on the property tax bill):</strong> $1,135.30 for a single-family home and
                $885.32 for a villa on the 2026 bills we checked, listed as &ldquo;Viera Stewardship CDD.&rdquo;
              </>,
              <>
                <strong>Villas</strong> run about 1,480–1,920 sq ft from the Iris, Lilac, Emerald and Sapphire plans; the
                villa HOA covers lawn care, pest control, exterior paint, the roof and exterior insurance. Every home has
                Google Smart Home products, FPL BuildSmart construction (up to 30% lower energy costs) and Viera Builders&rsquo;
                Healthy Home Advantage certification.
              </>,
              <>
                <strong>Amenities:</strong> a neighborhood park with a pavilion, playground, tennis courts and a lap pool,
                close to The Avenue Viera, Costco, Duran Golf Club, the Brevard Zoo and Viera Hospital. Schools: Viera
                Elementary and Viera High, with Viera Middle or Johnson Middle (confirm by address).
              </>,
            ],
    },
    'reeling-park': {
      soldLead: true,
      name: "Reeling Park",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A Viera Builders courtyard-home community</strong> in eastern Addison Village, Viera (Melbourne,
                FL 32940), with Spanish Colonial&ndash;style homes from the San Marco and Castillo Courtyard Collections,
                built on Traditional Neighborhood Design principles. New construction starts in the high $400,000s.
              </>,
              <>
                <strong>Homes</strong> run about 1,850–3,738 sq ft, mostly 3–5 bedrooms, on lots of roughly a tenth to a
                quarter acre, with optional golf-cart garages and FPL BuildSmart construction (up to 30% lower energy
                costs).
              </>,
              <>
                <strong>Amenities:</strong> a dog park, half-basketball court, playground, sand volleyball, a soccer field,
                picnic areas and a pavilion, plus Addison Village Club membership with two pools, tennis and pickleball.
                Schools: mostly Quest Elementary, Viera or DeLaura Middle, and Viera High (confirm by address).
              </>,
            ],
    },
    'summer-lakes': {
      name: "Summer Lakes",
      hideHoaRange: true,
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'estate home', many: 'estate homes' }],
      facts: [
              <>
                <strong>A gated lakefront community</strong> of about 94 estate homes in northern Viera (Rockledge, FL
                32955 addresses), built around an approximately 80-acre lake crossed by a pedestrian trestle bridge.
                Built out, so homes are resales.
              </>,
              <>
                <strong>Homes</strong> date mainly from 2005–2007 and run roughly 3,050–5,700 sq ft, often with saltwater
                pools and summer kitchens, on some of the largest lots in any gated Viera community (most about 0.7
                to 0.95 acres, a few up to about 1.6 acres); most have lake views and many have private docks. The lake supports kayaking, paddle boating
                and sailing.
              </>,
              <>
                <strong>HOA:</strong> $1,125 every six months ($2,250 a year) to the Summer Lakes association, plus a second
                fee of about $280 a year, so about $2,530 a year in total (about $211 a month), per recent MLS listings.
              </>,
              <>
                <strong>Location:</strong> minutes from The Avenue Viera, Duran Golf Club and Viera Hospital; zoned for Viera
                High School. Also called Summer Lakes Rockledge or Summer Lakes Viera West.
              </>,
            ],
    },
    'farallon-fields': {
      soldLead: true,
      name: "Farallon Fields",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A new-construction Viera Builders community</strong> of single-family homes in Viera West
                (Melbourne, FL 32940), with a gated section. Viera Builders plans start at $517,400 (Charlotte, 1,721 sq
                ft) and run to $905,400 (Renwick); the gated section starts at $761,400 (Raiford), as of December 2026.
              </>,
              <>
                <strong>Model home:</strong> 3025 Karelian Drive, Melbourne (one of three Farallon Fields models; contact
                Ryan before you visit).
              </>,
            ],
    },
    'crossmolina': {
      soldLead: true,
      name: "Crossmolina",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A Viera Builders community in Viera West</strong> (Melbourne, FL 32940) whose homesites are sold
                out. As of November 2026, two finished Morgan homes with water views were left, at $624,540 and $699,300
                (1,960 sq ft, 3 bedrooms, 2.5 baths); after those, homes here are resales. There is no model home.
              </>,
            ],
    },
    'laurasia': {
      soldLead: true,
      name: "Laurasia",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A gated, new-construction Viera Builders community</strong> of modern Mediterranean-style homes in
                Viera, FL 32940, walkable and golf-cart friendly. Viera Builders plans start at $790,400 (Carrington) and
                run to $971,400 (Altamura II), as of December 2026.
              </>,
              <>
                <strong>14 one- and two-story plans</strong> in two collections, Inglenook (65-ft lots) and Silverado (75-ft
                lots), about 2,670–3,940 sq ft and 3–5 bedrooms; several Silverado plans have a two-car plus golf-cart
                garage. Every home has FPL BuildSmart construction, Brilliant Smart Home technology and Healthy Home
                Advantage, with a 2-year builder and 10-year structural warranty.
              </>,
              <>
                <strong>Model home:</strong> 2755 Pelagornis Drive, Viera (Mon–Sat 10–5, Sun 12–5; contact Ryan
                before you visit). HOA $400 a quarter. Schools: Viera Elementary, Viera Middle and Viera High, with
                Viera Charter (K–8) an option. Close to Duran Golf Club, The Avenue Viera, Costco and the Brevard Zoo.
              </>,
            ],
    },
    'arrivas-village': {
      name: "Arrivas Village",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A Viera Builders neighborhood of just over 200 Spanish Colonial&ndash;style courtyard homes</strong>,
                built in two phases, in central Viera West (Melbourne, FL 32940), across from The Avenue Viera with Duran
                Golf Club right behind it. Viera Builders has sold out its homesites, so homes here are resales.
              </>,
              <>
                <strong>Homes</strong> have arched doorways, wrought-iron gates and barrel-tile roofs, with balconies,
                verandas and private courtyards (some with summer kitchens) and rear-entry garages off alleys, which keeps
                the sidewalk-lined streets walkable and golf-cart friendly. Floor plans run from about 1,500 to over 3,500
                sq ft.
              </>,
              <>
                <strong>Amenities and HOA:</strong> a community pool, dog park and playground; the association, the Central
                Viera Community Association, handles exterior painting and landscaping for many homes. Most homes also
                carry a CDD fee; confirm both on each listing.
              </>,
            ],
    },
    'atlin-cove': {
      soldLead: true,
      name: "Atlin Cove",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A new single-family neighborhood by Viera Builders</strong> in Viera West (Melbourne, FL 32940), off
                Lake Andrew Drive behind Costco and across from Pangea Park. Viera Builders plans start at $457,000 and run
                to about $606,900 before lot premiums and options.
              </>,
              <>
                <strong>Plans:</strong> two collections, Baltic and Chesapeake, on 40- and 50-foot lots, about 1,692–3,037 sq
                ft with 3–4 bedrooms, 2–3.5 baths and two-car garages (plans include the Brisa, Brisa II, Biloxi, Beacon,
                Crestview, Coral, Caspian and Crystal). Model home at 9812 Palena Drive; contact Ryan before you visit.
              </>,
              <>
                <strong>Community:</strong> a planned neighborhood pool and amenity center and walking and biking trails,
                with natural gas, close to The Avenue Viera, I-95 and the Pineda Causeway to the beaches.
              </>,
            ],
    },
    'tortoise-island': {
      name: "Tortoise Island",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A 24-hour guard-gated waterfront community</strong> of 357 homesites on about 210 acres in South
                Patrick Shores (Satellite Beach, FL 32937 addresses), with one gated entry off Tortoise Drive near the
                Pineda Causeway. Built out mostly from the late 1970s to the early 2000s, so homes are resales.
              </>,
              <>
                <strong>On the water:</strong> most homesites (mostly a quarter to just under half an acre) sit on deep-water canals
                or the Banana River with private docks, with boating access to the Indian River Lagoon and the
                Intracoastal Waterway. Homes run roughly 2,300–6,700 sq ft. Canal depths vary; confirm for your boat.
              </>,
              <>
                <strong>Amenities:</strong> the Tortoise Island Recreation Center with a pool, fitness center, tennis and
                pickleball courts and a clubhouse, plus walking paths and preserved gopher tortoise habitat. Schools: Sea
                Park Elementary, DeLaura Middle and Satellite High.
              </>,
            ],
    },
    'lansing-island': {
      name: "Lansing Island",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A private, 24-hour guard-gated island</strong> in Indian Harbour Beach (homes carry Satellite Beach, FL
                32937 addresses), reached by a single causeway and covered drawbridge past a manned gatehouse, between the
                Banana River and the Grand Canal, about a mile from the Atlantic.
              </>,
              <>
                <strong>All single-family homes</strong> (no condos or vacant lots), roughly 3,000 to over 10,000 sq ft on
                homesites of about three-quarters of an acre to just under an acre, some near two acres; nearly every
                homesite has direct water access and many have private docks.
              </>,
              <>
                <strong>Amenities and HOA:</strong> a clubhouse, tennis, pickleball and basketball courts, a resort-style pool,
                a fitness center and a playground. HOA fees run about $544–$657 a month, per MLS records of recent sales.
                Schools: commonly Ocean Breeze Elementary, DeLaura Middle and Satellite High (confirm by address).
              </>,
            ],
    },
    'aquarina': {
      name: "Aquarina",
      hideHoaRange: true,
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [
              { type: 'Home', one: 'single-family home', many: 'single-family homes' },
              { type: 'Condo', one: 'condo or villa', many: 'condos and villas' },
              { type: 'Land', one: 'lot', many: 'lots' },
            ],
      facts: [
              <>
                <strong>Gated, ocean-to-river community</strong> in Melbourne Beach, FL 32951, on both sides of A1A
                inside the Archie Carr National Wildlife Refuge, north of Sebastian Inlet, with 18 neighborhoods of
                oceanfront condos, riverfront single-family homes, villas and townhomes.
              </>,
              <>
                <strong>Amenities:</strong> an 18-hole, par-62 Audubon-certified golf course (open to the public), six
                Har-Tru clay tennis courts, a private oceanfront Beach Club, a boat ramp and fishing dock on the Indian
                River, a fitness center, a library and the Aqua Bar &amp; Grill.
              </>,
              <>
                <strong>HOA:</strong> the Aquarina master association fee is about $1,535 a quarter for 2026 (about $512
                a month). It goes toward management, common areas and shared amenities such as beach and river access and
                the fitness center. Golf and tennis cost extra, and the golf club&rsquo;s 30-play resident cards end in December 2026.
                Each of the 18 sections also has its own enclave or condo dues (condo associations include Ocean Dunes,
                The Marlin, Egret Trace, Tidewater and The Hammock), so totals vary. There is no
                enrollment fee on existing homes, but some condo associations charge new owners one month&rsquo;s dues.
                Schools: Gemini Elementary, Hoover Middle and Melbourne High (confirm by address).
              </>,
            ],
    },
    'catalina-isle': {
      soldLead: true,
      name: "Catalina Isle Estates",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A 1960s canal neighborhood on Merritt Island</strong> (FL 32953): a little over half of recent
                listings and sales were canal-front, with docks and boat lifts on canals off Sykes Creek. Homes are about
                1,200–1,900 sq ft, with no mandatory HOA, among the more affordable waterfront homes on the island.
              </>,
              <>
                <strong>Schools:</strong> Audubon Elementary, Jefferson Middle and Merritt Island High.
              </>,
            ],
    },
    'indialantic-by-the-sea': {
      soldLead: true,
      name: "Indialantic by the Sea",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [
        { type: 'Home', one: 'home', many: 'homes' },
        { type: 'Condo', one: 'condo', many: 'condos' },
      ],
      facts: [
              <>
                <strong>The original, walkable town grid of Indialantic</strong> (FL 32903) between the river and the
                ocean around 5th Avenue: a short walk or bike ride to the beach, the Indialantic Boardwalk and the
                restaurants on 5th and Miramar. Homes range from 1950s beach cottages to new construction; most have no
                HOA.
              </>,
              <>
                <strong>Schools:</strong> Indialantic Elementary, Hoover Middle and Melbourne High. About 10 minutes to
                downtown Melbourne and Holmes Regional Medical Center.
              </>,
            ],
    },
    'island-shores': {
      soldLead: true,
      name: "Island Shores",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>Single-family homes on big lots near the center of Melbourne Beach</strong> (FL 32951), between
                US 192 and Ocean Avenue: mostly 1950s&ndash;1970s pool homes of about 1,250&ndash;2,700 sq ft on lots of a
                third to half an acre, plus a few new homes. A few blocks to the beach; most homes have no mandatory HOA.
              </>,
              <>
                <strong>Schools:</strong> Gemini Elementary, Hoover Middle and Melbourne High. About 1.4 miles to the
                Publix in Indialantic and a short ride to Ryckman Park, the pier and Ocean Avenue.
              </>,
            ],
    },
    'waterway-estates': {
      soldLead: true,
      name: "Waterway Estates",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A canal neighborhood on the river side of Satellite Beach</strong> (FL 32937) with access to the
                Banana River: about four in five recent listings and sales were canal-front, with seawalls, docks and
                boat lifts. Homes are mostly 1960s pool homes of about 1,330–2,400 sq ft, with no mandatory HOA.
              </>,
              <>
                <strong>Schools:</strong> Sea Park or Holland Elementary, DeLaura Middle and Satellite High. A few
                minutes to the beach across A1A.
              </>,
            ],
    },
    'villa-de-palmas': {
      soldLead: true,
      name: "Villa de Palmas",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>Pool homes on Merritt Island</strong> (FL 32953) along Sykes Creek, with canal-front homes in the
                Sykes Cove section: about two in five recent listings and sales were on the water. Homes date from the
                late 1960s to the late 1990s, about 1,750–2,950 sq ft; many pay an HOA of about $525–$550 a year.
              </>,
              <>
                <strong>Schools:</strong> Carroll Elementary, Jefferson Middle and Merritt Island High.
              </>,
            ],
    },
    'diana-shores': {
      soldLead: true,
      name: "Diana Shores",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [{ type: 'Home', one: 'home', many: 'homes' }],
      facts: [
              <>
                <strong>A canal-front neighborhood on Merritt Island</strong> (FL 32953) with access to the Banana River:
                about two-thirds of recent listings and sales were on the water, with seawalls, docks and boat lifts.
                Homes are mostly 1960s–1970s pool homes of about 1,500–2,300 sq ft, with no mandatory HOA.
              </>,
              <>
                <strong>Schools:</strong> Mila Elementary, Jefferson Middle and Merritt Island High. About 15 minutes to
                Cocoa Beach and Port Canaveral.
              </>,
            ],
    },
    'cocoa-isles': {
      soldLead: true,
      name: "Cocoa Isles",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [
        { type: 'Home', one: 'home', many: 'homes' },
        { type: 'Condo', one: 'condo', many: 'condos' },
      ],
      facts: [
              <>
                <strong>A canal-front neighborhood on the river side of Cocoa Beach</strong> (FL 32931) with access to the
                Banana River, a few minutes from the beach: about half of recent listings and sales were on the water,
                with seawalls, docks and boat lifts. Homes date mostly from about 1959 to 1980, many remodeled, at about
                1,400–3,600 sq ft, with no HOA.
              </>,
              <>
                <strong>Schools:</strong> Roosevelt Elementary and Cocoa Beach Jr./Sr. High. Near the Cocoa
                Beach Country Club, Ron Jon Surf Shop and downtown Cocoa Beach.
              </>,
            ],
    },
    'avalonia': {
      soldLead: true,
      name: "Avalonia",
      filter: listingsFilterParams,
      asOf: snapshotUpdated,
      types: [
              { type: 'Home', one: 'single-family home', many: 'single-family homes' },
              { type: 'Condo', one: 'villa', many: 'villas' },
            ],
      facts: [
              <>
                <strong>Avalonia is sold out by Viera Builders</strong>, so homes here are resales. It is in Addison
                Village in Viera West (Melbourne, FL 32940 addresses), near The Avenue Viera.
              </>,
              <>
                <strong>Single-family homes and single-story paired and 4-plex villas</strong> (the MLS lists the villas
                as condos), mostly 3 bedrooms and 2 baths, about 1,400–1,800 sq ft. The villas come in four floor plans of
                about 1,481–1,809 sq ft with 2-car garages. Viera Builders features include foam-filled concrete block
                construction, impact-resistant front windows, gas ranges and tankless gas water heaters.
              </>,
              <>
                <strong>Villa HOA</strong>, through the Central Viera Community Association (CVCA), covers roof
                maintenance, exterior paint and pressure washing, lawn care, landscaping, irrigation and pest control,
                according to Viera Builders and recent listings. Residents can join the Addison Village Club, with a
                clubhouse, zero-entry and lap pools, fitness and sports courts (membership fees apply). Most homes also
                carry a CDD fee; confirm dues and what they cover on each listing.
              </>,
            ],
    },
  };
  const glanceProps = GLANCE_PROPS[slug] || null;

  // Per-community listing counts for the hub page's community list
  // (2026-10-03, per Ryan) — same exact-subdivision match each community's
  // own page uses. A failed lookup just leaves that count off.
  let subCommunityCounts = {};
  if (isVieraBuildersCommunitiesVieraWest) {
    const entries = await Promise.all(
      [...VIERA_BUILDERS_SUB_COMMUNITIES, ...VIERA_BUILDERS_GRID_EXTRAS].map(async (c) => {
        try {
          const data = await api.getListings({ subdivisionLike: c.name, pageSize: 1 });
          return [c.slug, typeof data.total === 'number' ? data.total : null];
        } catch {
          return [c.slug, null];
        }
      })
    );
    subCommunityCounts = Object.fromEntries(entries);
  }

  const combinedJsonLd = [
    ...(jsonLd || []),
    ...(itemListSchema ? [itemListSchema] : []),
    ...(community
      ? buildCommunitySchema(slug, { latitude: neighborhood.latitude, longitude: neighborhood.longitude }, community)
      : []),
    ...(isBeachWoods
      ? [
          // Breadcrumb for Beach Woods (2026-10-03) — a synthetic page with
          // no backend SEO row, so it never had one.
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { name: 'Home', path: '' },
              { name: 'Melbourne Beach', path: '/melbourne-beach' },
              { name: 'Beach Woods', path: '/neighborhoods/beach-woods' },
            ].map((crumb, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: crumb.name,
              item: `https://brevardcoastalhomes.com${crumb.path || '/'}`,
            })),
          },
        ]
      : []),
    ...(landingPage
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { name: 'Home', path: '' },
              ...(landingPage.noCityPage ? [] : [{ name: landingPage.cityName, path: `/${landingPage.citySlug}` }]),
              { name: landingPage.name, path: `/neighborhoods/${slug}` },
            ].map((crumb, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: crumb.name,
              item: `https://brevardcoastalhomes.com${crumb.path || '/'}`,
            })),
          },
        ]
      : []),
    ...(subCommunity
      ? [
          // Breadcrumb for the synthetic sub-community pages (2026-10-03),
          // which have no backend SEO row and so never had one:
          // Home › Viera West › Viera Builders Communities › {name}.
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { name: 'Home', path: '' },
              { name: 'Viera West', path: '/viera-west' },
              { name: 'Viera Builders Communities', path: '/neighborhoods/viera-builders-communities-viera-west' },
              { name: subCommunity.name, path: `/neighborhoods/${slug}` },
            ].map((crumb, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: crumb.name,
              item: `https://brevardcoastalhomes.com${crumb.path || '/'}`,
            })),
          },
        ]
      : []),
  ];

  const mapCenter =
    neighborhood.latitude != null && neighborhood.longitude != null
      ? { lat: neighborhood.latitude, lng: neighborhood.longitude }
      : parentCity && parentCity.latitude != null && parentCity.longitude != null
        ? { lat: parentCity.latitude, lng: parentCity.longitude }
        : null;

  // Gates the "{Neighborhood} Area Guide →" link below (2026-09-24, per
  // Ryan: "make the neighborhood pages look like the city pages with the
  // link instead of all the text on the actual page below the listings")
  // — true only for a neighborhood NEIGHBORHOOD_AREA_GUIDE_CONTENT
  // actually has content for (lib/constants.js), same gating
  // app/[citySlug]/[propertySlug]/page.js's showAreaGuideLink uses via
  // CITY_AREA_GUIDE_SLUGS. The full guide content still renders only on
  // the dedicated app/neighborhoods/[slug]/area-guide/page.js, not inline
  // here — but the FAQ itself is also shown below the listings on this
  // page now too (see listingsFaqItems below), matching how the sibling
  // city property-type page shows the same FAQ content both here and
  // again on its own Area Guide page.
  const showAreaGuideLink = Boolean(NEIGHBORHOOD_AREA_GUIDE_CONTENT[slug]);
  // Collapsed FAQ (2026-09-24, per Ryan: "Move on to the next item" — SEO
  // audit doc's "Add FAQ schema + Q&A content to neighborhood pages and
  // bare city 'Listings' pages" row: every other page type already has
  // FAQPage schema; this page didn't, because the FAQ moved to the
  // dedicated Area Guide sub-page during the 2026-09-24 restructuring
  // above and was never also kept here). Reuses the exact same
  // NEIGHBORHOOD_LISTINGS_FAQ content the Area Guide page already shows —
  // no new Q&A content to write, same "reuse what already exists" approach
  // this fix uses on the sibling city Listings page (CITY_LISTINGS_FAQ).
  // Only populated for the handful of neighborhoods NEIGHBORHOOD_LISTINGS_FAQ
  // has content for today (same set as showAreaGuideLink above); Faq.js
  // itself renders nothing when items is undefined/empty, so this is a
  // no-op everywhere else rather than a broken/empty section.
  // Recently Sold section + live FAQ answers (2026-10-07, per Ryan) — see
  // lib/recentlySold.js. On a single-type view (e.g. /condos-for-sale) the
  // sales are limited to that type too.
  // Nothing listed and no filters picked (2026-11-01, per Ryan): say so
  // plainly, with how often homes here sell, instead of "adjust your
  // filters".
  const visitorFiltered = ['priceMin', 'priceMax', 'beds', 'baths', 'waterfront'].some((k) => searchParams[k]);
  let emptyMessage = null;
  const recentlySold = showsRecentlySold(slug)
    ? await getRecentlySold({ ...listingsFilterParams, propertyType: searchParams.propertyType })
    : null;
  // Market stats bar above the listings (2026-10-08, per Ryan; Adelaide) —
  // see lib/neighborhoodMarketStats.js.
  const marketStats = showsNeighborhoodMarketStats(slug)
    ? await getNeighborhoodMarketStats(slug, { ...listingsFilterParams, propertyType: searchParams.propertyType })
    : null;
  const nbName = neighborhood.name;
  const liveFaqItems = [];
  if (slug === 'aripeka') liveFaqItems.push(...aripekaBuilderFaq());
  if (slug === 'adelaide') liveFaqItems.push(...adelaideBuilderFaq());
  const nbBuildings = (communitySnapshot?.condoBuildings || []).slice(0, 8);
  if (slug === 'cocoa-village' && nbBuildings.length >= 2) {
    liveFaqItems.push({
      q: 'Which condo buildings in Cocoa Village have units for sale?',
      a:
        'Right now: ' +
        nbBuildings
          .map((b) => {
            const rent = rentalPhrase(b.rentalMinimum);
            return `${b.name}, ${b.count} for sale${b.high !== b.low ? ` from ${formatPrice(b.low)} to ${formatPrice(b.high)}` : ` at ${formatPrice(b.low)}`}${rent ? `, ${rent}` : ''}`;
          })
          .join('; ') +
        '. Building names and rental minimums are from MLS listings and update hourly; confirm rental rules and HOA fees with each association, and ask Ryan about any building.',
    });
  }
  // Viera Builders' current base prices (2026-11-07, per Ryan) — lib/vieraBuilders.js.
  liveFaqItems.push(...vieraBuilderFaq(slug));
  // Del Webb at Viera's own starting prices (2026-11-08, per Ryan) — lib/delWebbViera.js.
  liveFaqItems.push(...delWebbVieraFaq(slug));
  // "How much do homes cost?" with today's prices (2026-11-05, per Ryan:
  // Google's AI answer for "adelaide viera for sale" opened with the
  // developer site's old "starting around $1.2 million"). A plain question
  // with live numbers is what AI answers quote. PRICE_GUIDE is Ryan's own
  // guidance on where prices start.
  const PRICE_GUIDE = {
    adelaide:
      'Completed homes in Adelaide usually start around $1.8 million; new custom builds start around $1.3 million with AR Homes (lot included) and from $1.4 million with Élan (builders’ prices, December 2026).',
    aripeka:
      `A finished custom home in Aripeka, lot included, starts around $1.2 million, depending on the builder: ` +
      ARIPEKA_BUILDERS.map((b) => `${b.name} ${b.from} (${b.plan} plan)`).join(', ') +
      ` (builders' prices, ${ARIPEKA_BUILDERS_AS_OF}).`,
  };
  if (vieraBuilderPriceGuide(slug)) PRICE_GUIDE[slug] = vieraBuilderPriceGuide(slug);
  if (delWebbVieraPriceGuide(slug)) PRICE_GUIDE[slug] = delWebbVieraPriceGuide(slug);
  if (communitySnapshot && communitySnapshot.count > 0 && communitySnapshot.low != null) {
    const { count, low, high, median, byType = {}, complete } = communitySnapshot;
    const TYPE_WORDS = {
      Home: ['single-family home', 'single-family homes'],
      Condo: ['villa, townhome or condo', 'villas, townhomes and condos'],
      Land: ['homesite', 'homesites'],
    };
    const types = ['Home', 'Condo', 'Land'].filter((t) => byType[t]);
    const span = (lo, hi) => (hi != null && hi !== lo ? `from ${formatPrice(lo)} to ${formatPrice(hi)}` : `at ${formatPrice(lo)}`);
    let detail;
    // One property type only (2026-12-11, per Ryan's Bing screenshot: Modern
    // Duran's only listing was a $168,750 homesite, and Bing called it a
    // "smaller home"): name the type so a lot price isn't read as a home's.
    const only = types.length === 1 && complete ? TYPE_WORDS[types[0]] : null;
    if (only) {
      detail = `: ${count} ${only[count === 1 ? 0 : 1]}, listed ${span(low, high)}${median != null && count > 2 ? `, with a median asking price of ${formatPrice(median)}` : ''}.`;
    } else if (types.length > 1 && complete) {
      // Mixed types: a range for each, no overall median.
      detail = `: ${types.map((t) => `${byType[t].count} ${TYPE_WORDS[t][byType[t].count === 1 ? 0 : 1]} ${span(byType[t].low, byType[t].high)}`).join(', ')}.`;
    } else {
      detail = `, listed ${span(low, high)}${median != null && count > 2 ? `, with a median asking price of ${formatPrice(median)}` : ''}.`;
    }
    liveFaqItems.push({
      q: `How much do homes in ${nbName} cost?`,
      a:
        `As of ${snapshotUpdated}, ${count} ${count === 1 ? 'property is' : 'properties are'} for sale in ${nbName}${detail}` +
        `${PRICE_GUIDE[slug] ? ` ${PRICE_GUIDE[slug]}` : ''} Prices update hourly from the Space Coast MLS.`,
    });
  }
  if (recentlySold) {
    if (recentlySold.activeCount != null) {
      liveFaqItems.push({
        q: `How many homes are for sale in ${nbName} right now?`,
        a: `There ${recentlySold.activeCount === 1 ? 'is' : 'are'} currently ${recentlySold.activeCount} active ${recentlySold.activeCount === 1 ? 'listing' : 'listings'} in ${nbName}, updated hourly from the MLS.${slug === 'adelaide' ? ' Custom builders also offer homesites and build-to-order homes that may not be listed — ask Ryan about current builder availability.' : ''}`,
      });
    }
    if (recentlySold.count && recentlySold.medianPrice) {
      liveFaqItems.push({
        q: `What have homes sold for in ${nbName}?`,
        a: `${recentlySold.count} ${recentlySold.count === 1 ? 'home' : 'homes'} sold in ${nbName} in the last 12 months, with a median sold price of ${formatPrice(recentlySold.medianPrice)}${recentlySold.medianPerSqft ? ` (about ${formatPrice(recentlySold.medianPerSqft)} per square foot)` : ''}, based on Space Coast MLS data.`,
      });
    }
  }
  // HOA fee from recent MLS sales (2026-11-05, per Ryan: Google's AI answer
  // quoted an unsourced "$500 per month" for Lansing Island, whose MLS
  // records show $544-$657). Only where the written FAQ has no HOA answer.
  // A written question or answer that already gives the HOA fee wins (2026-11-07: Modern Duran had both).
  // Arrivas Village's written answer only says there is an HOA (and a CDD),
  // with no amount (2026-12-11, Ryan's Bing screenshots), so it also gets
  // the MLS-based fee answer.
  const writtenHoa = slug !== 'arrivas-village' && (NEIGHBORHOOD_LISTINGS_FAQ[slug] || []).some((f) => /\bHOA\b|association fee/i.test(f.q) || /\bHOA fees?\b[^.]*\$\d/i.test(f.a));
  let soldTwoYears = null;
  try {
    soldTwoYears = await api.getListings({ ...listingsFilterParams, status: 'Sold', closedWithinDays: 730, pageSize: 100 });
  } catch {
    soldTwoYears = null;
  }
  // Two-year sold price range (2026-11-10, per Ryan: Google's AI keeps quoting
  // Jeffcoat's and Carpenter Kessel's plain "homes range from $X to $Y on
  // three-quarter-acre lots" sentences). Single-family homes only, and only
  // when every sale fits in one page so the range is complete.
  try {
    const all = soldTwoYears?.results || [];
    const homes = all.filter((l) => l.propertyType === 'Home' && (l.closePrice ?? l.price) > 0);
    if (homes.length >= 3 && all.length === (soldTwoYears.total ?? all.length)) {
      const prices = homes.map((l) => l.closePrice ?? l.price).sort((a, b) => a - b);
      const lots = homes
        .map((l) => l.lotSizeAcres ?? l.acreage)
        .filter((a) => typeof a === 'number' && a > 0.03 && a < 25)
        .sort((a, b) => a - b);
      const acres = (a) => (a >= 1 ? `${Math.round(a * 10) / 10} acres` : `${Math.round(a * 100) / 100} of an acre`);
      const since = homes
        .map((l) => l.closeDate)
        .filter(Boolean)
        .sort()[0];
      const sinceText = since
        ? new Date(`${since.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
        : null;
      liveFaqItems.push({
        q: `What price range do homes in ${nbName} sell for?`,
        a:
          `${homes.length} single-family homes sold in ${nbName} in the last two years${sinceText ? ` (since ${sinceText})` : ''}, ` +
          `from ${formatPrice(prices[0])} to ${formatPrice(prices[prices.length - 1])}` +
          `${prices.length > 2 ? `, with a median of ${formatPrice(medianOf(prices))}` : ''}. ` +
          (lots.length >= 3 && lots[lots.length - 1] > lots[0]
            ? `Their lots ran from about ${acres(lots[0])} to ${acres(lots[lots.length - 1])}. `
            : '') +
          'Based on Space Coast MLS records of closed sales.',
      });
    }
  } catch {
    // No range answer rather than a wrong one.
  }
  // Sale-to-list price (2026-12-11, per Ryan's Bing screenshots: Bing's AI
  // quoted BEX Realty's "only one home sold in the past year" and "~96%
  // list/sell ratio" for Adelaide). Every neighborhood since 2026-12-11 (per
  // Ryan: "add whatever you think will help us with AI searches"; Bing quoted
  // other agents' market numbers for Pangea Park). Single-family homes closed
  // in the last 12 months, compared with their final asking price; needs 5+.
  {
    try {
      // Its own one-year lookup: busy neighborhoods (Suntree, Pangea Park)
      // have more than one page of two-year sales.
      const soldYear = await api.getListings({ ...listingsFilterParams, status: 'Sold', closedWithinDays: 365, pageSize: 100 });
      const cutoff = Date.now() - 365 * 864e5;
      const recent = (soldYear?.results || []).filter(
        (l) => l.propertyType === 'Home' && l.closePrice > 0 && l.price > 0 && l.closeDate && Date.parse(l.closeDate) >= cutoff
      );
      if (recent.length >= 5 && soldYear.results.length === (soldYear.total ?? soldYear.results.length)) {
        const ratios = recent.map((l) => l.closePrice / l.price).sort((a, b) => a - b);
        const n = ratios.length;
        const median = n % 2 ? ratios[(n - 1) / 2] : (ratios[n / 2 - 1] + ratios[n / 2]) / 2;
        const atOrAbove = recent.filter((l) => l.closePrice >= l.price).length;
        liveFaqItems.push({
          q: `How many homes sold in ${nbName} in the last year, and for what percent of asking price?`,
          a:
            `${n} single-family homes sold in ${nbName} in the last 12 months. The typical home sold for about ` +
            `${Math.round(median * 100)}% of its final asking price` +
            `${atOrAbove ? ` (${atOrAbove} of ${n} sold at full asking price or more)` : ''}. ` +
            'Based on Space Coast MLS records of closed sales.',
        });
      }
    } catch {
      // No answer rather than a wrong one.
    }
  }
  if (!writtenHoa) {
    try {
      const sold = soldTwoYears || { results: [] };
      const PER_MONTH = { monthly: 1, quarterly: 1 / 3, 'semi-annually': 1 / 6, semiannually: 1 / 6, annually: 1 / 12, yearly: 1 / 12 };
      const fees = (sold.results || [])
        .map((l) => {
          const k = PER_MONTH[String(l.assocFeeFrequency || '').toLowerCase()];
          return l.assocFee > 0 && k ? hoaMonthlyTotal(l) || Math.round(l.assocFee * k) : null;
        })
        .filter(Boolean)
        .sort((a, b) => a - b);
      // MLS fee entries have outliers (a yearly civic-association due typed
      // as monthly, a typo): the middle 80% when there are 20+ sales, and
      // no answer where the typical fee is under $25 a month (voluntary or
      // yearly dues, not a real HOA fee).
      const mid = medianOf(fees) || 0;
      const trim = fees.length >= 20 ? Math.floor(fees.length * 0.1) : 0;
      const kept = fees.slice(trim, fees.length - trim);
      if (fees.length >= 3 && mid >= 25) {
        const lo = kept[0];
        const hi = kept[kept.length - 1];
        liveFaqItems.push({
          q: `What is the HOA fee in ${nbName}?`,
          a:
            `Based on Space Coast MLS records for ${fees.length} homes sold in ${nbName} in the last two years, HOA fees ${trim ? 'mostly ' : ''}run about ` +
            `${lo === hi ? formatPrice(lo) : `${formatPrice(lo)} to ${formatPrice(hi)}`} a month${lo === hi ? '' : ` (median ${formatPrice(mid)})`}. ` +
            'Fees change over time, so confirm the current fee on any listing.',
        });
      }
    } catch {
      // No HOA answer rather than a wrong one.
    }
  }
  // Closest airports (2026-11-30, per Ryan): MLB and MCO everywhere, plus Vero
  // Beach (VRB) for Melbourne Beach communities. See lib/airports.js.
  const airportItem = airportFaq(nbName, listingsCenter(soldTwoYears?.results || [], results), {
    vero: neighborhood.city?.slug === 'melbourne-beach' || MELBOURNE_BEACH_COMMUNITY_SLUGS.includes(slug),
  });
  if (airportItem) liveFaqItems.push(airportItem);
  // Viera West "Living" Q&A on this page, for the FAQPage structured data.
  const livingSchema =
    VIERA_WEST_DISTANCE_SLUGS.includes(slug) || slug === 'viera-builders-communities-viera-west'
      ? livingVieraWestQa(slug)
      : [];
  // Neighborhoods without written FAQ content still get the live answers.
  const listingsFaqItems = NEIGHBORHOOD_LISTINGS_FAQ[slug]
    ? [...NEIGHBORHOOD_LISTINGS_FAQ[slug], ...liveFaqItems]
    : liveFaqItems.length
      ? liveFaqItems
      : undefined;

  return (
    <div>
      {/* Page-specific starter text for the phone Text bar (2026-12-07, per Ryan: make reaching out as easy as possible). */}
      {neighborhood?.name && (
        <ContactBarMessage
          message={`Hi Ryan, I'm looking at homes in ${neighborhood.name}${neighborhood.city?.name && neighborhood.city.name !== neighborhood.name ? `, ${neighborhood.city.name}` : ''}. Can you help?`}
        />
      )}
      {combinedJsonLd.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(combinedJsonLd) }} />
      )}

      <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 0' }}>
        <h1
          style={{
            fontSize: 'clamp(26px, 3.5vw, 38px)',
            marginBottom: 8,
            // fontFamily: Inter Tight (2026-08-21, per Ryan: "Change the
            // font to inter tight on all the pages city & neighborhood
            // descriptions") — this H1 is the only "description"-style
            // text on this page. Applies to every neighborhood page,
            // including Harbor Island Beach Club/Viera Builders
            // Communities Viera West below — their bold treatment
            // (per Ryan, 2026-08-05, matching his "The Hamptons Luxury
            // Homes" reference image) previously swapped in the site's
            // Jost body font; it now just adds the heavier weight on top
            // of this same Inter Tight family instead.
            fontFamily: 'var(--font-inter-tight)',
            ...(useBoldSansSerifH1 ? { fontWeight: 800 } : {}),
          }}
        >
          {h1Text}
        </h1>
        {/* Sub-community intro (per Ryan, 2026-10-03) — the same area-guide
            intro used as this page's meta description, shown right under
            the H1. Renders nothing for a sub-community without an intro
            (currently Atlin Cove). */}
        {subCommunity && NEIGHBORHOOD_AREA_GUIDE_CONTENT[slug]?.intro && (
          <IntroMore
            style={{
              fontFamily: 'var(--font-inter-tight)',
              fontSize: 17,
              lineHeight: 1.6,
              maxWidth: 820,
              marginBottom: 16,
            }}
          >
            {NEIGHBORHOOD_AREA_GUIDE_CONTENT[slug].intro}
          </IntroMore>
        )}
        {/* Viera Builders Communities Viera West sub-community links
            (2026-09-15, per Ryan: "I would also like to create live links
            for each neighborhood by Viera Builders... list the
            neighborhoods by bullet point & make the links live") — the H1
            used to name all 6 sub-communities in parentheses as plain
            text; this renders a real bulleted list directly below it
            instead, each name a live <Link> to that sub-community's own
            page (e.g. /neighborhoods/pangea-park) — same 6 pages driven by
            VIERA_BUILDERS_SUB_COMMUNITIES in lib/constants.js, which
            already existed and already work (built 2026-08-05, same
            NeighborhoodListingsPage template as every other neighborhood,
            filtering listings by the subdivision matching that
            sub-community's name — see the subCommunity handling above).
            Ryan's message also asked to "create an individual page for
            each of the subdivisions" — those pages were already built
            then, just never linked to from anywhere on the site (Nav.js
            has no entry for them, per its own lack of any
            VIERA_BUILDERS_SUB_COMMUNITIES reference), so this list is
            what actually makes them reachable/"live" for a visitor. Listed
            alphabetically, matching the array's existing order (and the
            H1's own former listing order). Atlin Cove keeps its "(Coming
            Soon)" suffix, matching the comingSoon flag's existing "Homes
            for Sale in Atlin Cove, FL (Coming Soon)" H1 treatment on its
            own page — still linked (not disabled), just labeled, since
            Ryan didn't ask for it to be excluded.
            Restyled same day, per Ryan's follow-up ("separate the
            neighborhoods into a separate bullet point & keep the links
            below. Can you do the links in black & put them in 2 columns of
            3 & make the links a lot larger") — that follow-up also
            dropped the now-redundant parenthetical names from the H1
            itself (see VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_H1 above), so
            this <ul> is now the only place the 6 names appear. 2-column
            grid (auto-flows into 3 rows for 6 items, i.e. 2 columns of 3,
            without hardcoding row breaks that would need updating if a
            7th community is ever added), black link text (literal #000 —
            "in black", not the brand's near-black --color-ink tokens used
            elsewhere on this page), well above every other body/bullet
            text on this page for emphasis as the page's main set of calls
            to action.
            Refined again same day per Ryan's next follow-up ("make all the
            text & links look very professional & clean" + "easy to
            navigate on mobile too"): grid columns switched from a fixed
            "repeat(2, ...)" to "repeat(auto-fit, minmax(200px, 1fr))" with
            a maxWidth cap — this holds the 2-column/3-row desktop layout
            (two ~290px-wide columns fit under the 620px cap) but lets the
            grid collapse to a single column on narrow phone screens with
            no media query needed, the same no-media-query responsive
            trick already used by this page's H1 font-size and the
            container padding right above (both via clamp()). Font size
            likewise switched from a fixed 28px to
            clamp(19px, 3vw, 26px) so it scales down on small screens
            instead of forcing a 2-column layout to squeeze into one; font
            weight eased from 700 to 600 and the underline given a touch
            of textUnderlineOffset for a cleaner, less clunky look while
            staying clearly identifiable as links now that they're plain
            black instead of gold. Scoped to the wrapper page only via
            isVieraBuildersCommunitiesVieraWest — the 6 sub-community pages
            render their own filtered version of this same grid instead (see
            the subCommunity block below, restyled to match this one
            2026-09-18). */}
        {isVieraBuildersCommunitiesVieraWest && (
          <div className="vb-links-top">
          <ul
            style={{
              display: 'grid',
              // Column min-width bumped 200px -> 340px (and maxWidth 620 ->
              // 720 to match) on 2026-09-15's 2nd follow-up, per Ryan: "move
              // the 2nd column more to the right so the 3 rows each only
              // take up one line" — at the original 200px minimum, the
              // longest entry ("Atlin Cove (Coming Soon)") wrapped onto 2
              // lines at this font size (measured ~306px of text alone,
              // wider than the ~279px column that resulted), which both
              // wrapped that one row and left the 2nd column sitting closer
              // to the 1st than Ryan wanted. 340px comfortably fits that
              // longest entry on one line with room to spare, and pushes
              // column 2 further right as a result. Still auto-fit (not a
              // hardcoded repeat(2, ...)), so it keeps collapsing to a
              // single column on narrow/mobile screens with no media query
              // needed — see the 2-column-grid comment above for that
              // mechanism; it just now needs a bit more width available
              // before it switches to 2 columns.
              // maxWidth is 760, not the "720" you'd expect from
              // 2*340px-columns + 40px gap — this <ul>'s own paddingLeft:22
              // (below) is subtracted from that box under this site's
              // global border-box sizing, so a 720 cap left only 698px of
              // actual content width for the grid tracks, just short of the
              // 720px two 340px-columns need, and silently collapsed to 1
              // column. 760 leaves enough room for the padding plus a
              // little slack.
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))',
              maxWidth: 760,
              columnGap: 40,
              rowGap: 14,
              fontSize: 'clamp(19px, 3vw, 26px)',
              fontWeight: 600,
              lineHeight: 1.4,
              marginBottom: 20,
              paddingLeft: 22,
            }}
          >
            {VIERA_BUILDERS_GRID.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/neighborhoods/${c.slug}`}
                  style={{ color: '#000', textDecoration: 'underline', textUnderlineOffset: 3 }}
                >
                  {c.name}
                </Link>
                {c.comingSoon ? ' (Coming Soon)' : ''}
                {/* One-line description + live listing count under each
                    link (2026-10-03, per Ryan) — see VIERA_BUILDERS_SUB_
                    COMMUNITIES' blurb comment in lib/constants.js. */}
                <div style={{ fontSize: 15, fontWeight: 400, lineHeight: 1.45, color: 'var(--color-muted-dark)', marginTop: 2 }}>
                  {c.blurb}
                  {subCommunityCounts[c.slug] > 0
                    ? ` · ${subCommunityCounts[c.slug]} ${subCommunityCounts[c.slug] === 1 ? 'listing' : 'listings'} for sale`
                    : ''}
                </div>
              </li>
            ))}
          </ul>
          </div>
        )}
        {/* Sibling-community links on each individual Viera Builders page —
            restyled 2026-09-18 (per Ryan, pasting a screenshot of the hub
            grid above: "Can you keep these links consistent on each
            individual viera builders neighborhood to look like this on
            each individual neighborhood page? ... Obviously if its an
            individual page like Pangea park then you dont have to show the
            Pangea Park link"). Originally added 2026-09-15 as a single
            small muted sentence ("X is one of the Viera Builders
            communities... See also: A, B, C") — see git history for that
            version and the SEO reasoning behind adding sibling links at
            all (small-inventory dead-end pages + crawl/authority sharing
            between the cluster). This swaps that sentence for the exact
            same heading text and bold/black/underlined 2-column grid as
            the hub page above, reusing VIERA_BUILDERS_COMMUNITIES_VIERA_
            WEST_H1 verbatim (it already reads fine standalone — it
            describes the group, not "this page" specifically) so a
            visitor sees an identical-looking link block no matter which of
            the 7 pages they land on, same as Ryan's reference screenshot.
            Rendered as an <h2>, not a second <h1> — each page's own H1
            above ("{subCommunity.name} Homes for Sale – Viera, FL") stays the
            page's one true H1 for on-page SEO structure, so this heading
            is sized a step smaller (clamp(22px,3vw,30px) vs the H1's
            clamp(26px,3.5vw,38px)) while keeping the same bold Inter Tight
            treatment — a visitor reads it as visually consistent with the
            hub page without the page technically having two H1s.
            Still excludes the current page's own community via the same
            .filter() as the sentence version had (no reason to link Pangea
            Park back to itself from its own page), and still reads
            VIERA_BUILDERS_SUB_COMMUNITIES in its existing order so it stays
            in sync with any future reordering there. Scoped via
            subCommunity (truthy only for the 6 leaf pages — the hub page
            itself uses isVieraBuildersCommunitiesVieraWest above instead,
            so the two blocks never both render). */}
        {subCommunity && (
          <div className="vb-links-top">
            <VieraBuildersLinks currentSlug={subCommunity.slug} heading={VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_H1} />
          </div>
        )}
        {/* Harbor Island Beach Club subtext — replaced entirely 2026-09-16,
            per Ryan: "Can you change the text on the harbor Island Beach
            Club to the following & add a link to 'Contact Us Today' and
            make the words start with caps like I did. 'Harbor Island Beach
            Club Homes & Condos For Sale – Melbourne Beach, Florida /
            Looking for a home or condo in Harbor Island Beach Club? We can
            help you find available properties, including bank-owned
            condos, arrange private showings, negotiate on your behalf, and
            guide you through the entire purchase process from start to
            closing. / Contact us today to begin your search.'" — replaces
            the prior 3-variant (Home/Condo/Combined) bulleted subtext
            entirely (see HARBOR_ISLAND_BEACH_CLUB_HEADING's comment above
            for what happened to those per-variant constants) with one
            universal 2-paragraph block shown for all three variants alike,
            same pattern as the Adelaide/Aripeka blocks below (which this
            now matches in styling too — 18px/muted-dark paragraphs, not
            the old 21px/600-weight bullets). The pasted text's first line
            duplicates HARBOR_ISLAND_BEACH_CLUB_COMBINED_HEADING (en dash
            vs. comma) — left as page-context, not an H1 edit, same
            reasoning noted on that constant above.
            "Contact Us Today" linked via ContactUsTrigger.js (same
            ContactModal popup as Adelaide/Aripeka) and capitalized per
            Ryan's explicit instruction ("make the words start with caps
            like I did" — Ryan's own instruction text used title case even
            though the pasted paragraph below it used sentence case, so the
            title-cased version is what's rendered, matching the
            Adelaide/Aripeka link text's 2026-09-16 capitalization change).
            The original underlined "Foreclosed Bank-Owned Condos" inline
            link (HarborIslandForeclosuresTrigger, opening the foreclosures
            "Send Us a Message" modal via a CustomEvent — see that file and
            HarborIslandInquiryModals.js for the full mechanism) was dropped
            from this text when it was first replaced, since it wasn't part
            of Ryan's pasted copy — the always-visible maroon "Contact Us
            Here about Foreclosures in Harbor Island" button
            (HarborIslandInquiryModals.js, via FilterBar's extraActions
            prop below) kept the flow reachable in the meantime.
            "bank-owned condos" -> "Foreclosed bank-owned condos", bolded
            (2026-09-16 follow-up, per Ryan: "Can you put 'Foreclosed
            bank-owned condos' in bold & add Foreclosed") — at first plain
            <strong> emphasis, no link.
            Turned back into a live link 2026-09-16, same day, per Ryan
            (pasting a screenshot of the foreclosures "Send Us a Message"
            modal): "Can you make the Foreclosed bank-owned condos a live
            link & have this pop up box pop up when the link is clicked
            on?" — re-wraps the phrase in HarborIslandForeclosuresTrigger
            (import restored above), nested inside the <strong> so the text
            stays bold AND underlined/clickable, opening the exact same
            foreclosures modal the maroon button does (confirmed via the
            screenshot: "Send Us a Message" / "...current foreclosures in
            Harbor Island Beach Club. We will reach out shortly!" — this is
            HarborIslandInquiryModals's 'foreclosures' modal, not a new one).
            "Contact Us Today" bolded 2026-09-16, same day, per Ryan: "Also
            put Contact Us Today text in bold on the pages of Aripeka,
            Adelaide, & Harbor Island Beach club." — wraps the existing
            ContactUsTrigger in a <strong>, same pattern already used just
            above for "Foreclosed bank-owned condos" (link nested inside
            <strong> so the text stays both bold and underlined/clickable).
            Applied identically to the Aripeka and Adelaide blocks below. */}
        {isHarborIslandBeachClub && (
          <div style={{ marginBottom: 12 }}>
            <CommunityFacts slug={slug} />
            {/* Trimmed 2026-10-28 (per Ryan: less text above the listings). */}
            {/* One sentence (2026-12-08, per Ryan: declutter above the listings). */}
            <IntroMore style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Nightly rentals are allowed here, which is uncommon in the Melbourne Beach area and a draw for investors
              and second-home buyers.
            </IntroMore>
            {/* Foreclosures link moved here 2026-09-27, per Ryan (comparing
                it against the "Contact Us Today" link above it): it used
                to live down in the filter bar's CTA button row
                (HarborIslandInquiryModals.js), as a small plain-text link
                wedged between three much larger pill buttons — the
                "Option C" 2026-09-27 change earlier the same day that
                replaced its old gold button with this same link, just not
                yet in its best location. Moving it up here, right under
                Contact Us Today, groups it with the page's other quiet
                text-links (Contact Us Today, and the bolded "Foreclosed
                bank-owned condos" mention above) instead of sitting oddly
                among the CTA row's uppercase pills — and drops the CTA
                row down to a clean matching set of exactly three buttons
                (Schedule a Showing/Ask a Question/Property Management).
                Same HarborIslandForeclosuresTrigger mechanism as the
                "Foreclosed bank-owned condos" link above — dispatches the
                shared CustomEvent HarborIslandInquiryModals.js listens for
                to open its existing 'foreclosures' modal; nothing new to
                wire up. Arrow dropped from the copy ("Ask us about
                foreclosures in Harbor Island →" became "...Harbor Island")
                and sized/weighted to match its new paragraph neighbors
                (18px, bold) rather than the smaller 14px understated
                treatment it needed down in the button row. */}
            {/* Foreclosures callout (2026-10-27, per Ryan) — same tinted box as
                Aripeka's builder lots, so the offer reads as its own thing. */}
            {/* Condos and main page only (2026-12-08, per Ryan: no single-family foreclosures here). */}
            {!(hasExplicitPropertyTypeFilter && primaryType === 'Home') && (
            <div className={hasExplicitPropertyTypeFilter ? undefined : 'hibc-top-desktop'}>
            <div className="lots-callout">
              <div className="lots-callout__label">Bank-Owned Condos</div>
              <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--color-ink)', margin: 0 }}>
                {/* Per Ryan (2026-10-28): about 17 foreclosures available now, only
                    2 or 3 of them on the MLS — no number here since it changes. */}
                Foreclosed, bank-owned condos are available in Harbor Island right now, and most of them aren&rsquo;t
                listed on the MLS.{' '}
                <strong>
                  <HarborIslandForeclosuresTrigger>Ask us about foreclosures in Harbor Island →</HarborIslandForeclosuresTrigger>
                </strong>
              </p>
            </div>
            </div>
            )}
            {/* Reciprocal Homes<->Condos cross-link (per Ryan, 2026-09-20):
                the Condo-filtered variant of this page links to the
                Home-filtered variant, and vice versa, so a visitor on one
                type can jump straight to the other rather than having to
                clear the Property Type filter back to the combined view
                first. Only shown on the two single-type variants
                (hasExplicitPropertyTypeFilter) — the bare combined URL
                already shows both types together, so there's nothing to
                cross-link to there. Same lighter "see also" paragraph
                treatment as the Melbourne Beach Condos page's Beach
                Woods/Aquarina/Harbor Island cross-links (isMelbourneBeachCondos
                in app/[citySlug]/[propertySlug]/page.js), not the bold
                Viera Builders sibling-grid style — this is one related
                link, not a cluster of sibling pages. */}
            {hasExplicitPropertyTypeFilter && (
              <p className="hibc-top-desktop" style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginTop: 12 }}>
                {primaryType === 'Condo' ? (
                  <>
                    Looking for a home instead? See{' '}
                    <Link
                      href="/neighborhoods/harbor-island-beach-club/homes-for-sale"
                      style={{ color: '#000', textDecoration: 'underline' }}
                    >
                      Harbor Island Beach Club Homes For Sale
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Looking for a condo instead? See{' '}
                    <Link
                      href="/neighborhoods/harbor-island-beach-club/condos-for-sale"
                      style={{ color: '#000', textDecoration: 'underline' }}
                    >
                      Harbor Island Beach Club Condos For Sale
                    </Link>
                    .
                  </>
                )}
              </p>
            )}
          </div>
        )}
        {/* Aripeka builder note — replaced entirely 2026-09-16, per Ryan:
            "Now use the exact text for the Aripeka pages but there are 4
            builders to choose from instead of 3" — reuses the same
            2-paragraph template just written for the Adelaide block below
            (see that block's comment for the full pasted text and the
            "Contact us today" link-choice reasoning), with "Adelaide"
            swapped for "Aripeka" and "three" swapped for "four" (matching
            this page's actual builder count — the prior bulleted version
            of this block, replaced here, already said "four... builders,"
            just with an "award-winning" qualifier Ryan's exact template
            doesn't include, so that qualifier is dropped here too, same as
            the Adelaide block took Ryan's wording as given rather than
            keeping the old copy's extra adjectives).
            "Contact us today" underlined and wired to the same ContactModal
            popup via ContactUsTrigger.js (imported above, already used by
            the Adelaide block). Kept the same 18px/muted-dark paragraph
            styling as the Adelaide block. Scoped to Aripeka only via
            isAripeka — every other neighborhood page unaffected.
            Link text capitalized to "Contact Us Today" 2026-09-16, per
            Ryan: "Can you make 'Contact Us Today' exactly like this on the
            Adelaide & Aripeka pages instead of lower case" — was "Contact
            us today"; rest of each paragraph's sentence case is unchanged,
            only the linked phrase itself.
            "tour model homes" changed to "set up private tours of the model
            homes" 2026-09-16, per Ryan: "On the Aripeka & Adelaide pages can
            you change the text from tour model homes to 'set up private
            tours of the model homes'." Same swap applied to the identical
            Adelaide block below.
            Gated to `primaryType !== 'Land'` 2026-09-22 (added alongside the
            new Land-specific block just below) — this builder/homes copy
            only makes sense for Aripeka's Home view; Aripeka's Land view
            (?propertyType=Land, reached via Nav.js's NEIGHBORHOOD_LOTS_PAGE_SLUGS
            "Lots" link) now gets its own "land and lots" copy instead. */}
        {isAripeka && primaryType !== 'Land' && (
          <IntroMore block style={{ marginBottom: 12 }}>
            {/* Trimmed 2026-10-28 (per Ryan: too much text above the listings);
                the longer builder copy is in the About section below. */}
            {/* One short line (2026-11-28, per Ryan: too much above the listings on
                phones); the lots note and model-tour card moved below the listings. */}
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              New construction and existing homes from four custom home builders. Ask Ryan for the{' '}
              <strong>
                <ContactUsTrigger initialMessage={ARIPEKA_LOTS_MESSAGE}>builders&rsquo; lots not on the MLS</ContactUsTrigger>
              </strong>{' '}
              or <ModelTourText slug={slug} inline>a private tour of all 4 model homes</ModelTourText>.
            </p>
          </IntroMore>
        )}
        {/* Aripeka Land ("Lots") copy — added 2026-09-22, per Ryan: "for SEO
            would you suggest adding lots in the description along with land
            that is already there?" (about the Melbourne Beach Land page's
            intro copy — see LAND_AND_LOTS_CITY_SLUGS's comment in
            app/[citySlug]/[propertySlug]/page.js for the full request
            thread) then "Can you add it to the melbourne beach land page
            along with the Merritt island land page & the aripeka land page
            where you can add the word land. Make all three of the webpages
            the same with land & lots" plus the same-turn follow-up "Also do
            it to the Cocoa Beach land page." Aripeka has no dedicated Land
            *page* the way the 3 cities do (it's ?propertyType=Land on this
            same neighborhood route — see NEIGHBORHOOD_LOTS_PAGE_SLUGS in
            Nav.js), so this reuses the exact same "Discover land and lots
            for sale in ___, Florida..." template as the city Land pages
            (word-for-word, just swapping in "Aripeka") to satisfy Ryan's
            "make all three/four the same" ask, rather than adapting
            Aripeka's builder-specific copy above (which doesn't apply to
            raw land lots). Shown only on the Land-filtered view
            (primaryType === 'Land'); the builder/homes block above is now
            gated to the opposite case so the two never render together. */}
        {isAripeka && primaryType === 'Land' && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
              Discover land and lots for sale in Aripeka, Florida, and let us make your land or lot search easier.
              We&rsquo;ll help you compare properties, arrange private showings, negotiate with sellers, and guide
              you through every step from your initial search to closing.
            </p>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              The lots shown below are only part of what&rsquo;s available. Aripeka&rsquo;s builders don&rsquo;t list
              all of their available lots on the MLS. They have more lots available in their own inventory that
              you won&rsquo;t find here or on Zillow, Realtor.com or other home search sites. We work directly with
              the builders and can share every available lot, including its size, location and price.{' '}
              <strong>
                <ContactUsTrigger initialMessage={ARIPEKA_LOTS_MESSAGE}>Contact Us Today</ContactUsTrigger>
              </strong>{' '}
              for a full list of lots not currently on the MLS.
            </p>
            {/* Cross-link to Aripeka's Homes view (per Ryan, 2026-09-22: "add
                a link in there for the page aripeka homes for sale") — same
                lighter "see also" treatment as the Homes<->Condos cross-link
                above (Harbor Island Beach Club) and the Land<->Homes
                cross-link on the city Land pages (app/[citySlug]/[propertySlug]/page.js's
                LAND_AND_LOTS_CITY_SLUGS block). Links to
                ?propertyType=Home,Land (not just Home) to match Nav.js's own
                Aripeka "Homes" link, which per Ryan's 2026-08-21 request
                ("display both homes & Lots" in the Aripeka homes section)
                shows Home+Land combined — that resolves to primaryType
                'Home' (see primaryType's `.split(',')[0]` above), so it
                lands on this page's builder/homes copy block, not back on
                this Land copy. */}
            <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Looking for a home instead? See{' '}
              <Link href="/neighborhoods/aripeka/homes-for-sale" style={{ color: '#000', textDecoration: 'underline' }}>
                Aripeka Homes For Sale
              </Link>
              .
            </p>
          </IntroMore>
        )}
        {/* Adelaide builder note — replaced entirely 2026-09-16, per Ryan:
            "Can you replace the text on the Adelaide pages with the
            following. 'Adelaide Homes For Sale – Viera, Florida / Explore
            new construction and existing homes for sale in Adelaide. With
            three custom home builders to choose from, we can help you
            compare options, tour model homes, negotiate with builders, and
            navigate the entire buying process through closing. / Looking
            for an Adelaide home? Contact us today to get started.'" — swaps
            out the prior 3-bullet list (the 2026-09-15 "In Adelaide there
            are three custom home builders..." wording, added right above
            the identical Aripeka block, see git history) for this shorter
            2-paragraph version. The 3-line pasted text's first line,
            "Adelaide Homes For Sale – Viera, Florida," duplicates the
            existing ADELAIDE_H1 below (same wording, en dash vs. hyphen) —
            read as restating the page context Ryan was replacing text
            *on*, not a request to change the H1 itself, so ADELAIDE_H1 is
            left untouched here.
            "Contact us today" underlined and wired to the same "Contact
            Us" popup Nav.js opens (ContactModal.js), via the new
            ContactUsTrigger.js — asked Ryan which phrase to link ("Contact
            us today" vs. "Contact us today to get started.") and used the
            shorter phrase: keeps the anchor text a clean, conventional CTA
            length (matching HarborIslandForeclosuresTrigger's linked
            phrase further up this file, which also links a short phrase
            rather than the whole sentence) rather than swallowing "to get
            started." into the underline too.
            Kept the same 18px/muted-dark paragraph styling as the block it
            replaces. Scoped to Adelaide only via isAdelaide — unchanged
            for every other neighborhood page.
            Link text capitalized to "Contact Us Today" 2026-09-16, per
            Ryan: "Can you make 'Contact Us Today' exactly like this on the
            Adelaide & Aripeka pages instead of lower case" — was "Contact
            us today"; rest of each paragraph's sentence case is unchanged,
            only the linked phrase itself.
            "tour model homes" changed to "set up private tours of the model
            homes" 2026-09-16, per Ryan: "On the Aripeka & Adelaide pages can
            you change the text from tour model homes to 'set up private
            tours of the model homes'." Same swap applied to the identical
            Aripeka block above. */}
        {isAdelaide && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <CommunityFacts slug={slug} />
            {/* Trimmed 2026-10-28 (per Ryan: too much text above the listings);
                the longer builder copy is in the About section below. */}
            {/* One short line (2026-11-28, per Ryan); model-tour card moved below the listings. */}
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              New construction and existing homes from three custom home builders.{' '}
              <strong>
                <ContactUsTrigger>Contact Ryan</ContactUsTrigger>
              </strong>{' '}
              with questions, or <ModelTourText slug={slug} inline>set up a private tour of the model homes</ModelTourText>.
            </p>
          </IntroMore>
        )}
        {/* Tortoise Island / Lansing Island / Summer Lakes / Aquarina / Suntree
            builder-free "generic" note — added 2026-09-16, per Ryan, pasting
            one template and asking for it on all five pages at once: "Explore
            homes for sale in Tortoise Island. We can help you compare
            options, tour homes, negotiate with sellers, and navigate the
            entire buying process through closing. / Looking for an Tortoise
            Island home? Contact Us Today to get started. ... Add this text to
            the Tortoise Island Pages, Lansing Island pages, Summer Lakes
            pages, Aquarina Pages, & Suntree pages. Just switch out the Name
            of the pages to match the neighborhood name." Unlike the
            Adelaide/Aripeka template (which names a specific builder count),
            this one is builder-agnostic ("tour homes"/"negotiate with
            sellers" instead of "tour model homes"/"negotiate with
            builders") — these 5 neighborhoods are resales, not new
            construction communities, matching Ryan's own wording exactly.
            Same 2-paragraph 18px/muted-dark styling, same ContactUsTrigger
            link (bold + underlined, per Ryan's same request: "Make the
            Contact Us Today Bold & underlined as a live link like the other
            pages you just did" — the Adelaide/Aripeka/Harbor Island Beach
            Club <strong><ContactUsTrigger> pattern added earlier this same
            day). One block per neighborhood, each gated on that
            neighborhood's own existing isX flag (all five already declared
            above, driving these pages' FilterBar options) so this can't
            leak onto any other neighborhood page.
            "a"/"an" corrected per neighborhood for grammar rather than
            copied verbatim from Ryan's literal "an Tortoise Island" — his
            instruction was to swap in each neighborhood's name, and
            Tortoise Island/Lansing Island/Summer Lakes/Suntree all start
            with a consonant sound ("a Tortoise Island home", etc.); only
            Aquarina keeps "an" (vowel sound), matching how "an Adelaide
            home"/"an Aripeka home" were already handled above. */}
        {isTortoiseIsland && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
              Explore homes for sale in Tortoise Island. We can help you compare options, tour homes, negotiate with
              sellers, and navigate the entire buying process through closing.
            </p>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Looking for a Tortoise Island home?{' '}
              <strong>
                <ContactUsTrigger>Contact Us Today</ContactUsTrigger>
              </strong>{' '}
              to get started.
            </p>
          </IntroMore>
        )}
        {isLansingIsland && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
              Explore homes for sale in Lansing Island. We can help you compare options, tour homes, negotiate with
              sellers, and navigate the entire buying process through closing.
            </p>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Looking for a Lansing Island home?{' '}
              <strong>
                <ContactUsTrigger>Contact Us Today</ContactUsTrigger>
              </strong>{' '}
              to get started.
            </p>
          </IntroMore>
        )}
        {isSummerLakes && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
              Explore homes for sale in Summer Lakes. We can help you compare options, tour homes, negotiate with
              sellers, and navigate the entire buying process through closing.
            </p>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Looking for a Summer Lakes home?{' '}
              <strong>
                <ContactUsTrigger>Contact Us Today</ContactUsTrigger>
              </strong>{' '}
              to get started.
            </p>
          </IntroMore>
        )}
        {isAquarina && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <CommunityFacts slug={slug} />
            {/* Trimmed 2026-10-28 (per Ryan: less text above the listings). */}
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Explore homes and condos for sale in Aquarina, from oceanfront condos to riverfront homes.{' '}
              <strong>
                <ContactUsTrigger>Contact Us Today</ContactUsTrigger>
              </strong>{' '}
              to get started.
            </p>
            {/* Reciprocal Homes<->Condos cross-link (per Ryan, 2026-09-21),
                same pattern as Harbor Island Beach Club's identical block
                above: the Condo-filtered variant links to the Home-filtered
                variant and vice versa, shown only on the two single-type
                variants (hasExplicitPropertyTypeFilter) since the bare
                combined URL already shows both types together. */}
            {hasExplicitPropertyTypeFilter && (
              <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginTop: 12 }}>
                {primaryType === 'Condo' ? (
                  <>
                    Looking for a home instead? See{' '}
                    <Link href="/neighborhoods/aquarina/homes-for-sale" style={{ color: '#000', textDecoration: 'underline' }}>
                      Aquarina Homes For Sale
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Looking for a condo instead? See{' '}
                    <Link href="/neighborhoods/aquarina/condos-for-sale" style={{ color: '#000', textDecoration: 'underline' }}>
                      Aquarina Condos For Sale
                    </Link>
                    .
                  </>
                )}
              </p>
            )}
          </IntroMore>
        )}
        {isSuntree && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
              Explore homes for sale in Suntree. We can help you compare options, tour homes, negotiate with
              sellers, and navigate the entire buying process through closing.
            </p>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Looking for a Suntree home?{' '}
              <strong>
                <ContactUsTrigger>Contact Us Today</ContactUsTrigger>
              </strong>{' '}
              to get started.
            </p>
          </IntroMore>
        )}
        {/* Beach Woods CTA (per Ryan, 2026-09-19). Originally added with a
            first descriptive paragraph too (drawn from the community's own
            Property Owners Association site, beachwoodsmb.com/home/) — Ryan
            asked same day to delete that paragraph entirely and just keep
            this one CTA line, plus reword "a home" to "a property" ("Looking
            for a property in Beach Woods?"), matching Beach Woods' actual
            mix of condos/townhomes/villas better than "home" implied. Same
            18px/muted-dark + bold/underlined ContactUsTrigger styling as
            every other neighborhood block on this page, just the one
            paragraph instead of two now. */}
        {landingPage && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
              {landingPage.intro}
            </p>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Looking for a home in {landingPage.name}?{' '}
              <strong>
                <ContactUsTrigger>Contact Us Today</ContactUsTrigger>
              </strong>{' '}
              to get started.
            </p>
          </IntroMore>
        )}
        {isBeachWoods && (
          <IntroMore block style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)' }}>
              Looking for a property in Beach Woods?{' '}
              <strong>
                <ContactUsTrigger>Contact Us Today</ContactUsTrigger>
              </strong>{' '}
              to get started.
            </p>
          </IntroMore>
        )}
        {/* Avalonia gets the same Viera Builders link list (2026-10-25). */}
        {VIERA_BUILDERS_GRID_EXTRAS.some((c) => c.slug === slug) && (
          <div className="vb-links-top">
            <VieraBuildersLinks currentSlug={slug} heading={VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_H1} />
          </div>
        )}
        {/* Area Guide link (2026-09-24, per Ryan) — same placement/styling
            as the city pages' own link (app/[citySlug]/[propertySlug]/
            page.js's showAreaGuideLink), right under the intro text and
            above the results count. */}
        {/* GUIDE_LINK_BELOW pages link the guide from the About section
            below the listings instead (2026-10-27, per Ryan). */}
        {false && showAreaGuideLink && !GUIDE_LINK_BELOW.has(slug) && (
          <p style={{ fontSize: 15, marginBottom: 12 }}>
            <Link href={`/neighborhoods/${slug}/area-guide`} style={{ color: '#000', textDecoration: 'underline' }}>
              {neighborhood.name} Area Guide →
            </Link>
          </p>
        )}
        {/* Sibling neighborhood links (2026-10-05, per Ryan) — e.g. "Other
            Melbourne Beach neighborhoods: ..." on each Melbourne Beach
            neighborhood page; see siblingNeighborhoodLinks. */}
        {false && siblingLinks && !SIBLING_LINKS_BELOW.has(slug) && (
          <NeighborhoodLinkRow cityName={`Other ${siblingLinks.cityName}`} links={siblingLinks.links} />
        )}
        {/* Relocation guide near the top (2026-11-13) — GuideStrip.js. */}
        {/* Pangea Park and Reeling Park at a Glance (2026-11-27): Google quoted
            REMAX, Zillow and Jack Jeffcoat for their prices and plans. Facts
            match each page's area-guide text. Tested once the API allows. */}
        {/* Summer Lakes and Laurasia at a Glance (2026-11-27): Google quoted
            Jack Jeffcoat and Zillow for prices, sizes and fees. Facts match each
            page's About text; tested once the API allows. */}
        {/* Arrivas Village at a Glance (2026-11-27): Google quoted The Burgman
            Group and Carpenter Kessel; facts match its About text. */}
        {/* Atlin Cove and Tortoise Island at a Glance (2026-11-27): Google quoted
            Viera Builders/Zillow (Atlin Cove) and Zillow/Jack Jeffcoat/Carpenter
            Kessel (Tortoise Island). Tortoise Island facts match its area guide. */}
        {/* Lansing Island at a Glance (2026-11-27): Google quoted Jack Jeffcoat,
            Carpenter Kessel and Redfin; facts match its area guide. */}
        {/* Aquarina at a Glance (2026-11-27, AI-visibility push): Google
            quoted Zillow and Compass for Aquarina prices and this site for the
            HOA structure and amenities. Facts match the About section. */}
        {/* Avalonia at a Glance (2026-11-27, AI-visibility push) — live MLS
            numbers plus the facts already in its About text. */}
        {/* Community "at a Glance" boxes (2026-11-27): props in glanceProps
            above; the details half renders below the listings. */}
        {/* One short line above the listings (2026-12-08, per Ryan: declutter).
            The full "at a Glance" box, the guide offer and the links moved below. */}
        {glanceLine && (
          <p className="glance-line">
            <strong>{glanceLine.count} for sale</strong>
            {glanceLine.range ? `, ${glanceLine.range}` : ''}.{' '}
            <a href="#community-glance">Prices &amp; details ↓</a>
            {/* Model pages other than Adelaide/Aripeka (whose intro offers the tour). */}
            {!isAdelaide && !isAripeka && modelTourTarget(slug) && (
              <>
                {' · '}
                <ModelTourText slug={slug} inline />
              </>
            )}
          </p>
        )}
        {!glanceLine && !isAdelaide && !isAripeka && <ModelTourText slug={slug} />}
      </div>

      <FilterBar
        waterfrontFlags={waterfrontFlags}
        // Clean view URLs (/neighborhoods/{slug}/condos-for-sale) carry the
        // property type in the path, not the query string — see
        // app/neighborhoods/[slug]/[view]/page.js.
        pathPropertyType={searchParams.__viewPropertyType}
        basePath={`/neighborhoods/${slug}`}
        // Tortoise Island and Lansing Island added 2026-10-03 (per Ryan: neither
        // has condos or lots) — homes only, so no Property Type dropdown.
        hidePropertyType={isAdelaide || isSummerLakes || isBeachWoods || isTortoiseIsland || isLansingIsland}
        propertyTypeOptions={
          isAripeka || isSouthMerrittIsland
            ? ARIPEKA_PROPERTY_TYPE_OPTIONS
            : isHarborIslandBeachClub
              ? HARBOR_ISLAND_BEACH_CLUB_PROPERTY_TYPE_OPTIONS
              : isVieraBuilders
                ? VIERA_BUILDERS_PROPERTY_TYPE_OPTIONS
                : undefined
        }
        hidePrice={isLansingIsland || isTortoiseIsland}
        priceBands={
          isAdelaide
            ? ADELAIDE_PRICE_BANDS
            : isAripeka || isSummerLakes
              ? ARIPEKA_PRICE_BANDS
              : isHarborIslandBeachClub
                ? HARBOR_ISLAND_BEACH_CLUB_PRICE_BANDS
                : isVieraBuilders
                  ? VIERA_BUILDERS_PRICE_BANDS
                  : isSouthMerrittIsland
                    ? SOUTH_MERRITT_ISLAND_PRICE_BANDS
                    : undefined
        }
        bedOptions={
          isAdelaide
            ? ADELAIDE_BED_OPTIONS
            : isAripeka || isSummerLakes || isLansingIsland || isTortoiseIsland
              ? ARIPEKA_BED_OPTIONS
              : isHarborIslandBeachClub
                ? HARBOR_ISLAND_BEACH_CLUB_BED_OPTIONS
                : undefined
        }
        bathOptions={
          isAdelaide
            ? ADELAIDE_BATH_OPTIONS
            : isAripeka || isSummerLakes || isLansingIsland || isTortoiseIsland
              ? ARIPEKA_BATH_OPTIONS
              : isHarborIslandBeachClub
                ? HARBOR_ISLAND_BEACH_CLUB_BATH_OPTIONS
                : undefined
        }
        excludeWaterfrontOptions={isLansingIsland || isTortoiseIsland ? ['Oceanfront'] : undefined}
        hideWaterfront={isHarborIslandBeachClub || isSuntree}
        extraActions={isHarborIslandBeachClub ? <HarborIslandInquiryModals /> : undefined}
        neighborhoodOptions={
          isVieraBuildersCommunitiesVieraWest ? VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_NEIGHBORHOOD_OPTIONS : undefined
        }
        // "Acreage" sort option (per Ryan, 2026-08-15: "delete the acreage
        // option on all the pages other than the land pages") — hidden
        // unconditionally here. Unlike a city page (app/[citySlug]/
        // [propertySlug]/page.js), no neighborhood route is a dedicated Land
        // page: property type here is just one FilterBar filter among
        // several (defaulting to showing all types), never baked into the
        // URL segment the way a city's own /land-for-sale route is — so
        // there's no neighborhood-page equivalent of "the land page" to
        // exempt. Applies even to neighborhoods whose Property Type options
        // include Land (Aripeka, Lansing Island, Tortoise Island, South
        // Merritt Island) — see FilterBar.js's hideAcreageSort comment.
        hideAcreageSort
      />

      <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px' }}>
        {/* "Email me new homes that match this search" (2026-11-15) — only once the visitor filters. */}
        {['priceMin', 'priceMax', 'beds', 'baths', 'waterfront'].some((k) => searchParams[k]) && (
          <SearchMatchAlert
            place={neighborhood.name}
            filter={{
              ...listingsFilterParams,
              propertyType: searchParams.propertyType || searchParams.__viewPropertyType,
              priceMin: searchParams.priceMin,
              priceMax: searchParams.priceMax,
              beds: searchParams.beds,
              baths: searchParams.baths,
              waterfront: searchParams.waterfront,
            }}
          />
        )}
        <ListingResultsLayout
          mapCenter={mapCenter}
          results={results}
          mapZoom={neighborhood.mapZoom || 15}
          resultsLabel={total === 0 ? '0 results' : `${rangeStart}-${rangeEnd} of ${total} Homes${statusBreakdown}`}
          // Hidden while the visitor filters: SearchMatchAlert offers the closer match (2026-11-15).
          // Slim communities: the email line sits in this row (2026-12-25, per Ryan).
          labelExtra={SLIM_SIGNUP_COMMUNITIES.has(slug) && searchParams.__viewPropertyType !== 'Land' ? (
            <CommunityRequestBox slim inline community={slug} kind={searchParams.__viewPropertyType ? alertKind : null} alertFilter={alertFilter} />
          ) : ['priceMin', 'priceMax', 'beds', 'baths', 'waterfront'].some((k) => searchParams[k]) ? undefined : (
            // Land views have only the plain alert box below; everything else
            // has the budget/request box, so link to it (2026-12-25, per Ryan).
            searchParams.__viewPropertyType === 'Land' ? (
              <ListingAlertSignup inline label={neighborhood.name} kind={alertKind} filter={alertFilter} />
            ) : (
              <AlertJumpLine />
            )
          )}
          emptyMessage={emptyMessage}
          page={page}
          totalPages={totalPages}
        />
        {/* Calls to action right under the listings (2026-11-30, per Ryan). */}
        {/* Adelaide, Aripeka, Summer Lakes and Harbor Island Beach Club (2026-12-08,
            per Ryan): one basic "Get new listings first" box (text, phone or email;
            email also gets the alerts) in place of the plain email alert box. */}
        {SLIM_SIGNUP_COMMUNITIES.has(slug) && searchParams.__viewPropertyType !== 'Land' ? null : REQUEST_BOX_COMMUNITIES.has(slug) ? (
          <CommunityRequestBox
            community={slug}
            kind={searchParams.__viewPropertyType ? alertKind : null}
            alertFilter={alertFilter}
          />
        ) : searchParams.__viewPropertyType === 'Land' ? (
          <ListingAlertSignup label={neighborhood.name} kind={alertKind} filter={alertFilter} />
        ) : (
          // "Tell us what you're looking for" (2026-12-22, per Ryan: "add this
          // to all the neighborhood pages for Condos & Single family homes"):
          // budget, bedrooms and, where the community has both, homes or
          // condos. Email sign-ups still get the alerts for this community.
          <HomeSearchRequest
            cityName={neighborhood.name}
            kind={searchKind}
            baseFilter={alertFilter}
            place={`${slug.replace(/-/g, '_')}_search`}
          />
        )}
        {/* What clients say (2026-12-10, per Ryan), next to the signup box. */}
        <ReviewStrip picks={['vanessa', 'daniel']} className="review-strip--page" />
        {/* Out-of-state buyers: video tour + free relocation guide (2026-11-02). */}
        <OutOfStateBuyers townSlug={GUIDE_TOWN_FOR_NEIGHBORHOOD[slug] || neighborhood.city?.slug} />
        {/* New-listing email alerts (2026-10-09, per Ryan) — matches this
            page's own listings (and its Homes/Condos view, if any), not the
            visitor's price/bed filters. See ListingAlertSignup.js. */}
        {/* Builder starting prices (2026-11-05, per Ryan), below the listings. */}
        {/* Model-tour card and Aripeka's off-MLS lots note, moved below the
            listings 2026-11-28 (per Ryan: too much above the listings on phones). */}
        {isAripeka && primaryType !== 'Land' && (
          <div style={{ margin: '8px 0 12px' }}>
              {/* Off-MLS builder lots (2026-10-12, per Ryan): the builders have
                  lots in Aripeka that aren't listed on the MLS. */}
              {/* Tinted callout (2026-10-27, per Ryan: vary the top of the page). */}
              <div className="lots-callout">
              <div className="lots-callout__label">Builder Lots Not on the MLS</div>
              <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--color-ink)', margin: 0 }}>
                Aripeka&rsquo;s builders have more lots than what&rsquo;s listed here, on Zillow or on Realtor.com.{' '}
                <strong>
                  <ContactUsTrigger initialMessage={ARIPEKA_LOTS_MESSAGE}>Contact Us</ContactUsTrigger>
                </strong>{' '}
                for the full list with size, location and price.
              </p>
              </div>
            <ModelTourLine name="Aripeka" />
          </div>
        )}
        {isAdelaide && <ModelTourLine name="Adelaide" />}
        {/* Details halves of the "at a Glance" boxes (2026-11-27). */}
        {/* Full "at a Glance" boxes, moved below the listings 2026-12-08 (per Ryan). */}
        <div id="community-glance" />
        {glanceProps && <CommunityAtAGlance {...glanceProps} />}
        {glanceProps && <CommunityAtAGlance {...glanceProps} mode="details" />}
        {/* Cocoa Village condo buildings (2026-11-28). */}
        {slug === 'cocoa-village' && (
          <CondoBuildingDirectory
            citySlug="cocoa"
            cityName="Cocoa Village"
            heading="Cocoa Village Condo Buildings"
            intro="Riverfront and walk-to-the-village condo buildings in Cocoa Village with their own pages: listings, recent sales, HOA fees and rental rules."
          />
        )}
        {slug === 'adelaide' && <AdelaideAtAGlance snapshot={communitySnapshot} asOf={snapshotUpdated} />}
        {!isAripeka && !isHarborIslandBeachClub && primaryType !== 'Land' && <RyansTake slug={slug} />}
        {slug === 'adelaide' && <AdelaideAtAGlance snapshot={communitySnapshot} asOf={snapshotUpdated} mode="details" />}
        {isAripeka && primaryType !== 'Land' && (
          <>
            <AripekaAtAGlance snapshot={communitySnapshot} sold={marketStats?.sold} asOf={snapshotUpdated} />
            <RyansTake slug={slug} />
            <AripekaAtAGlance snapshot={communitySnapshot} sold={marketStats?.sold} asOf={snapshotUpdated} mode="details" />
          </>
        )}
        {isHarborIslandBeachClub && (
          <>
            <HibcPricesHoa snapshot={communitySnapshot} sold={hibcSold} asOf={snapshotUpdated} />
            <RyansTake slug={slug} />
            <HibcPricesHoa snapshot={communitySnapshot} sold={hibcSold} asOf={snapshotUpdated} mode="details" />
          </>
        )}
        {slug === 'aripeka' && <AripekaBuilderPrices />}
        {slug === 'adelaide' && <ForSaleTable snapshot={communitySnapshot} asOf={snapshotUpdated} name="Adelaide" slug="adelaide" />}
        {isHarborIslandBeachClub && (
          <>
            <ForSaleTable snapshot={communitySnapshot} asOf={snapshotUpdated} name="Harbor Island Beach Club" slug="hibc" />
            <ForSaleTable snapshot={communitySnapshot} asOf={snapshotUpdated} name="Harbor Island Beach Club" slug="hibc" condos />
          </>
        )}
        {slug === 'adelaide' && <AdelaideBuilderPrices />}
        <FloorPlanPrices slug={slug} />
        {showsVieraBuilderPrices(slug) && <VieraBuilderPrices slug={slug} />}
        {slug === DEL_WEBB_VIERA_SLUG && <DelWebbVieraPrices />}
        {/* Living in Viera West Q&A + distances (2026-11-30, per Ryan). */}
        {(VIERA_WEST_DISTANCE_SLUGS.includes(slug) || slug === 'viera-builders-communities-viera-west') && (
          <LivingInVieraWest slug={slug} />
        )}
        {/* Guide offer and links, moved below the listings 2026-12-08 (per Ryan:
            declutter). Adelaide and Aripeka builder-incentive boxes removed the
            same day (per Ryan: those builders don't offer incentives). */}
        {guideSlugForPage(slug) === 'viera-builders' && primaryType !== 'Land' && !INCENTIVES_SOLD_OUT.has(slug) ? (
          <BuilderIncentivesSignup label={neighborhood.name} filter={alertFilter} builder="Viera Builders" />
        ) : guideSlugForPage(slug) ? (
          <NeighborhoodGuideStrip slug={guideSlugForPage(slug)} label={neighborhood.name} filter={alertFilter} />
        ) : (
          <GuideStrip townSlug={GUIDE_TOWN_FOR_NEIGHBORHOOD[slug] || neighborhood.city?.slug} />
        )}
        {showAreaGuideLink && !GUIDE_LINK_BELOW.has(slug) && (
          <p style={{ fontSize: 15, margin: '12px 0' }}>
            <Link href={`/neighborhoods/${slug}/area-guide`} style={{ color: '#000', textDecoration: 'underline' }}>
              {neighborhood.name} Area Guide →
            </Link>
          </p>
        )}
        {/* Harbor Island Beach Club on phones (2026-12-09, per Ryan): the main page's
            bank-owned box and the homes/condos cross-link sit below the listings;
            the condos page keeps its bank-owned box above them. */}
        {isHarborIslandBeachClub && (
          <div className="hibc-below-phone" style={{ marginTop: 24 }}>
            {!hasExplicitPropertyTypeFilter && (
            <div className="lots-callout">
              <div className="lots-callout__label">Bank-Owned Condos</div>
              <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--color-ink)', margin: 0 }}>
                {/* Per Ryan (2026-10-28): about 17 foreclosures available now, only
                    2 or 3 of them on the MLS — no number here since it changes. */}
                Foreclosed, bank-owned condos are available in Harbor Island right now, and most of them aren&rsquo;t
                listed on the MLS.{' '}
                <strong>
                  <HarborIslandForeclosuresTrigger>Ask us about foreclosures in Harbor Island →</HarborIslandForeclosuresTrigger>
                </strong>
              </p>
            </div>
            )}
            {hasExplicitPropertyTypeFilter && (
              <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginTop: 12 }}>
                {primaryType === 'Condo' ? (
                  <>
                    Looking for a home instead? See{' '}
                    <Link
                      href="/neighborhoods/harbor-island-beach-club/homes-for-sale"
                      style={{ color: '#000', textDecoration: 'underline' }}
                    >
                      Harbor Island Beach Club Homes For Sale
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Looking for a condo instead? See{' '}
                    <Link
                      href="/neighborhoods/harbor-island-beach-club/condos-for-sale"
                      style={{ color: '#000', textDecoration: 'underline' }}
                    >
                      Harbor Island Beach Club Condos For Sale
                    </Link>
                    .
                  </>
                )}
              </p>
            )}
          </div>
        )}
        {/* Viera Builders link list below the listings on phones (2026-12-09, per
            Ryan); the copy above the listings shows on desktop only. */}
        {(isVieraBuildersCommunitiesVieraWest || subCommunity || isVieraBuildersExtra) && (
          <div className="vb-links-bottom">
            <VieraBuildersLinks
              currentSlug={isVieraBuildersCommunitiesVieraWest ? null : slug}
              heading={VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_H1}
            />
          </div>
        )}
        {siblingLinks && !SIBLING_LINKS_BELOW.has(slug) && (
          <NeighborhoodLinkRow cityName={`Other ${siblingLinks.cityName}`} links={siblingLinks.links} />
        )}
        {/* Same alerts as a gentle pop-up offer (2026-10-13) — PageEmailPrompt.js. */}
        <PageEmailPrompt label={neighborhood.name} kind={alertKind} filter={alertFilter} />
      </div>

      {/* Market stats bar (2026-10-08) — below the listings, per Ryan, so
          phones reach the listings first; right above Recently Sold. */}
      {marketStats && (
        <div className="container" style={{ padding: '8px clamp(16px, 4vw, 56px) 8px', maxWidth: 760 }}>
          <NeighborhoodMarketStats name={neighborhood.name} stats={marketStats} />
        </div>
      )}
      <RecentlySold name={neighborhood.name} data={recentlySold} />
      {/* One-line link to this area's Realtor page (2026-10-18, per Ryan:
          links under the listings, pages kept uncluttered); see
          lib/realtorPages.js. */}
      {REALTOR_PAGES[slug]?.kind === 'neighborhood' && (
        <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px)', margin: '8px 0 28px' }}>
          <p style={{ fontSize: 17, margin: 0 }}>
            <strong style={{ color: 'var(--color-ink)' }}>Buying or selling in {REALTOR_PAGES[slug].name}?</strong>{' '}
            <Link href={REALTOR_PAGES[slug].path} style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
              Work with Ryan, your {REALTOR_PAGES[slug].name} Realtor →
            </Link>
          </p>
        </div>
      )}

      {/* About {name} {area} Real Estate (2026-10-03, per Ryan) — a short,
          fact-dense summary on the listings page itself (the full detail
          lives on the Area Guide), so search engines and AI tools have
          quotable copy for "{name} homes for sale" / "{name} {area} real
          estate" right on the page that ranks for them. Copy lives in
          COMMUNITY_SEO (lib/constants.js); the snapshot numbers are live
          from the MLS feed. */}
      {community && (
        <section
          className="container"
          style={{
            padding: '0 clamp(16px, 4vw, 56px) 48px',
            maxWidth: 760,
            fontSize: 17,
            lineHeight: 1.65,
            color: 'var(--color-muted-dark)',
          }}
        >
          <h2 style={{ fontSize: 24, marginBottom: 12, color: 'var(--color-ink)', fontFamily: 'var(--font-inter-tight)' }}>
            {community.aboutHeading || `About ${community.name} ${community.area || 'Viera'} Real Estate`}
          </h2>
          {/* Community photo (2026-10-18, per Ryan) — under the listings, at
              the top of the About section, so the top of the page stays
              listings-first; see COMMUNITY_PHOTOS. Plain <img> so the
              descriptive file name stays in the URL Google Images sees. */}
          {COMMUNITY_PHOTOS[slug] && (
            <figure className="community-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={COMMUNITY_PHOTOS[slug].src}
                width={COMMUNITY_PHOTOS[slug].width}
                height={COMMUNITY_PHOTOS[slug].height}
                alt={COMMUNITY_PHOTOS[slug].alt}
                loading="lazy"
              />
              <figcaption>{COMMUNITY_PHOTOS[slug].caption}</figcaption>
            </figure>
          )}
          {community.about.map((text) => (
            <p key={text.slice(0, 32)} style={{ marginBottom: 12 }}>
              {text}
            </p>
          ))}
          {/* Amenities list (2026-10-27, per Ryan) — COMMUNITY_SEO amenities. */}
          {community.amenities && (
            <>
              <h3 style={{ fontSize: 18, margin: '20px 0 8px', color: 'var(--color-ink)', fontFamily: 'var(--font-inter-tight)' }}>
                {community.amenities.heading}
              </h3>
              <ul style={{ paddingLeft: 20, marginBottom: 16 }}>
                {community.amenities.items.map((item) => (
                  <li key={item.slice(0, 32)} style={{ marginBottom: 8 }}>
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}
          {community.nearby && (
            <p style={{ marginBottom: 12 }}>
              <strong style={{ color: 'var(--color-ink)' }}>Nearby:</strong>{' '}
              <Link href={community.nearby.href} style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
                {community.nearby.label}
              </Link>
              {community.nearby.note ? <> — {community.nearby.note}.</> : null}
            </p>
          )}
          {/* Model tour CTA (2026-10-04, per Ryan) — new-construction
              communities with model homes (COMMUNITY_SEO modelTour). */}
          {community.modelTour && !MODEL_TOUR_AT_TOP.has(slug) && (
            <div
              style={{
                margin: '20px 0 24px',
                padding: '20px 22px',
                border: '1px solid var(--color-border-light)',
                borderRadius: 8,
                background: '#fff',
              }}
            >
              <p style={{ marginBottom: 14, color: 'var(--color-ink)' }}>
                <strong>Contact Ryan before you visit the {community.name} model homes.</strong> He&rsquo;ll set up
                private tours with {modelTourWith(community.name)} and go with you to answer any questions. Use Ryan
                at zero cost to you.
              </p>
              <ModelTourButton communityName={community.name} />
            </div>
          )}
          {communitySnapshot && communitySnapshot.count > 0 && (
            <p style={{ marginBottom: 12 }}>
              <strong style={{ color: 'var(--color-ink)' }}>{community.name} market snapshot:</strong>{' '}
              {communitySnapshot.count} active {communitySnapshot.count === 1 ? 'listing' : 'listings'}
              {communitySnapshot.complete && Object.keys(communitySnapshot.byType || {}).join() === 'Land' && (communitySnapshot.count === 1 ? ' (a homesite)' : ' (all homesites)')}
              {communitySnapshot.median != null && <>, median list price {formatPrice(communitySnapshot.median)}</>}
              {communitySnapshot.low != null && communitySnapshot.high != null && communitySnapshot.low !== communitySnapshot.high && (
                <>
                  {' '}
                  (from {formatPrice(communitySnapshot.low)} to {formatPrice(communitySnapshot.high)})
                </>
              )}
              . Updated {snapshotUpdated}.
            </p>
          )}
          <p>
            {community.agentLine}{' '}
            {NEIGHBORHOOD_AREA_GUIDE_CONTENT[slug] ? (
              <>
                <Link href={`/neighborhoods/${slug}/area-guide`} style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
                  Read the full {community.name} Area Guide
                </Link>{' '}
                or{' '}
              </>
            ) : null}
            <Link
              href={community.secondaryLink?.href || '/new-construction-viera'}
              style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}
            >
              {community.secondaryLink?.label || 'compare new construction in Viera'}
            </Link>
            .
          </p>
          {community.related && (
            <p style={{ marginTop: 12 }}>
              <strong style={{ color: 'var(--color-ink)' }}>{community.related.label}:</strong>{' '}
              {community.related.links.map((l, i) => (
                <span key={l.href}>
                  {i > 0 && ' · '}
                  <Link href={l.href} style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
                    {l.label}
                  </Link>
                </span>
              ))}
            </p>
          )}
          {/* Comparison guide link (2026-10-29), lib/comparisons.js. */}
          {COMPARISON_LINKS[slug] && (
            <p style={{ marginTop: 12 }}>
              <strong style={{ color: 'var(--color-ink)' }}>Deciding where to buy?</strong>{' '}
              <Link href={comparisonPath(COMPARISON_LINKS[slug].slug)} style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
                {COMPARISON_LINKS[slug].label}: compare them →
              </Link>
            </p>
          )}
          {siblingLinks && SIBLING_LINKS_BELOW.has(slug) && (
            <div style={{ marginTop: 12 }}>
              <NeighborhoodLinkRow cityName={`Other ${siblingLinks.cityName}`} links={siblingLinks.links} />
            </div>
          )}
        </section>
      )}

      {/* Collapsed FAQ (2026-09-24, per Ryan — see listingsFaqItems above).
          Placed after the listing grid/pagination, same "below the
          listings" spot the sibling city property-type page already uses
          for its own FAQ. */}
      {(listingsFaqItems || livingSchema.length > 0) && (
        <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
          <Faq items={listingsFaqItems} schemaExtra={livingSchema} />
        </div>
      )}
    </div>
  );
}
