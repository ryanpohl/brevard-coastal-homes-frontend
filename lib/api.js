/**
 * Thin fetch wrapper around the Brevard Coastal Homes backend API
 * (see ../backend/README.md for full endpoint docs).
 *
 * Works both server-side (Next.js Server Components / route handlers,
 * where `fetch` is Next's cache-aware fetch) and client-side (browser
 * fetch, used from client components for auth/favorites/forms).
 */

import { NEIGHBORHOOD_BASICS } from './neighborhoodBasics';
import { trackLead } from './track';
import { leadSource } from './leadSource';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://listings.brevardcoastalhomes.com';

/**
 * Core request helper. `revalidate` controls Next.js's fetch cache
 * (seconds); pass `false` to opt a request out of caching entirely
 * (e.g. anything that depends on the signed-in user).
 */
// Lead forms and signups carry where the visitor came from (2026-11-02,
// lib/leadSource.js); the backend puts it on Ryan's notification email.
const LEAD_PATHS = /^\/api\/(inquiries|alerts|guides)\/|^\/api\/alerts$|^\/api\/auth\/register$/;

async function request(path, { method = 'GET', body, token, revalidate = 60 } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const init = { method, headers };
  if (method === 'POST' && body && typeof body === 'object' && !Array.isArray(body) && LEAD_PATHS.test(path)) {
    const source = leadSource();
    if (source) body = { ...body, leadSource: source };
  }
  if (body !== undefined) init.body = JSON.stringify(body);

  // Only Server Components / route handlers understand `next.revalidate`;
  // the browser's fetch ignores unknown options harmlessly.
  if (revalidate !== false) {
    init.next = { revalidate };
  } else {
    init.cache = 'no-store';
  }

  // A backend request that never answers (2026-11-08: some requests to the
  // listings API hung with no reply) used to hold the whole page for about
  // a minute and then fail it. Reads now give up after a few seconds and try
  // again (up to 3 tries); writes get one longer try, never repeated, so a
  // lead is never sent twice.
  const isRead = method === 'GET';
  const tries = isRead ? 3 : 1;
  let res;
  for (let attempt = 1; ; attempt += 1) {
    try {
      res = await fetch(`${API_BASE_URL}${path}`, { ...init, signal: AbortSignal.timeout(isRead ? 4000 : 20000) });
      break;
    } catch (err) {
      if (attempt >= tries) throw err;
    }
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON response (e.g. sitemap.xml) — caller should use rawFetch instead.
  }

  if (!res.ok) {
    const message = (data && data.error) || `Request to ${path} failed with ${res.status}`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

// --- Cities & neighborhoods -------------------------------------------------

// Display-name overrides (2026-10-02, per Ryan: "change the text to just
// Viera instead of Viera east"). The site was switched from "Viera East" to
// "Viera" on 2026-09-24 (see lib/constants.js's `viera` entry), but the live
// backend's /api/cities still returns name "Viera East" for slug `viera` —
// the backend's renameVieraBackFromEast migration apparently never ran in
// production. Normalizing here fixes every place a city name shows (homepage
// card, footer, nav, search dropdown, city pages) in one spot. Harmless once
// the backend is fixed: the override just matches what it already returns.
const CITY_NAME_OVERRIDES = { viera: 'Viera' };

function withCityNameOverride(city) {
  if (!city || !CITY_NAME_OVERRIDES[city.slug]) return city;
  return { ...city, name: CITY_NAME_OVERRIDES[city.slug] };
}

export async function getCities() {
  const data = await request('/api/cities');
  if (data && Array.isArray(data.cities)) {
    return { ...data, cities: data.cities.map(withCityNameOverride) };
  }
  return data;
}

export async function getCity(slug) {
  const data = await request(`/api/cities/${slug}`);
  if (data && data.city) return { ...data, city: withCityNameOverride(data.city) };
  return data;
}

export function getNeighborhoods() {
  return request('/api/neighborhoods');
}

export async function getNeighborhood(slug) {
  try {
    return await request(`/api/neighborhoods/${slug}`);
  } catch (err) {
    if (Object.hasOwn(NEIGHBORHOOD_BASICS, slug)) return { neighborhood: NEIGHBORHOOD_BASICS[slug] };
    throw err;
  }
}

// --- Listings ----------------------------------------------------------------

// Stopgap data-quality filter (2026-09-10, per Ryan: "Make sure no rentals
// or commercial properties show in the listings" — a follow-up to the same
// day's MLS Feed Data Quality Report). The MLS sync itself doesn't
// distinguish a genuine "for sale" record from a monthly rental or a
// commercial lease — both land in the feed tagged exactly like an ordinary
// Home/Condo listing (see the report's Finding #2 — duplicate rental/sale
// records at the same address — and Finding #3 — commercial suites tagged
// propertyType "Home"). The real fix is upstream in that sync (the report's
// recommended fix, already sent to whoever manages it); this only filters
// what already-known patterns can catch, applied here so every page that
// lists listings (city, neighborhood, oceanfront, property-detail "nearby")
// gets it for free from this one call site.
//
// Known limitation: filtering happens after the backend has already paged
// the results, so `total`/`totalPages` below still reflect the backend's
// unfiltered counts — only the current page's `total` is nudged down by
// however many were removed from THIS page, as a rough approximation, not a
// true site-wide count. Not worth compounding by also touching
// `totalPages`: that number has to keep matching how the backend actually
// paginates the underlying (unfiltered) data, or "next page" links break.

// Finding #3's fingerprint: commercial office/retail suites synced under
// propertyType "Home"/"Condo" carry a literal placeholder of eight
// asterisks in the beds field instead of a real number (299/2,680 listings
// matched this when the report was compiled — a reliable, already-verified
// signal, not a guess).
function isCommercialLeaseArtifact(listing) {
  return listing.beds === '********';
}

// Finding #2's pattern: a rental record (monthly, or in at least one
// checked example a clearly weekly/vacation rate on a multi-million-dollar
// oceanfront estate) synced alongside — or sometimes instead of — its
// matching sale record, priced far below any genuine sale of that property.
// A flat price ceiling doesn't work across the board (a rental on an
// expensive property can price higher than a sale of a cheap one), but
// price-per-square-foot separates the two extremely cleanly: pulling every
// Home/Condo listing site-wide with a usable sqft (2,207 of them, 2026-09-10)
// showed a hard gap in the data — 640 listings under $10/sqft (all read like
// rent, e.g. $15,000 for a 4,077 sqft "oceanfront estate" worth millions;
// $4,200/mo on a home whose sale-listed twin was $649,000), then *nothing*
// again until $38/sqft, where genuine sales start (even the cheapest real
// sale found was $38.26/sqft). $30/sqft sits in the middle of that empty
// gap with margin on both sides. Land is excluded because vacant land can
// legitimately be priced low relative to size. Listings with no usable sqft
// fall back to a flat, conservative floor — chosen low specifically because
// there's no size context to sanity-check against, so it only catches the
// most unambiguous cases. Both are heuristics inferred from live examples,
// not a real "this is a rental" flag from the feed — highly unlikely, but
// not impossible, to also catch a genuinely distressed sale.
const RENTAL_PRICE_PER_SQFT_CEILING = 30;
const RENTAL_PRICE_CEILING_NO_SQFT = 5000;
function looksLikeRentalArtifact(listing) {
  if (listing.propertyType !== 'Home' && listing.propertyType !== 'Condo') return false;
  if (listing.price == null) return false;
  if (listing.sqft > 0) return listing.price / listing.sqft < RENTAL_PRICE_PER_SQFT_CEILING;
  return listing.price < RENTAL_PRICE_CEILING_NO_SQFT;
}

function isDataQualityArtifact(listing) {
  return isCommercialLeaseArtifact(listing) || looksLikeRentalArtifact(listing);
}

/**
 * @param {Object} params - any of city, neighborhood, subdivision, propertyType,
 *   priceMin, priceMax, beds, baths, waterfront, zoning, mlsNumber, address,
 *   sort, page, pageSize (see backend/README.md for the full list). Array
 *   values are comma-joined. mlsNumber/address power the hero search box's
 *   "Address, City, or MLS Number" field (see app/search/page.js).
 * @param {string} [token] - JWT, if you want `isFavorited` populated per-listing.
 */
// Market snapshot numbers for sold listings matching the usual listing
// filters (2026-10-07): count, median sold price, $/sq ft, days on market,
// sold-to-list %. See the backend's soldStats.
export async function getSoldStats(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    query.set(key, Array.isArray(value) ? value.join(',') : String(value));
  });
  const qs = query.toString();
  return request(`/api/listings/sold-stats${qs ? `?${qs}` : ''}`, { revalidate: 3600 });
}

