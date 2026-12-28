import Link from 'next/link';
import { notFound } from 'next/navigation';
import * as api from '@/lib/api';
import { formatPrice, PROPERTY_TYPE_LABEL, isPricePerSqftPlausible, soldPricePerSqft, formatSoldDate } from '@/lib/constants';
import FavoriteButton from '@/components/FavoriteButton';
import PriceHistory from '@/components/PriceHistory';
import ShareHomeButton from '@/components/ShareHomeButton';
import CardAlertButton from '@/components/CardAlertButton';
import { HomeAlertSignup, InfoSheetRequest } from '@/components/ListingAlertSignup';
import ListingQuestionButtons from '@/components/ListingQuestionButtons';
import ReviewStrip from '@/components/ReviewStrip';
import MortgageCalculator from '@/components/MortgageCalculator';
import { homeKind, monthlyHoa } from '@/lib/mortgage';
import { hoaMonthlyTotal, PROPERTY_TYPE_TO_SLUG } from '@/lib/siteConstants';
import { listingPhotoAlt } from '@/lib/listingPhotoAlt';
import PropertyGallery from '@/components/PropertyGallery';
import OpenHouseBanner from '@/components/OpenHouseBanner';
import { OPEN_HOUSE_CITIES, openHousePath } from '@/lib/openHousePages';
import PropertyContactPanel from '@/components/PropertyContactPanel';
import { ContactBarMessage } from '@/components/MobileContactBar';
import ListingEmailPrompt from '@/components/ListingEmailPrompt';
import ListingMap from '@/components/ListingMap';
import ListingBreadcrumbs, { breadcrumbJsonLd } from '@/components/ListingBreadcrumbs';
import MoreHomesNearby, { pickMoreHomes } from '@/components/MoreHomesNearby';
import { listingCommunity, listingCityArea } from '@/lib/listingCommunity';
import { CONDO_BUILDINGS, condoBuildingHref } from '@/lib/condoBuildings';
import { keyFeatureLabels } from '@/lib/keyFeatures';
import { similarHomesBand, shortPrice } from '@/lib/similarHomes';

const SITE_URL = 'https://brevardcoastalhomes.com';

// Status badge color — matches design/design_files/Property Detail.dc.html's
// olive-green "ACTIVE" for the common case; the other statuses aren't shown
// in that mockup, so these are reasonable extensions in the same spirit.
const STATUS_COLOR = {
    Active: '#7c8a4c',
    Pending: 'var(--color-gold)',
    Contingent: '#d97706',
    Sold: '#b42318',
    'Off Market': 'var(--color-muted)',
};

// Meta description target range per Google's own truncation behavior
// (~155-160 characters on desktop) — see the SEO audit's quality-gates
// reference. The previous `.slice(0, 155)` truncation could cut mid-word
// (e.g. "...oversized gara" instead of "...oversized garage") and had no
// floor, so a short MLS description (or one that happened to just repeat
// the address) produced a thin, unhelpful snippet. This builds a
// description that's long enough to be useful, never cuts mid-word, and
// falls back to a hand-written sentence (rather than a bare truncation)
// when the MLS description is missing or too short to be worth using.
const META_DESCRIPTION_MAX = 158;
const META_DESCRIPTION_MIN_USABLE = 80;

function buildListingMetaDescription(listing, typeLabel) {
    const mlsDescription = (listing.description || '').trim();
    const fallback = `${typeLabel} for sale in ${listing.city.name}, FL — ${listing.address}. Listed at ${formatPrice(listing.price)}.`;
    const source = mlsDescription.length >= META_DESCRIPTION_MIN_USABLE ? mlsDescription : fallback;

  if (source.length <= META_DESCRIPTION_MAX) return source;

  const truncated = source.slice(0, META_DESCRIPTION_MAX - 1);
    const lastSpace = truncated.lastIndexOf(' ');
    return `${truncated.slice(0, lastSpace > 0 ? lastSpace : META_DESCRIPTION_MAX - 1)}…`;
}

