'use client';

import { useEffect, useRef, useState } from 'react';
import { formatPrice, formatHoaLine } from '@/lib/siteConstants';

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

// Brevard County's rough center — used only if a city/neighborhood somehow
// has no coordinate at all (shouldn't happen for the 10 seeded cities, but
// keeps the map from crashing rather than showing a blank gray box).
const FALLBACK_CENTER = { lat: 28.24, lng: -80.68 };
const FALLBACK_ZOOM = 10;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// Google's official "dynamic library import" bootstrap loader — see
// https://developers.google.com/maps/documentation/javascript/load-maps-js-api.
// This tiny inline snippet synchronously defines `google.maps.importLibrary`
// (no network request yet); the actual Maps JS payload is fetched lazily the
// first time importLibrary() is called, in the effect below. A plain
// `<script src=".../maps/api/js?...&loading=async">` tag does NOT define
// importLibrary on its own in current API versions — using one caused a
// "google.maps.Map is not a constructor" crash. This bootstrap snippet is
// the only supported way to get importLibrary, so don't swap it back out.
function mapsBootstrapLoaderSrc(key) {
  return `(g=>{var h,a,k,p="The Google Maps JavaScript API",c="google",l="importLibrary",q="__ib__",m=document,b=window;b=b[c]||(b[c]={});var d=b.maps||(b.maps={}),r=new Set,e=new URLSearchParams,u=()=>h||(h=new Promise(async(f,n)=>{await (a=m.createElement("script"));e.set("libraries",[...r]+"");for(k in g)e.set(k.replace(/[A-Z]/g,t=>"_"+t[0].toLowerCase()),g[k]);e.set("callback",c+".maps."+q);a.src=\`https://maps.\${c}apis.com/maps/api/js?\`+e;d[q]=f;a.onerror=()=>h=n(Error(p+" could not load."));a.nonce=m.querySelector("script[nonce]")?.nonce||"";m.head.append(a)}));d[l]?console.warn(p+" only loads once. Ignoring:",g):d[l]=(f,...n)=>r.add(f)&&u().then(()=>d[l](f,...n))})({key:"${key}",v:"weekly"});`;
}

/**
 * Google Map for the city/neighborhood listing pages (and, later, Property
 * Detail's single-pin map): centers on `center` ({lat, lng}) and drops a pin
 * for every listing in `listings` that has latitude/longitude — which, until
 * the Spark MLS sync is live, is none of them (mock/manual listings have no
 * coordinate), so it just renders the empty centered map. Each pin opens an
 * info window linking to that listing's detail page.
 *
 * Requires NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (see frontend/.env.example) —
 * without one, renders a "map coming soon" placeholder instead of a broken
 * map, so pages still work fine before that key is set up.
 */