// Last full month's and last three months' sales, each with the same months
// a year earlier (2026-12-30). See the backend's soldMonths.
export async function getSoldMonths(params = {}) {
  const given = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return request(`/api/listings/sold-months?${new URLSearchParams(given)}`, { revalidate: 3600 });
}

export async function getListings(params = {}, token) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    query.set(key, Array.isArray(value) ? value.join(',') : String(value));
  });
  const qs = query.toString();
  const data = await request(`/api/listings${qs ? `?${qs}` : ''}`, { token, revalidate: token ? false : 30 });

  if (data && Array.isArray(data.results)) {
    const originalCount = data.results.length;
    data.results = data.results.filter((listing) => !isDataQualityArtifact(listing));
    if (typeof data.total === 'number') {
      data.total = Math.max(0, data.total - (originalCount - data.results.length));
    }
  }

  return data;
}

export function getListing(id, token) {
  return request(`/api/listings/${id}`, { token, revalidate: token ? false : 30 });
}

// Each price change with its date (2026-12-08); components/PriceHistory.js.
export function getPriceHistory(id) {
  return request(`/api/listings/${id}/price-history`, { revalidate: false });
}

// Address typeahead for the hero search box (2026-09-13, per Ryan: "Is
// there a way to have the search prepopulate as you are entering in an
// address?"). Hits the backend's dedicated /suggest endpoint (a fast
// prefix match, not the full /?address= substring search getListings
// above uses) — see SearchBar.js for the debounced caller and
// listings.controller.js's suggestAddresses for the matching backend half.
// `revalidate: false` (-> cache: 'no-store') since this fires on every
// keystroke and Next's fetch cache would otherwise happily "cache" a
// query string no one will ever type again.
export function getAddressSuggestions(q) {
  return request(`/api/listings/suggest?q=${encodeURIComponent(q)}`, { revalidate: false });
}