export async function generateMetadata({ params }) {
    // Next.js 15 upgrade (2026-09-03) — `params` became async (a Promise) in
  // the App Router; await it before use, same pattern applied across
  // every dynamic route this session.
  const { id } = await params;
    try {
          const { listing } = await api.getListing(id);
          const typeLabel = PROPERTY_TYPE_LABEL[listing.propertyType] || listing.propertyType;
          // Lots with no street number yet ("Riverfront Lot, Melbourne Beach",
          // 2026-11-23) add the MLS# so two such lots never share a title.
          const titleAddress =
            /^\d/.test(listing.address) || !listing.mlsNumber ? listing.address : `${listing.address} (MLS# ${listing.mlsNumber})`;
          const title =
                    listing.status === 'Sold'
                      ? `Sold: ${titleAddress} | ${formatPrice(listing.closePrice ?? listing.price)} — Brevard Coastal Homes`
                      : listing.status === 'Pending' || listing.statusLabel === 'Contingent'
                        ? `${listing.statusLabel === 'Contingent' ? 'Contingent' : 'Pending'}: ${titleAddress} | ${formatPrice(listing.price)} — Brevard Coastal Homes`
                        : `${titleAddress} | ${formatPrice(listing.price)} — Brevard Coastal Homes`;
          const description = buildListingMetaDescription(listing, typeLabel);
          // Link previews (2026-10-04, per Ryan): a listing link texted or
          // emailed to a buyer showed the site-wide hero photo from
          // app/layout.js. Each listing now sets its own openGraph/twitter
          // card with its first MLS photo, so iMessage/email/Facebook show
          // the actual home. Next.js replaces the whole openGraph object
          // when a page sets one, so siteName/type are repeated here.
          const photo = listing.photos && listing.photos[0];
          const previewImages = [photo
            ? { url: photo, alt: `${listing.address}, ${listing.city.name}, FL` }
            : { url: '/hero/brevard-hero-no-ship.jpg', width: 1200, height: 630, alt: 'Brevard Coastal Homes' }];
          return {
                  title,
                  description,
                  alternates: { canonical: `/listings/${id}` },
                  openGraph: {
                    type: 'website',
                    siteName: 'Brevard Coastal Homes',
                    url: `/listings/${id}`,
                    title,
                    description,
                    images: previewImages,
                  },
                  twitter: {
                    card: 'summary_large_image',
                    title,
                    description,
                    images: previewImages.map((image) => image.url),
                  },
          };
    } catch {
          return {};
    }
}

// "Email me similar homes" on Pending/Sold listings (2026-10-18, per Ryan):
// a listing alert for the same town and property type, about 20% either
// side of the price, with at least as many bedrooms (lib/similarHomes.js).
function similarHomesAlert(listing) {
  const band = similarHomesBand(listing);
  if (!band || !listing.city?.slug) return null;
  const filter = { city: listing.city.slug, ...band.filter };
  return { filter, label: `${band.bedsLabel}${listing.city.name} ${band.noun}, ${shortPrice(band.priceMin)}–${shortPrice(band.priceMax)}` };
}

