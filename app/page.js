import Image from 'next/image';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import TownsCompared from '@/components/TownsCompared';
import Link from 'next/link';
import ReviewStrip from '@/components/ReviewStrip';
import { preload } from 'react-dom';
import * as api from '@/lib/api';
import { PROPERTY_TYPE_TO_SLUG, agentSchemaFields, areasServedSchema, placePhotoUrl } from '@/lib/constants';
import SearchBar from '@/components/SearchBar';
import { withSocialPreview } from '@/lib/socialPreview';

// Title shortened 2026-09-11 (SEO audit finding: the previous 75-character
// title got truncated by Google around the ~60-char mark, per Google's
// documented SERP title-pixel-width behavior) — trimmed the redundant ", FL"
// (Brevard County only exists in Florida) to land at 56 characters, keeping
// the leading brand name and the primary "Homes & Condos" keyword phrase
// intact. Added a homepage canonical for the same reason every other
// backend-driven page already sets `alternates.canonical` — without one,
// Google is left to guess the canonical URL among any tracking-param or
// trailing-slash variants that get linked to or crawled.
export const metadata = withSocialPreview({
  title: 'Brevard Coastal Homes | Homes & Condos in Brevard County',
  description:
    // "Viera East" -> "Viera" (2026-09-24, per Ryan: "Lets do Viera then
    // instead of viera east") — see lib/constants.js's VIERA_LAT_MIN/etc.
    // comment for the full SEO reasoning behind the reversal.
    //
    // Trimmed "and every coastal city and neighborhood" -> "and every
    // coastal city" (2026-09-24, found during a full redo of the SEO audit)
    // — this string was 163 characters, over the ~160 char meta description
    // best practice, and had never been touched by the earlier
    // buildListingCountPrefix/buildNeighborhoodListingCountPrefix trimming
    // work since those only cover dynamically-generated city/neighborhood
    // descriptions, not this static homepage one. "and neighborhood" was
    // redundant with "city" here anyway (neighborhoods are covered via the
    // per-city/neighborhood pages, not implied by this summary line).
    'Search homes, condos, and land for sale across Cocoa Beach, Melbourne Beach, Satellite Beach, Viera, and every coastal city in Brevard County, FL.',
  alternates: { canonical: '/' },
});

// Per-city crop overrides for PlaceCard's cover photo, for source photos
// whose focal point a center crop would cut off. Empty since 2026-10-12:
// Cocoa Beach's tall pier-sign photo (which needed 'top') was replaced, per
// Ryan, by an aerial of the pier, beach and condos, pre-cropped to 4:3.
const CITY_IMAGE_POSITION = {};

