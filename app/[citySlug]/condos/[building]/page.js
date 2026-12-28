import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import * as api from '@/lib/api';
import { formatPrice } from '@/lib/siteConstants';
import {
  condoBuildingDetail,
  condoBuildingFilter,
  findCondoBuilding,
  buildingFacts, getCondoBuildingData,
  REMOVED_CONDO_BUILDINGS,
  VA_CONDO_LIST_DATE,
} from '@/lib/condoBuildings';
import { listingPreviewPhoto, withSocialPreview } from '@/lib/socialPreview';
import ListingCard from '@/components/ListingCard';
import ListingAlertSignup from '@/components/ListingAlertSignup';
import PageEmailPrompt from '@/components/PageEmailPrompt';
import RecentlySold from '@/components/RecentlySold';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import RyansTake from '@/components/RyansTake';
import CondoBuildingDirectory from '@/components/CondoBuildingDirectory';
import BrokerageNote from '@/components/BrokerageNote';
import NeighborhoodGuideStrip from '@/components/NeighborhoodGuideStrip';
import { condoGuideForTown } from '@/lib/neighborhoodGuides';
import { formatMiles, nearbyFor } from '@/lib/nearby';
import { ContactBarMessage } from '@/components/MobileContactBar';
import CondoDocsRequest from '@/components/CondoDocsRequest';
import ReviewStrip from '@/components/ReviewStrip';

// Condo building page (2026-10-08, per Ryan): /{city}/condos/{building} —
// see lib/condoBuildings.js for which buildings and why. Live from the MLS:
// active listings, the last 12 months of sales, HOA fees and the minimum
// rental term listed. Links back to the city's condo page and the other
// buildings.
export const revalidate = 3600;

const SITE_URL = 'https://brevardcoastalhomes.com';

async function load(params) {
  const { citySlug, building: slug } = await params;
  const moved = REMOVED_CONDO_BUILDINGS[`${citySlug}/${slug}`];
  if (moved) permanentRedirect(moved);
  const building = findCondoBuilding(citySlug, slug);
  if (!building) return null;
  let city = null;
  try {
    ({ city } = await api.getCity(citySlug));
  } catch {
    // Fall back to the slug below.
  }
  // Cocoa has no town pages, only Cocoa Village (2026-11-28): its buildings
  // link back to the Cocoa Village page instead of /cocoa/condos-for-sale.
  if (citySlug === 'cocoa') {
    return { citySlug, building, cityName: 'Cocoa Village', parentHref: '/neighborhoods/cocoa-village', parentLabel: 'Cocoa Village Homes & Condos for Sale' };
  }
  const cityName = city?.name || citySlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return { citySlug, building, cityName, parentHref: `/${citySlug}/condos-for-sale`, parentLabel: `${cityName} Condos for Sale` };
}

export async function generateMetadata({ params }) {
  const page = await load(params);
  if (!page) return {};
  const { citySlug, building, cityName } = page;
  const where = building.oceanfront ? 'oceanfront condos' : 'condos';
  const meta = {
    title: { absolute: `${building.name} Condos for Sale | ${cityName}, FL` },
    description: `${building.name} ${where} for sale in ${cityName}, FL${building.address ? ` at ${building.address}` : ''}${building.aka ? ` (also spelled ${building.aka})` : ''}: current listings, recent sales, HOA fees and rental rules, updated from the MLS.`,
    alternates: { canonical: `/${citySlug}/condos/${building.slug}` },
  };
  const photo = await listingPreviewPhoto(condoBuildingFilter(citySlug, building));
  return withSocialPreview(meta, photo);
}