export default async function ListingDetailPage({ params }) {
    // Next.js 15 upgrade (2026-09-03) — see generateMetadata's identical
  // comment above.
  const { id } = await params;
    let listing;
    let jsonLd;
    try {
          ({ listing, jsonLd } = await api.getListing(id));
    } catch (err) {
          // Only a real "not found" from the API is a 404; a timeout or server
          // hiccup throws so the page errors (and Google retries) instead of
          // being recorded as a missing page.
          if ([403, 404, 410].includes(err?.status)) notFound();
          throw err;
    }

  // Community page + breadcrumb trail + "More Homes in …" (2026-10-29,
  // per Ryan). Lookups that fail just leave those parts out.
  let neighborhoods = [];
  let cities = [];
  try {
    [{ neighborhoods = [] }, { cities = [] }] = await Promise.all([api.getNeighborhoods(), api.getCities()]);
  } catch {}
  const community = listingCommunity(listing, neighborhoods);
  const cityArea = listingCityArea(listing);
  const crumbCitySlug = community?.citySlug || cityArea?.slug;
  // New listings like this one (2026-12-03, per Ryan): a signup-box signup
  // also starts alerts for similar homes in this community or town, the same
  // alert the /alerts/similar page creates.
  const similarBand = similarHomesBand(listing);
  const similarArea = community || cityArea;
  const similarAlert =
    similarBand && similarArea
      ? {
          label: `${similarBand.bedsLabel}${similarArea.name} ${similarBand.noun}, ${shortPrice(similarBand.priceMin)}–${shortPrice(similarBand.priceMax)}`,
          pagePath: similarArea.path,
          filter: { ...similarArea.filter, ...similarBand.filter },
          areaName: similarArea.name,
        }
      : null;
  const crumbCity = cities.find((c) => c.slug === crumbCitySlug);
  // "Get alerts for new listings & price drops in <place>" under the info
  // sheet link (2026-12-10, per Ryan: use the empty space there). It opens the
  // place's own page at its signup box: the condo building's page, else the
  // neighborhood's, else the town's Homes or Condos page (not for land).
  const condoBuilding =
    listing.propertyType === 'Condo' && listing.subdivision && listing.city?.slug
      ? (CONDO_BUILDINGS[listing.city.slug] || []).find(
          (b) => !b.href && b.match && b.match.some((m) => listing.subdivision.toLowerCase().includes(m.toLowerCase()))
        )
      : null;
  const areaAlert = condoBuilding
    ? { name: condoBuilding.name, href: `${condoBuildingHref(listing.city.slug, condoBuilding)}#listing-alerts` }
    : community
      ? { name: community.name, href: `${community.path}#listing-alerts` }
      : cityArea && cities.some((c) => c.slug === cityArea.slug) && (listing.propertyType === 'Condo' || listing.propertyType === 'Home')
        ? { name: cityArea.name, href: `/${cityArea.slug}/${PROPERTY_TYPE_TO_SLUG[listing.propertyType]}#listing-alerts` }
        : null;
  const breadcrumbs = [
    { name: 'Home', href: '/' },
    ...(crumbCity ? [{ name: crumbCity.name, href: `/${crumbCity.slug}` }] : []),
    ...(community ? [{ name: community.name, href: community.path }] : []),
    { name: listing.address.split(',')[0] },
  ];
  let moreArea = null;
  let moreHomes = [];
  for (const area of [community, cityArea]) {
    // A community on a hidden city (Cocoa Village) still gets its own homes.
    if (!area || (area !== community && !cities.some((c) => c.slug === area.citySlug))) continue;
    try {
      const data = await api.getListings({ ...area.filter, pageSize: 40 });
      moreHomes = pickMoreHomes(listing, data.results || []);
    } catch {
      moreHomes = [];
    }
    if (moreHomes.length) {
      moreArea = area;
      break;
    }
  }

  const keyFeatures = keyFeatureLabels(listing);
  const photos = listing.photos && listing.photos.length ? listing.photos : [];
    const isLand = listing.propertyType === 'Land';
    // Phones: beds, baths and size on the status line under the address, so
    // they are on the first screen with the price (2026-12-09).
    const quickFacts = (isLand
      ? [listing.acreage != null ? `${listing.acreage} acres` : null]
      : [
          listing.beds != null ? `${listing.beds} bd` : null,
          listing.baths != null ? `${listing.baths} ba` : null,
          listing.sqft ? `${listing.sqft.toLocaleString()} sqft` : null,
        ]).filter(Boolean).join(' · ');
    // Per Ryan (2026-08-14): on condo/townhome listings, the Assoc Fee /
  // Assoc Fee Freq stats are more useful than the redundant "Type: Condos/
  // Townhomes" tile (the page heading and URL already say it's a condo
  // page), so they replace it in that slot. Falls back to showing Type as
  // before whenever a condo listing has neither value set (e.g. not yet
  // synced/populated by the MLS feed), so the stat row never renders an
  // empty gap.
  const isCondo = listing.propertyType === 'Condo';
    const hasAssocFeeData = listing.assocFee != null || Boolean(listing.assocFeeFrequency);
    const showAssocFeeStats = isCondo && hasAssocFeeData;

  // Schools (2026-09-14, per Ryan) — the combined Elem/Middle/High tile
  // below only renders when at least one of the three is actually set,
  // same "don't render an empty gap" convention as every other conditional
  // StatItem on this page.
  const hasSchoolData = Boolean(listing.elementarySchool || listing.middleSchool || listing.highSchool);

  // MLS full-bath/half-bath counts aren't stored separately — `baths` is a
  // single value like 4.5 (4 full + 1 half), which is how MLS feeds
  // typically report it. Split it back out for the design's separate
  // "FULL BATHS" / "PARTIAL BATHS" stat tiles.
  const fullBaths = listing.baths != null ? Math.floor(listing.baths) : null;
    const partialBaths = listing.baths != null ? Math.round(listing.baths - Math.floor(listing.baths)) : null;

  // Design shows the address on two lines ("street" / "city, state zip");
  // this project's `address` field is one string (e.g. "154 Shorebreak
  // Lane, Melbourne Beach, FL 32951"), so split on the first comma.
  // Both lines bolded (fontWeight 400 -> 700) 2026-09-14 per Ryan: "put the
  // addresses in Bold too" (asked alongside the Schools tile readability fix
  // below).
  const [streetLine, ...restOfAddress] = listing.address.split(',');
    const cityStateZip = restOfAddress.join(',').trim();

  const mapCenter = listing.latitude != null && listing.longitude != null ? { lat: listing.latitude, lng: listing.longitude } : null;

  // Price reduction indicator (2026-09-23, per Ryan: "the website shows
  // price changes on the neighborhood & city pages but not on the
  // individual listing pages... can you add that"). Mirrors
  // components/ListingCard.js's priceReduction exactly — same field
  // (listing.originalListPrice vs listing.price), same red (not Zillow's
  // green/down-is-good convention) down-arrow treatment, just placed next
  // to the larger price display used on this page instead of the card's.
  const priceReduction =
    listing.originalListPrice != null && listing.originalListPrice > listing.price
      ? listing.originalListPrice - listing.price
      : null;

  return (
        <>
  {/* Two-column split for the property detail layout, widened 1.25in
              (120px) toward the LEFT (photos/details) at the RIGHT (scheduling/
              contact panel)'s expense, per Ryan (2026-08-10, bumped up from an
              initial 1in/96px per a follow-up request). Plain CSS Grid instead
              of flexbox: flexbox's percentage flex-basis doesn't account for
              `gap`, and the contact panel's date-picker grid has enough
              intrinsic min-content width to force an unwanted wrap once its
              basis is trimmed. Grid's `fr` unit *does* auto-subtract gap
              (confirmed: 1fr 1fr with a 24px gap splits evenly, no overflow),
              but mixing fr with px inside calc() (`calc(1fr + 120px)`) turned
              out to be broken in this browser (both tracks rendered at 100%
              width) — verified locally with Playwright before relying on it.
              So the 120px shift is done with percentages instead, with the
              24px gap manually pre-subtracted (12px off each side) since,
              unlike fr, percentage tracks do NOT auto-subtract gap (also
              confirmed via the same test — a naive `calc(50% + 120px)` /
              `calc(50% - 120px)` pair would overflow the container by exactly
              the gap width). Below 1050px this collapses to one column — same
              stacking behavior as the previous grid's auto-fit/minmax, just
              re-expressed as an explicit breakpoint since minmax() can't do
              an asymmetric split. 1050px (bumped up from 1000px along with the
              96px→120px change) is where the narrower RIGHT column stays at
              least ~340px right up to the breakpoint — verified with
              Playwright at a range of widths so the contact panel's date-grid
              doesn't get uncomfortably squeezed just before the layout flips
              to single-column. */}
          <style>{`
                  .listing-detail-grid {
                            display: grid;
                                      grid-template-columns: minmax(0, 1fr);
                                                gap: 24px;
                                                          max-width: 1500px;
                                                                    margin: 0 auto;
                                                                              padding: 24px clamp(16px, 4vw, 56px) 88px;
                                                                                        align-items: start;
                                                                                                }
                                                                                                        @media (min-width: 1050px) {
                                                                                                                  .listing-detail-grid {
                                                                                                                              grid-template-columns: calc(50% + 108px) calc(50% - 132px);
                                                                                                                                        }
                                                                                                                                                }
                                                                                                                                                      `}</style>
      <div className="listing-detail-grid">
{jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumbs, SITE_URL)) }} />

