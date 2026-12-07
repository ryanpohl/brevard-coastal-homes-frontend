'use client';

import TextQrButton from '@/components/TextQrButton';
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  PROPERTY_TYPE_TO_SLUG,
  OCEANFRONT_CITY_SLUGS,
  OCEANFRONT_PROPERTY_TYPE_TO_SLUG,
  OCEANFRONT_LISTINGS_SLUG,
  RIVERFRONT_CITY_SLUGS,
  RIVERFRONT_LISTINGS_SLUG,
} from '@/lib/siteConstants';
import {
  NEIGHBORHOOD_NAV_GROUPS,
  NEIGHBORHOOD_NAV_LABELS,
  groupNeighborhoodsForNav,
} from '@/lib/neighborhoodNav';
import AuthPanel from './AuthPanel';
import ContactModal from './ContactModal';

// Neighborhoods whose "Search by Neighborhood" dropdown entry also gets a
// "Condos" link, on top of the shared "<Name> Listings" + "Homes" treatment
// every neighborhood now uses (see the map below). Originally added
// 2026-08-20 per Ryan ("make harbor Island island Beach Club & Aquarina
// look just like the Indialantic screenshot") when only these two had the
// header/Homes/Condos format and every other neighborhood was a single flat
// link. A same-day follow-up ("add the word Listings after each
// Neighborhood that doesn't have it already... add home links under
// [the other 8 neighborhoods]... Do not add condos link to any of those
// though") extended the header + Homes treatment to every neighborhood, so
// this set is now just the allowlist for the extra Condos link, not a gate
// on the header/Homes treatment itself.
// Waterfront lot pages (2026-11-08, per Ryan) — see WATER_LAND_PAGES in
// lib/constants.js (kept as plain lists here so the browser bundle doesn't
// pull in lib/constants.js).
const OCEANFRONT_LOTS_NAV = ['melbourne-beach'];
const RIVERFRONT_LOTS_NAV = ['merritt-island', 'melbourne-beach'];
const NEIGHBORHOOD_CONDO_PAGE_SLUGS = new Set(['harbor-island-beach-club', 'aquarina', 'beach-woods', 'heritage-isle', 'pangea-park', 'cocoa-village']);

// Neighborhoods whose "Search by Neighborhood" dropdown entry also gets a
// "Lots" link, filtered to that neighborhood's Land listings. Added
// 2026-08-21 per Ryan ("under Aripeka add a 'Lots' link connected to a
// Aripeka Lots page") — scoped to Aripeka only, not a general pattern.
// Aripeka's neighborhood page already supports a Land-filtered view (see
// lib/constants.js's ARIPEKA_PROPERTY_TYPE_OPTIONS, which includes 'Land'
// alongside 'Home' — Aripeka drops Condos/Townhomes entirely, per Ryan,
// 2026-08-05), so this reuses that existing route/filter rather than
// building a new page.
const NEIGHBORHOOD_LOTS_PAGE_SLUGS = new Set(['aripeka']);

// Cities whose "Search by City" dropdown entry also gets a "Lots" link,
// right next to Homes (and Condos, when shown) — added 2026-08-30 per
// Ryan: "Add Lots link right next to Homes on the Merritt Island Listings,
// Cocoa Beach Listings & Melbourne Beach Listings." Unlike
// NEIGHBORHOOD_LOTS_PAGE_SLUGS above (which filters a neighborhood's one
// combined listings route via ?propertyType=Land, since neighborhoods have
// no dedicated Land route), every city already has its own real
// /{citySlug}/land-for-sale page (see app/[citySlug]/[propertySlug]/page.js
// and PROPERTY_TYPE_TO_SLUG.Land) — this just links straight to it, the
// same way the Homes/Condos links below do for PROPERTY_TYPE_TO_SLUG.Home/
// .Condo.
const CITY_LOTS_NAV_SLUGS = new Set(['merritt-island', 'cocoa-beach', 'melbourne-beach']);

/**
 * Top nav. Matches the design spec's dropdown behavior: opens on hover/click,
 * closes on a ~250ms delay after the mouse leaves (so users can move
 * diagonally from the trigger into the panel), and only one top-level menu
 * is open at a time. See design/README.md's "Header/filter dropdown menus"
 * section for the full spec this recreates.
 */
// Search by City groups (2026-10-04, per Ryan): beach towns first, then
// mainland cities, instead of the backend's mixed order. A city not listed
// here (e.g. one added later) falls into the last group so it never disappears.
// Cities shown with Condos only in Search by City and Search Oceanfront
// (2026-11-07, per Ryan: Cape Canaveral).
const CONDOS_ONLY_NAV = ['cape-canaveral'];
const OCEANFRONT_CONDOS_ONLY = CONDOS_ONLY_NAV;

const CITY_NAV_GROUPS = [
  { label: 'Beachside', slugs: ['cocoa-beach', 'satellite-beach', 'indian-harbour-beach', 'indialantic', 'melbourne-beach', 'cape-canaveral'] },
  // Merritt Island is its own island (between the Indian and Banana Rivers),
  // not mainland — named in the label per Ryan (2026-10-05).
  { label: 'Mainland & Merritt Island', slugs: ['melbourne', 'rockledge', 'merritt-island', 'viera', 'viera-west'] },
];

function groupCitiesForNav(cities) {
  const listed = new Set(CITY_NAV_GROUPS.flatMap((g) => g.slugs));
  const groups = CITY_NAV_GROUPS.map((g) => ({
    label: g.label,
    cities: g.slugs.map((slug) => cities.find((c) => c.slug === slug)).filter(Boolean),
  }));
  groups[groups.length - 1].cities.push(...cities.filter((c) => !listed.has(c.slug)));
  return groups.filter((g) => g.cities.length);
}