export default function ListingMap({ center, listings = [], zoom = 12, height = '100%', hoveredListingId = null }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  // Each entry is { marker, listingId, listing } — the listingId/listing
  // let the hover-highlight effect below find the right marker and build
  // its popup content without rebuilding the whole marker set on every
  // hover (see ListingResultsLayout, which lifts hover state up from
  // ListingCard).
  const markersRef = useRef([]);
  // One InfoWindow instance shared across every marker AND the
  // sidebar-hover path below, stored in a ref (not a local variable inside
  // the init effect) so both the marker mouseover/mouseout handlers and the
  // hoveredListingId effect can open/close the same popup instead of each
  // spawning their own.
  const infoWindowRef = useRef(null);
  // Popups now open on hover (per Ryan, 2026-08-13) instead of click, which
  // means a marker's mouseout can fire the instant the cursor crosses from
  // the pin into the popup itself (they're separate DOM elements), closing
  // it before a visitor can click through to the listing. Debounce the
  // close with a short timeout that mouseover/domready below can cancel —
  // gives the cursor room to travel from pin to popup without an instant-close.
  const closeTimeoutRef = useRef(null);
  const [scriptLoaded, setScriptLoaded] = useState(
    () => typeof window !== 'undefined' && !!window.google?.maps?.importLibrary
  );

  function cancelPopupClose() {
    clearTimeout(closeTimeoutRef.current);
  }

  function schedulePopupClose() {
    clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      infoWindowRef.current?.close();
    }, 200);
  }

  // Shared by marker-hover (mouse directly over a pin) and the sidebar
  // ListingCard-hover path (hoveredListingId prop) so both show the exact
  // same popup. Originally just a photo/price/address summary (2026-08-11);
  // rebuilt 2026-08-15 (per Ryan, with a screenshot of the map popup next to
  // a full ListingCard and the ask "have the pop up window listing in the
  // maps show exactly what the listing does on the right") to mirror
  // ListingCard.js's full content — Days on Market badge, price + red price-
  // reduction indicator, HOA fee (condos), address, beds/baths/sqft (or
  // acreage/zoning for land) with Rental Restrictions, and the waterfront
  // badge. The field-level logic below (RENTAL_RESTRICTIONS_EXCLUDED_SLUGS,
  // the showAssocFee/priceReduction/waterfront-!=='None' guards) is
  // deliberately kept in exact sync with ListingCard.js's own copies — this
  // is plain HTML built for a Google Maps InfoWindow (not a React
  // component), so it can't just import/reuse ListingCard directly.
  // Deliberately omits the card's favorite-heart button: that's a stateful,
  // auth-gated control (click handler calling the favorites API with the
  // signed-in user's token) that isn't practical to wire up inside a raw
  // InfoWindow string — the whole popup is already a click-through link to
  // the listing, same as before. Colors are hardcoded hex (matching
  // globals.css's design tokens) rather than var(--color-*), same
  // convention the original version of this function already used.
  function buildPopupContent(listing) {
    // Popup thumbnails go through Next's image optimizer (2026-10-04, per
    // Ryan: speed up page loads) instead of loading the full ~1024px MLS
    // photo for a 220px-wide card — 384px covers high-DPI screens. Uses
    // the same /_next/image endpoint next/image does; https MLS photos only.
    const rawThumbnail = listing.photos && listing.photos.length ? listing.photos[0] : null;
    const thumbnailPhoto =
      rawThumbnail && rawThumbnail.startsWith('https://')
        ? `/_next/image?url=${encodeURIComponent(rawThumbnail)}&w=384&q=70`
        : rawThumbnail;
    const isLand = listing.propertyType === 'Land';
    const isCondo = listing.propertyType === 'Condo';

    const RENTAL_RESTRICTIONS_EXCLUDED_SLUGS = ['adelaide', 'aripeka', 'summer-lakes'];
    const showRentalRestrictions =
      listing.rentalRestrictions && !RENTAL_RESTRICTIONS_EXCLUDED_SLUGS.includes(listing.neighborhood?.slug);
    const showAssocFee = isCondo && listing.assocFee != null;
    const priceReduction =
      listing.originalListPrice != null && listing.originalListPrice > listing.price
        ? listing.originalListPrice - listing.price
        : null;
    const showWaterfront = listing.waterfront && listing.waterfront !== 'None';

    const daysOnMarketBadge =
      listing.daysOnMarket != null
        ? `<div style="position: absolute; top: 8px; left: 8px; padding: 5px 10px; border-radius: 999px; background: rgba(255,255,255,0.92); color: #1c2b30; font-size: 11px; font-weight: 700; box-shadow: 0 1px 4px rgba(0,0,0,0.25);">${listing.daysOnMarket} ${listing.daysOnMarket === 1 ? 'Day' : 'Days'} on Market</div>`
        : '';

    // Arrow enlarged (2026-08-15, per Ryan: "the red arrow ... hard to
    // see") — kept in sync with ListingCard.js's own copy of this fix: the
    // &darr; glyph gets its own bigger inline font-size than the reduction
    // amount text next to it.
    const priceReductionSpan =
      priceReduction != null
        ? `<span style="font-size: 12px; font-weight: 700; color: #c0392b; margin-left: 6px;"><span style="font-size: 17px; vertical-align: -2px;">&darr;</span> ${escapeHtml(formatPrice(priceReduction))}</span>`
        : '';

    const assocFeeLine = showAssocFee
      ? `<div style="font-size: 12px; font-weight: 600; color: #1c2b30; margin-top: 2px;">HOA ${escapeHtml(formatHoaLine(listing))}</div>`
      : '';

    // "Year Built" (2026-08-26) — kept in sync with ListingCard.js's own
    // copy of this same addition; see that file's comment.
    const yearBuiltPart = listing.yearBuilt != null ? ` &middot; Year Built: ${listing.yearBuilt}` : '';

    // MLS # (2026-09-10, per Ryan) — kept in sync with ListingCard.js's own
    // copy of this same addition; see that file's comment on why this is
    // listing.mlsNumber and not listing.mlsId.
    const mlsNumberLine =
      listing.mlsNumber != null
        ? `<div style="color: #445055; margin-top: 2px; font-size: 10px;">MLS #: ${escapeHtml(String(listing.mlsNumber))}</div>`
        : '';

    const statsLine = isLand
      ? `${listing.acreage ? `${listing.acreage} acres` : ''}${listing.zoning ? ` &middot; ${escapeHtml(listing.zoning)}` : ''}`
      : `${listing.beds ?? '&mdash;'} bd &middot; ${listing.baths ?? '&mdash;'} ba &middot; ${listing.sqft ? `${listing.sqft.toLocaleString()} sqft` : '&mdash;'}${yearBuiltPart}${showRentalRestrictions ? ` &middot; Rental Restrictions: ${escapeHtml(listing.rentalRestrictions)}` : ''}`;

    const waterfrontLine = showWaterfront
      ? `<div style="font-size: 10px; color: #2f7a4f; margin-top: 4px; font-weight: 600;">${escapeHtml(listing.waterfront)}</div>`
      : '';

    // outline: none (2026-09-03, per Ryan: "get rid of the black border
    // surrounding these popup images ... when you hover over the
    // property") — the "black border" wasn't anything this component was
    // drawing; it's Chrome's own default focus ring (outline: auto), which
    // is a dark/near-black rectangle in this browser's default theme.
    // Google's InfoWindow gives its content container tabindex for
    // accessibility and focuses it when the popup opens, and that focus
    // was inherited down to this <a> (the one focusable element inside),
    // so the ring rendered snug around the whole card. Safe to disable
    // here without hurting keyboard accessibility — Google's own outer
    // InfoWindow container still gets its own focus outline separately;
    // this only removes the second, redundant ring drawn on the inner link.
    // Phones (2026-12-10): the map is only 320px tall, so the tall card
    // above spilled out of its white box. A short side-by-side card instead.
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 640px)').matches) {
      return `<div style="font-family: 'Inter Tight', sans-serif; font-size: 13px; width: 230px;">
        <a href="/listings/${listing.id}" style="display: flex; gap: 10px; align-items: flex-start; color: #1c2b30; text-decoration: none; outline: none;">
          <div style="flex: 0 0 84px; height: 84px; border-radius: 4px; overflow: hidden; background: #e6e1d6;">
            ${thumbnailPhoto ? `<img src="${escapeHtml(thumbnailPhoto)}" alt="${escapeHtml(listing.address)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />` : ''}
          </div>
          <div style="min-width: 0;">
            <div style="font-weight: 700; font-size: 15px; line-height: 1.2;">${escapeHtml(formatPrice(listing.price))}${priceReductionSpan}</div>
            ${assocFeeLine}
            <div style="color: #445055; margin-top: 2px; font-size: 12px; line-height: 1.3;">${escapeHtml(listing.address)}</div>
            <div style="color: #445055; margin-top: 2px; font-size: 11px; line-height: 1.3;">${isLand ? statsLine : `${listing.beds ?? '&mdash;'} bd &middot; ${listing.baths ?? '&mdash;'} ba${listing.sqft ? ` &middot; ${listing.sqft.toLocaleString()} sqft` : ''}`}</div>
            <div style="margin-top: 4px; font-size: 12px; font-weight: 700; color: #8a6d2f; text-decoration: underline;">See this home &rarr;</div>
          </div>
        </a>
      </div>`;
    }
    return `<div style="font-family: 'Inter Tight', sans-serif; font-size: 13px; width: 220px;">
        <a href="/listings/${listing.id}" style="display: block; color: #1c2b30; text-decoration: none; outline: none;">
          <div style="position: relative; width: 100%; height: 130px; border-radius: 4px; overflow: hidden; margin-bottom: 8px; background: #e6e1d6;">
            ${thumbnailPhoto ? `<img src="${escapeHtml(thumbnailPhoto)}" alt="${escapeHtml(listing.address)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />` : ''}
            ${daysOnMarketBadge}
          </div>
          <div style="font-weight: 700; font-size: 15px;">${escapeHtml(formatPrice(listing.price))}${priceReductionSpan}</div>
          ${assocFeeLine}
          <div style="color: #667377; margin-top: 2px; font-size: 12px;">${escapeHtml(listing.address)}</div>
          ${mlsNumberLine}
          <div style="color: #445055; margin-top: 4px; font-size: 11px;">${statsLine}</div>
          ${waterfrontLine}
        </a>
      </div>`;
  }

  const effectiveCenter = center && center.lat != null && center.lng != null ? center : FALLBACK_CENTER;
  const effectiveZoom = center && center.lat != null && center.lng != null ? zoom : FALLBACK_ZOOM;

  // Inject the bootstrap loader ourselves instead of relying on next/script's
  // `onLoad` — that callback does not reliably fire for inline
  // (dangerouslySetInnerHTML) scripts, which left `scriptLoaded` stuck at
  // false forever and the map silently never initializing (confirmed via
  // manual QA: importLibrary('maps') worked fine when called directly from
  // the console, but the component's own effect never ran). The IIFE
  // defines `google.maps.importLibrary` synchronously the moment it
  // executes — appending the script tag runs it immediately, so we can flip
  // scriptLoaded right after appending rather than waiting on a load event.
  useEffect(() => {
    if (typeof window === 'undefined' || !GOOGLE_MAPS_API_KEY) return;
    if (window.google?.maps?.importLibrary) {
      setScriptLoaded(true);
      return;
    }

    // Deferred until the window `load` event (2026-09-25, PageSpeed
    // re-audit) — this used to inject+run synchronously the instant this
    // component mounted, i.e. during the same critical window as the
    // page's LCP image and web fonts. The Maps JS payload (the 'maps' +
    // 'marker' libraries pulled in by the effect below, once this flips
    // scriptLoaded true) is large enough that PageSpeed flagged
    // ~176-302 KiB of "unused JavaScript" on listing search pages — every
    // one of which renders this map immediately above the results grid
    // (see globals.css's .listing-page-map) — and it was competing with
    // the LCP image for network/main-thread time.
    //
    // First attempt here was requestIdleCallback (capped at a 2s
    // timeout) — reverted same day after re-measuring: LCP did improve
    // slightly, but Total Blocking Time jumped from ~150ms to 580ms.
    // requestIdleCallback can fire as soon as the main thread has ANY
    // free moment, which on a throttled mobile CPU was apparently right
    // after First Contentful Paint — moving the map's heavy synchronous
    // init work (creating the Map instance, markers, etc.) from *before*
    // FCP (where it doesn't count against Lighthouse's TBT at all) to
    // squarely inside the FCP-to-interactive window that TBT measures.
    // Net effect: worse total score despite a real LCP win.
    //
    // `load` doesn't have that failure mode — it only fires once the
    // page's own initial resources (images included) have finished, by
    // which point Lighthouse's FCP/LCP/TBT-critical window has normally
    // already closed, so this can safely do its (unavoidably somewhat
    // heavy) synchronous work without it being counted against those
    // metrics. The map isn't part of any above-the-fold *content* paint
    // itself (it's interactive chrome, not text/an image Lighthouse
    // scores as LCP), so it loses nothing by starting once the page has
    // otherwise finished loading.
    const inject = () => {
      if (!window.__gmapsBootstrapInjected) {
        window.__gmapsBootstrapInjected = true;
        const script = document.createElement('script');
        script.id = 'google-maps-js';
        script.innerHTML = mapsBootstrapLoaderSrc(GOOGLE_MAPS_API_KEY);
        document.head.appendChild(script);
      }
      setScriptLoaded(true);
    };
    if (document.readyState === 'complete') {
      inject();
      return;
    }
    window.addEventListener('load', inject, { once: true });
    return () => window.removeEventListener('load', inject);
  }, []);

  useEffect(() => {
    if (!scriptLoaded || !mapRef.current || !window.google?.maps?.importLibrary) return;
    let cancelled = false;

    // Map/Marker/InfoWindow aren't defined until their libraries are
    // explicitly imported through the bootstrap loader above — once
    // imported, the classes are available directly off `google.maps` as
    // used below (importLibrary populates the shared namespace).
    async function init() {
      await Promise.all([
        window.google.maps.importLibrary('maps'),
        window.google.maps.importLibrary('marker'),
      ]);
      if (cancelled || !mapRef.current) return;

      if (!mapInstanceRef.current) {
        mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
          center: effectiveCenter,
          zoom: effectiveZoom,
          streetViewControl: false,
          // Map/Satellite toggle (per Ryan, 2026-08-11) — the built-in
          // Google Maps type control, restricted to just Map + Satellite
          // (dropping Hybrid/Terrain, which Google shows by default) since
          // those two are all that were asked for. This is the ONE shared
          // map component behind every map on the site (city pages,
          // neighborhood pages, and the Property Detail page all render
          // this component — see ListingResultsLayout.js and
          // app/listings/[id]/page.js), so enabling it here turns it on
          // everywhere at once. Property pins need no extra handling to
          // show up on Satellite too — markers are a separate overlay
          // layer from the base map tiles, so they render on top of
          // whichever tile layer (Map or Satellite) is currently active.
          mapTypeControl: true,
          mapTypeControlOptions: {
            style: window.google.maps.MapTypeControlStyle.HORIZONTAL_BAR,
            position: window.google.maps.ControlPosition.TOP_LEFT,
            mapTypeIds: ['roadmap', 'satellite'],
          },
          fullscreenControl: false,
          clickableIcons: false,
        });
      }
      const map = mapInstanceRef.current;

      // Clear any markers from a previous render (e.g. filters changed the result set).
      markersRef.current.forEach(({ marker }) => marker.setMap(null));
      markersRef.current = [];

      const points = listings.filter((l) => l.latitude != null && l.longitude != null);

      if (points.length === 0) {
        map.setCenter(effectiveCenter);
        map.setZoom(effectiveZoom);
        return;
      }

      const bounds = new window.google.maps.LatLngBounds();
      // A single InfoWindow instance shared across every marker (per Ryan,
      // 2026-08-11 — multiple pin popups were staying open on screen at
      // once, since each marker previously got its own InfoWindow and
      // nothing ever closed the others). Reusing one instance and just
      // moving/re-opening it means opening a new one automatically closes
      // whichever was previously open. Stored in a ref (see above) rather
      // than a local var so the hoveredListingId effect further down can
      // reuse the exact same instance.
      if (!infoWindowRef.current) {
        infoWindowRef.current = new window.google.maps.InfoWindow();
      }
      const sharedInfoWindow = infoWindowRef.current;
      points.forEach((listing) => {
        const position = { lat: listing.latitude, lng: listing.longitude };
        const marker = new window.google.maps.Marker({ position, map, title: listing.address });
        // Popup now opens on hover instead of requiring a click (per Ryan,
        // 2026-08-13) — mouseover opens/refreshes it at this marker,
        // mouseout schedules a debounced close (see schedulePopupClose)
        // rather than closing instantly, so a visitor can move the cursor
        // from the pin onto the popup itself and click through to the
        // listing without it vanishing first.
        marker.addListener('mouseover', () => {
          cancelPopupClose();
          sharedInfoWindow.setContent(buildPopupContent(listing));
          sharedInfoWindow.open({ anchor: marker, map });
        });
        marker.addListener('mouseout', () => {
          schedulePopupClose();
        });
        // Phones have no hover, so a tap on a pin did nothing (2026-12-10).
        // A tap/click opens the same popup; the popup links to the listing.
        marker.addListener('click', () => {
          cancelPopupClose();
          sharedInfoWindow.setContent(buildPopupContent(listing));
          sharedInfoWindow.open({ anchor: marker, map });
        });
        markersRef.current.push({ marker, listingId: listing.id, listing });
        bounds.extend(position);
      });

      // Lets the cursor travel from the pin onto the popup's own DOM
      // (a separate overlay from the marker) without the debounced close
      // above firing partway through — domready fires each time the
      // popup's content is (re)rendered, so re-attach on every open.
      sharedInfoWindow.addListener('domready', () => {
        const container = document.querySelector('.gm-style-iw');
        if (!container) return;
        container.addEventListener('mouseenter', cancelPopupClose);
        container.addEventListener('mouseleave', schedulePopupClose);

        // Google auto-injects an inline max-height + overflow:auto onto
        // the popup's content wrapper whenever it calculates there isn't
        // enough room between the anchor and the map container's own
        // visible edge — this shows up as an internal scrollbar forcing
        // the visitor to scroll inside the tiny popup to see the
        // price/address/stats below the photo (per Ryan, 2026-08-16,
        // reported on the Property Detail page's shorter 320px map,
        // where the single self-pin sits close to the map's edge). The
        // exact class Google uses for this (gm-style-iw-d) is an
        // undocumented internal name that can change between API
        // versions (this loader pins "weekly"), so search broadly for
        // any inline max-height Google added within the popup's outer
        // wrapper and strip it, rather than hardcoding that class name —
        // lets the popup render at its natural full height instead of a
        // clipped, scrollable one.
        const scope = container.closest('.gm-style-iw-a') || container.parentElement || container;
        scope.querySelectorAll('[style*="max-height"]').forEach((el) => {
          el.style.maxHeight = 'none';
          el.style.overflow = 'visible';
        });

        // Force even padding around the popup content (2026-09-03, per
        // Ryan: "center the images & property information better on the
        // popups") — Google's own InfoWindow chrome (`.gm-style-iw-c`,
        // which `container` already points at) sets its padding via
        // several separate inline longhand properties
        // (padding-inline-end/-top/-bottom) that it recalculates per open
        // based on how close the anchor sits to the map container's edge;
        // on this site's narrower sidebar maps that recalculation was
        // zeroing out the top/right/bottom padding while leaving the
        // left side at its 12px default, shoving the photo/price content
        // into the top-right corner instead of centering it. Re-applying
        // the shorthand after Google's own domready styling runs
        // overrides all four sides uniformly regardless of which specific
        // longhand properties it set.
        container.style.padding = '12px';

        // Collapse the wasted white space above the photo (2026-09-04, per
        // Ryan: "delete some of the excess space above the picture... Maybe
        // put the x in the top right hand corner"). Google renders the
        // close button inside its own full-width "close row"
        // (`.gm-style-iw-chr`) that sits in normal document flow directly
        // above the content div — DOM inspection confirmed this row is
        // ~48px tall with position: static, and that height (not the 12px
        // padding above) is what pushes the photo down. `container`
        // (`.gm-style-iw-c`) is already position: absolute, so pulling the
        // row out of flow and pinning it to the container's top-right
        // corner lets the photo start right at the padding edge instead.
        const closeRow = container.querySelector('.gm-style-iw-chr');
        if (closeRow) {
          Object.assign(closeRow.style, {
            position: 'absolute',
            top: '4px',
            right: '4px',
            height: 'auto',
            width: 'auto',
            minWidth: '0',
            margin: '0',
            padding: '0',
            zIndex: '10',
          });
          // The row's other child is just a spacer Google uses to shove the
          // button to the right end of the full-width row — no longer
          // needed once the row itself is shrink-wrapped to the button.
          const spacer = closeRow.querySelector('.gm-style-iw-ch');
          if (spacer) spacer.style.display = 'none';

          // The close button now floats directly over the photo's corner,
          // so give it a small white circular backdrop for contrast and
          // scale it down slightly (anchored at its own top-right corner,
          // so the click target stays put) — echoes the days-on-market
          // badge's pill treatment elsewhere in this popup. Selected as
          // the row's own button rather than by Google's internal class/
          // aria names, which this file's other comments already flag as
          // undocumented and version-pinned.
          const closeBtn = closeRow.querySelector('button');
          if (closeBtn) {
            Object.assign(closeBtn.style, {
              background: 'rgba(255,255,255,0.92)',
              borderRadius: '50%',
              boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
              transformOrigin: 'top right',
              transform: 'scale(0.72)',
            });
          }
        }
      });

      if (points.length > 1) {
        map.fitBounds(bounds);
      } else {
        map.setCenter(bounds.getCenter());
        map.setZoom(15);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [scriptLoaded, effectiveCenter.lat, effectiveCenter.lng, effectiveZoom, listings]);

  // Hover highlight: hovering a ListingCard in the results list (which lifts
  // its hover state up into `hoveredListingId` — see ListingResultsLayout)
  // now opens the exact same image/price/address popup as hovering the pin
  // directly, instead of the old plain gold-dot marker recolor (per Ryan,
  // 2026-08-13 — "when a property is hovered under the listings, show the
  // popup with the image instead of a gold circle"). Still brings the
  // matching marker to the front via zIndex so it isn't hidden under a
  // neighboring pin while its popup is open. Re-styling just the matching
  // marker (rather than rebuilding the whole marker set) keeps this cheap
  // enough to run on every mouseenter/mouseleave as the visitor moves
  // through the card grid, and avoids re-triggering fitBounds/pan.
  useEffect(() => {
    if (!window.google?.maps || !infoWindowRef.current) return;
    const map = mapInstanceRef.current;

    markersRef.current.forEach(({ marker, listingId }) => {
      marker.setZIndex(listingId === hoveredListingId ? 999 : null);
    });

    if (hoveredListingId == null) {
      schedulePopupClose();
      return;
    }
    const match = markersRef.current.find(({ listingId }) => listingId === hoveredListingId);
    if (match) {
      cancelPopupClose();
      infoWindowRef.current.setContent(buildPopupContent(match.listing));
      infoWindowRef.current.open({ anchor: match.marker, map });
    }
  }, [hoveredListingId]);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div
        className="card"
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--color-muted)',
          background: 'var(--color-bg)',
          textAlign: 'center',
          padding: 20,
        }}
      >
        Map coming soon
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      style={{ width: '100%', height, minHeight: 320, borderRadius: 8, overflow: 'hidden', background: 'var(--color-border-light)' }}
    />
  );
}
