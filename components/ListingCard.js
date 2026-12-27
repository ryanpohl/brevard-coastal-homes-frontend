'use client';

import { isMlsPhoto, mlsPhoto } from '@/lib/mlsPhoto';
import { listingPhotoAlt } from '@/lib/listingPhotoAlt';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatPrice, formatHoaLine, isPricePerSqftPlausible, soldPricePerSqft, formatSoldDate } from '@/lib/siteConstants';
import { useAuth } from '@/lib/auth-context';
import * as api from '@/lib/api';
import CardAlertButton from './CardAlertButton';
import { CardPriceHistory } from './PriceHistory';
import { markFavorite, useFavoriteIds } from '@/lib/favoriteIds';
import { isWatchedHome } from '@/lib/alertMemory';
import { shortOpenHouseLabel } from '@/lib/openHouseLabel';
import { SAVED_EVENT, requestSaveHome } from './SaveHomeHost';

import { listingBuilderTag } from '@/lib/listingBuilder';
export default function ListingCard({ listing, onHoverChange, priority = false, openHouse }) {
  const builderTag = listingBuilderTag(listing);
    const { signedIn, token } = useAuth();
    const [favorited, setFavorited] = useState(listing.isFavorited);
    // Hearts on pages rendered without the account show filled (2026-11-03).
    const favoriteIds = useFavoriteIds();
    useEffect(() => {
        if (favoriteIds) setFavorited(favoriteIds.has(listing.id));
    }, [favoriteIds, listing.id]);
    // Signed-out visitors who saved this home by email (SaveHomeHost.js).
    const [savedByEmail, setSavedByEmail] = useState(false);
    useEffect(() => {
        if (signedIn) return undefined;
        setSavedByEmail(isWatchedHome(listing.id));
        const onSaved = (e) => {
            if (e.detail === listing.id) setSavedByEmail(true);
        };
        window.addEventListener(SAVED_EVENT, onSaved);
        return () => window.removeEventListener(SAVED_EVENT, onSaved);
    }, [signedIn, listing.id]);
    const [busy, setBusy] = useState(false);
    const [isHovering, setIsHovering] = useState(false);
    const photo = listing.photos && listing.photos[0];

  // Hover-highlight (per Ryan, 2026-08-10, referencing a competitor site's
  // map-search UX): hovering a card highlights this card AND the matching
  // pin on the adjacent ListingMap, so a visitor can see where the listing
  // sits. `onHoverChange` is only wired up by ListingResultsLayout (the
  // city/neighborhood search-results pages) — it's undefined/unused
  // wherever ListingCard renders without a map next to it (e.g. My
  // Account's Favorites list), so this is a no-op there.
  //
  // Skipped entirely on touch devices (2026-09-07, per Ryan: "I have to
  // click every link twice ... make sure the website is mobile friendly").
  // This whole card is a <Link>, and the border/shadow above changes in
  // response to onMouseEnter — iOS Safari (and most touch browsers) still
  // fire a synthetic mouseenter on the first tap of a link to let the
  // visitor see any hover-triggered visual change, same as a real mouse
  // hovering without clicking, and hold the actual navigation for a
  // second tap on the same spot. Since a touch device has no real "hover"
  // to preview in the first place, there's nothing lost by skipping this
  // on those devices, and every listing card (used on effectively every
  // results page) goes back to navigating on the first tap. See
  // globals.css's .filter-menu-option:hover comment for the equivalent
  // fix on this file's plain CSS :hover rules.
  const supportsHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;
    function handleMouseEnter() {
          if (!supportsHover()) return;
          setIsHovering(true);
          onHoverChange?.(true);
    }
    function handleMouseLeave() {
          if (!supportsHover()) return;
          setIsHovering(false);
          onHoverChange?.(false);
    }

  // Signed-out click (2026-08-29, per Ryan: clicking the heart while
  // signed out did nothing — not even the FavoriteButton.js's tooltip,
  // since this card's own copy of the heart never had one). Now pops open
  // the site's Sign In/Register modal with a line explaining why, instead
  // of silently no-op'ing. See lib/auth-context.js's promptSignIn() /
  // AuthPromptModal.js for how that popup itself works. FavoriteButton.js
  // (Property Detail page's standalone heart) gets the matching fix.
  async function toggleFavorite(e) {
        e.preventDefault();
        if (busy) return;
        if (!signedIn) {
                // Email-only save (2026-10-13) — see SaveHomeHost.js.
                requestSaveHome({
                        id: listing.id,
                        address: listing.address,
                        status: listing.statusLabel === 'Contingent' ? 'Contingent' : listing.status,
                });
                return;
        }
        setBusy(true);
        try {
                if (favorited) {
                          await api.removeFavorite(token, listing.id);
                } else {
                          await api.addFavorite(token, listing.id);
                }
                setFavorited(!favorited);
                markFavorite(listing.id, !favorited);
        } catch {
                // leave state unchanged on failure
        } finally {
                setBusy(false);
        }
  }

  const isLand = listing.propertyType === 'Land';

  // Rental Restrictions next to sqft on listing cards (city + neighborhood
  // pages), per Ryan (2026-08-10) — e.g. "1 Week", "3 Months, No Lease 1st
  // Year". Explicitly excluded on Adelaide, Aripeka, and Summer Lakes (all
  // Viera neighborhoods — per Ryan's follow-up) even when the MLS feed has a
  // value, hence the slug check here rather than just `listing.rentalRestrictions`.
  const RENTAL_RESTRICTIONS_EXCLUDED_SLUGS = ['adelaide', 'aripeka', 'summer-lakes'];
    const showRentalRestrictions =
          listing.rentalRestrictions && !RENTAL_RESTRICTIONS_EXCLUDED_SLUGS.includes(listing.neighborhood?.slug);

  // HOA/condo association fee on listing cards (2026-08-14, per Ryan: "the
  // association fee is very important for the users to see when searching
  // for condos"). Condo-only, same spirit as the Property Detail page's
  // Assoc Fee stats (app/listings/[id]/page.js) — shown directly under the
  // price since Ryan called this out as important, not buried in the
  // smaller bd/ba/sqft line the way Rental Restrictions is.
  const isCondo = listing.propertyType === 'Condo';
    const showAssocFee = isCondo && listing.assocFee != null;

  // Price-reduction indicator (2026-08-15, per Ryan, referencing two Zillow
  // listing cards showing a "↓ $40k"-style price-drop marker next to the
  // price, plus a Space Coast MLS History screenshot confirming the source
  // field: "Original List Price" vs. the listing's current Price). Only
  // shown when the MLS's real OriginalListPrice is on file AND is actually
  // higher than the current price — a listing with no original price synced
  // yet (older sync, or one that's never had a price change) simply shows
  // no indicator, same "omit rather than show a placeholder" pattern as the
  // Days on Market badge above. Ryan asked specifically for the reduction
  // amount to render in red (`--color-error`) — not Zillow's own
  // green/down-is-good convention.
  // Open house badge (2026-10-24, per Ryan) — takes the Days on Market
  // pill's spot when the home has an upcoming open house; the listing
  // page's OpenHouseBanner shows every time plus "Want Ryan to meet you there?".
  // `openHouse` overrides which one shows (the Open Houses pages' Sunday
  // group shows Sunday's time even when the home is also open Saturday).
  const nextOpenHouse = openHouse || (listing.status === 'Active' && listing.openHouses?.length ? listing.openHouses[0] : null);

  const priceReduction =
        listing.originalListPrice != null && listing.originalListPrice > listing.price
        ? listing.originalListPrice - listing.price
          : null;

  return (
        <Link
        href={`/listings/${listing.id}`}
      className="card"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
                display: 'block',
                overflow: 'hidden',
                borderColor: isHovering ? 'var(--color-gold)' : undefined,
                boxShadow: isHovering ? '0 0 0 2px var(--color-gold)' : undefined,
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
      }}
    >
      <div style={{ position: 'relative', width: '100%', paddingTop: '66%', background: '#e6e1d6' }}>
{photo && (
            // priority (2026-09-25, PageSpeed re-audit): every card image used
            // to render with next/image's default loading="lazy" +
            // fetchPriority="auto" — including the first card in the grid,
            // which sits inside the initial viewport on every listing
            // search-results page (city/neighborhood/search). Lazy-loading an
            // image that's already visible on load means the browser doesn't
            // even discover the request until an IntersectionObserver fires
            // post-hydration, which was directly delaying LCP (measured
            // 7-8.6s on PageSpeed's mobile test for a page whose largest
            // paint IS this image). ListingResultsLayout now passes
            // priority=true for the first few cards (the first visible row),
            // which makes next/image switch those to loading="eager" +
            // fetchPriority="high" + an actual <link rel="preload"> in
            // <head> — everything below the fold stays lazy as before.
            <Image
              src={isMlsPhoto(photo) ? mlsPhoto(photo, '640x480') : photo}
              unoptimized={isMlsPhoto(photo)}
              alt={listingPhotoAlt(listing)}
              fill
              sizes="(max-width: 768px) 100vw, 25vw"
              style={{ objectFit: 'cover' }}
              priority={priority}
            />
        )}
        <div style={{ position: 'absolute', top: 10, left: 10, right: 92, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
{/* Pending badge (2026-09-13, per Ryan: "Show all listings from the
                MLS...not just current ones" — clarified as Active + Pending).
                Cards previously only ever showed Active listings, so there was
                no need for a status badge here; now that Pending listings can
                appear in the same grids, this flags them so a visitor doesn't
                think an under-contract home is still open to offers. Sold/Off
                Market never reach this card at all (buildWhereClause's
                default excludes them), so this only ever needs to handle
                Pending — matches the gold used for the same status on the
                Property Detail page (app/listings/[id]/page.js's STATUS_COLOR). */}
{/* SOLD badge with the close date (2026-10-04, per Ryan: show sold homes
    for 30 days with the date they closed on the photo) — red to read as
    clearly unavailable, unlike Pending's gold. */}
{listing.status === 'Sold' && (
              <div
               style={{
                                 padding: '6px 12px',
                                 borderRadius: 14,
                                 textAlign: 'center',
                                 background: '#b42318',
                                 color: '#fff',
                                 fontSize: 12,
                                 fontWeight: 700,
                                 letterSpacing: 0.4,
                                 boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
               }}
            >
              SOLD{formatSoldDate(listing.closeDate) ? ` ${formatSoldDate(listing.closeDate)}` : ''}
              {/* Sold price under the SOLD wording (2026-10-04, per Ryan —
                  Space Coast MLS allows IDX sites to show sold data). */}
              {listing.closePrice != null && (
                <div style={{ fontSize: 13, letterSpacing: 0.2, marginTop: 2 }}>{formatPrice(listing.closePrice)}</div>
              )}
                </div>
          )}
{/* CONTINGENT badge (2026-10-04, per Ryan) — under contract with
    contingencies (backup offers often still accepted); amber, between
    Active and Pending's gold. statusLabel comes from the backend. */}
{listing.statusLabel === 'Contingent' && (
              <div
               style={{
                                 padding: '6px 12px',
                                 borderRadius: 999,
                                 background: '#d97706',
                                 color: '#fff',
                                 fontSize: 12,
                                 fontWeight: 700,
                                 letterSpacing: 0.4,
                                 boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
               }}
            >
              CONTINGENT
                </div>
          )}
{listing.status === 'Pending' && listing.statusLabel !== 'Contingent' && (
              <div
               style={{
                                 padding: '6px 12px',
                                 borderRadius: 999,
                                 background: 'var(--color-gold)',
                                 color: '#fff',
                                 fontSize: 12,
                                 fontWeight: 700,
                                 letterSpacing: 0.4,
                                 boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
               }}
            >
              PENDING
                </div>
          )}
{/* CDOM badge (2026-08-15, per Ryan, referencing a Zillow listing
                card's "742 days on Zillow" badge and his own MLS system's
                DOM/CDOM field — explicitly "Do not show Zillow"; clarified same
                day: "Just show the number for CDOM ... So if the CDOM shows 38
                then it should say '38 Days on Market'" — exact wording/casing
                below matches that, no singular/plural swap for "1").
                listing.daysOnMarket is computed backend-side from the MLS
                feed's OriginalOnMarketTimestamp, i.e. real CDOM semantics, not
                plain DOM (see backend/src/utils/daysOnMarket.js and
                schema.sql's comment on listings.on_market_date) — null for
                listings with no on-market date on file (manually-entered
                listings, or ones synced before this field existed), in which
                case the badge is simply omitted rather than showing a
                placeholder. Explicit `!= null` (not truthy) so a real "0 Days
                on Market" listing (synced today) still shows the badge. */}
{nextOpenHouse && (
              <div className="card-open-house-badge">
                <span className="card-open-house-badge__label">Open House</span> {shortOpenHouseLabel(nextOpenHouse, { timeOnly: Boolean(openHouse) })}
              </div>
          )}
{!nextOpenHouse && listing.daysOnMarket != null && listing.status !== 'Sold' && (
              <div
               style={{
                                 padding: '6px 12px',
                                 borderRadius: 999,
                                 background: 'rgba(255,255,255,0.92)',
                                 color: 'var(--color-ink)',
                                 fontSize: 12,
                                 fontWeight: 700,
                                 boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
               }}
            >
{listing.daysOnMarket} {listing.daysOnMarket === 1 ? 'Day' : 'Days'} on Market
  </div>
          )}
</div>
        <button
          type="button"
          onClick={toggleFavorite}
          aria-label={favorited || savedByEmail ? 'Saved' : 'Save this home'}
          title={signedIn ? undefined : 'Sign in to save favorites'}
          style={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        border: 'none',
                        background: 'rgba(255,255,255,0.9)',
                        cursor: 'pointer',
                        fontSize: 16,
          }}
        >
{favorited || (!signedIn && savedByEmail) ? '♥' : '♡'}
</button>
{/* 🔔 price-drop alerts for this one home, left of the heart (2026-10-10,
    per Ryan) — CardAlertButton.js. Not on sold homes. */}
{listing.status !== 'Sold' && <CardAlertButton listing={listing} />}
  </div>

      <div style={{ padding: 14 }}>
        <p style={{ display: 'flex', alignItems: 'baseline', gap: 6, fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
{listing.status === 'Sold' && listing.closePrice != null
  ? `Sold ${formatPrice(listing.closePrice)}`
  : formatPrice(listing.price)}
{priceReduction != null && listing.status !== 'Sold' && (
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-error)' }}>
{/* Arrow enlarged (2026-08-15, per Ryan: "the red arrow ...
                    hard to see") — its own span at a bigger font-size than
                    the reduction amount next to it, so the glyph reads
                    clearly at a glance without the whole indicator's text
                    growing out of proportion with the price line it sits
                    next to. */}
              <span style={{ fontSize: 18, verticalAlign: -2 }}>↓</span> {formatPrice(priceReduction)}
                </span>
          )}
{/* List Price/SqFt on the card (2026-09-20, per Ryan). Same
              listing.listPricePerSqft field already shown on the Property
              Detail page (computed server-side, price/sqft — see that
              page's 2026-09-14 comment), added here in the price line's own
              flex row rather than the already-dense bd/ba/sqft/Year
              Built/Rental Restrictions line below: this line has real
              spare horizontal room next to the price on a card this width,
              and a light, smaller, regular-weight treatment keeps it from
              competing with the bold price or making the card feel busier.
              Land-gated same as the detail page (no sqft to divide by).
              isPricePerSqftPlausible() (2026-09-20, same day, per Ryan
              flagging a Harbor Island Beach Club condo showing
              $299,750/SqFt off a bad sqft=4 sync) guards this the same way
              on the detail page — see its comment in lib/constants.js for
              the bounds and why this needed a shared check rather than
              trusting listPricePerSqft outright. */}
{/* Sold homes show sold price/SqFt instead (2026-10-04, per Ryan). */}
{!isLand && soldPricePerSqft(listing) != null ? (
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-muted-dark)' }}>
{formatPrice(soldPricePerSqft(listing))}/SqFt
              </span>
          ) : !isLand && listing.status !== 'Sold' && isPricePerSqftPlausible(listing) && (
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-muted-dark)' }}>
{formatPrice(listing.listPricePerSqft)}/SqFt
              </span>
          )}