export default function Nav({ cities = [], neighborhoods = [] }) {
  const { signedIn, user, signOut } = useAuth();
  // "Search Oceanfront" (2026-08-22, per Ryan) — a dedicated top-level nav
  // item, separate from "Search by City" above, listing only the 5
  // barrier-island cities that actually get Oceanfront landing pages (see
  // OCEANFRONT_CITY_SLUGS in lib/constants.js). Filtering the real
  // `cities` prop (rather than hardcoding city objects) keeps this in
  // sync with each city's real name/slug automatically.
  const oceanfrontCities = cities.filter((city) => OCEANFRONT_CITY_SLUGS.includes(city.slug));
  // "Search Riverfront" (2026-09-29, per Ryan) — a sibling top-level nav
  // item to Search Oceanfront, listing the 8 cities with real river/Indian
  // River-front inventory (see RIVERFRONT_CITY_SLUGS in lib/constants.js).
  // Unlike oceanfrontCities above, this includes Melbourne and Rockledge —
  // both excluded from Search Oceanfront (see CITIES_EXCLUDING_OCEANFRONT
  // in app/[citySlug]/[propertySlug]/page.js) since they're mainland
  // cities with no ocean frontage, but they do front the Indian River.
  // Cape Canaveral's riverfront page exists but isn't in this menu (2026-11-07, per Ryan).
  const riverfrontCities = cities.filter((city) => RIVERFRONT_CITY_SLUGS.includes(city.slug) && city.slug !== 'cape-canaveral');
  // 'signin'/'join' merged into a single 'auth' key (2026-08-16) — see the
  // "Sign In/Register" NavLink below and AuthPanel.js's own top comment.
  const [openMenu, setOpenMenu] = useState(null); // 'city' | 'neighborhood' | 'oceanfront' | 'riverfront' | 'account' | 'auth' | null
  // Phone menu (2026-10-04, per Ryan): below 640px the six nav links hide
  // behind a "☰ Menu" button so the hero search shows without scrolling.
  // Closes on every route change (Nav persists across client navigation).
  const [mobileOpen, setMobileOpen] = useState(false);
  const [neighborhoodTab, setNeighborhoodTab] = useState(NEIGHBORHOOD_NAV_GROUPS[0].label);
  // Hover switches tabs only after a short pause (2026-12-01, per Ryan: moving
  // the mouse down to Adelaide crossed the Mainland tab and switched the menu).
  const tabHoverTimer = useRef(null);
  const hoverTab = (label) => {
    clearTimeout(tabHoverTimer.current);
    tabHoverTimer.current = setTimeout(() => setNeighborhoodTab(label), 300);
  };
  const leaveTab = () => clearTimeout(tabHoverTimer.current);
  const pathname = usePathname();
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);
  // Separate from openMenu, same reasoning as SearchBar.js's scheduleModalOpen:
  // this is a body-portaled modal (see ContactModal.js), not one of the
  // nav-anchored dropdown panels openMenu tracks.
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const closeTimer = useRef(null);
  const containerRef = useRef(null);

  // Sign In/Register opened by mere hover (2026-10-13, per Ryan: "the sign
  // in/register pop up stays up for a long time"). Hovering the button on
  // the way somewhere else opened the panel, and the auth exemptions below
  // then kept it up until an outside click. The panel is now "pinned" only
  // once the visitor clicks the button or clicks/focuses inside the panel;
  // until then it closes on mouse-out like the dropdown menus do.
  const authPinned = useRef(false);

  const openNow = useCallback((key) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (key === 'auth') {
      setOpenMenu((current) => {
        if (current !== 'auth') authPinned.current = false;
        return 'auth';
      });
      return;
    }
    setOpenMenu(key);
  }, []);

  // Tapping/clicking a trigger toggles it (open <-> closed) instead of just
  // opening it — mirrors FilterBar.js's 2026-08-13 mobile-touch fix (see
  // its own toggleOnClick for the full writeup of why this is needed:
  // touch has no hover-out, so a trigger that only ever opens gets stuck
  // open once tapped). Nav.js never received that same fix when
  // FilterBar.js did — this closes that gap (2026-08-14, per Ryan: "make
  // sure the website is very mobile friendly").
  const toggleOnClick = useCallback((key) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (key === 'auth') {
      // A click on a hover-opened panel pins it instead of closing it —
      // otherwise hover-then-click (the normal mouse path) shut the panel
      // the visitor was trying to open.
      setOpenMenu((current) => {
        if (current === 'auth' && !authPinned.current) {
          authPinned.current = true;
          return 'auth';
        }
        authPinned.current = current !== 'auth';
        return current === 'auth' ? null : 'auth';
      });
      return;
    }
    setOpenMenu((current) => (current === key ? null : key));
  }, []);

  // Sign In/Register / My Account are click-driven forms, not hover-driven
  // navigation menus — unlike Search by City/Neighborhood, closing them
  // just because the mouse drifted off the nav bar (e.g. to read a listing
  // while typing) silently discards whatever the visitor had typed, since
  // AuthPanel remounts with blank fields the next time it opens. Found
  // 2026-08-14 (Ryan: "the pop up window for join/create account... keeps
  // disappearing before I can fill out all the information") and
  // reproduced directly: opening Join, typing into all three fields, then
  // just moving the mouse off the nav bar (onto the map/listing area, as a
  // real visitor's cursor naturally would while reading the page) closed
  // the panel ~250ms later even mid-focus in the Password field. These
  // panels are still fully closable — via clicking their own trigger again
  // (toggleOnClick), clicking anywhere outside the nav
  // (handleOutsideInteraction below), or a successful sign-in/join/sign-out
  // — just never via this hover-timeout. ('signin'/'join' merged into
  // 'auth' 2026-08-16, see the NavLink below.)
  const scheduleClose = useCallback(() => {
    if ((openMenu === 'auth' && authPinned.current) || openMenu === 'account') return;
    closeTimer.current = setTimeout(() => setOpenMenu(null), 250);
  }, [openMenu]);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  // Immediately closes whatever menu is open — wired to non-dropdown nav
  // items (brand link, Looking to Sell, Contact Us) so hovering one of
  // those closes a dropdown left open from a sibling trigger, instead of
  // it lingering until the mouse leaves the whole nav bar.
  //
  // Same 'auth'/'account' exemption as scheduleClose above (2026-09-10, per
  // Ryan: "the sign in/register popup disappears... as soon as I pass over
  // the contact link"). Root cause: this fires on mere mouseenter of
  // Looking to Sell/Contact Us/the brand link with no debounce, and had no
  // guard at all — so simply moving the cursor from the Sign In/Register
  // trigger down toward the email field, crossing over Contact Us on the
  // way, killed the panel instantly (and wiped whatever the visitor had
  // already typed). The 2026-08-14 fix on scheduleClose only covered
  // leaving the whole nav bar; it missed this second, unconditional close
  // path. Dropdown menus (city/neighborhood/oceanfront) still close
  // immediately on a sibling hover as before — only the click-driven
  // auth/account panels now survive it, consistent with them only ever
  // closing via their own trigger, an outside click, or a successful
  // sign-in/join/sign-out.
  const closeNow = useCallback(() => {
    if (openMenu === 'auth' || openMenu === 'account') return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(null);
  }, [openMenu]);

  // Unconditional version of closeNow, for the one spot (Contact Us's
  // click handler below) that needs to close an open auth/account panel
  // too — a deliberate click on Contact Us is a real "I'm done with that
  // panel" signal, unlike closeNow's hover-triggered call, which is a
  // false positive when the cursor is just passing over the link on its
  // way somewhere else (see closeNow's comment above).
  const forceClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(null);
  }, []);

  // Second half of the 2026-08-14 mobile-touch fix (see toggleOnClick
  // above): closes whatever menu is open when a tap/click lands outside
  // the whole nav bar (a listing card, the hero, blank page space) —
  // same as FilterBar.js's handleOutsideInteraction. Without this, tapping
  // away from an open City/Neighborhood/Sign In/Join panel on a touch
  // device would leave it stuck open, since there's no mouse to trigger
  // onMouseLeave.
  useEffect(() => {
    if (!openMenu) return undefined;
    function handleOutsideInteraction(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('click', handleOutsideInteraction);
    document.addEventListener('touchstart', handleOutsideInteraction);
    return () => {
      document.removeEventListener('click', handleOutsideInteraction);
      document.removeEventListener('touchstart', handleOutsideInteraction);
    };
  }, [openMenu]);

  return (
    <div
      ref={containerRef}
      // White header redesign (2026-09-04, per Ryan: match a reference
      // real-estate site's header — centered serif wordmark, hairline
      // rules, a plain caps nav row, all on white instead of the previous
      // solid navy bar). borderBottom replaces the navy bar's implicit
      // separation from the cream body (--color-bg) below, since white on
      // white needs an explicit line where navy on cream didn't.
      style={{ background: '#fff', position: 'relative', zIndex: 30, borderBottom: '1px solid var(--color-border-light)' }}
      onMouseLeave={scheduleClose}
      onMouseEnter={cancelClose}
    >
      {/* "Call or Text: 321-350-7661" utility strip (2026-08-29, per Ryan:
          add the phone number to the top of the homepage — shown 3
          placement options, Ryan picked this one: a thin bar spanning the
          full width above the rest of the nav, rather than crowding it
          into the top row next to Sign In/Register or squeezing it under
          the logo). Hardcoded literal number, same reasoning as the
          existing "Call or Text" lines in ContactModal.js/Footer.js —
          AGENT_INFO.phone (NEXT_PUBLIC_BUSINESS_PHONE) is confirmed empty
          on the live production bundle per CLAUDE.md's 2026-08-04 note, so
          a conditional render on it would silently show nothing. Uses the
          same --color-gold token as those two for visual consistency.
          borderBottom switched from a white-tinted rgba to
          --color-border-light with the 2026-09-04 white-header redesign
          (the old rgba(255,255,255,0.08) was invisible against white).
          fontSize bumped 13 -> 15 (2026-09-08, per Ryan: "make ... Call or
          Text 321-350-7661 a little larger on the top of the homepage"). */}
      {/* Back on every screen size (2026-10-12, per Ryan), now just
          "Call or Text: 321-350-7661" with no name or brokerage line; the
          header-corner version was removed. "Showings & Questions:" added
          2026-10-16, per Ryan. */}
      <div
        className="nav-phone-strip"
        style={{
          textAlign: 'center',
          padding: '6px 16px',
          fontSize: 15,
          fontWeight: 700,
          color: 'var(--color-gold-text)',
          letterSpacing: 0.3,
          borderBottom: '1px solid var(--color-border-light)',
        }}
      >
        Showings &amp; Questions: Call or <TextQrButton place="header">Text</TextQrButton>{' '}
        <a href="tel:+13213507661" style={{ color: 'inherit', textDecoration: 'none' }}>
          321-350-7661
        </a>
      </div>

      {/* Centered wordmark + hairline rules, Sign In/Register moved into
          its own top-right slot (2026-09-04 white-header redesign) instead
          of sitting directly beside the logo in a space-between row — see
          .nav-brand-row/.nav-brand-signin in globals.css for the
          positioning (a relative row with an absolutely-positioned
          top-right slot, same pattern as the "My Account" panel below
          already used against the outer container). */}
      <div className="container nav-brand-row">
        <div className="nav-brand-center">
          <Link href="/" onMouseEnter={closeNow} className="nav-brand-wordmark">
            Brevard Coastal Homes
          </Link>
          <div className="nav-brand-rule-row" aria-hidden="true">
            <span className="nav-brand-rule" />
            <span className="nav-brand-rule" />
          </div>
        </div>

        <div className="nav-brand-signin">
          <button
            type="button"
            className="nav-menu-toggle"
            aria-expanded={mobileOpen}
            aria-controls="nav-links-row"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? '✕ Close' : '☰ Menu'}
          </button>
          {signedIn ? (
            <NavLink label={`My Account`} href="/my-account" outline active={openMenu === 'account'} onEnter={() => openNow('account')} />
          ) : (
            // Combined Sign In + Join into one entry point (2026-08-16, per
            // Ryan) — AuthPanel now owns its own Log In/Register tab
            // switcher internally (defaulting to Log In), so one button is
            // enough instead of two separate buttons that opened two
            // separately-configured copies of the same panel. Switched from
            // solid gold to the outlined "clear" gold treatment (2026-09-04,
            // per Ryan: "make the Sign In/Register button clear like the
            // 3rd [header concept]") — see NavLink's `outline` branch below.
            <NavLink
              label="Sign In/Register"
              outline
              active={openMenu === 'auth'}
              onEnter={() => openNow('auth')}
              onToggle={() => toggleOnClick('auth')}
            />
          )}
        </div>
      </div>

      <div
        id="nav-links-row"
        className={`container nav-links-row${mobileOpen ? ' is-open' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          rowGap: 8,
          // Tightened from clamp(16px, 4vw, 36px) (2026-09-29, per Ryan) —
          // paired with the NavLink fontSize/letterSpacing shrink above, see
          // that comment for the "Contact Us wrapped to its own line" story.
          // The 36px max was the main culprit at typical desktop widths (5
          // gaps x 36px = 180px on its own); 22px keeps items from feeling
          // cramped while giving the row the room it needs for all 6 items.
          columnGap: 'clamp(10px, 2vw, 22px)',
          padding: '0 clamp(16px, 4vw, 56px) 16px',
        }}
      >
        {/* Every Link inside these two DropdownPanels gets onClick={closeNow}
            (added 2026-08-14, per Ryan: clicking e.g. Cocoa Beach's Condos
            link navigated correctly but left the whole dropdown panel
            sitting open on top of the new page). Root cause: Nav lives in
            the root layout, so it persists across a client-side route
            change instead of remounting — `openMenu` state just carries
            over unchanged from before the click, and nothing was resetting
            it back to null when a link inside the panel was the thing that
            triggered the navigation (as opposed to tapping the trigger
            again or tapping outside, both already handled above). */}
        <NavLink
          label="Search by City"
          bare
          active={openMenu === 'city'}
          onEnter={() => openNow('city')}
          onToggle={() => toggleOnClick('city')}
          panel={
            openMenu === 'city' && (
              // Six across so Cape Canaveral fits on the Beachside row (2026-11-07, per Ryan).
              <DropdownPanel grid={6}>
                {groupCitiesForNav(cities).map((group) => (
                  <Fragment key={group.label}>
                    <div className="nav-group-label">{group.label}</div>
                    {group.cities.map((city) => (
                      <div key={city.slug}>
                        {/* "<City> Listings" header made a live link (2026-09-01,
                            per Ryan: "make the ... City Listings ... live
                            links... When users click on the Listings page show
                            all the listings which include Homes, Condos, & Lots")
                            — goes to the new bare /{citySlug} route (see
                            app/[citySlug]/page.js), which defaults to every
                            property type combined instead of one type baked
                            into the URL like the Homes/Condos/Lots links below. */}
                        <Link
                          href={`/${city.slug}`}
                          className="hero-search-item nav-dropdown-label nav-dropdown-link"
                          style={cityListingsLabelStyle}
                          onClick={closeNow}
                        >
                          {city.name}
                        </Link>
                        {/* Cape Canaveral: Condos only (2026-11-07, per Ryan). */}
                        {!CONDOS_ONLY_NAV.includes(city.slug) && (
                          <Link
                            href={`/${city.slug}/${PROPERTY_TYPE_TO_SLUG.Home}`}
                            className="hero-search-item nav-dropdown-link"
                            style={cityHomeLinkStyle}
                            onClick={closeNow}
                          >
                            Homes
                          </Link>
                        )}
                        {city.showCondosInNav !== false && (
                          <Link
                            href={`/${city.slug}/${PROPERTY_TYPE_TO_SLUG.Condo}`}
                            className="hero-search-item-secondary nav-dropdown-link"
                            // Condos keeps its own bottom padding (gridCondoLinkStyle)
                            // when it's the last link in the stack, same as before —
                            // but for CITY_LOTS_NAV_SLUGS cities, Lots (below) is now
                            // last instead, so Condos drops to the "middle link"
                            // padding (cityHomeLinkStyle) it would otherwise never use.
                            style={CITY_LOTS_NAV_SLUGS.has(city.slug) ? cityHomeLinkStyle : gridCondoLinkStyle}
                            onClick={closeNow}
                          >
                            Condos
                          </Link>
                        )}
                        {CITY_LOTS_NAV_SLUGS.has(city.slug) && (
                          <Link
                            href={`/${city.slug}/${PROPERTY_TYPE_TO_SLUG.Land}`}
                            className="hero-search-item-secondary nav-dropdown-link"
                            style={gridCondoLinkStyle}
                            onClick={closeNow}
                          >
                            Lots
                          </Link>
                        )}
                      </div>
                    ))}
                  </Fragment>
                ))}
              </DropdownPanel>
            )
          }
        />
        <NavLink
          label="Search by Neighborhood"
          bare
          active={openMenu === 'neighborhood'}
          onEnter={() => {
            if (openMenu !== 'neighborhood') setNeighborhoodTab(NEIGHBORHOOD_NAV_GROUPS[0].label);
            openNow('neighborhood');
          }}
          onToggle={() => {
            if (openMenu !== 'neighborhood') setNeighborhoodTab(NEIGHBORHOOD_NAV_GROUPS[0].label);
            toggleOnClick('neighborhood');
          }}
          panel={
            openMenu === 'neighborhood' && (
              <DropdownPanel grid={5}>
                {/* Every neighborhood shows the City-dropdown-style "<Name>
                    Listings" header + a "Homes" link (2026-08-20 follow-up,
                    per Ryan: "add the word Listings after each Neighborhood
                    that doesn't have it already. Also add home links under
                    Adelaide, Aripeka, Summer lakes, Lansing Island, Tortoise
                    island, Suntree, South Merritt Island, & Viera Builders
                    communities. Do not add condos link to any of those
                    though.") — this replaced the single flat link every
                    neighborhood except Harbor Island Beach Club/Aquarina
                    used before. Only the two slugs in
                    NEIGHBORHOOD_CONDO_PAGE_SLUGS (see above) also get a
                    "Condos" link; every other neighborhood intentionally
                    stops at Homes, per Ryan's explicit "do not add condos
                    link" instruction. "Homes" is explicitly filtered to
                    ?propertyType=Home so it always means Homes only,
                    mirroring the City dropdown's Homes link (which never
                    links to the combined Home+Condo view) — without this
                    param the neighborhood route's listings fetch applies no
                    property-type filter and returns every type combined.
                    "Condos" goes to the same /neighborhoods/[slug] route
                    filtered via ?propertyType=Condo — the route's
                    listings-fetch and SEO metadata (getNeighborhoodSeo)
                    already fully support that query param for every
                    neighborhood (page_seo already has Condo-type rows
                    seeded for all 10), so no new route/page was needed. */}
                {(() => {
                  const groups = groupNeighborhoodsForNav(neighborhoods);
                  const group = groups.find((g) => g.label === neighborhoodTab) || groups[0];
                  if (!group) return null;
                  return (
                  <Fragment>
                    <div className="nav-tab-row" role="tablist">
                      {groups.map((g) => (
                        <button
                          key={g.label}
                          type="button"
                          role="tab"
                          aria-selected={g.label === group.label}
                          className={`nav-tab${g.label === group.label ? ' is-active' : ''}`}
                          onMouseEnter={() => supportsHover() && hoverTab(g.label)}
                          onMouseLeave={leaveTab}
                          onFocus={() => setNeighborhoodTab(g.label)}
                          onClick={() => {
                            leaveTab();
                            setNeighborhoodTab(g.label);
                          }}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                    {group.neighborhoods.map((n) => (
                      <div key={n.slug}>
                        {/* "<Neighborhood> Listings" header made a live link
                            (2026-09-01, per Ryan: "make the Neighborhood ...
                            live links... When users click on the Listings page
                            show all the listings which include Homes, Condos, &
                            Lots") — goes to the plain /neighborhoods/{slug} URL
                            with no ?propertyType= param, which this route
                            already treats as "every type combined" (see this
                            page's own top comment: "defaulting to showing all
                            types"), so no new route was needed here unlike the
                            City dropdown's header (see app/[citySlug]/page.js). */}
                        <Link
                          href={`/neighborhoods/${n.slug}`}
                          className="hero-search-item nav-dropdown-label nav-dropdown-link"
                          style={cityListingsLabelStyle}
                          onClick={closeNow}
                        >
                          {NEIGHBORHOOD_NAV_LABELS[n.slug] || n.name}
                          {n.comingSoon && <span className="nav-coming-soon"> (Coming Soon)</span>}
                        </Link>
                        {/* "Homes" normally means ?propertyType=Home only (see
                            the comment above). Widened to Home+Land for
                            neighborhoods in NEIGHBORHOOD_LOTS_PAGE_SLUGS (per
                            Ryan, 2026-08-21: "also display the lots in the
                            aripeka homes section. So on the Aripeka homes
                            section display both homes & Lots") — currently
                            Aripeka only. The standalone "Lots" link below still
                            exists for a Land-only view; this just makes the
                            Homes section itself include Land too, rather than
                            requiring a visitor to combine them manually via the
                            Property Type filter. */}
                        {!n.comingSoon && (
                          <Link
                            href={`/neighborhoods/${n.slug}/homes-for-sale`}
                            className="hero-search-item nav-dropdown-link"
                            style={cityHomeLinkStyle}
                            onClick={closeNow}
                          >
                            Homes
                          </Link>
                        )}
                        {NEIGHBORHOOD_CONDO_PAGE_SLUGS.has(n.slug) && (
                          <Link
                            href={`/neighborhoods/${n.slug}/condos-for-sale`}
                            className="hero-search-item-secondary nav-dropdown-link"
                            style={gridCondoLinkStyle}
                            onClick={closeNow}
                          >
                            Condos
                          </Link>
                        )}
                        {NEIGHBORHOOD_LOTS_PAGE_SLUGS.has(n.slug) && (
                          <Link
                            href={`/neighborhoods/${n.slug}/lots-for-sale`}
                            className="hero-search-item-secondary nav-dropdown-link"
                            style={gridCondoLinkStyle}
                            onClick={closeNow}
                          >
                            Lots
                          </Link>
                        )}
                      </div>
                    ))}
                  </Fragment>
                  );
                })()}
              </DropdownPanel>
            )
          }
        />
        {/* "Search Oceanfront" (2026-08-22, per Ryan: "How would you
            recommend also showing Oceanfront Condos & Homes in cities of
            Cocoa Beach, Melbourne Beach, Satellite Beach, Indialantic, &
            Indian Harbour Beach... Would you add 'Search Oceanfront' next
            to 'Search by Neighborhood'"). A brand-new top-level nav item,
            deliberately its own dropdown rather than folded into the
            existing "Search by City" dropdown above — that dropdown has
            its own carefully-tuned mobile-overflow-fix history (see
            DropdownPanel's comment below), and a visitor looking
            specifically for oceanfront property is better served by a
            short, dedicated 5-city list than hunting for it inside the
            full 10-city dropdown. Links to the dedicated Oceanfront
            landing pages built in app/[citySlug]/[propertySlug]/page.js
            (see OCEANFRONT_CITY_SLUGS/OCEANFRONT_PROPERTY_TYPE_TO_SLUG in
            lib/constants.js). */}
        <NavLink
          label="Search Oceanfront"
          bare
          active={openMenu === 'oceanfront'}
          onEnter={() => openNow('oceanfront')}
          onToggle={() => toggleOnClick('oceanfront')}
          panel={
            openMenu === 'oceanfront' && (
              <DropdownPanel grid={6}>
                {oceanfrontCities.map((city) => (
                  <div key={city.slug}>
                    {/* "<City> Listings" header made a live link (2026-09-01,
                        per Ryan: "make ... Search Oceanfront live links ...
                        Make ... 'Cocoa Beach Listings' Live... show all the
                        listings") — goes to the new combined
                        oceanfront-listings propertySlug (see
                        OCEANFRONT_LISTINGS_SLUG in lib/constants.js and
                        app/[citySlug]/[propertySlug]/page.js's
                        isOceanfrontCombined), i.e. Oceanfront Homes +
                        Oceanfront Condos together for this city — Oceanfront
                        has no Land pages at all, so "every type" here means
                        both of the two types that actually exist. */}
                    <Link
                      href={`/${city.slug}/${OCEANFRONT_LISTINGS_SLUG}`}
                      className="hero-search-item nav-dropdown-label nav-dropdown-link"
                      style={cityListingsLabelStyle}
                      onClick={closeNow}
                    >
                      {city.name}
                    </Link>
                    {/* Cape Canaveral: oceanfront condos only (2026-11-07, per Ryan). */}
                    {!OCEANFRONT_CONDOS_ONLY.includes(city.slug) && (
                      <Link
                        href={`/${city.slug}/${OCEANFRONT_PROPERTY_TYPE_TO_SLUG.Home}`}
                        className="hero-search-item nav-dropdown-link"
                        style={cityHomeLinkStyle}
                        onClick={closeNow}
                      >
                        Homes
                      </Link>
                    )}
                    <Link
                      href={`/${city.slug}/${OCEANFRONT_PROPERTY_TYPE_TO_SLUG.Condo}`}
                      className="hero-search-item-secondary nav-dropdown-link"
                      style={gridCondoLinkStyle}
                      onClick={closeNow}
                    >
                      Condos
                    </Link>
                    {OCEANFRONT_LOTS_NAV.includes(city.slug) && (
                      <Link
                        href={`/${city.slug}/oceanfront-land-for-sale`}
                        className="hero-search-item-secondary nav-dropdown-link"
                        style={lotsLinkStyle}
                        onClick={closeNow}
                      >
                        Lots
                      </Link>
                    )}
                  </div>
                ))}
              </DropdownPanel>
            )
          }
        />
        {/* "Search Riverfront" (2026-09-29, per Ryan — asked for a
            dropdown mirroring Search Oceanfront, for the 8 cities with real
            river/Indian River-front inventory). Its own top-level dropdown,
            same reasoning as Search Oceanfront's comment above (a visitor
            looking specifically for riverfront property is better served by
            a short, dedicated list than hunting inside the full City
            dropdown). Unlike Search Oceanfront, this is deliberately just
            ONE link per city rather than a "<City> Listings" header plus
            separate Homes/Condos sub-links — Ryan's own call after seeing a
            two-line-per-city mockup ("You can make the dropdown box smaller
            too since we are combing everything"): Riverfront's inventory is
            a smaller pool than a whole city's, so a Homes-only or
            Condos-only Riverfront link risked landing on a page with very
            few or zero results for some city/type combinations. Links to
            the single combined Riverfront landing page built in
            app/[citySlug]/[propertySlug]/page.js (see
            RIVERFRONT_CITY_SLUGS/RIVERFRONT_LISTINGS_SLUG in
            lib/constants.js) — Home + Condo + Land together, with the
            page's own Property Type filter left visible so a visitor can
            still narrow to just one type. */}
        <NavLink
          label="Search Riverfront"
          bare
          active={openMenu === 'riverfront'}
          onEnter={() => openNow('riverfront')}
          onToggle={() => toggleOnClick('riverfront')}
          panel={
            openMenu === 'riverfront' && (
              <DropdownPanel grid={4}>
                {riverfrontCities.map((city) => (
                  <div key={city.slug}>
                    <Link
                      href={`/${city.slug}/${RIVERFRONT_LISTINGS_SLUG}`}
                      className="hero-search-item nav-dropdown-label nav-dropdown-link"
                      style={cityListingsOnlyLinkStyle}
                      onClick={closeNow}
                    >
                      {city.name}
                    </Link>
                    {RIVERFRONT_LOTS_NAV.includes(city.slug) && (
                      <Link
                        href={`/${city.slug}/riverfront-land-for-sale`}
                        className="hero-search-item-secondary nav-dropdown-link"
                        style={lotsLinkStyle}
                        onClick={closeNow}
                      >
                        Lots
                      </Link>
                    )}
                  </div>
                ))}
              </DropdownPanel>
            )
          }
        />
        {/* About was briefly added here (2026-09-25) then pulled back out
            same day, per Ryan: "afraid it looks too busy" — the top nav is
            built around search/conversion actions (city, neighborhood,
            oceanfront, sell, contact); About is a trust/credibility page,
            not a search action, so it stays footer-only (Company column,
            see Footer.js) rather than competing for space up here. */}
        <NavLink label="Looking to Sell" href="/looking-to-sell" bare onEnter={closeNow} />
        {/* Was a Link to /contact — now opens ContactModal instead, per Ryan
            2026-08-15: "make the Contact Us link ... a pop up window
            instead of its own separate page". forceClose (not closeNow —
            see its comment) runs first so a dropdown, or an open Sign In/
            Register or My Account panel, left open from a sibling trigger
            doesn't linger open behind the modal. */}
        <NavLink
          label="Contact Us"
          bare
          onEnter={closeNow}
          onToggle={() => {
            forceClose();
            setContactModalOpen(true);
          }}
        />
      </div>

      {openMenu === 'account' && signedIn && (
        <div
          className="nav-dropdown-panel"
          style={{
            position: 'absolute',
            top: '100%',
            right: 'clamp(16px, 4vw, 56px)',
            marginTop: 8,
            padding: 18,
            width: 260,
            boxShadow: 'var(--shadow-nav-menu)',
            zIndex: 40,
          }}
        >
          <p style={{ fontWeight: 700, marginBottom: 12, color: '#fff' }}>{user?.name}</p>
          <Link href="/my-account" style={accountRowStyle}>
            My Profile
          </Link>
          <Link href="/my-account#favorites" style={accountRowStyle}>
            Favorite Properties
          </Link>
          <button
            type="button"
            onClick={() => {
              signOut();
              setOpenMenu(null);
            }}
            className="btn btn-outline"
            style={{ width: '100%', marginTop: 8, color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
          >
            Sign Out
          </button>
        </div>
      )}

      {openMenu === 'auth' && (
        <div
          style={{ display: 'contents' }}
          onPointerDownCapture={() => { authPinned.current = true; }}
          onFocusCapture={() => { authPinned.current = true; }}
        >
          <AuthPanel onClose={() => setOpenMenu(null)} />
        </div>
      )}
      {contactModalOpen && <ContactModal onClose={() => setContactModalOpen(false)} />}
    </div>
  );
}

// Gated hover-open (2026-09-07, per Ryan: "Search by city, search by
// neighborhood, & search oceanfront all seem to respond on the 2nd click" —
// "Looking to Sell"/"Contact Us" already respond on the first tap). Root
// cause: every NavLink wraps its trigger in a <div onMouseEnter={onEnter}>,
// and for the three dropdown triggers (plus My Account/Sign In-Register)
// onEnter is openNow(key), which opens the dropdown panel — a visible change
// in response to onMouseEnter. iOS Safari (and most touch browsers) fire a
// synthetic mouseenter on the first tap of anything that could visibly react
// to :hover/mouseenter, to let the visitor "see" the hover state the way a
// real mouse would, and only send the actual click on a second tap of the
// same spot. "Looking to Sell"/"Contact Us" don't have this problem because
// their onEnter is closeNow, which is a no-op when nothing is already open
// (setOpenMenu(null) on an already-null value doesn't re-render), so there's
// no visible change for Safari to preview — nothing to gate there. Same
// supportsHover()-gating pattern already used in ListingCard.js's
// handleMouseEnter/handleMouseLeave for its own JS-driven (not CSS :hover)
// hover effect; see that file's comment for the full writeup. Touch devices
// have no real hover to preview in the first place, so skipping onEnter
// there loses nothing — opening/closing a dropdown on touch is already fully
// handled by toggleOnClick (the trigger's onClick) and the outside-tap
// handler (handleOutsideInteraction), neither of which depends on onEnter.
function supportsHover() {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;
}

function NavLink({ label, href, bare, gold, outline, active, onEnter, onToggle, panel }) {
  const handleMouseEnter = () => {
    if (!supportsHover()) return;
    onEnter?.();
  };
  const base = {
    // Ink instead of white (2026-09-04 white-header redesign) — every
    // NavLink now renders against the header's white background instead of
    // the old navy bar. Doesn't affect the dropdown panels' own text (Search
    // by City/Neighborhood, My Account, Sign In/Join all set their own
    // explicit white text via separate style objects/CSS classes, since
    // those panels intentionally stay dark navy for contrast — see
    // .nav-dropdown-panel's comment in globals.css).
    color: 'var(--color-ink)',
    fontSize: 14,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  };

  let style;
  if (bare) {
    // Plain text nav link — no border/background box, just generous tap
    // padding so it's still comfortable to hit on mobile. Sized up a bit
    // larger than the base (which the Sign In/Join buttons still use)
    // since these links carry more of the header's visual weight.
    //
    // fontSize 16 -> 14, letterSpacing 1 -> 0.5, padding tightened (2026-09-29,
    // per Ryan) — adding "Search Riverfront" made this a 6th top-level item
    // (Search by City / Search by Neighborhood / Search Oceanfront / Search
    // Riverfront / Looking to Sell / Contact Us), and at this row's real-world
    // width (.container caps at 1280px, see globals.css) the original 16px/1px
    // spacing sized these 6 items just wide enough that "Contact Us" wrapped
    // to its own centered line — Ryan flagged it looking stranded. Shrinking
    // the text a bit (plus the tighter columnGap below) keeps all 6 on one
    // row without changing anything else about the header's look.
    style = {
      ...base,
      fontSize: 14,
      letterSpacing: 0.5,
      padding: '6px 3px',
      border: 'none',
      background: 'transparent',
      opacity: active ? 1 : 0.92,
    };
  } else if (gold) {
    style = { ...base, padding: '11px 20px', borderRadius: 3, border: 'none', background: 'var(--color-gold)', color: 'var(--color-ink-dark)' };
  } else if (outline) {
    // "Clear" gold button (2026-09-04, per Ryan: "make the Sign In/Register
    // button clear like the 3rd [header concept]") — transparent
    // background, gold border + text, used for Sign In/Register and My
    // Account in the new white header. Replaces the old default (rgba
    // white-outline) branch below, which relied on the header being dark;
    // that branch is kept as-is for any future non-white usage.
    style = { ...base, padding: '10px 22px', borderRadius: 2, border: '1px solid var(--color-gold-text)', background: 'transparent', color: 'var(--color-gold-text)' };
  } else {
    style = { ...base, padding: '11px 20px', borderRadius: 3, border: '1px solid rgba(255,255,255,0.5)', background: 'transparent' };
  }

  if (href) {
    return (
      <div style={{ position: 'relative' }} onMouseEnter={handleMouseEnter}>
        <Link href={href} className={bare ? 'nav-link-bare' : undefined} style={style}>
          {label}
        </Link>
        {panel}
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }} onMouseEnter={handleMouseEnter}>
      <button
        type="button"
        className={bare ? 'nav-link-bare' : undefined}
        style={{ ...style, cursor: 'pointer' }}
        onClick={onToggle || onEnter}
      >
        {label}
      </button>
      {panel}
    </div>
  );
}

// Anchored to its trigger's own position:relative wrapper (see NavLink)
// so it opens directly underneath the link that triggered it, rather than
// being right-aligned to the whole nav bar regardless of which item opened it.
//
// Mobile overflow fix (2026-08-14, per Ryan: "make sure the website is
// very mobile friendly"). This used to be a hardcoded inline
// `gridTemplateColumns: repeat(${grid}, minmax(140px, 1fr))` with no
// responsive breakpoint at all — since minmax()'s 140px floor applies per
// column, a 5-column grid has a 700px *minimum* content width regardless
// of viewport size, which forced the whole panel (and the page) to
// horizontal-scroll on any phone (measured: 882px of content squeezed
// into a 375px-wide viewport, with 6 of the City dropdown's 10 entries
// pushed off-screen and undiscoverable without scrolling). Fixed two ways:
// (1) the column count now lives in a CSS custom property (--nav-grid-cols)
// consumed by the .nav-grid class in globals.css, which collapses to a
// single column below 480px and 2 columns below 900px — same
// custom-property-driven pattern as this file's own .city-grid, chosen
// because an *inline* gridTemplateColumns can never be overridden by an
// external stylesheet's @media rule (inline styles always win the
// cascade), so the responsive breakpoints have to live in the CSS class
// instead; (2) leftOffset below nudges the panel left, same as
// FilterBar.js's FilterTrigger fix, for cases where even a single-column
// panel would still run past the right edge of the screen because of
// where its trigger sits in the nav bar.
function DropdownPanel({ children, grid }) {
  const panelRef = useRef(null);
  const [leftOffset, setLeftOffset] = useState(0);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const wrap = panel?.parentElement; // the trigger's position:relative wrapper (see NavLink)
    if (!panel || !wrap) return;
    const wrapRect = wrap.getBoundingClientRect();
    const margin = 16;
    const overflowRight = wrapRect.left + panel.offsetWidth - (window.innerWidth - margin);
    setLeftOffset(overflowRight > 0 ? -overflowRight : 0);
  }, []);

  return (
    <div
      ref={panelRef}
      className="nav-dropdown-panel nav-grid"
      style={{
        position: 'absolute',
        top: '100%',
        left: leftOffset,
        marginTop: 8,
        padding: 18,
        maxWidth: 'calc(100vw - 32px)',
        '--nav-grid-cols': grid,
        // Six across only on wider screens (2026-11-07, Cape Canaveral).
        '--nav-grid-cols-md': Math.min(grid, 5),
        boxShadow: 'var(--shadow-nav-menu)',
        zIndex: 40,
      }}
    >
      {children}
    </div>
  );
}

// Font sizes bumped 2026-08-20 per Ryan ("make the text in the drop down
// menus larger on the homepage for search by city & search by
// neighborhood") — these were plain module-level style objects (not
// per-render inline styles keyed off state), so a direct fontSize bump
// was sufficient at the time; no CSS-custom-property/@media indirection
// was needed like PlaceCard's label above, since that ask wasn't
// mobile-specific.
//
// Font size itself was later moved OUT of these objects entirely
// (2026-08-20 follow-up, per Ryan: "make the text ... larger but only on
// mobile") into the .nav-dropdown-label/.nav-dropdown-link classes in
// globals.css — an inline style always wins the cascade over an external
// stylesheet's @media rule (same reason .nav-grid/.place-card-label live
// in globals.css instead of here), so a mobile-only bump can't be
// expressed as a plain number on these objects. The base/desktop sizes
// these objects used to set (15/14) now live as those classes' default,
// non-media rule instead — see globals.css for the full value + the
// mobile-tier bump.
const gridLinkStyle = {
  display: 'block',
  padding: '8px 10px',
  borderRadius: 4,
};

// City/Neighborhood/Oceanfront dropdown items show a "<Name> Listings"
// header link, followed by "Homes"/"Condos"/"Lots" links stacked beneath
// it — the three split the padding gridLinkStyle uses for a single-link
// cell (header keeps its top padding, the links below drop their top/
// bottom padding in turn) instead of each keeping the full 8px and reading
// with an oversized gap between them.
//
// display: 'block' + lineHeight (2026-09-01, per Ryan: "make the drop down
// menu look cleaner... clean up the look when you hover over the links...
// inconsistency in the coloring") — the header used to be a plain
// non-interactive <div>, so it never needed display: 'block' (divs default
// to it). Once it became a live <Link> (see the three dropdown panels
// above), it rendered as an inline <a> by default — on the many names long
// enough to wrap to 2-3 lines (e.g. "Viera Builders Communities Viera West
// Listings"), the .hero-search-item:hover background-color painted one
// separate, ragged box per text line instead of a single clean rectangle
// behind the whole header, which is exactly the blotchy hover coloring
// Ryan's screenshot showed. Matches every link below it (gridLinkStyle/
// gridCondoLinkStyle), which were already block-level and never had this
// problem.
// Menu headings show just the place name (2026-10-04, per Ryan) — the
// trailing "Listings" added 2026-08-20 was dropped as repetitive.
const cityListingsLabelStyle = {
  display: 'block',
  padding: '8px 10px 0',
  fontWeight: 700,
  lineHeight: 1.3,
  borderRadius: 4,
};
const cityHomeLinkStyle = { ...gridLinkStyle, padding: '2px 10px 0' };
// "Lots" right under Condos (or the city name), no gap above it (2026-11-08).

// Search Riverfront's dropdown items (2026-09-29) — unlike
// cityListingsLabelStyle above, this is the ONLY link in its cell (no
// Homes/Condos/Lots sub-links stacked underneath it — see the "Search
// Riverfront" NavLink's own comment for why), so it keeps full top AND
// bottom padding from gridLinkStyle instead of cityListingsLabelStyle's
// bottom-padding-dropped variant.
const cityListingsOnlyLinkStyle = { ...gridLinkStyle, fontWeight: 700, lineHeight: 1.3 };
const gridCondoLinkStyle = {
  display: 'block',
  padding: '2px 10px 8px',
  borderRadius: 4,
};
const lotsLinkStyle = { ...gridCondoLinkStyle, marginTop: -8 };

const accountRowStyle = {
  display: 'block',
  padding: '10px 12px',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  borderRadius: 6,
  marginBottom: 8,
  fontSize: 13,
  fontWeight: 600,
  color: '#fff',
};