// --- SEO -----------------------------------------------------------------------

// Homepage Schema Markup (2026-08-15, per Ryan) — Organization/RealEstateAgent
// + WebSite JSON-LD, built server-side from static business config (no
// per-request DB lookup), unlike the per-city/neighborhood SEO below which
// reads a page_seo row. See backend/src/controllers/seo.controller.js's
// getHomeSeo.
export function getHomeSeo() {
  return request('/api/seo/home', { revalidate: 3600 });
}

export function getCitySeo(slug, propertyType = 'Home') {
  return request(`/api/seo/city/${slug}?propertyType=${propertyType}`, { revalidate: 3600 });
}

export function getNeighborhoodSeo(slug, propertyType = 'Home') {
  return request(`/api/seo/neighborhood/${slug}?propertyType=${propertyType}`, { revalidate: 3600 });
}

// Oceanfront landing pages (2026-08-22, per Ryan) — same shape as
// getCitySeo, but a separate endpoint since these 10 pages aren't stored
// in the backend's page_seo table (see seo.controller.js's
// getOceanfrontSeo comment for why).
export function getOceanfrontSeo(citySlug, propertyType = 'Home') {
  return request(`/api/seo/oceanfront/${citySlug}?propertyType=${propertyType}`, { revalidate: 3600 });
}

// --- Auth ----------------------------------------------------------------------

// phone/workingWithAgent added 2026-08-16 alongside the Register tab's new
// optional fields (see backend's schema.sql comment on users.phone /
// users.working_with_agent) — both are simply omitted from the request
// body when not provided, same as before this change for callers that
// don't pass them.
export async function register({ name, email, password, phone, workingWithAgent }) {
  const result = await request('/api/auth/register', {
    method: 'POST',
    body: { name, email, password, phone, workingWithAgent },
    revalidate: false,
  });
  trackLead('sign_up', { method: 'email' });
  return result;
}