</p>
{priceReduction != null && listing.status !== 'Sold' && <CardPriceHistory listingId={listing.id} />}
{showAssocFee && (
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink)', marginBottom: 4 }}>
            HOA {formatHoaLine(listing)}
</p>
        )}
        <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 8 }}>{listing.address}</p>
{/* Aripeka builder tag (2026-12-27, per Ryan) — lib/listingBuilder.js. */}
{builderTag && (
            <p className="card-builder-tag" style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-gold-text)', marginBottom: 8, marginTop: -4 }}>
            {builderTag}
</p>
        )}
{/* MLS # on the card (2026-09-10, per Ryan). Same public listing.mlsNumber
              field already shown on the Property Detail page (app/listings/[id]/page.js)
              — NOT listing.mlsId, which is Spark's internal record id and not meant for
              display (see that page's 2026-08-10 fix). Omitted rather than showing a
              placeholder when the feed hasn't supplied it yet, same pattern as the rest
              of this card. */}
{listing.mlsNumber != null && (
            <p style={{ fontSize: 11, color: 'var(--color-muted-dark)', marginBottom: 8, marginTop: -4 }}>
            MLS #: {listing.mlsNumber}
</p>
        )}

{isLand ? (
            <p style={{ fontSize: 12, color: 'var(--color-muted-dark)' }}>
{listing.acreage ? `${listing.acreage} acres` : ''} {listing.zoning ? `· ${listing.zoning}` : ''}
</p>
        ) : (
                    <p style={{ fontSize: 12, color: 'var(--color-muted-dark)' }}>
          {listing.beds ?? '—'} bd · {listing.baths ?? '—'} ba · {listing.sqft ? `${listing.sqft.toLocaleString()} sqft` : '—'}
{/* "Year Built" (2026-08-26, per Ryan, referencing a Space Coast
                  MLS listing screenshot showing "Year Built: 1995") — Homes
                  and Condos only (Land has no structure), same bd/ba/sqft
                  line as Rental Restrictions. Omitted when the MLS hasn't
                  populated it (older sync, or a manually-entered listing),
                  same "omit rather than show a placeholder" pattern used
                  elsewhere on this card. */}
{listing.yearBuilt != null ? ` · Year Built: ${listing.yearBuilt}` : ''}
{showRentalRestrictions ? ` · Rental Restrictions: ${listing.rentalRestrictions}` : ''}
</p>
        )}
{/* mapWaterfront() (backend) falls back to the literal string 'None'
              when a listing has no real ocean/river signal, rather than null —
              so this must explicitly exclude 'None', same guard already used
              on the Property Detail page (app/listings/[id]/page.js), or every
              non-waterfront card would show a "None" badge as if it were a
              real feature (found 2026-08-11, per Ryan). */}
{listing.waterfront && listing.waterfront !== 'None' && (
            <p style={{ fontSize: 11, color: 'var(--color-success)', marginTop: 6, fontWeight: 600 }}>{listing.waterfront}</p>
        )}
</div>
  </Link>
  );
}