{/* LEFT: photos, header, stats, description, map */}
        <div>
          {/* Computers: price and size beside the breadcrumbs so they are on
              the first screen above the photo (2026-12-09). Hidden on phones,
              which show them on the status line. */}
          <div className="listing-topline">
            <ListingBreadcrumbs items={breadcrumbs} />
            <div className="listing-topline__summary">
              {listing.status === 'Sold' && listing.closePrice != null ? `Sold ${formatPrice(listing.closePrice)}` : formatPrice(listing.price)}
              {quickFacts && <span className="listing-topline__facts"> · {quickFacts}</span>}
            </div>
          </div>
          {/* Open house times from the MLS (2026-10-18, per Ryan). */}
          {listing.status === 'Active' && (
            <OpenHouseBanner
              openHouses={listing.openHouses}
              cityPage={
                OPEN_HOUSE_CITIES[listing.city?.slug]
                  ? { name: OPEN_HOUSE_CITIES[listing.city.slug].name, href: openHousePath(listing.city.slug) }
                  : null
              }
            />
          )}
                    <div style={{ position: 'relative' }}>
            <PropertyGallery photos={photos} address={listing.address} alt={listingPhotoAlt(listing)} tourButton={listing.status !== 'Pending' && listing.status !== 'Sold'} virtualTourUrl={listing.virtualTourUrl} />
            {/* Pending/Sold banner on the photo (2026-10-04, per Ryan) — sold
                homes stay on the site for 30 days with the close date shown. */}
            {(listing.status === 'Sold' || listing.status === 'Pending' || listing.statusLabel === 'Contingent') && (
              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  left: 14,
                  padding: '8px 16px',
                  borderRadius: 16,
                  textAlign: 'center',
                  background:
                    listing.status === 'Sold' ? '#b42318' : listing.statusLabel === 'Contingent' ? '#d97706' : 'var(--color-gold)',
                  color: '#fff',
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: 0.5,
                  boxShadow: '0 1px 6px rgba(0,0,0,0.3)',
                  pointerEvents: 'none',
                }}
              >
                {listing.status === 'Sold'
                  ? `SOLD${formatSoldDate(listing.closeDate) ? ` ${formatSoldDate(listing.closeDate)}` : ''}`
                  : listing.statusLabel === 'Contingent'
                    ? 'CONTINGENT'
                    : 'PENDING'}
                {/* Sold price under the SOLD wording (2026-10-04, per Ryan —
                    Space Coast MLS allows IDX sites to show sold data). */}
                {listing.status === 'Sold' && listing.closePrice != null && (
                  <div style={{ fontSize: 17, letterSpacing: 0.2, marginTop: 2 }}>{formatPrice(listing.closePrice)}</div>
                )}
              </div>
            )}
            {/* Share icon and bell left of the heart (2026-10-29, per Ryan). */}
            <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 8 }}>
              <ShareHomeButton listingId={listing.id} address={listing.address} size={44} />
              {/* Price-drop bell, same as the listing cards (2026-10-29, per Ryan) — not on sold or off-market homes. */}
              {(listing.status === 'Active' || listing.status === 'Pending') && <CardAlertButton listing={listing} large similarAlert={similarAlert} />}
              <FavoriteButton
                listingId={listing.id}
                initialFavorited={listing.isFavorited}
                size={44}
                address={listing.address}
                status={listing.statusLabel === 'Contingent' ? 'Contingent' : listing.status}
              />
          </div>
          </div>

          {/* Phones (2026-12-08, per Ryan): the price comes right under the
              address, before the alert/info-sheet links and question buttons
              (.listing-head CSS reorders; computers unchanged). */}
          <div className="listing-head" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginTop: 20 }}>
            <div className="listing-head__left">
              <div className="listing-head__address">
                        {/* H1 (2026-09-25, SEO audit finding: none of the 21 listing
                            pages checked had an H1 — the address was rendered as two
                            plain, unstyled-semantically <div>s that only LOOKED like a
                            heading). The street address is the page's natural H1: it's
                            the one piece of text that's both unique per page and matches
                            what a searcher is actually looking for. Kept the exact same
                            visual treatment (font, size, weight, color, two-line stack)
                            by using a <br /> between the two address lines inside a
                            single <h1> instead of two separate <div>s, and reset the
                            browser's default h1 margin to 0 so this doesn't shift the
                            layout below it (the outer flex container's own `gap`/
                            `marginTop` already provide all the spacing this needs). The
                            status badge ("ACTIVE" etc.) intentionally stays OUTSIDE the
                            h1 as its own element — it's a status indicator, not part of
                            the page's heading. */}
                        <h1 style={{ margin: 0, fontFamily: 'Poppins, sans-serif', fontSize: 'clamp(18px, 3vw, 22px)', fontWeight: 700, color: 'var(--color-ink)' }}>
{streetLine}
{cityStateZip && (<><br />{cityStateZip}</>)}
</h1>
              <div style={{ fontSize: 12, letterSpacing: 0.8, fontWeight: 600, marginTop: 8, color: STATUS_COLOR[listing.statusLabel] || STATUS_COLOR[listing.status] || 'var(--color-muted)' }}>
{listing.status === 'Sold' && formatSoldDate(listing.closeDate)
  ? `SOLD ${formatSoldDate(listing.closeDate)}`
  : (listing.statusLabel || listing.status)?.toUpperCase()}
{quickFacts && <span className="listing-quick-facts"> · {quickFacts}</span>}
</div>
              </div>
              <div className="listing-head__extras">
              {/* Price-drop/status alerts for this one home (2026-10-10, per
                  Ryan) — not for sold or off-market homes. Under the address
                  since 2026-10-12 (per Ryan: the price side was too busy). */}
              {(listing.status === 'Active' || listing.status === 'Pending') && (
                <HomeAlertSignup listingId={listing.id} status={listing.statusLabel === 'Contingent' ? 'Contingent' : listing.status} />
              )}
              {/* The property info sheet by email (2026-10-18, per Ryan). */}
              {(listing.status === 'Active' || listing.status === 'Pending') && <InfoSheetRequest listingId={listing.id} />}
              {(listing.status === 'Active' || listing.status === 'Pending') && areaAlert && (
                <div className="home-alert">
                  <Link href={areaAlert.href} className="home-alert__toggle area-alert-link">
                    <span aria-hidden="true">🏘️</span> Get alerts for new listings &amp; price drops in {areaAlert.name}
                  </Link>
                </div>
              )}
              {/* Sold homes were a dead end (2026-12-10, per Ryan): point
                  visitors to the same place's #listing-alerts signup box. */}
              {listing.status === 'Sold' && areaAlert && (
                <div className="home-alert">
                  <Link href={areaAlert.href} className="home-alert__toggle area-alert-link">
                    <span aria-hidden="true">🏘️</span> This one&apos;s sold — get alerts when a similar {listing.propertyType === 'Condo' ? 'condo' : listing.propertyType === 'Land' ? 'homesite' : 'home'} in {areaAlert.name} comes up
                  </Link>
                </div>
              )}
              {/* Ready-made questions (2026-10-18, per Ryan). Phones only here;
                  computers show them under the price (2026-12-10, below). */}
              {listing.status === 'Active' && (
                <ListingQuestionButtons address={listing.address} mlsNumber={listing.mlsNumber} className="listing-questions--left" />
              )}
              </div>
  </div>
            <div className="listing-price-col" style={{ textAlign: 'right' }}>
              <div className="listing-price-row" style={{ display: 'flex', alignItems: 'baseline', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                {/* Sold price in the same red as the SOLD date and photo badge
                    (2026-10-08, per Ryan); "Listed at" stays gray. */}
                <span
                  style={{
                    fontSize: 'clamp(18px, 3vw, 22px)',
                    fontWeight: 600,
                    color: listing.status === 'Sold' && listing.closePrice != null ? STATUS_COLOR.Sold : 'var(--color-ink)',
                  }}
                >
                  {listing.status === 'Sold' && listing.closePrice != null
                    ? `Sold ${formatPrice(listing.closePrice)}`
                    : formatPrice(listing.price)}
                </span>
                {listing.status === 'Sold' && listing.closePrice != null && (
                  <span style={{ fontSize: 14, color: 'var(--color-muted)' }}>Listed at {formatPrice(listing.price)}</span>
                )}
                {priceReduction != null && listing.status !== 'Sold' && (
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-error)' }}>
                    <span style={{ fontSize: 18, verticalAlign: -2 }}>↓</span> {formatPrice(priceReduction)}
                  </span>
                )}
              </div>
              {/* Days on Market under the price (2026-10-25, per Ryan) — same
                  CDOM number and wording as the listing cards' badge. */}
              {listing.daysOnMarket != null && listing.status !== 'Sold' && (
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-muted-dark)', marginTop: 4 }}>
                  {listing.daysOnMarket} {listing.daysOnMarket === 1 ? 'Day' : 'Days'} on Market
                </div>
              )}
              {listing.status !== 'Sold' && <PriceHistory listingId={listing.id} />}
              {/* Estimated monthly payment (2026-10-11, per Ryan) — opens the
                  full calculator, pre-filled with this home. Not for land or
                  sold homes. */}
              {(listing.status === 'Active' || listing.status === 'Pending') && !isLand && listing.price > 0 && (
                <MortgageCalculator
                  compact
                  price={listing.price}
                  kind={homeKind(listing.propertyType, listing.yearBuilt)}
                  hoaMonth={hoaMonthlyTotal(listing) || monthlyHoa(listing.assocFee, listing.assocFeeFrequency)}
                />
              )}
              {/* Computers (2026-12-10, per Ryan): the questions sit under the
                  price and payment, filling the empty space there and making the
                  left column (and the page) shorter. Phones keep them under the
                  alert links (.listing-questions--left). */}
              {listing.status === 'Active' && (
                <ListingQuestionButtons address={listing.address} mlsNumber={listing.mlsNumber} className="listing-questions--right" />
              )}
              {/* Seller lead on sold homes (2026-10-18, per Ryan): people
                  looking at a sale are often neighbors checking prices. */}
              {listing.status === 'Sold' && !isLand && (
                <div style={{ marginTop: 10, fontSize: 14 }}>
                  <span style={{ color: 'var(--color-muted-dark)' }}>Own a home nearby? </span>
                  <Link href="/looking-to-sell" style={{ fontWeight: 600, color: 'var(--color-gold-text)' }}>
                    Get your free home value →
                  </Link>
                </div>
              )}
  </div>
  </div>

          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', padding: '22px 0', borderBottom: '1px solid var(--color-border-light)' }}>
{isLand ? (
                <>
{listing.acreage != null && <StatItem value={listing.acreage} label="Acres" />}
{listing.zoning && <StatItem value={listing.zoning} label="Zoning" big />}
  </>
            ) : (
                            <>
              {listing.beds != null && <StatItem value={listing.beds} label="Beds" />}
            {fullBaths != null && <StatItem value={fullBaths} label="Full Baths" />}
             {partialBaths != null && <StatItem value={partialBaths} label="Partial Baths" />}
              </>
                          )}
             {showAssocFeeStats ? (
                             <>
               {listing.assocFee != null && <StatItem value={formatPrice(listing.assocFee)} label="Assoc Fee" big />}
               {listing.assocFeeFrequency && <StatItem value={listing.assocFeeFrequency} label="Assoc Fee Freq" big />}
               {listing.assocFee2 > 0 && (
                 <StatItem value={formatPrice(listing.assocFee2)} label={`2nd Assoc Fee${listing.assocFee2Frequency ? ` (${listing.assocFee2Frequency})` : ''}`} big />
               )}
               {listing.assocFee2 > 0 && hoaMonthlyTotal(listing) && (
                 <StatItem value={`${formatPrice(hoaMonthlyTotal(listing))}/mo`} label="Total HOA" big />
               )}
               </>
                           ) : (
                             <StatItem value={PROPERTY_TYPE_LABEL[listing.propertyType] || listing.propertyType} label="Type" big />
                           )}
             {!isLand && listing.sqft != null && <StatItem value={listing.sqft.toLocaleString()} label="Sq.Ft." />}
            {/* List Price/SqFt (2026-09-14, per Ryan: "pull the information
                              from the Space Coast MLS & add in the following categories:
                              List Price/SqFt: & Lot Size Acres: ..."). Placed right after
                              Sq.Ft. since it's derived from it. Computed server-side from
                              price/sqft rather than read as its own MLS field — see the
                              backend's listings.controller.js serializeListing comment.
                              Land-gated same as Sq.Ft. itself (Land has no sqft to divide
                              by, so the backend already sends null there).
                              isPricePerSqftPlausible() (2026-09-20, per Ryan flagging a
                              Harbor Island Beach Club condo, MLS #1073180, showing
                              $299,750/SqFt off a bad sqft=4 sync) guards this the same way
                              on the listing cards (components/ListingCard.js) — see its
                              comment in lib/constants.js for the bounds and reasoning. The
                              plain Sq.Ft. stat just above is left untouched either way —
                              only this derived figure gets hidden when it's implausible. */}
            {/* Sold homes show Sold Price/SqFt instead (2026-10-04, per Ryan). */}
            {!isLand && soldPricePerSqft(listing) != null ? (
                            <StatItem value={`${formatPrice(soldPricePerSqft(listing))}/SqFt`} label="Sold Price/SqFt" color={STATUS_COLOR.Sold} />
                          ) : !isLand && listing.status !== 'Sold' && isPricePerSqftPlausible(listing) && (
                            <StatItem value={`${formatPrice(listing.listPricePerSqft)}/SqFt`} label="List Price/SqFt" />
                          )}
            {/* "Year Built" (2026-08-26, per Ryan, referencing a Space Coast
                              MLS listing screenshot showing "Year Built: 1995"). Homes and
                              Condos only (Land has no structure) — see backend's
                              schema.sql comment on listings.year_built. Omitted when the
                              MLS hasn't populated it. */}
            {!isLand && listing.yearBuilt != null && <StatItem value={listing.yearBuilt} label="Year Built" />}
            {/* Lot Size Acres (2026-09-14, per Ryan — same request as List
                              Price/SqFt above). Home/Condo only: Land already shows its
                              own "Acres" stat above (listing.acreage) as its primary size
                              — this is a separate backend field (listing.lotSizeAcres) so
                              that Land-only stat's meaning/usage elsewhere (see
                              schemaOrg.service.js's floorSize) isn't disturbed. */}
            {!isLand && listing.lotSizeAcres != null && <StatItem value={listing.lotSizeAcres} label="Lot Size Acres" />}
            {/* Rental Restrictions, placed immediately after Sq.Ft. per Ryan
                              (2026-08-10) — e.g. "1 Week", "3 Months, No Lease 1st Year".
                              Sourced from the MLS feed's CustomFields (see
                              mapRentalRestrictions() in the backend's
                              listingMapper.service.js); null/omitted when not set. */}
            {listing.rentalRestrictions && <StatItem value={listing.rentalRestrictions} label="Rental Restrictions" />}
            {/* mlsNumber is the public MLS# (e.g. "1075392") — fixed 2026-08-10
                              per Ryan (was previously showing mlsId, Spark's internal
                              ListingKey, by mistake — see backend's schema.sql comment). */}
            {listing.mlsNumber && <StatItem value={listing.mlsNumber} label="MLS #" />}
            {/* Schools (2026-09-14, per Ryan: "put Elem School: Middle
                              School: High School: as one category and place the 3 of the
                              them in a list from top to bottom") — deliberately ONE
                              combined tile (not three separate StatItems) per Ryan's
                              explicit "as one category" instruction, listing whichever of
                              the three the MLS actually populated; the tile itself is
                              omitted only when none of the three are set. */}
            {hasSchoolData && (
                            <SchoolsStatItem elementary={listing.elementarySchool} middle={listing.middleSchool} high={listing.highSchool} />
            )}