export function login({ email, password }) {
  return request('/api/auth/login', { method: 'POST', body: { email, password }, revalidate: false });
}

// Password-free sign-in (2026-11-23): email a 6-digit code (and a sign-in
// link), then verify it with { email, code } or { token } (from the link).
export function requestEmailCode(email, returnTo) {
  return request('/api/auth/email-code', { method: 'POST', body: { email, returnTo }, revalidate: false });
}

export async function verifyEmailCode(payload) {
  const result = await request('/api/auth/email-code/verify', { method: 'POST', body: payload, revalidate: false });
  if (result && result.created) trackLead('sign_up', { method: 'email_code' });
  return result;
}

export function getMe(token) {
  return request('/api/auth/me', { token, revalidate: false });
}

export function requestPasswordReset(email) {
  return request('/api/auth/password-reset/request', {
    method: 'POST',
    body: { email },
    revalidate: false,
  });
}

export function confirmPasswordReset({ token, newPassword }) {
  return request('/api/auth/password-reset/confirm', {
    method: 'POST',
    body: { token, newPassword },
    revalidate: false,
  });
}

export function updateAccount(token, updates) {
  return request('/api/account', { method: 'PUT', token, body: updates, revalidate: false });
}

// --- Favorites (auth required) --------------------------------------------------

export function getFavorites(token) {
  return request('/api/favorites', { token, revalidate: false });
}

export async function addFavorite(token, listingId) {
  const result = await request(`/api/favorites/${listingId}`, { method: 'POST', token, revalidate: false });
  trackLead('favorite_add', { listing_id: String(listingId) });
  return result;
}

export function removeFavorite(token, listingId) {
  return request(`/api/favorites/${listingId}`, { method: 'DELETE', token, revalidate: false });
}

// --- Views (auth required) -------------------------------------------------

// Records that the signed-in user viewed a listing (added 2026-08-18, per
// Ryan — same request as Favorites: surface it in the CRM's "Viewed" tab).
// Mirrors addFavorite above; see components/ViewTracker.js for the caller.
export function recordView(token, listingId) {
  return request(`/api/views/${listingId}`, { method: 'POST', token, revalidate: false });
}

// --- Inquiries (contact / showing / question / property management) -----------

export async function submitContact(payload) {
  const result = await request('/api/inquiries/contact', { method: 'POST', body: payload, revalidate: false });
  // ModelTourButton.js opens the contact form with this message prefilled.
  const modelTour = /model home tour/i.test(payload?.message || '');
  trackLead(modelTour ? 'model_tour_request' : 'contact_form');
  return result;
}

// New-listing email alerts for a building or neighborhood page (2026-10-09)
// — components/ListingAlertSignup.js and app/alerts/unsubscribe/page.js.
export async function subscribeListingAlert(payload) {
  const result = await request('/api/alerts', { method: 'POST', body: payload, revalidate: false });
  trackLead('listing_alert_signup', { event_label: payload?.label });
  return result;
}

// Whose home alert an emailed "new homes like this" link came from
// (2026-10-31) — app/alerts/similar/page.js. { email, listingId }
export function getHomeWatch(token) {
  return request(`/api/alerts/home-watch/${encodeURIComponent(token)}`, { revalidate: false });
}

// "Get price-drop alerts for this home" on a listing page (2026-10-10) —
// components/ListingAlertSignup.js's HomeAlertSignup.
// `source` only labels the tracking event (card bell, listing link, email prompt).
export async function watchHome(listingId, email, source = 'listing_page', similar = null) {
  const body = String(source).startsWith('signup_box') || similar
    ? { email, via: String(source).startsWith('signup_box') ? source : 'bell', ...(similar ? { similar } : {}) }
    : { email };
  const result = await request(`/api/alerts/home/${listingId}`, { method: 'POST', body, revalidate: false });
  trackLead('home_alert_signup', { listing_id: String(listingId), event_label: source });
  return result;
}

// Stop one home's alerts from a gold bell (2026-11-02) — CardAlertButton.js.
export function stopWatchingHome(listingId, email) {
  return request(`/api/alerts/home/${listingId}/stop`, { method: 'POST', body: { email }, revalidate: false });
}

