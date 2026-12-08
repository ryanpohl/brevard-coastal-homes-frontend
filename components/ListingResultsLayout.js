'use client';

import { useEffect, useRef, useState } from 'react';
import ListingCard from './ListingCard';
import ListingMap from './ListingMap';
import Pagination from './Pagination';

/**
 * Shared map + results-grid layout for the city (app/[citySlug]/[propertySlug]/page.js)
 * and neighborhood (app/neighborhoods/[slug]/page.js) search-results pages.
 *
 * Both of those pages are async Server Components, so the hover-highlight
 * state below has to live in a Client Component instead — this one. It
 * lifts a single `hoveredId` up from whichever ListingCard the visitor's
 * mouse is over, then feeds it back down to ListingMap so that card's pin
 * gets highlighted too. Per Ryan (2026-08-10), referencing a competitor
 * site's map-search UX: hovering a property card highlights the card and
 * shows the visitor where it sits on the map.
 */
// `labelExtra` (optional) sits on the results-count line, e.g. the
// "Get alerts" jump link (ListingAlertSignup.js, 2026-10-09).
// `emptyMessage` (optional, 2026-11-01) replaces the "adjust your filters"
// line when nothing is listed — neighborhood pages pass one when the
// visitor hasn't filtered, so an empty community doesn't read as broken.
export default function ListingResultsLayout({ mapCenter, results, mapZoom, resultsLabel, labelExtra, emptyMessage, page, totalPages }) {
    const [hoveredId, setHoveredId] = useState(null);
    // Phones (2026-12-08, per Ryan: declutter above the listings): the homes
    // come first and the map opens with a "Show map" button. CSS hides the
    // map under 900px until it is opened; on a phone it isn't even loaded
    // until then. Computers keep the map beside the listings.
    const [phone, setPhone] = useState(false);
    const [mapOpen, setMapOpen] = useState(false);
    const mapRef = useRef(null);
    useEffect(() => {
      if (mapOpen && phone) mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [mapOpen, phone]);
    useEffect(() => {
      const mq = window.matchMedia('(max-width: 899px)');
      const on = () => setPhone(mq.matches);
      on();
      mq.addEventListener?.('change', on);
      return () => mq.removeEventListener?.('change', on);
    }, []);

  return (
        <div className="listing-page-layout">
          <div ref={mapRef} className={`listing-page-map${mapOpen ? ' is-open' : ''}`}>
            {(!phone || mapOpen) && (
              <ListingMap center={mapCenter} listings={results} height="100%" zoom={mapZoom} hoveredListingId={hoveredId} />
            )}
    </div>

      <div>
            <div className="results-label-row">
              <span>{resultsLabel}</span>
              {labelExtra}
              {results.length > 0 && (
                <button type="button" className="map-toggle" aria-expanded={mapOpen} onClick={() => setMapOpen((o) => !o)}>
                  {mapOpen ? 'Hide map' : 'Show map'}
                </button>
              )}
            </div>

        <div
          style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: 20,
          }}
        >
{results.map((listing, index) => (
              // priority on the first row (2026-09-25, PageSpeed re-audit) —
              // see ListingCard.js's own comment on its <Image priority>
              // prop for the full why. 4 covers the widest single row this
              // grid ever renders (auto-fill, minmax(260px, 1fr) — a typical
              // desktop results column fits 3-4 cards per row before
              // wrapping), so this only eagerly loads what's actually
              // visible on load without over-fetching for narrower/mobile
              // viewports where just the first 1-2 would show anyway.
              <ListingCard
                           key={listing.id}
              listing={listing}
              priority={index < 4}
              onHoverChange={(hovering) => setHoveredId(hovering ? listing.id : null)}
            />
                          ))}
              {results.length === 0 && (
                            <p style={{ gridColumn: '1 / -1', color: 'var(--color-muted)' }}>
              {emptyMessage || 'No listings match your search yet. Try adjusting your filters.'}
                </p>
          )}
</div>

        <Pagination page={page} totalPages={totalPages} />
            </div>
            </div>
  );
}