</div>

{/* Key Features row (2026-10-29, per Ryan) — lib/keyFeatures.js. It
    names the water frontage itself, so the plain waterfront line below
    only shows when the row doesn't. */}
{keyFeatures.length > 0 && (
            <div className="key-features">
              <div className="key-features__label">Key Features</div>
              <ul>
                {keyFeatures.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}

{listing.waterfront && listing.waterfront !== 'None' && !keyFeatures.some((f) => /front$/i.test(f)) && (
              <p style={{ fontSize: 13, color: 'var(--color-success)', fontWeight: 600, marginTop: 16 }}>{listing.waterfront}</p>
          )}

{listing.description && <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--color-muted-dark)', marginTop: 20 }}>{listing.description}</p>}

          <div style={{ marginTop: 32 }}>
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>Location</h2>
{/* Height bumped 320 -> 440 (2026-08-16, per Ryan): the popup
                  that opens on hovering this page's single self-pin was
                  getting clipped to a tiny internal scrollbar (see the
                  domready fix in ListingMap.js) because 320px didn't leave
                  Google's InfoWindow autopan enough room above the pin to
                  fit the full price/address/stats content. A taller map
                  gives autopan the room it needs so the popup renders in
                  full without scrolling, matching the taller (and
                  scroll-free) maps on the city/neighborhood results pages. */}
            <ListingMap center={mapCenter} listings={[listing]} height={440} zoom={15} />
              </div>
{/* What clients say (2026-12-10; moved under the map 2026-12-11, per Ryan:
    it looked out of place between the description and the map). */}
{listing.status !== 'Sold' && <ReviewStrip picks={['vanessa', 'chris']} />}
              </div>

{/* RIGHT: contact panel (Call/Text + Make an Offer + Ask a Question + inline Request Showing).
              listingAddress auto-fills the "Address of Property" field in
              both the Make an Offer modal and the Request Showing form
              below (per Ryan, 2026-08-17) — still editable, not read-only. */}
        {/* Starter text for the phone Call / Text bar (MobileContactBar.js). */}
        {/* Email prompt on a visitor's third listing (2026-10-13) — ListingEmailPrompt.js. */}
        {/* Rendered on every listing so sold homes count toward the 3 views;
            it only ever shows on Active / Pending homes. */}
        <ListingEmailPrompt
          similarAlert={similarAlert}
          listingId={listing.id}
          address={listing.address}
          status={listing.statusLabel === 'Contingent' ? 'Contingent' : listing.status}
        />
        <ContactBarMessage
          message={`Hi Ryan, I'm interested in ${listing.address}${listing.mlsNumber ? ` (MLS# ${listing.mlsNumber})` : ''}.${listing.status === 'Active' ? ' Is it still available?' : ''}`}
        />
        <PropertyContactPanel
          listingId={listing.id}
          listingAddress={listing.address}
          status={listing.statusLabel === 'Contingent' ? 'Contingent' : listing.status}
          similarHomes={similarHomesAlert(listing)}
        />
        <MoreHomesNearby area={moreArea} homes={moreHomes} />
          </div>
          </>
  );
}

function StatItem({ value, label, big, color }) {
    return (
          <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: big ? 18 : 22, fontWeight: 700, color: color || 'var(--color-ink)' }}>{value}</div>
      <div style={{ fontSize: 11, letterSpacing: 0.5, color: 'var(--color-muted-light)', textTransform: 'uppercase' }}>{label}</div>
  </div>
  );
}

