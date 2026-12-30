import { CONDO_BUILDINGS, condoBuildingDetail, condoBuildingHref } from '@/lib/condoBuildings';
import { navNeighborhoods } from '@/lib/navNeighborhoods';
import { BROKERAGE_INFO } from '@/lib/siteConstants';

// /llms.txt (2026-11-29, per Ryan: help ChatGPT and other AI tools find the
// right pages). Replaces the old static public/llms.txt, which predated the
// condo building pages and Cape Canaveral. Built from the same lists the
// site uses (lib/condoBuildings.js, lib/navNeighborhoods.js), so new
// building and neighborhood pages appear here automatically.
export const revalidate = 86400;

const SITE = 'https://brevardcoastalhomes.com';

// City pages, in the order they appear in the menu.
const CITIES = [
  ['cape-canaveral', 'Cape Canaveral'],
  ['cocoa-beach', 'Cocoa Beach'],
  ['indialantic', 'Indialantic'],
  ['indian-harbour-beach', 'Indian Harbour Beach'],
  ['melbourne', 'Melbourne'],
  ['melbourne-beach', 'Melbourne Beach'],
  ['merritt-island', 'Merritt Island'],
  ['rockledge', 'Rockledge'],
  ['satellite-beach', 'Satellite Beach'],
  ['viera', 'Viera'],
  ['viera-west', 'Viera West'],
];
const BUILDING_TOWNS = { ...Object.fromEntries(CITIES), cocoa: 'Cocoa Village' };

// One short line per building: its first confirmed fact, cut at a sentence
// or ~220 characters.
function factLine(b) {
  const f = (b.facts && b.facts[0]) || '';
  if (!f) return condoBuildingDetail(b);
  if (f.length <= 220) return f;
  const cut = f.slice(0, 220);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(', '), cut.lastIndexOf('; '), 120))}…`;
}

function buildingSection() {
  const out = [];
  Object.entries(CONDO_BUILDINGS).forEach(([town, list]) => {
    const name = BUILDING_TOWNS[town] || town;
    const rows = [...list]
      .sort((a, b) => a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, '')))
      .map((b) => {
        const href = b.href && b.href.startsWith('/') ? `${SITE}${b.href}` : `${SITE}${condoBuildingHref(town, b)}`;
        const line = factLine(b);
        return `- [${b.name}](${href})${line ? `: ${line}` : ''}`;
      });
    out.push(`### ${name} condo buildings and communities\n\n${rows.join('\n')}`);
  });
  return out.join('\n\n');
}

export async function GET() {
  const neighborhoods = navNeighborhoods([])
    .filter((n) => !n.comingSoon)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((n) => `- [${n.name}](${SITE}/neighborhoods/${n.slug})`)
    .join('\n');
  const cities = CITIES.map(
    ([slug, name]) =>
      `- ${name}: [homes](${SITE}/${slug}/homes-for-sale) · [condos](${SITE}/${slug}/condos-for-sale) · [all listings](${SITE}/${slug})`
  ).join('\n');

  const body = `# Brevard Coastal Homes

> Real estate search site for Brevard County, Florida (the Space Coast), run by Ryan Pohl, Realtor with ${BROKERAGE_INFO.name}. Homes, condos and land for sale, updated hourly from the Space Coast MLS, with a page for each town, neighborhood and condo building.

## About

- Listings come from the Space Coast MLS and refresh hourly (price, status and photos); sales data updates daily.
- Each town's homes and condos page opens with live numbers: how many are for sale, the price range and median, and the past 12 months of sales (median price, price per square foot, days on market, sale-to-list %).
- Each town's main page has a monthly housing market update: last month's closed sales, median sold price, days from listing to closing and sale-to-list %, next to the same month a year earlier (three months for towns with few sales).
- Each condo building page lists the building's address, year built, units for sale, recent sale prices, HOA fees, minimum rental period and key facts (amenities, pet rules, building updates).
- Neighborhood pages cover gated and new-construction communities (for example Adelaide and Aripeka in Viera) with builder, price and HOA details.

## Towns

${cities}

## Neighborhoods and communities

${neighborhoods}

## Condo buildings

${buildingSection()}

## Page types

- Town listings by type: \`/{town}/homes-for-sale\`, \`/{town}/condos-for-sale\`, \`/{town}/land-for-sale\`
- Oceanfront listings (barrier-island towns): \`/{town}/oceanfront-homes-for-sale\`, \`/{town}/oceanfront-condos-for-sale\`
- Condo building pages: \`/{town}/condos/{building}\`
- Neighborhood pages: \`/neighborhoods/{slug}\`, with Area Guides at \`/neighborhoods/{slug}/area-guide\`
- Individual listings: \`/listings/{id}\` (ids change as the MLS updates)
- [Monthly Brevard County market report](${SITE}/market-report)
- Best neighborhoods: [Best neighborhoods in Melbourne Beach, with live prices](${SITE}/best-neighborhoods-melbourne-beach) · [Best neighborhoods in Viera](${SITE}/best-neighborhoods-viera) · [Best neighborhoods in Melbourne, area by area](${SITE}/best-neighborhoods-melbourne) · [Best neighborhoods in Merritt Island](${SITE}/best-neighborhoods-merritt-island) · [Best neighborhoods in Satellite Beach](${SITE}/best-neighborhoods-satellite-beach) · [Best neighborhoods in Cocoa Beach: canal homes and beach streets](${SITE}/best-neighborhoods-cocoa-beach) · [Best neighborhoods in Indialantic](${SITE}/best-neighborhoods-indialantic) · [Best neighborhoods in Indian Harbour Beach](${SITE}/best-neighborhoods-indian-harbour-beach)
- Waterfront: [Waterfront homes for sale in Brevard County, oceanfront and riverfront by town, with live prices](${SITE}/brevard-county-waterfront-homes)
- Best condos: [Best condo buildings in Cocoa Beach, with live prices, HOA fees and rental minimums](${SITE}/best-condos-cocoa-beach)
- Cocoa Beach: [The Westin Cocoa Beach Resort & Spa (opening 2027): facts, local access and nearby condos](${SITE}/westin-cocoa-beach)
- Best condos: [Best condo buildings in Cape Canaveral, with live prices, HOA fees, rental minimums and distance to the cruise port](${SITE}/best-condos-cape-canaveral)
- Buyer guides: [Property taxes and the homestead exemption](${SITE}/property-taxes) · [Florida closing costs](${SITE}/florida-closing-costs) · [Florida condo laws: SIRS and milestone inspections](${SITE}/florida-condo-laws) · [Flood insurance](${SITE}/flood-insurance) · [Hurricane insurance](${SITE}/hurricane-insurance) · [Down payment assistance](${SITE}/down-payment-assistance) · [Moving to Brevard County](${SITE}/moving-to-brevard) · [Buying from out of state](${SITE}/buying-a-home-in-brevard-from-out-of-state) · [Buying a second home](${SITE}/buying-a-second-home-in-brevard) · [HOA and condo fees](${SITE}/hoa-fees-brevard) · [Best neighborhoods in Brevard County](${SITE}/best-neighborhoods-brevard-county) · [Schools by town](${SITE}/brevard-schools-by-town) · [Cost of living](${SITE}/cost-of-living-brevard)
- [Sell your home](${SITE}/looking-to-sell)
- [Contact](${SITE}/contact)

## Contact

- Ryan Pohl, Realtor, ${BROKERAGE_INFO.name}
- Phone: 321-350-7661
- Email: Ryan@BrevardCoastalHomes.com
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