// City-level thumbnail override (2026-09-10, per Ryan: "Replace the viera
// west picture with this one under search by city" — a stadium photo for
// the Viera West CITY card specifically). The backend's `viera-west` city
// row and its `viera-builders-communities-viera-west` neighborhood row
// happen to share the exact same thumbnail filename
// (viera-builders-west.jpg) — that file was JUST changed (same day, per
// Ryan) to his Viera entrance-sign photo for the NEIGHBORHOOD card, so
// overwriting that shared file again here would silently undo that fix.
// Asked Ryan directly (AskUserQuestion) and confirmed: keep the
// neighborhood card on the Viera sign photo, give the city card its own
// separate file instead of sharing one. viera-west-city.jpg is a new,
// dedicated static asset — not something the backend sends — so this
// override map is the only thing pointing PlaceCard at it; no backend
// change needed. If a future thumbnail rename ever consolidates these
// two rows onto different filenames upstream, this override stops being
// necessary but stays harmless (falls back to whatever the backend sends
// for any other city).
// Viera East (2026-09-15, per Ryan: "Can you replace the Viera east
// picture on the home page with this one" — a night photo of the actual
// "Viera East" monument entrance sign, same style of real-world signage
// photo he's used for the other Viera-related cards above). The backend's
// `viera` city row (display name "Viera East" at the time — see
// app/neighborhoods/[slug]/page.js's ARIPEKA_H1 comment on the original
// Viera -> "Viera East" rename) pointed its thumbnail at viera.avif;
// rather than overwrite that file directly (its extension implies the
// backend expects real AVIF-encoded bytes there, and there's no way from
// this frontend-only session to confirm nothing else upstream also reads
// that exact filename), this followed the same safer pattern as the
// viera-west override just above: a new dedicated static file
// (viera-east-sign.jpg, not something the backend sends) plus an override
// entry here, so PlaceCard uses it for this one card without touching the
// backend-controlled file at all. Source photo was a tall portrait
// (1024x1536) — cropped to a 1024x768 (4:3) landscape framing centered on
// the sign face (the "V" logo mark plus "VIERA"/"EAST" text) to match
// PlaceCard's fixed 4:3 tile (.place-card-photo's padding-top: 75% in
// globals.css), so the default center objectPosition shows the full sign
// with no further CITY_IMAGE_POSITION override needed, and re-exported as
// a ~115KB JPEG (in line with this folder's other photos) rather than
// keeping the multi-MB source.
//
// Follow-up (2026-09-24, per Ryan, same request as the "Viera East" ->
// "Viera" rename above): Ryan sent a new night photo of the monument sign
// — now reading just "VIERA" (no "EAST" line) — to match. Same tall
// portrait source (1024x1536), same crop treatment (1024x768 landscape
// centered on the "V" logo + "VIERA" text).
//
// First attempt saved this as its own new file (viera-sign.jpg), following
// this file's usual "new dedicated file per photo swap" pattern — but that
// new file 404'd on the live site well after the rest of the same deploy
// (the "Viera" text changes) had already gone live, while the existing
// viera-east-sign.jpg kept loading fine throughout. Whatever Hostinger's
// deploy pipeline does to sync new files under public/ appears to lag (or
// not run) independently of the Next.js app rebuild itself; overwriting an
// already-served path doesn't depend on that step. Per Ryan ("You can
// change it to whatever loads the easiest"): reused viera-east-sign.jpg's
// existing, already-working path instead — its bytes are now this new
// "VIERA" (no "EAST") photo. viera-sign.jpg is still sitting in the repo,
// unreferenced and harmless, rather than deleted (this session's
// established file-upload flow only adds/replaces, doesn't delete).
const CITY_THUMBNAIL_OVERRIDE = {
  'viera-west': 'viera-west-city.jpg',
  // Golden-hour city photo set (2026-10-12, per Ryan): new photos saved
  // over the existing filenames (new files under public/ have lagged on
  // Hostinger, see above), and ?v= gives each a new address so the image
  // cache (minimumCacheTTL, a day) and browsers can't keep serving the old
  // photo. Bump the number on the next swap of a file. Merritt Island and
  // Viera West keep their photos.
  viera: 'viera-east-sign.jpg?v=7',
  'cocoa-beach': 'cocoa-beach-pier.jpg?v=7',
  indialantic: 'indialantic.jpg?v=7',
  'indian-harbour-beach': 'indian-harbour-beach.jpg?v=7',
  melbourne: 'melbourne.jpg?v=7',
  'melbourne-beach': 'melbourne-beach.jpg?v=7',
  rockledge: 'rockledge.jpg?v=7',
  'satellite-beach': 'satellite-beach.jpg?v=7',
};

// Homepage "Search By Neighborhood" display order (2026-09-07, per Ryan:
// swap Harbor Island Beach Club <-> Summer Lakes, and Lansing Island <->
// Suntree from the backend's default row order). There's no admin UI or
// established deploy path from this session for reordering the backend's
// neighborhoods table, so this reorders the API response purely for
// display here instead — same "override in the frontend" pattern as
// CITY_LOTS_NAV_SLUGS/NEIGHBORHOOD_CONDO_PAGE_SLUGS in Nav.js. Any
// neighborhood not listed here (e.g. a newly added one the backend
// returns later) falls back to wherever the backend put it, appended
// after every explicitly-ordered slug — see sortByDisplayOrder below.
const HOMEPAGE_NEIGHBORHOOD_ORDER = [
  'adelaide',
  'aripeka',
  'harbor-island-beach-club',
  'aquarina',
  'suntree',
  'tortoise-island',
  'summer-lakes',
  'viera-builders-communities-viera-west',
  'lansing-island',
  'south-merritt-island',
];

// Homepage "Search By City" display order (2026-10-12, per Ryan): warm
// orange-sky photos alternate with cooler blue-sky ones so no two similar
// cards sit side by side at 2, 3 or 5 cards per row (it started with the
// Satellite Beach and Viera aerials, then Cocoa Beach and Indialantic on
// phones). Display only (the search dropdowns keep the backend order);
// same fallback rules as the neighborhood order above.
// Re-ordered 2026-10-13, per Ryan: the cities he most wants to push
// (Melbourne Beach, Viera West) lead, the ones he least wants to push
// (Rockledge, Melbourne) come last; warm and blue photos still alternate.
const HOMEPAGE_CITY_ORDER = [
  'melbourne-beach',
  'viera-west',
  'cocoa-beach',
  'merritt-island',
  'indialantic',
  'satellite-beach',
  'indian-harbour-beach',
  'viera',
  'rockledge',
  'melbourne',
];