// Monthly sold report for homeowners (2026-10-18) — components/SoldReportSignup.js.
export async function subscribeSoldReport(payload) {
  const result = await request('/api/alerts/sold-report', { method: 'POST', body: payload, revalidate: false });
  trackLead('sold_report_signup', { event_label: payload?.townName });
  return result;
}

// Weekly open house email (2026-10-24) — components/OpenHouseEmailSignup.js.
export async function subscribeOpenHouses(payload) {
  const result = await request('/api/alerts/open-houses', { method: 'POST', body: payload, revalidate: false });
  trackLead('open_house_email_signup', { event_label: payload?.townName });
  return result;
}

// "Email me this property's info sheet" (2026-10-18) — components/ListingAlertSignup.js's InfoSheetRequest.
export async function requestInfoSheet(listingId, email) {
  const result = await request(`/api/alerts/home/${listingId}/info-sheet`, { method: 'POST', body: { email }, revalidate: false });
  trackLead('info_sheet_request', { listing_id: String(listingId) });
  return result;
}

// "Share this home" by email (2026-10-29) — components/ShareHomeButton.js.
export async function shareListingByEmail(listingId, payload) {
  const result = await request(`/api/alerts/home/${listingId}/share`, { method: 'POST', body: payload, revalidate: false });
  trackLead('share_email', { listing_id: String(listingId) });
  return result;
}

// `all` (home alerts only) stops every home that email is watching.
export function unsubscribeListingAlert(token, all = false) {
  return request('/api/alerts/unsubscribe', { method: 'POST', body: { token, ...(all ? { all: true } : {}) }, revalidate: false });
}

// Free "Moving to Brevard County" relocation guide, emailed as a PDF
// (2026-10-11) — app/brevard-relocation-guide.
export async function requestRelocationGuide(payload) {
  const result = await request('/api/guides/relocation', { method: 'POST', body: payload, revalidate: false });
  trackLead('relocation_guide_request', { event_label: payload?.town || 'brevard' });
  return result;
}

// Neighborhood guide PDF (2026-11-13) — components/NeighborhoodGuideStrip.js.
export async function requestNeighborhoodGuide(payload) {
  const result = await request('/api/guides/neighborhood', { method: 'POST', body: payload, revalidate: false });
  trackLead('neighborhood_guide_request', { event_label: payload?.slug });
  return result;
}

export async function submitScheduleShowing(payload) {
  const result = await request('/api/inquiries/schedule-showing', { method: 'POST', body: payload, revalidate: false });
  trackLead('showing_request', {
    listing_id: payload?.listingId != null ? String(payload.listingId) : undefined,
    tour_type: payload?.tourType || 'not_chosen',
  });
  return result;
}

export async function submitAskQuestion(payload) {
  const result = await request('/api/inquiries/ask-question', { method: 'POST', body: payload, revalidate: false });
  trackLead('question_request', { listing_id: payload?.listingId != null ? String(payload.listingId) : undefined });
  return result;
}

export async function submitPropertyManagement(payload) {
  const result = await request('/api/inquiries/property-management', { method: 'POST', body: payload, revalidate: false });
  trackLead('seller_inquiry');
  return result;
}

export async function submitMakeOffer(payload) {
  const result = await request('/api/inquiries/make-offer', { method: 'POST', body: payload, revalidate: false });
  trackLead('offer_request', { listing_id: payload?.listingId != null ? String(payload.listingId) : undefined });
  return result;
}

// "What's My Home Worth" lead-capture form (app/home-value/page.js). Added
// 2026-10-02, per Ryan. Payload: name, email, address, city (must match one
// of this site's Brevard County cities — see backend's resolveBrevardCity),
// plus optional phone, zip, bedrooms, bathrooms, squareFeet, yearBuilt,
// timeline. See backend/src/controllers/inquiries.controller.js's
// submitHomeValueRequest for the full write-up.
export async function submitHomeValue(payload) {
  const result = await request('/api/inquiries/home-value', { method: 'POST', body: payload, revalidate: false });
  trackLead('home_value_request');
  return result;
}

export { API_BASE_URL };
