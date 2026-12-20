import Link from 'next/link';
import { notFound } from 'next/navigation';
import * as api from '@/lib/api';
import { formatPrice } from '@/lib/siteConstants';
import { VA_CONDO_LIST_DATE, vaApprovedBuildings } from '@/lib/condoBuildings';
import { CONDO_PRICE_BANDS } from '@/lib/constants';
import ListingCard from '@/components/ListingCard';
import CondoBuildingJump from '@/components/CondoBuildingJump';
import FilterBar from '@/components/FilterBar';
import ListingAlertSignup from '@/components/ListingAlertSignup';
import Faq from '@/components/Faq';
import { ContactBarMessage } from '@/components/MobileContactBar';

// VA-approved condos for sale (2026-12-20, per Ryan: buyers near Patrick
// Space Force Base using VA loans can only buy in a building on the VA's
// approved list). One page per town: every active condo listing in a
// building on the VA's official Condo Report (see VA_CONDO_LIST_DATE and
// vaApprovedBuildings in lib/condoBuildings.js), matched by MLS
// SubdivisionName like the building pages.
export const revalidate = 3600;

const SITE_URL = 'https://brevardcoastalhomes.com';
const VA_CITIES = {
  'cocoa-beach': 'Cocoa Beach',
  'cape-canaveral': 'Cape Canaveral',
  'satellite-beach': 'Satellite Beach',
};

function vaFilter(citySlug, only) {
  const match = vaApprovedBuildings(citySlug)
    .filter((b) => !only || b.name === only.name)
    .flatMap((b) => b.match);
  return match.length ? { city: citySlug, propertyType: 'Condo', subdivisionLike: match.join(',') } : null;
}

export async function generateMetadata({ params }) {
  const { citySlug } = await params;
  const cityName = VA_CITIES[citySlug];
  if (!cityName) return {};
  return {
    title: { absolute: `VA-Approved Condos for Sale in ${cityName}, FL` },
    description: `Every condo for sale in ${cityName}, FL in a building on the VA's approved condo list, near Patrick Space Force Base, updated hourly from the MLS. VA list checked ${VA_CONDO_LIST_DATE}.`,
    alternates: { canonical: `/${citySlug}/va-approved-condos` },
  };
}

const FILTER_KEYS = ['priceMin', 'priceMax', 'beds', 'baths', 'waterfront'];