export default async function CondoBuildingPage({ params }) {
  const page = await load(params);
  if (!page) notFound();
  const { citySlug, building, cityName, parentHref, parentLabel } = page;
  const data = await getCondoBuildingData(citySlug, building);
  const name = building.name;
  const facts = buildingFacts(building, data);
  const sold = data?.soldStats && data.soldStats.count ? data.soldStats : null;
  const fee =
    data?.feeMin && data?.feeMax
      ? data.feeMin === data.feeMax
        ? `${formatPrice(data.feeMin)}/mo`
        : `${formatPrice(data.feeMin)}–${formatPrice(data.feeMax)}/mo`
      : null;
  const rental = data?.rentalMinimum ? data.rentalMinimum.replace(/^No Minimum$/, 'No minimum') : null;

  const tiles = data
    ? [
        { label: 'For sale now', value: data.activeCount.toLocaleString('en-US') },
        data.medianListPrice ? { label: 'Median list price', value: formatPrice(data.medianListPrice) } : null,
        sold ? { label: 'Sold in the last 12 months', value: sold.count.toLocaleString('en-US') } : null,
        sold?.medianPrice ? { label: 'Median sold price', value: formatPrice(sold.medianPrice) } : null,
        data.soldTwoYears && data.soldTwoYears.count > (sold?.count || 0)
          ? {
              label: `Sold in the last 2 years (${data.soldTwoYears.count})`,
              value:
                data.soldTwoYears.low === data.soldTwoYears.high
                  ? formatPrice(data.soldTwoYears.low)
                  : `${formatPrice(data.soldTwoYears.low)}–${formatPrice(data.soldTwoYears.high)}`,
            }
          : null,
        fee ? { label: 'HOA fees (recent listings)', value: fee } : null,
        rental ? { label: 'Minimum rental (MLS)', value: rental } : null,
        building.vaApproved ? { label: `On the VA-approved condo list (${VA_CONDO_LIST_DATE.replace(/ \d+,/, '')})`, value: 'Yes' } : null,
      ].filter(Boolean)
    : [];

  // A building with its own neighborhood page (e.g. Montecito) gets its own
  // intro line and a link there (see lib/condoBuildings.js).
  const intro = building.intro || [
    `${name} is ${building.oceanfront ? 'an oceanfront' : 'a'} condominium${building.address ? ` at ${building.address}` : ''} in ${cityName}, Florida${building.near ? `, ${building.near}` : ''}.`,
    building.newConstruction ? ' It is new construction.' : building.built ? ` It was built in ${building.built}.` : '',
  ].join('');

  const factsLine = [
    building.oceanfront ? 'Oceanfront' : building.near ? building.near.replace(/^on the /, '') : null,
    building.newConstruction ? 'New Construction' : building.built ? `Built ${building.built}` : null,
    fee ? `HOA ${fee}` : null,
    rental ? (/^no minimum$/i.test(rental) ? 'No Rental Minimum' : `${rental.replace(/^(\d+) (\w+?)s?$/, '$1-$2')} Min. Rental`) : null,
    ...(building.highlights || []),
    building.vaApproved ? 'VA Approved' : null,
  ].filter(Boolean);

  // Prices and fees by bedroom count (2026-12-28), when the building has more
  // than one size on record.
  const bedRows = (data?.byBeds || []).filter((r) => r.forSale || r.soldCount);
  const money = (n) => formatPrice(n);
  const range = (a, b, f) => (a === b ? f(a) : `${f(a)}–${f(b)}`);
  const soldBySize = bedRows
    .filter((r) => r.soldCount && r.soldMedian)
    .map((r) => `${r.beds}-bedroom units, ${money(r.soldMedian)} (${r.soldCount} sold)`);
  const feeBySize = bedRows.filter((r) => r.fee).map((r) => `${money(r.fee)} for a ${r.beds}-bedroom`);

  const faq = [];
  if (data) {
    faq.push({
      q: `How many condos are for sale at ${name} in ${cityName}?`,
      a: `There ${data.activeCount === 1 ? 'is' : 'are'} currently ${data.activeCount} ${data.activeCount === 1 ? 'condo' : 'condos'} for sale at ${name}${data.medianListPrice ? `, with a median list price of ${formatPrice(data.medianListPrice)}` : ''}, updated hourly from the Space Coast MLS.`,
    });
    if (sold?.medianPrice) {
      faq.push({
        q: `What have condos at ${name} sold for?`,
        a: `${sold.count} ${sold.count === 1 ? 'unit' : 'units'} sold at ${name} in the last 12 months, with a median sold price of ${formatPrice(sold.medianPrice)}${sold.medianPerSqft ? ` (about ${formatPrice(sold.medianPerSqft)} per square foot)` : ''}.${soldBySize.length > 1 ? ` Median sold prices over the last two years: ${soldBySize.join('; ')}.` : ''}`,
      });
    }
    if (fee) {
      faq.push({
        q: `What are the HOA fees at ${name}?`,
        a: `Recent ${name} listings show HOA fees of about ${fee}${data.feeMedian ? ` (median ${formatPrice(data.feeMedian)}/mo)` : ''}.${feeBySize.length > 1 && new Set(bedRows.map((r) => r.fee).filter(Boolean)).size > 1 ? ` Typical fees: ${feeBySize.join(', ')}.` : ''}${building.feeCovers ? ` ${building.feeCovers}` : ''} Fees vary by unit size; confirm the current fee and any special assessments with the association before you buy.`,
      });
    }
    if (rental) {
      faq.push({
        q: `Does ${name} allow rentals?`,
        a: building.rentalAnswer || `MLS listings for ${name} most often show a minimum rental period of ${rental.toLowerCase()}. Rental rules can change and aren't listed on every unit, so confirm the current rules with the association.`,
      });
    }
  }

  if (building.extraFaq) faq.push(...building.extraFaq);

  // VA approval (2026-12-20, per Ryan) — see VA_CONDO_LIST_DATE.
  if (building.vaApproved) {
    faq.push({
      q: `Is ${name} VA approved?`,
      a: `Yes. ${name} was on the VA's official Condo Report of approved condominiums as of ${VA_CONDO_LIST_DATE}, so buyers can use a VA loan there. Approvals can lapse and projects can drop off the report, so have your lender confirm the building's current status before you make an offer.`,
    });
  }

  const nearby = data?.center ? nearbyFor(citySlug, data.center) : null;

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: parentLabel, item: `${SITE_URL}${parentHref}` },
      { '@type': 'ListItem', position: 3, name: `${name} Condos`, item: `${SITE_URL}/${citySlug}/condos/${building.slug}` },
    ],
  };

  return (
    <div>
      {/* Page-specific starter text for the phone Text bar (2026-12-07, per Ryan: make reaching out as easy as possible). */}
      <ContactBarMessage message={`Hi Ryan, I'm interested in condos at ${name} in ${cityName}. Can you help?`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <div className="container" style={{ padding: '28px clamp(16px, 4vw, 56px) 8px', maxWidth: 1100 }}>
        <nav style={{ fontSize: 14, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
          <Link href={parentHref} style={{ color: 'inherit', textDecoration: 'underline' }}>
            {parentLabel}
          </Link>{' '}
          › {name}
        </nav>
        <h1 style={{ fontFamily: 'var(--font-inter-tight)', fontSize: 'clamp(26px, 4vw, 38px)', color: 'var(--color-ink)', marginBottom: 10 }}>
          {name} Condos for Sale &ndash; {cityName}, FL
        </h1>
        {/* Gold facts line (2026-12-20, per Ryan: amenities and HOA fees matter
            most to condo buyers) — same strip as Harbor Island Beach Club. */}
        {factsLine.length > 1 && (
          <div className="hibc-facts">
            {factsLine.map((fact, i) => (
              <span key={fact}>
                {i > 0 && <span className="hibc-facts__dot" aria-hidden="true">◆</span>}
                {fact}
              </span>
            ))}
          </div>
        )}
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--color-muted-dark)', maxWidth: 760, marginBottom: 6 }}>
          {intro}
          {building.note ? ` ${building.note}` : ''}
          {facts.length ? ` ${facts[0]}` : ''}
        </p>
        {condoBuildingDetail(building) && (
          <p style={{ fontSize: 14, color: 'var(--color-muted)', marginBottom: 20 }}>{condoBuildingDetail(building)}</p>
        )}
        {/* Jump link to this building's docs offer, which sits below the listings (2026-12-09). */}
        <p className="condo-docs-jump">
          <a href="#condo-docs">Get the rental rules, HOA budget &amp; inspection reports for {name} &darr;</a>
        </p>
        {/* The town's condo guide (2026-11-14). */}
        {condoGuideForTown(citySlug) && <NeighborhoodGuideStrip
            slug={condoGuideForTown(citySlug)}
            label={name}
            filter={condoBuildingFilter(citySlug, building)}
          />}
        {building.neighborhoodPage && (
          <p className="open-house-page__cta" style={{ maxWidth: 760, margin: '14px 0 20px' }}>
            <strong>Looking at all of {name}?</strong> See every {name} home and townhome for sale, recent sales and
            amenities on the{' '}
            <Link href={building.neighborhoodPage}>{name} neighborhood page →</Link>
          </p>
        )}
      </div>

      <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 24px', maxWidth: 1100 }}>
        <h2 className="market-report-title">
          {data && data.activeCount > 0
            ? `${data.activeCount} ${name} ${data.activeCount === 1 ? 'Condo' : 'Condos'} for Sale`
            : `${name} Condos for Sale`}
        </h2>
        {/* Jump link to the alerts box below — only worth it when listings
            sit between the two. */}
        {/* One-line email box (2026-12-25, per Ryan: same on all pages). */}
        {data && data.active.length > 0 && (
          <div style={{ margin: '2px 0 14px' }}>
            <ListingAlertSignup inline label={name} filter={condoBuildingFilter(citySlug, building)} kind="condo" />
          </div>
        )}
        {data && data.active.length > 0 ? (
          <div className="condo-listing-grid">
            {data.active.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        ) : (
          <p style={{ fontSize: 16, color: 'var(--color-muted-dark)', marginBottom: 8 }}>
            Nothing is listed at {name} right now. Units here come up regularly &mdash; sign up below to get an
            email when one does.
          </p>
        )}
        <ListingAlertSignup label={name} filter={condoBuildingFilter(citySlug, building)} kind="condo" />
        {/* What clients say (2026-12-10, per Ryan), after the signup box. */}
        <ReviewStrip picks={['jeffrey', 'barbara']} className="review-strip--page" />
        {/* Same alerts as a gentle pop-up offer (2026-10-13) — PageEmailPrompt.js. */}
        <PageEmailPrompt label={name} filter={condoBuildingFilter(citySlug, building)} kind="condo" />
      </div>

      {(tiles.length > 1 || facts.length > 1) && (
        <div className="container" style={{ padding: '8px clamp(16px, 4vw, 56px) 8px', maxWidth: 760 }}>
          <section className="market-report neighborhood-market-stats" style={{ margin: '4px 0 20px' }}>
            <h2 className="market-report-title" style={{ fontSize: 20 }}>
              {name} at a Glance
            </h2>
            <p className="market-report-sub">Space Coast MLS · listings updated hourly, sales daily</p>
            {tiles.length > 1 && (
            <div className="market-tiles">
              {tiles.map((t) => (
                <div key={t.label} className="market-tile">
                  <div className="market-tile-value">{t.value}</div>
                  <div className="market-tile-label">{t.label}</div>
                </div>
              ))}
            </div>
            )}
            {bedRows.length > 1 && (
              <>
                <h3 style={{ fontSize: 17, margin: '16px 0 6px', color: 'var(--color-ink)' }}>Prices and HOA Fees by Size</h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="market-table beds-table">
                    <thead>
                      <tr>
                        <th>Beds</th>
                        <th>For sale</th>
                        <th>Median sold, 2 yrs</th>
                        <th>HOA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bedRows.map((r) => (
                        <tr key={r.beds}>
                          <td>
                            <strong>{r.beds}</strong>
                            {r.sizeLow ? ` (${range(r.sizeLow, r.sizeHigh, (n) => n.toLocaleString('en-US'))} sq ft)` : ''}
                          </td>
                          <td>{r.forSale ? `${r.forSale}, ${range(r.askLow, r.askHigh, money)}` : 'None'}</td>
                          <td>{r.soldMedian ? `${money(r.soldMedian)} (${r.soldCount} sold)` : '—'}</td>
                          <td>{r.fee ? `${money(r.fee)}/mo` : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {facts.length > 1 && (
              <>
                <h3 style={{ fontSize: 17, margin: '16px 0 6px', color: 'var(--color-ink)' }}>About {name}: Key Facts</h3>
                <ul className="glance-facts">
                  {facts.slice(1).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            )}
            {(fee || rental) && (
              <p className="market-report-note" style={{ fontSize: 13, marginTop: 10 }}>
                HOA fees and rental rules are from recent MLS listings at {name} and can change; confirm them with the
                association.
              </p>
            )}
          </section>
        </div>
      )}

      {/* Rental rules / HOA budget / inspection reports request (2026-12-08). */}
      <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 24px', maxWidth: 760 }}>
        <RyansTake slug={building.slug} />
        <CondoDocsRequest name={name} cityName={cityName} />
      </div>

      {data && <RecentlySold name={name} data={data.recentlySold} />}

      {nearby && (
        <section className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 40px', maxWidth: 760 }}>
          <h2 className="market-report-title">What&rsquo;s Near {name}</h2>
          <p className="market-report-sub">Distances from {name}; nearby places are straight-line miles.</p>
          {nearby.restaurants.length > 0 && (
            <NearbyTable
              heading="Restaurants"
              summary={`${nearby.restaurants.length} places · closest: ${nearby.restaurants[0].name}, ${formatMiles(nearby.restaurants[0].mi)}`}
              rows={nearby.restaurants.map((r) => [r.name, r.detail ? `${r.address} · ${r.detail}` : r.address, formatMiles(r.mi)])}
            />
          )}
          <NearbyTable
            heading="Beach, Shopping & Landmarks"
            summary={[
              building.oceanfront ? 'On the beach' : null,
              ...nearby.landmarks.map((r) => `${r.name} ${formatMiles(r.mi)}`),
            ]
              .filter(Boolean)
              .join(' · ')}
            rows={[
              ...(building.oceanfront ? [['The beach', 'Oceanfront building', 'On the beach']] : []),
              ...nearby.landmarks.map((r) => [r.name, r.address, formatMiles(r.mi)]),
            ]}
          />
          <NearbyTable
            heading="Further Away"
            summary={nearby.far
              .filter((f) => /cruise|Disney/.test(f.name))
              .map((f) => `${f.name.replace(' cruise terminals', ' cruises')} ${f.drive}`)
              .join(' · ')}
            columns={['Place', 'Driving', 'Typical drive']}
            rows={nearby.far.map((f) => [f.name, `About ${f.miles} mi`, f.drive])}
          />
          <p style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 8 }}>
            Drive times are typical without traffic; Orlando trips use the SR 528 toll road, and rush hour adds time.
          </p>
        </section>
      )}

      <section className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 40px', maxWidth: 760, fontSize: 17, lineHeight: 1.65, color: 'var(--color-muted-dark)' }}>
        <h2 style={{ fontSize: 24, marginBottom: 12, color: 'var(--color-ink)', fontFamily: 'var(--font-inter-tight)' }}>
          Buying at {name}
        </h2>
        <p style={{ marginBottom: 12 }}>
          Ryan Pohl of Brevard Coastal Homes helps buyers compare {name} with other {cityName} condo buildings &mdash; HOA
          fees, reserves and assessments, rental rules, and recent sales &mdash; and negotiate from first showing to
          closing. <ContactUsTrigger>Contact Ryan</ContactUsTrigger> about {name}. Before you buy any Florida condo, see{' '}
          <Link href="/florida-condo-laws">what to check under Florida&rsquo;s condo laws</Link> (inspections, reserves and assessments).
        </p>
        <BrokerageNote block />
        <p style={{ marginTop: 16 }}>
          <Link href={parentHref} style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
            See all {cityName} condos for sale &rarr;
          </Link>
          {/* Oceanfront buildings also link the city's oceanfront condo page
              (2026-10-15), which Google was ranking below a building page. */}
          {building.oceanfront && (
            <>
              {' · '}
              <Link
                href={`/${citySlug}/oceanfront-condos-for-sale`}
                style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}
              >
                {cityName} oceanfront condos for sale &rarr;
              </Link>
            </>
          )}
        </p>
      </section>

      <CondoBuildingDirectory citySlug={citySlug} cityName={cityName} currentSlug={building.slug} heading={`Other ${cityName} Condo Buildings`} />

      {faq.length > 0 && (
        <div className="container" style={{ padding: '0 clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
          <Faq items={faq} />
        </div>
      )}
    </div>
  );
}

// One "What's Near" table: name, address (or driving miles), distance.
// Collapsed by default (2026-10-09, per Ryan) so the section stays short;
// the closed bar shows a one-line summary. The table is still in the page's
// HTML for search engines.
function NearbyTable({ heading, summary, rows, columns = ['Place', 'Address', 'Distance'] }) {
  if (!rows.length) return null;
  return (
    <details className="nearby-group">
      <summary>
        <span className="nearby-group-heading">{heading}</span>
        {summary && <span className="nearby-group-summary">{summary}</span>}
        <span className="nearby-group-arrow" aria-hidden="true">▾</span>
      </summary>
      <div style={{ overflowX: 'auto', border: '1px solid var(--color-border-light)', borderRadius: 6, background: '#fff', marginTop: 8 }}>
        <table className="market-table nearby-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]}>
                <td style={{ fontWeight: 600, color: 'var(--color-ink)' }}>{r[0]}</td>
                <td>{r[1]}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