// Schools (2026-09-14, per Ryan: "put Elem School: Middle School: High
// School: as one category and place the 3 of the them in a list from top to
// bottom"). Unlike the other stat tiles (one big value + one label below),
// this is one tile holding a 3-row "Label: Value" list — left-aligned
// (centering each line independently, like StatItem does, would look
// lopsided across three different-length school names) but sized/colored to
// still read as part of the same stat row. A row whose school wasn't
// populated by the MLS shows "—" rather than being dropped, so the tile's
// three-line shape stays stable — hasSchoolData (see this file's main
// component) already keeps the whole tile from rendering at all when none
// of the three are set.
//
// Font size bumped 13px/1.6 line-height -> 16px/1.8 (2026-09-14, per Ryan:
// "make this section larger. It is hard to read") — the original size was
// noticeably smaller than the page's own body copy (15px), which is what
// made it feel cramped next to the bold 22px value/11px label styling of
// the other stat tiles.
function SchoolsStatItem({ elementary, middle, high }) {
    const rows = [
          // Cape View closed after 2025-26 and merged into Roosevelt; the MLS
          // still lists it (2026-12-28).
          ['Elem School', /^cape ?view/i.test(elementary || '') ? 'Roosevelt (formerly Cape View)' : elementary],
          ['Middle School', middle],
          ['High School', high],
        ];
    return (
          <div style={{ textAlign: 'left' }}>
{rows.map(([label, value]) => (
          <div key={label} style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--color-ink)' }}>
          <span style={{ fontWeight: 700 }}>{label}:</span> <span style={{ fontWeight: 400 }}>{value || '—'}</span>
          </div>
                ))}
</div>
  );
}