function sortByDisplayOrder(items, order) {
  const orderIndex = new Map(order.map((slug, i) => [slug, i]));
  return [...items].sort((a, b) => {
    const ai = orderIndex.has(a.slug) ? orderIndex.get(a.slug) : order.length + items.indexOf(a);
    const bi = orderIndex.has(b.slug) ? orderIndex.get(b.slug) : order.length + items.indexOf(b);
    return ai - bi;
  });
}

export default async function HomePage() {
  let cities = [];
  let neighborhoods = [];
  try {
    [{ cities }, { neighborhoods }] = await Promise.all([api.getCities(), api.getNeighborhoods()]);
    neighborhoods = sortByDisplayOrder(neighborhoods, HOMEPAGE_NEIGHBORHOOD_ORDER);
  } catch {
    // Backend unreachable — render the page with empty search options rather than crashing.
  }

  // Schema Markup for SEO (2026-08-15, per Ryan: "add a Schema Markup for
  // SEO for the homepage") — Organization/RealEstateAgent + WebSite
  // JSON-LD (see backend's getHomeSeo / buildOrganizationSchema /
  // buildWebsiteSchema for what's in it). Fetched separately from
  // cities/neighborhoods above, in its own try/catch — same "render the
  // page rather than crash" pattern every other await here uses, so a
  // temporarily-unreachable backend takes down just the JSON-LD block,
  // not the whole homepage.
  let jsonLd = null;
  try {
    ({ jsonLd } = await api.getHomeSeo());
    // Same agent identity as every other page (lib/siteConstants.js).
    if (Array.isArray(jsonLd)) {
      jsonLd = jsonLd.map((n) => (n && n['@type'] === 'RealEstateAgent' ? { ...n, ...agentSchemaFields('https://brevardcoastalhomes.com'), areaServed: areasServedSchema() } : n));
    }
  } catch {
    // No SEO data available — render the page without JSON-LD rather than crashing.
  }

  // Preload the hero photo from <head> (2026-10-08): next/image's
  // `priority` used to do this, and the <picture> below doesn't get React's
  // automatic image preload. One per screen size, so phones only fetch the
  // phone file.
  preload('/hero/hero-phone-640.avif?v=13', {
    as: 'image',
    type: 'image/avif',
    media: '(max-width: 640px)',
    imageSrcSet: '/hero/hero-phone-480.avif?v=13 1x, /hero/hero-phone-640.avif?v=13 2x',
    fetchPriority: 'high',
  });
  preload('/hero/hero-1544.avif?v=9', {
    as: 'image',
    type: 'image/avif',
    media: '(min-width: 641px)',
    imageSrcSet: '/hero/hero-1080.avif?v=9 1080w, /hero/hero-1544.avif?v=9 1544w',
    imageSizes: '100vw',
    fetchPriority: 'high',
  });

  return (
    <div>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      {/* Hero height (2026-10-08, per Ryan: it filled the whole first screen):
          .home-hero / .home-hero-content in app/globals.css — about 560px on
          desktop and sized to its content on phones, so the top of Search by
          City peeks in below. */}
      <div className="home-hero" style={{ position: 'relative', width: '100%', background: 'var(--color-nav-bg)' }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          {/* Hero photo (2026-10-08, per Ryan's mobile PageSpeed report:
              Largest Contentful Paint 2.6 s). Pre-compressed files in
              public/hero instead of next/image, so the first visitor after
              a deploy doesn't wait for the server to encode AVIF on the
              fly. Phones (up to 640px wide) get hero-phone-*: the centered
              slice of the photo a phone actually shows with object-fit:
              cover in the hero, so they skip downloading the
              ~60% that gets cropped off. Made from brevard-hero-no-ship.jpg
              (still used for link previews) with sharp (AVIF quality 40 for the
              phone files, 50 for the others; WebP 70); regenerate all
              eight if the photo changes. 2026-10-12, per Ryan: replaced with
              a golden-hour sunrise version (AVIF 32 phone / 40 others, WebP
              62, to keep the files about the old sizes), then toned down
              (brightness 0.9, saturation 0.85) per Ryan: "that's really
              bright". ?v=7 makes browsers fetch the new files; bump it when
              the photo changes again. Phone files (hero-phone-*) cropped 170px
              right of center since 2026-10-13, per Ryan, to show more of the
              lit house beside the search form; they load as ?v=8. Replaced
              2026-10-13 (?v=9) by Ryan's vertical version of the same photo
              (sky on top, house and pool below), cropped toward the house,
              so the house shows below the search form on phones. ?v=10: wider
              crop (x 120-1024 of the 1024px photo) so a little ocean shows on
              the left, and globals.css keeps the photo's bottom (pool) in view. */}
          <picture>
            <source
              media="(max-width: 640px)"
              type="image/avif"
              srcSet="/hero/hero-phone-480.avif?v=13 1x, /hero/hero-phone-640.avif?v=13 2x"
            />
            <source
              media="(max-width: 640px)"
              type="image/webp"
              srcSet="/hero/hero-phone-480.webp?v=13 1x, /hero/hero-phone-640.webp?v=13 2x"
            />
            <source type="image/avif" srcSet="/hero/hero-1080.avif?v=9 1080w, /hero/hero-1544.avif?v=9 1544w" sizes="100vw" />
            <img
              src="/hero/hero-1080.webp?v=9"
              srcSet="/hero/hero-1080.webp?v=9 1080w, /hero/hero-1544.webp?v=9 1544w"
              sizes="100vw"
              alt="Beachfront estate with private pool overlooking the Brevard County coastline"
              fetchPriority="high"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </picture>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              // Lightened to roughly half its previous opacity at each stop
              // (2026-09-17, per Ryan: "the hero picture ... seems a little
              // dark to me"). The source photo (/hero/brevard-hero-no-ship.jpg) is
              // bright and sunny on its own -- the darkness was coming
              // entirely from this overlay, which exists to keep the white
              // "Brevard County Listings" headline and the search bar
              // readable over the photo. Was: 0.35/0.15/0.55 at the same
              // three stops -- the 0.55 bottom stop in particular was
              // muting the pool/patio area more than the text over that
              // area actually needed for contrast. Kept the same shape
              // (darker top and bottom, lighter middle) rather than
              // removing it outright, since the headline still crosses the
              // brighter sky portion of the photo.
              // Re-tuned (2026-10-12) for the twilight hero, lightened again per Ryan ("looks dark"); was darker for the bright golden-hour
              // sunrise hero, per Ryan: its bright clouds behind the
              // headline needed slightly more contrast than the old photo.
              background: 'linear-gradient(180deg, rgba(15,35,45,0.16) 0%, rgba(15,35,45,0.06) 40%, rgba(10,25,32,0.22) 100%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        <div
          className="home-hero-content"
          style={{
            position: 'relative',
            zIndex: 5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <h1
            style={{
              // Bodoni Moda (2026-09-04, per Ryan: "Use the second option"
              // — picked from a mockup matching a reference site's
              // high-contrast Didot-style serif) — was
              // var(--font-inter-tight) (2026-08-21 sitewide-text change).
              // This is the one homepage headline that's gone back to a
              // serif; everything else on the homepage stays Inter Tight.
              // Playfair Display (2026-10-02 font consistency pass) — was
              // Bodoni Moda; now matches the logo and every other heading.
              fontFamily: 'var(--font-heading)',
              fontWeight: 500,
              fontSize: 'clamp(28px, 5vw, 46px)',
              color: '#ffffff',
              margin: '0 0 28px',
              textAlign: 'center',
              textShadow: '0 2px 18px rgba(0,0,0,0.35)',
              letterSpacing: 2,
            }}
          >
            Brevard County Listings
          </h1>

          <SearchBar cities={cities} neighborhoods={neighborhoods} />
          {/* "First-time buyer? See down payment assistance programs →" hero
              banner link removed 2026-09-26, per Ryan — it duplicated the
              same link already in the site-wide Footer's Buyer Guides
              column (added 2026-09-25, same day as this one), and Ryan
              flagged it as redundant. Originally added as a second,
              contextual placement right where a first-time buyer is
              already searching (see this section's git history for the
              removed comment/code), but one link is enough. */}
        </div>
      </div>

      {/* Cream background (2026-09-04, per Ryan: picked "Style B" from a card
          mockup) — was var(--color-nav-bg) (navy) with white heading text.
          Switched together with PlaceCard's label move (see below): the
          card labels moved off the photo to sit underneath it in dark
          serif text, which isn't readable on the old navy band, so this
          section (and Search By Neighborhood below) moved to the site's
          cream body color instead. Bookends nicely with the still-navy
          hero above and Footer below. */}
      <div style={{ background: 'var(--color-bg)', padding: '64px 0' }}>
        <section className="wide-container">
          <h2 className="section-heading" style={{ color: 'var(--color-ink-dark)', fontFamily: 'var(--font-heading)' }}>
            Search By City
          </h2>
          <div className="city-grid">
            {/* Cities without a photo (Cape Canaveral, added 2026-11-07) stay off the grid until one is added. */}
            {sortByDisplayOrder(cities, HOMEPAGE_CITY_ORDER).filter((city) => CITY_THUMBNAIL_OVERRIDE[city.slug] || city.thumbnail).map((city) => (
              <PlaceCard
                key={city.slug}
                name={city.name}
                thumbnail={CITY_THUMBNAIL_OVERRIDE[city.slug] || city.thumbnail}
                href={`/${city.slug}/${PROPERTY_TYPE_TO_SLUG.Home}`}
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                objectPosition={CITY_IMAGE_POSITION[city.slug]}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Cream background (2026-09-04, per Ryan) — see comment on the
          Search By City section above; same reasoning applies here. */}
      <div style={{ background: 'var(--color-bg)', padding: '0 0 64px' }}>
        <section className="wide-container">
          <h2 className="section-heading" style={{ color: 'var(--color-ink-dark)', fontFamily: 'var(--font-heading)' }}>
            Search By Neighborhood
          </h2>
          <div className="city-grid">
            {neighborhoods.map((n) => (
              <PlaceCard
                key={n.slug}
                name={NEIGHBORHOOD_CARD_LABEL[n.slug] || n.name}
                thumbnail={n.thumbnail}
                href={`/neighborhoods/${n.slug}`}
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
              />
            ))}
          </div>
        </section>
      </div>

      {/* Towns compared (2026-11-29, per Ryan: below Search By Neighborhood,
          full width) — TownsCompared.js. */}
      <div style={{ background: 'var(--color-bg)', padding: '0 0 48px' }}>
        <section className="wide-container">
          <TownsCompared />
        </section>
      </div>

      {/* What clients say (2026-12-10, per Ryan). */}
      <div style={{ background: 'var(--color-bg)', padding: '0 0 48px' }}>
        <section className="wide-container">
          <ReviewStrip picks={['vanessa', 'daniel']} className="review-strip--flush" />
        </section>
      </div>

      {/* Free relocation guide (2026-10-11, per Ryan): its own light section
          at the end of the page — between the photo grids it read as an ad. */}
      <div style={{ background: 'var(--color-bg)', padding: '0 0 64px' }}>
        <section className="wide-container">
          <RelocationGuidePromo variant="light" />
        </section>
      </div>
    </div>
  );
}

// Name-below-photo treatment (2026-09-04, per Ryan: "Let's do style B" —
// picked from a comparison mockup showing the name overlaid on the photo
// vs. below it in serif caps, matching a reference site he sent). Was:
// name overlaid on the photo itself, white Inter Tight text over a dark
// gradient scrim. Now: the photo runs uncropped by any overlay, and the
// name sits underneath in Playfair Display caps, echoing the header
// wordmark from the 2026-09-04 header redesign. The gold rule that
// originally sat between photo and name was removed the same day, per
// Ryan: "delete the line ... between the pictures & the names."
// Shorter homepage card labels (2026-10-04, per Ryan) — the backend name
// "Viera Builders Communities Viera West" wrapped to three lines.
const NEIGHBORHOOD_CARD_LABEL = {
  'viera-builders-communities-viera-west': 'Viera Builders Communities',
};

function PlaceCard({ name, thumbnail, href, sizes, objectPosition = 'center' }) {
  const src = placePhotoUrl(thumbnail);
  return (
    <Link href={href} className="place-card">
      <div className="place-card-photo" style={{ background: '#2a3942' }}>
        {src && (
          <Image
            src={src}
            // Not just {name}: the name is printed under the photo, and
            // screen readers would read it twice (PageSpeed accessibility).
            alt={`${name}, Florida`}
            fill
            sizes={sizes}
            // 2026-09-30, per Ryan ("do image compression first") — mobile
            // PageSpeed flagged ~245 KiB of "improve image delivery"
            // savings on the homepage, with one of these card photos
            // (Rockledge) cited by name. These are small 750px-wide card
            // thumbnails, so dropping from next/image's default quality
            // (75) to 65 meaningfully shrinks every request here with no
            // visible difference at this size. See next.config.js's
            // images.qualities for why 65 needed to be explicitly allowed.
            quality={65}
            className="place-card-image"
            style={{ objectFit: 'cover', objectPosition }}
          />
        )}
      </div>
      <div className="place-card-label-wrap">
        <p className="place-card-label">{name}</p>
      </div>
    </Link>
  );
}