export default async function VaApprovedCondosPage({ params, searchParams: searchParamsPromise }) {
  const { citySlug } = await params;
  const searchParams = (await searchParamsPromise) || {};
  const filtered = FILTER_KEYS.some((k) => searchParams[k]) || Boolean(searchParams.building);
  const cityName = VA_CITIES[citySlug];
  if (!cityName) notFound();

  const buildings = vaApprovedBuildings(citySlug);
  // Building dropdown (2026-12-20, per Ryan): ?building=<name> narrows the
  // page to one approved building. Only buildings we can match in the MLS.
  const pickable = buildings.filter((b) => b.match.length);
  const building = pickable.find((b) => b.name === searchParams.building) || null;
  const pageHref = `/${citySlug}/va-approved-condos`;
  const buildingHref = (b) => `${pageHref}?building=${encodeURIComponent(b.name)}`;
  const filter = vaFilter(citySlug, building);
  let listings = [];
  let total = 0;
  if (filter) {
    try {
      // Filter bar (2026-12-20, per Ryan): Price, Beds, Baths,
      // Oceanfront/Riverfront and Sort, no Property Type (always condos).
      const res = await api.getListings({
        ...filter,
        priceMin: searchParams.priceMin,
        priceMax: searchParams.priceMax,
        beds: searchParams.beds,
        baths: searchParams.baths,
        // Waterfront is applied below, not by the API: the MLS tags
        // waterfront unit by unit and leaves many units in oceanfront
        // buildings untagged, so Oceanfront also counts every unit in a
        // building our data marks oceanfront (2026-12-20, per Ryan:
        // "the list is very short").
        sort: searchParams.sort,
        pageSize: 100,
      });
      listings = (res.results || []).filter((l) => l.price > 0);
      total = typeof res.total === 'number' ? res.total : listings.length;
      const wf = (searchParams.waterfront || '').split(',').filter(Boolean);
      if (wf.length) {
        const oceanBuildings = buildings.filter((b) => b.oceanfront);
        const inOceanBuilding = (l) =>
          oceanBuildings.some((b) => b.match.some((m) => (l.subdivision || '').toLowerCase().includes(m.toLowerCase())));
        listings = listings.filter(
          (l) =>
            (wf.includes('Oceanfront') && (l.waterfront === 'Oceanfront' || inOceanBuilding(l))) ||
            (wf.includes('Riverfront') && l.waterfront === 'Riverfront')
        );
        total = listings.length;
      }
    } catch {
      // Listings fetch failed — the page still shows the approved buildings.
    }
  }
  const prices = listings.map((l) => l.price);
  const low = prices.length ? Math.min(...prices) : null;
  const high = prices.length ? Math.max(...prices) : null;
  const names = buildings.map((b) => b.name);
  const nameList = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];

  const faq = [
    {
      q: `Which ${cityName} condos are VA approved?`,
      a: `As of ${VA_CONDO_LIST_DATE}, the VA's official Condo Report lists these ${cityName} condominiums as approved: ${nameList}. Projects can drop off the report, so have your lender confirm the building's current status before you make an offer.`,
    },
    !filtered && {
      q: `How many VA-approved condos are for sale in ${cityName}?`,
      a: total
        ? `${total} ${total === 1 ? 'condo is' : 'condos are'} for sale in VA-approved buildings in ${cityName}${low != null ? `, from ${formatPrice(low)}${high !== low ? ` to ${formatPrice(high)}` : ''}` : ''}, updated hourly from the Space Coast MLS.`
        : `No condos are listed in ${cityName}'s VA-approved buildings right now. Sign up on this page to get an email when one is listed.`,
    },
    {
      q: 'Can I use a VA loan to buy a condo?',
      a: "Yes, as long as the building is on the VA's approved condo list. The loan still has to meet the VA's usual requirements, and your lender will confirm the building's approval and order a VA appraisal of the unit. Ryan Pohl can help you find VA-approved condos and work with your VA lender from offer to closing.",
    },
  ].filter(Boolean);

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: `${cityName} Condos for Sale`, item: `${SITE_URL}/${citySlug}/condos-for-sale` },
      { '@type': 'ListItem', position: 3, name: 'VA-Approved Condos', item: `${SITE_URL}/${citySlug}/va-approved-condos` },
    ],
  };

  return (
    <div>
      <ContactBarMessage message={`Hi Ryan, I'm looking for a VA-approved condo in ${cityName}. Can you help?`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <div className="container" style={{ padding: '28px clamp(16px, 4vw, 56px) 8px', maxWidth: 1100 }}>
        <nav style={{ fontSize: 14, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
          <Link href={`/${citySlug}/condos-for-sale`} style={{ color: 'inherit', textDecoration: 'underline' }}>
            {cityName} Condos for Sale
          </Link>{' '}
          &rsaquo; VA-Approved Condos
        </nav>
        <h1 style={{ fontFamily: 'var(--font-inter-tight)', fontSize: 'clamp(26px, 4vw, 38px)', color: 'var(--color-ink)', marginBottom: 10 }}>
          VA-Approved Condos for Sale in {cityName}, FL
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--color-muted-dark)', maxWidth: 760, marginBottom: 8 }}>
          A VA loan can only be used in a condo building on the VA&rsquo;s approved list. These are the condos for sale
          in {cityName} buildings on the VA&rsquo;s official Condo Report (checked {VA_CONDO_LIST_DATE}), near Patrick
          Space Force Base. Have your lender confirm the building&rsquo;s current approval before you make an offer.
          New to VA loans? See our{' '}
          <Link href="/va-loans" style={{ textDecoration: 'underline' }}>
            VA home loans guide
          </Link>
          .
        </p>
        <p style={{ fontSize: 17, margin: '4px 0 18px' }}>
          <strong>
            {total} {total === 1 ? 'condo' : 'condos'} for sale{building ? ` at ${building.name}` : ''}
          </strong>
          {low != null && (
            <span style={{ color: 'var(--color-muted-dark)' }}>
              , {formatPrice(low)}
              {high !== low ? `–${formatPrice(high)}` : ''}
            </span>
          )}
        </p>
        {pickable.length > 1 && (
          <CondoBuildingJump
            cityName={cityName}
            label="Looking for a specific VA-approved building?"
            buildings={pickable.map((b) => ({ name: b.name, href: buildingHref(b) }))}
            selected={building ? buildingHref(building) : ''}
            allHref={pageHref}
            allLabel="All VA-approved buildings"
          />
        )}
      </div>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <FilterBar
          waterfrontFlags={{ oceanfront: true, riverfront: true }}
          hidePropertyType
          priceBands={CONDO_PRICE_BANDS}
          hideAcreageSort
        />
      </div>
      <div className="container" style={{ padding: '8px clamp(16px, 4vw, 56px) 8px', maxWidth: 1100 }}>
        {listings.length > 0 ? (
          <div className="condo-listing-grid">
            {listings.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        ) : (
          <p style={{ fontSize: 16, color: 'var(--color-muted-dark)', marginBottom: 8 }}>
            {filtered ? (
              <>
                No VA-approved {cityName} condos match these filters.{' '}
                <Link href={`/${citySlug}/va-approved-condos`} style={{ textDecoration: 'underline' }}>
                  Clear filters
                </Link>
              </>
            ) : (
              <>
            Nothing is listed in {cityName}&rsquo;s VA-approved buildings right now. Sign up below to get an email when
            one is listed.
              </>
            )}
          </p>
        )}
        {filter && (
          <ListingAlertSignup
            label={building ? `${building.name} (VA approved)` : `VA-approved ${cityName} condos`}
            filter={filter}
            kind="condo"
          />
        )}

        <section style={{ margin: '28px 0 8px' }}>
          <h2 className="market-report-title">VA-Approved Condo Buildings in {cityName}</h2>
          <p className="market-report-sub">From the VA&rsquo;s official Condo Report, {VA_CONDO_LIST_DATE}.</p>
          <ul className="condo-directory condo-directory--two">
            {buildings.map((b) => (
              <li key={b.name}>
                {b.href ? (
                  <Link href={b.href} className="condo-directory-link">
                    {b.name}
                  </Link>
                ) : (
                  <span>{b.name}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="container" style={{ padding: '8px clamp(16px, 4vw, 56px) 48px', maxWidth: 760 }}>
        <Faq items={faq} />
      </div>
    </div>
  );
}
