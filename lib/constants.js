import {
  MAX_PLAUSIBLE_PRICE_PER_SQFT,
  MIN_SQFT_FOR_PRICE_PER_SQFT,
  PROPERTY_TYPE_TO_SLUG,
  BED_OPTIONS,
  BATH_OPTIONS,
  SORT_OPTIONS,
  PRICE_BANDS,
  OCEANFRONT_CITY_SLUGS,
  OCEANFRONT_PROPERTY_TYPE_TO_SLUG,
  OCEANFRONT_LISTINGS_SLUG,
  RIVERFRONT_CITY_SLUGS,
  RIVERFRONT_LISTINGS_SLUG,
  BROKERAGE_INFO,
  AGENT_INFO,
  formatPrice,
  formatAssocFee,
  isPricePerSqftPlausible,
  soldPricePerSqft,
  formatSoldDate,
  agentSchemaFields,
} from './siteConstants';

// The browser-side constants live in lib/siteConstants.js (see its header);
// re-exported here so server code can keep importing from this file.
export * from './siteConstants';

export const SLUG_TO_PROPERTY_TYPE = Object.fromEntries(
  Object.entries(PROPERTY_TYPE_TO_SLUG).map(([type, slug]) => [slug, type])
);

// Waterfront lot pages (2026-11-08, per Ryan): Melbourne Beach oceanfront
// lots (the combined oceanfront page is homes and condos only, so these lots
// weren't on any oceanfront page) and Merritt Island riverfront lots. Only
// the cities listed, where there are enough lots for a real page.
export const WATER_LAND_PAGES = {
  'oceanfront-land-for-sale': { waterfront: 'Oceanfront', label: 'Oceanfront Lots', cities: ['melbourne-beach'] },
  // Melbourne Beach added 2026-11-29 (per Ryan). 'Riverfront' in the MLS
  // mapping also covers canal-front and lagoon lots.
  'riverfront-land-for-sale': { waterfront: 'Riverfront', label: 'Riverfront Lots', cities: ['merritt-island', 'melbourne-beach'] },
};
export function waterLandPage(citySlug, propertySlug) {
  const page = WATER_LAND_PAGES[propertySlug];
  return page && page.cities.includes(citySlug) ? page : null;
}

export const OCEANFRONT_SLUG_TO_PROPERTY_TYPE = Object.fromEntries(
  Object.entries(OCEANFRONT_PROPERTY_TYPE_TO_SLUG).map(([type, slug]) => [slug, type])
);

export const PROPERTY_TYPE_LABEL = {
  Home: 'Single-Family Homes',
  Condo: 'Condos/Townhomes',
  Land: 'Land',
};

// City Condos/Townhomes pages ONLY (per Ryan, 2026-08-06) — every city's
// /condos-for-sale route (app/[citySlug]/[propertySlug]/page.js, only when
// propertyType === 'Condo'), replacing the site-wide PRICE_BANDS default.
// Explicitly NOT applied to Homes or Land city pages, and NOT applied to
// any neighborhood page (app/neighborhoods/[slug]/page.js keeps its own
// existing price-band logic untouched).
export const CONDO_PRICE_BANDS = [
  { label: 'Below $400,000', priceMax: 400000 },
  { label: '$400,000 to $599,999', priceMin: 400000, priceMax: 599999 },
  { label: '$600,000 to $799,999', priceMin: 600000, priceMax: 799999 },
  { label: '$800,000 to $1 Million', priceMin: 800000, priceMax: 1000000 },
  { label: 'Above $1 Million', priceMin: 1000000 },
];

// Adelaide (neighborhood page, /neighborhoods/adelaide) is a much
// higher-end community than the site-wide default price bands above fit —
// per Ryan (2026-08-05), swap in these four bands and hide the Property
// Type dropdown entirely for that one page. See
// app/neighborhoods/[slug]/page.js, which passes these to FilterBar only
// when slug === 'adelaide'.
// Community SEO for neighborhood pages Ryan is targeting by keyword
// (2026-10-03, per Ryan). Adelaide: "Adelaide homes for sale", "Adelaide
// Viera homes for sale", "Adelaide real estate", "Adelaide Viera real
// estate". Aripeka and Summer Lakes: the same four phrases with their own
// names. Each entry
// replaces the backend's templated page_seo title/description (which
// repeats the community name and runs past ~60 characters), adds
// "Viera" next to the name everywhere — both names are shared with other
// places (Adelaide, Australia; Aripeka, FL on the Gulf coast in Pasco/
// Hernando County; "Summer Lakes" is a common subdivision name), so tying
// them to Viera matters for search engines and AI tools — and drives the "About {name} Viera Real Estate" section and
// community structured data on app/neighborhoods/[slug]/page.js.
// Facts come from NEIGHBORHOOD_AREA_GUIDE_CONTENT / NEIGHBORHOOD_LISTINGS_FAQ.
//
// Adelaide's and Summer Lakes' backend parent city is "Viera West", but
// their own Area Guide content places them in northern/central Viera, so
// the title, description and breadcrumb all say "Viera" consistently.
//
// `homeOnly` (Aripeka, Aquarina): the page also has a lots-only
// (?propertyType=Land) or condos-only (?propertyType=Condo) view whose
// backend title targets "Aripeka Lots For Sale" / "Aquarina Condos For
// Sale" — the override applies only to the combined and Homes views.
//
// `area` / `areaPath` (default Viera, /viera): the town the community is
// tied to in its About heading and structured data. `secondaryLink` is the
// About section's second link (default: the Viera new-construction guide).
//
// `seoByType` (Harbor Island Beach Club): its own title/description per
// property-type view (?propertyType=Home / Condo), used instead of the
// backend's, which names the wrong town (see below).
//
// Harbor Island Beach Club: the backend parents it to Indian Harbour
// Beach, but it sits just south of Melbourne Beach and is zoned for
// Melbourne Beach's schools (its Area Guide entry and H1s already say
// Melbourne Beach), so its titles, schema and breadcrumb use Melbourne
// Beach — same class of seed mistake as Tortoise Island's.
//
// Aquarina (Melbourne Beach) was added the same day: "Aquarina homes for
// sale", "Aquarina Melbourne Beach homes for sale", "Aquarina real
// estate", "Aquarina Melbourne Beach real estate".
// Community photos (2026-10-18, per Ryan): his own photos of each
// community's entrance, shown beside the intro on its neighborhood page and
// listed in the image sitemap so Google Images can credit the site. Files
// live in public/communities/ with descriptive names; width/height are the
// saved file's size.
export const COMMUNITY_PHOTOS = {
  adelaide: {
    src: '/communities/adelaide-gated-community-entrance-viera-fl.webp',
    width: 1000,
    height: 747,
    alt: 'Adelaide gated community entrance and guardhouse in Viera, FL',
    caption: 'The Adelaide entrance in Viera, FL',
  },
  aripeka: {
    src: '/communities/aripeka-gated-community-entrance-viera-fl.webp',
    width: 1000,
    height: 630,
    alt: 'Aripeka gated community entrance sign in Viera, FL',
    caption: 'The Aripeka entrance in Viera, FL',
  },
  'harbor-island-beach-club': {
    src: '/communities/harbor-island-beach-club-entrance-melbourne-beach-fl.webp',
    width: 1000,
    height: 928,
    alt: 'Harbor Island Beach Club entrance sign in Melbourne Beach, FL',
    caption: 'The Harbor Island Beach Club entrance in Melbourne Beach, FL',
  },
  'pangea-park': {
    src: '/communities/pangea-park-community-entrance-viera-fl.webp',
    width: 1000,
    height: 678,
    alt: 'Pangea Park community entrance sign by Viera Builders in Viera, FL',
    caption: 'The Pangea Park entrance in Viera, FL',
  },
  'reeling-park': {
    src: '/communities/reeling-park-community-entrance-viera-fl.webp',
    width: 1000,
    height: 667,
    alt: 'Reeling Park community entrance sign and homes in Viera, FL',
    caption: 'The Reeling Park entrance in Viera, FL',
  },
  avalonia: {
    src: '/communities/avalonia-community-entrance-sign-viera-fl.webp',
    width: 1000,
    height: 522,
    alt: 'Avalonia community entrance sign by Viera Builders in Viera, FL',
    caption: 'The Avalonia entrance in Viera, FL',
  },
  laurasia: {
    src: '/communities/laurasia-gated-community-entrance-viera-fl.webp',
    width: 1000,
    height: 699,
    alt: 'Laurasia gated community entrance sign by Viera Builders in Viera, FL',
    caption: 'The Laurasia entrance in Viera, FL',
  },
  'tortoise-island': {
    src: '/communities/tortoise-island-gated-community-entrance-satellite-beach-fl.webp',
    width: 1000,
    height: 780,
    alt: 'Tortoise Island gated community entrance sign in Satellite Beach, FL',
    caption: 'The Tortoise Island entrance in Satellite Beach, FL',
  },
  aquarina: {
    src: '/communities/aquarina-beach-and-country-club-entrance-melbourne-beach-fl.webp',
    width: 1000,
    height: 816,
    alt: 'Aquarina Beach and Country Club entrance sign in Melbourne Beach, FL',
    caption: 'The Aquarina Beach and Country Club entrance in Melbourne Beach, FL',
  },
};

export const COMMUNITY_SEO = {
  adelaide: {
    name: 'Adelaide',
    // Links to the other gated luxury communities in Viera (2026-10-08,
    // per Ryan), at the end of the About section; these pages skip the
    // "Other Viera West neighborhoods" row at the top, since a buyer at
    // this price compares these communities, not the rest of Viera West.
    related: {
      label: 'Other gated luxury communities in Viera',
      links: [
        { href: '/neighborhoods/aripeka', label: 'Aripeka homes for sale' },
        { href: '/neighborhoods/summer-lakes', label: 'Summer Lakes homes for sale' },
        { href: '/neighborhoods/modern-duran', label: 'Modern Duran homes for sale' },
      ],
    },
    modelTour: true,
    seo: {
      // Rockledge added 2026-12-11 (per Ryan's Bing screenshots: "adelaide fl
      // real estate" is answered as Adelaide in Rockledge, FL).
      title: 'Adelaide Homes for Sale & Real Estate | Viera West, Rockledge FL',
      description:
        'Browse Adelaide Viera homes for sale — a 460-acre gated, custom-home community on Lake Adelaide. Adelaide real estate from AR Homes, Christopher Burton & Elan Builders.',
      // Keywords widened 2026-10-16 (per Ryan's Adelaide keyword list);
      // title left as is.
      keywords: [
        'Adelaide',
        'Adelaide Viera',
        'Adelaide Viera West',
        'Adelaide Rockledge',
        'Adelaide for sale',
        'Adelaide homes for sale',
        'Adelaide houses for sale',
        'Adelaide Viera homes for sale',
        'Adelaide Viera FL homes for sale',
        'Adelaide real estate',
        'Adelaide Viera real estate',
        'Adelaide Viera FL',
      ],
    },
    placeDescription:
      'Adelaide is a 460-acre gated, custom-home community in northern Viera, Florida, built around Lake Adelaide and a 25-acre water-to-wetlands preserve.',
    // 32955 since 2026-12-11: Adelaide homes are listed on the MLS with
    // Rockledge, FL 32955 addresses (Bing's AI answers use 32955).
    postalCode: '32955',
    about: [
      'Adelaide is a 460-acre gated, custom-home community in northern Viera, Florida, built around Lake Adelaide and a 25-acre water-to-wetlands preserve. Adelaide has 173 homesites in five sections — The Reserve (18 homes behind private gates), The Preserve, The Lakes, The Park (24 homesites) and The Ranch (also called Ranch View), the final phase — from about a quarter acre near the front of the community to over an acre and a half, and more than a third of the community is set aside as water or preserve.',
      'Adelaide is custom-build only, with three recognized builders: AR Homes (Rosewood Homes, Inc.), Christopher Burton Luxury Homes, and Elan Builders. Completed and under-construction homes run roughly 3,550–5,500 square feet. Residents share a staffed guard gate, a 120-acre recreational lake with a dock and boardwalk, trails, and Tea Tree Park, a private 5-acre residents’ park with tennis courts, a pavilion, and a playground. Most homes are zoned for Manatee Elementary and Viera High School, and HOA fees run around $1,225 per quarter.',
      // Corrected 2026-10-18 (per Ryan): two open models — AR Homes' Lumina
      // and Christopher Burton's at 3717 Upper Floridian Way (its 2026
      // Parade of Homes model); Elan Builders no longer has one.
      // 2026-12-28 (per Ryan): the Lumina home has sold but is still AR's model.
      'Two builders show model homes in Adelaide: AR Homes’ (Rosewood Homes) Lumina model at 3639 Lake Adelaide Place, and Christopher Burton Luxury Homes’ model at 3717 Upper Floridian Way, featured in the 2026 Parade of Homes. Elan Builders also builds in Adelaide but doesn’t have an open model right now; Ryan can connect you with its team.',
      'Adelaide homesites (lots) are generally sold through the builders’ own sales agents rather than listed on the MLS, so the listings on this page are homes, not open lots. Ask Ryan about current builder and homesite availability in Adelaide.',
      'Adelaide is on the Viera West side of Viera, west of I-95, and its homes are listed on the MLS with a Rockledge, FL city address — so you may also see it called Adelaide Viera West or Adelaide Rockledge. It’s the same gated community either way. Every Adelaide home for sale on this page comes from the MLS and updates hourly; set an alert to hear about new Adelaide houses for sale first.',
    ],
    // Amenities list in the About section (2026-10-27, per Ryan's notes,
    // reworded).
    amenities: {
      heading: 'Adelaide Amenities',
      items: [
        'Staffed guard gate at the entrance, with controlled access to the neighborhood.',
        '120-acre central lake with a community dock, lakeside gazebo and boardwalk for fishing, kayaking, paddleboarding and sailing.',
        'A 25-acre natural preserve with wetland views.',
        'Tea Tree Park and its community pavilion, with a catering kitchen and wet bar for gatherings.',
        'Two DecoTurf tennis courts, a half-court basketball court and a playground.',
        'A private walking and jogging trail that circles the community and the lake.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Adelaide real estate across all three builders, tour model homes, and negotiate new construction and resale contracts in Viera, and helps Adelaide owners price and sell.',
  },
  aripeka: {
    name: 'Aripeka',
    // Links to the other gated luxury communities in Viera (2026-10-08,
    // per Ryan), at the end of the About section; these pages skip the
    // "Other Viera West neighborhoods" row at the top, since a buyer at
    // this price compares these communities, not the rest of Viera West.
    related: {
      label: 'Other gated luxury communities in Viera',
      links: [
        { href: '/neighborhoods/adelaide', label: 'Adelaide homes for sale' },
        { href: '/neighborhoods/summer-lakes', label: 'Summer Lakes homes for sale' },
        { href: '/neighborhoods/modern-duran', label: 'Modern Duran homes for sale' },
      ],
    },
    modelTour: true,
    homeOnly: true,
    seo: {
      title: 'Aripeka Homes for Sale & Real Estate | Viera, FL',
      description:
        // "Aripeka, Viera FL" and "not the Gulf Coast town" (2026-11-07, per
        // Ryan's AI Overview audit: Google read "aripeka fl for sale" as the
        // Gulf Coast town in Hernando/Pasco counties). Title unchanged.
        'Aripeka, Viera FL homes and lots for sale: a 400-acre gated community in Brevard County, not the Gulf Coast town. CDS, Joyal, LifeStyle & Stanley Homes.',
      keywords: [
        'Aripeka homes for sale',
        'Aripeka Viera homes for sale',
        'Aripeka real estate',
        'Aripeka Viera real estate',
        'Aripeka Viera FL',
        'Aripeka Melbourne FL',
        'Aripeka Melbourne FL 32940',
        'Aripeka FL for sale',
        'Aripeka FL homes for sale',
        'Aripeka Viera FL for sale',
      ],
    },
    placeDescription:
      'Aripeka is a roughly 400-acre gated, custom-home community on the south side of Viera, Florida, with about 250 wooded homesites laid out around its mature oak, palm, and pine trees.',
    about: [
      'Aripeka is a roughly 400-acre gated community on the south side of Viera, Florida — not to be confused with the Gulf Coast town of Aripeka, FL. Built on former hunting land, its roughly 250 Aripeka homes and homesites follow the natural terrain around mature oaks, palms, and pines, giving it a wooded, old-Florida feel unlike Viera’s more manicured subdivisions. Aripeka homes and lots carry Melbourne, FL 32940 mailing addresses, so MLS listings show Melbourne rather than Viera.',
      'Aripeka is a custom-build community with four builders: CDS Builders, Joyal Homes, LifeStyle Homes, and Stanley Homes. Floor plans run from roughly 2,400 to over 5,000 square feet, and vacant homesites come up for sale as well. Residents share nature trails, pocket parks, lakes and ponds, and a private, family-focused central park whose clubhouse has a catering kitchen and large indoor and outdoor gathering spaces; homes use city water and sewer, and the builders emphasize energy-efficient design. Viera released Aripeka’s Phase 5 homesites in April 2026. Homes are zoned for Viera High School, most for Viera Elementary and DeLaura Middle (some for Viera Middle), with Viera Charter School (K–8) nearby, and HOA fees run about $1,500 to $2,300 per year.',
      'All four builders have model homes open in Aripeka: CDS Builders at 1726 Gracewood Drive, LifeStyle Homes at 1746 Gracewood Drive (a featured home in the 2026 Space Coast Parade of Homes), Joyal Homes at 1756 Gracewood Drive, and Stanley Homes at 8350 Waxwing Circle. Thinking of touring? Contact Ryan first — when a buyer registers at a builder’s model without an agent, the builder may not allow one to represent them later.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Aripeka real estate across all four builders, find the right homesite, and negotiate new construction, resale, and lot purchases in Viera.',
  },
  'summer-lakes': {
    name: 'Summer Lakes',
    // Links to the other gated luxury communities in Viera (2026-10-08,
    // per Ryan), at the end of the About section; these pages skip the
    // "Other Viera West neighborhoods" row at the top, since a buyer at
    // this price compares these communities, not the rest of Viera West.
    related: {
      label: 'Other gated luxury communities in Viera',
      links: [
        { href: '/neighborhoods/adelaide', label: 'Adelaide homes for sale' },
        { href: '/neighborhoods/aripeka', label: 'Aripeka homes for sale' },
        { href: '/neighborhoods/modern-duran', label: 'Modern Duran homes for sale' },
      ],
    },
    seo: {
      title: 'Summer Lakes Homes for Sale & Real Estate | Viera, FL',
      description:
        'Browse Summer Lakes Viera homes for sale — a gated community on an 80-acre lake with nearly acre-sized lots and private docks. Summer Lakes real estate in Viera, FL.',
      // Keywords widened 2026-10-16 (per Ryan's Summer Lakes keyword list);
      // title left as is.
      keywords: [
        'Summer Lakes Viera',
        'Summer Lakes Viera West',
        'Summer Lakes Rockledge',
        'Summer Lakes for sale',
        'Summer Lakes Viera for sale',
        'Summer Lakes homes for sale',
        'Summer Lakes houses for sale',
        'Summer Lakes Viera homes for sale',
        'Summer Lakes Viera FL homes for sale',
        'Summer Lakes real estate',
        'Summer Lakes Viera real estate',
        'Summer Lakes Viera FL',
      ],
    },
    placeDescription:
      'Summer Lakes is a gated lakefront community in northern Viera, Florida, built around an approximately 80-acre central lake, with estate homes on nearly acre-sized lots.',
    about: [
      'Summer Lakes is a gated, lakefront community in northern Viera, Florida, built around an approximately 80-acre central lake crossed by a pedestrian trestle bridge. Summer Lakes homes for sale sit on some of the largest, most mature lots of any gated community in Viera — roughly 0.7 to 0.9 acres among recent listings — and many back directly onto the water with private docks.',
      'Summer Lakes is built out rather than new construction, with estate homes dating mainly from 2005–2007. Homes sold or listed since late 2024 run roughly 3,050–5,700 square feet, often with saltwater pools and outdoor summer kitchens. The lake supports kayaking, paddle boating, and sailing, and the community is minutes from The Avenue Viera, Duran Golf Club, and Viera Hospital. Homes are zoned for Viera High School, and HOA fees run about $2,250–$2,350 per year.',
      'Summer Lakes is part of the Viera master-planned community but is technically in Rockledge, FL, so you may also see it called Summer Lakes Rockledge or Summer Lakes Viera West — it’s the same gated lake community. Because it’s built out, Summer Lakes homes for sale only come up as resales; every listing on this page comes from the MLS and updates hourly, so set an alert to hear about new Summer Lakes houses for sale first.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Summer Lakes real estate, from lakefront homes with private docks to estate homes on its larger lots, negotiates resale purchases in Viera, and helps Summer Lakes owners price and sell.',
    // Built out (no new construction), so link the Viera guide instead.
    secondaryLink: { href: '/viera/area-guide', label: 'explore the Viera Area Guide' },
  },
  // Pangea Park (2026-10-13, per Ryan): "Pangea Park for sale", "Pangea
  // Park Viera homes for sale", "Pangea Park real estate", "Pangea Park".
  // A Viera Builders sub-community (no backend row), so this entry also
  // replaces the About section built from its Area Guide content. Villa
  // plans, prices, model address and the villa HOA coverage come from
  // vierabuilders.com's Pangea Park page and its 2025-10-13 villas blog
  // post (collected 2026-10-04); the MLS lists the villas as condos.
  'pangea-park': {
    name: 'Pangea Park',
    modelTour: true,
    seo: {
      title: 'Pangea Park Homes for Sale & Real Estate | Viera, FL',
      description:
        'Browse Pangea Park Viera homes for sale — new maintenance-free twinhomes (paired villas) by Viera Builders, plus single-family resales, with a pool, tennis and pickleball. Pangea Park real estate in Viera, FL.',
      keywords: [
        'Pangea Park',
        'Pangea Park for sale',
        'Pangea Park homes for sale',
        'Pangea Park Viera homes for sale',
        'Pangea Park real estate',
        'Pangea Park Viera real estate',
        'Pangea Park villas',
        'Pangea Park twinhomes',
        'Pangea Park Viera FL',
      ],
    },
    placeDescription:
      'Pangea Park is a new-construction community by Viera Builders in South Viera, Florida, where the builder now builds only maintenance-free twinhomes (paired villas) around a neighborhood park, pool, and tennis and pickleball courts; its single-family homesites are sold out.',
    postalCode: '32940',
    about: [
      'Pangea Park is a new-construction community by Viera Builders in South Viera, Florida. Viera Builders is now building only twinhomes here: maintenance-free paired villas of about 1,480–1,920 square feet (2–3 bedrooms, 2 baths), listed as townhouses on the MLS. All of Pangea Park’s single-family homesites are sold; its single-family homes, roughly 1,730–3,880 square feet with Craftsman, Modern Coastal, and Farmhouse-style elevations, come up only as resales.',
      'The twinhomes are built for low-maintenance living: the HOA covers lawn care, pest control inside and out, exterior paint, the roof, and even exterior home insurance. Viera Builders’ twinhome plans are the Iris, Lilac, Emerald, and Sapphire, and the Sapphire model is open at 3410 Galeras Drive, Viera, FL 32940. As of December 2026 the builder has about 15 move-in-ready twinhomes, listed as condos on the MLS, and will open more twinhome homesites later.',
      'Residents share a neighborhood park with a shaded pavilion, a playground, a resort-style pool, tennis and pickleball courts, and golf-cart-friendly streets. Every home includes Google Smart Home products and FPL BuildSmart® construction designed to cut energy costs by up to 30%. Most homes are zoned for Viera Elementary and Viera High School, with middle school split between Viera Middle and Johnson Middle, and HOA dues depend on the home type.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Pangea Park real estate with Viera Builders’ other communities, tour the models, and negotiate new construction and resale purchases in Viera.',
  },
  // Reeling Park (2026-10-13, per Ryan): "Reeling Park for sale", "Reeling
  // Park homes for sale", "Reeling Park real estate", "Reeling Park Viera
  // homes for sale", "Reeling Park Viera real estate", "Reeling Park
  // Viera". Same Viera Builders sub-community setup as Pangea Park above.
  // Collections, prices, model address and Addison Village Club details
  // come from vierabuilders.com's Reeling Park page and its 2025-10-08
  // blog post (collected 2026-10-04); MLS size/lot ranges, schools and HOA
  // from NEIGHBORHOOD_AREA_GUIDE_CONTENT['reeling-park'].
  'reeling-park': {
    name: 'Reeling Park',
    modelTour: true,
    seo: {
      title: 'Reeling Park Homes for Sale & Real Estate | Viera, FL',
      description:
        'Browse Reeling Park Viera homes for sale — Spanish Colonial courtyard homes by Viera Builders with Addison Village Club pools, tennis and pickleball. Reeling Park real estate in Viera, FL.',
      keywords: [
        'Reeling Park',
        'Reeling Park Viera',
        'Reeling Park for sale',
        'Reeling Park homes for sale',
        'Reeling Park Viera homes for sale',
        'Reeling Park real estate',
        'Reeling Park Viera real estate',
        'Reeling Park Viera FL',
      ],
    },
    placeDescription:
      'Reeling Park is a new-construction community of Spanish Colonial-inspired courtyard homes by Viera Builders in Viera, Florida, with membership to the Addison Village Club.',
    postalCode: '32940',
    about: [
      'Reeling Park is a new-construction community by Viera Builders in Viera, Florida, built on Traditional Neighborhood Design principles with Spanish Colonial-inspired architecture by Morales Design Studio — a look similar to Florida’s own St. Augustine. Reeling Park homes for sale are courtyard homes from two collections: the San Marco (about 1,850–2,300 square feet) and the larger Castillo (about 2,540–2,850 square feet), with some homes on the MLS reaching about 3,700 square feet on lots of roughly a tenth to a quarter acre.',
      'In December 2026, Viera Builders listed San Marco plans from $497,900 (Alora II) to $543,900 (Merida II) and Castillo plans from $617,900 (Almeria II) to $678,900 (Mecina II). The Granada II model is open at 2463 Spur Drive, Viera, FL 32940. Homes are built to FPL BuildSmart® standards designed to save up to 30% on energy bills, lawns are HOA-maintained, and many offer optional golf-cart garages.',
      'Reeling Park has its own park and pavilion, a half-basketball court, a sand volleyball court, a multi-use field, a tot lot, picnic areas, and a nearby dog park, and residents get membership to the Addison Village Club, with two resort-style pools, tennis, pickleball, bocce, croquet, and an indoor basketball gym. Most homes are zoned for Quest Elementary and Viera High School, with middle school split between Viera Middle and DeLaura, and HOA fees typically run $585–$676 per quarter.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Reeling Park real estate with Viera Builders’ other communities, tour the models, and negotiate new construction and resale purchases in Viera.',
  },
  // Laurasia (2026-10-13, per Ryan): same six phrases as Reeling Park with
  // its own name. "Laurasia" is also the name of an ancient supercontinent,
  // so tying it to Viera matters even more here. Collections, plan prices
  // and the model address come from vierabuilders.com's Laurasia page
  // (collected 2026-10-04); MLS size/lot ranges, schools and HOA from
  // NEIGHBORHOOD_AREA_GUIDE_CONTENT.laurasia.
  laurasia: {
    name: 'Laurasia',
    modelTour: true,
    seo: {
      title: 'Laurasia Homes for Sale & Real Estate | Viera, FL',
      // "new plans from $790K" (Dec 17): Viera Builders' December 2026 base
      // price (Carrington), so searchers comparing resale vs to-be-built see
      // both. Update with the builder price table in the January check.
      description:
        'Browse Laurasia Viera homes for sale — a gated, golf-cart-friendly community of Mediterranean-style homes by Viera Builders, with new plans from $790K, near The Avenue Viera. Laurasia real estate in Viera, FL.',
      keywords: [
        'Laurasia',
        'Laurasia Viera',
        'Laurasia for sale',
        'Laurasia homes for sale',
        'Laurasia Viera homes for sale',
        'Laurasia real estate',
        'Laurasia Viera real estate',
        'Laurasia Viera FL',
      ],
    },
    placeDescription:
      'Laurasia is a gated, new-construction community of Mediterranean-style homes by Viera Builders in Viera, Florida, close to Duran Golf Club, The Avenue Viera, and the Brevard Zoo.',
    postalCode: '32940',
    about: [
      'Laurasia is a private, gated, new-construction community by Viera Builders in Viera, Florida, with modern Mediterranean-style homes. It’s walkable and golf-cart-friendly, close to Duran Golf Club, The Avenue Viera, Costco, and the Brevard Zoo. Laurasia homes for sale come from 14 one- and two-story floor plans in two collections, Inglenook and Silverado, running about 2,670–3,940 square feet on lots of roughly a quarter to half an acre.',
      'In December 2026, Viera Builders listed Laurasia plans from $790,400 (Carrington) to $971,400 (Altamura II). Inglenook plans include the Merryvale, Mendocino, Tamber, and Altamura, and several Silverado plans (Princeton, Carrington, Kingston, and Ellington) offer a two-car plus golf-cart garage. The Laurasia model is open at 2755 Pelagornis Drive, Viera, FL 32940.',
      'Laurasia has shaded, tree-lined walking trails, open green space, and a modern playground, with an outdoor adult workout area planned. Every home includes Viera Builders’ Healthy Home Advantage program, FPL BuildSmart® energy-efficient construction, and Brilliant Smart Home technology, plus a 2-year builder warranty and 10-year structural warranty. Homes are zoned for Viera Elementary, Viera Middle School, and Viera High School, with Viera Charter School (K–8) also an option, and HOA fees run $400 per quarter.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Laurasia real estate with Viera Builders’ other communities, tour the model, and negotiate new construction and resale purchases in Viera.',
  },
  aquarina: {
    name: 'Aquarina',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    homeOnly: true,
    // Title/keywords reworked 2026-10-15 (per Ryan's Aquarina keyword list:
    // "Aquarina for sale", "Aquarina homes/condos for sale", "Aquarina
    // Melbourne Beach homes/condos for sale", "Aquarina real estate",
    // "realtors Aquarina", "sell my house Aquarina"), same setup as Harbor
    // Island Beach Club below, with its own homes and condos view titles.
    seo: {
      title: 'Aquarina For Sale | Homes & Condos | Melbourne Beach, FL',
      description:
        'Browse Aquarina homes and condos for sale — a gated ocean-to-river golf community in Melbourne Beach, FL, north of Sebastian Inlet. Aquarina real estate on A1A.',
      keywords: [
        'Aquarina',
        'Aquarina for sale',
        'Aquarina homes for sale',
        'Aquarina condos for sale',
        'Aquarina real estate',
        'Aquarina Melbourne Beach homes for sale',
        'Aquarina Melbourne Beach condos for sale',
        'Aquarina Melbourne Beach real estate',
        'houses for sale Aquarina',
        'Aquarina Melbourne Beach FL',
      ],
    },
    seoByType: {
      Home: {
        title: 'Aquarina Homes for Sale | Melbourne Beach, FL',
        description:
          'Browse Aquarina homes for sale — riverfront single-family homes, villas and townhomes in a gated ocean-to-river golf community in Melbourne Beach, FL.',
        keywords: [
          'Aquarina homes for sale',
          'Aquarina Melbourne Beach homes for sale',
          'houses for sale Aquarina',
          'Aquarina villas for sale',
          'Aquarina real estate',
        ],
      },
      Condo: {
        title: 'Aquarina Condos for Sale | Melbourne Beach, FL',
        description:
          'Browse Aquarina condos for sale — oceanfront and ocean-view condos in a gated golf community in Melbourne Beach, FL, with a private Beach Club. Aquarina condos on A1A.',
        keywords: [
          'Aquarina condos for sale',
          'Aquarina Melbourne Beach condos for sale',
          'Aquarina oceanfront condos',
          'Ocean Dunes at Aquarina',
          'Aquarina real estate',
        ],
      },
    },
    placeDescription:
      'Aquarina is a gated, oceanfront-to-riverfront golf community in Melbourne Beach, Florida, on the barrier island north of Sebastian Inlet within the Archie Carr National Wildlife Refuge.',
    about: [
      'Aquarina is a gated, oceanfront-to-riverfront community in Melbourne Beach, Florida, on the barrier island north of Sebastian Inlet. Spanning both sides of A1A within the Archie Carr National Wildlife Refuge, it’s one of the few Brevard communities with direct ocean and river access inside one gated footprint. Aquarina homes for sale are spread across 18 distinct neighborhoods — oceanfront condos, riverfront single-family homes, villas, and townhomes.',
      'The community centers on Aquarina Golf & Country Club’s 18-hole, par-62 Audubon Certified course (open to the public, with eleven lakes), plus six clay tennis courts, a private Beach Club with direct ocean access, a private fishing dock and boat launch on the river, a fitness center, a library, and the on-site Aqua Bar & Grill. Pricing and HOA dues vary widely by neighborhood and waterfront exposure, and active inventory is limited at any given time. Most Melbourne Beach addresses are zoned for Gemini Elementary, Hoover Middle, and Melbourne High School — confirm by address.',
      'Aquarina condos for sale are in its condo associations, including Ocean Dunes Condominium at Aquarina Beach, The Marlin at Aquarina, Egret Trace, Tidewater, and The Hammock, while Aquarina homes for sale include riverfront single-family homes, villas, and townhomes. Every listing on this page comes from the MLS and is updated hourly, so you can set an alert and hear about new Aquarina listings first.',
    ],
    // Amenities list in the About section (2026-10-27, per Ryan's notes
    // from aquarinacc.com, reworded; the fitness center per Ryan).
    amenities: {
      heading: 'Aquarina Amenities',
      items: [
        '18-hole, par-62 golf course with four sets of tees, practice areas and a pro shop. It’s open to the public and certified by Audubon International for wildlife and water conservation.',
        'Six Har-Tru clay tennis courts (five lit) with a USTA teaching pro offering lessons, clinics and leagues.',
        'Private Beach Club with oceanfront access and an oceanfront clubhouse.',
        'Boat ramp, fishing dock and pier on the river side, with access to the Indian River Lagoon and Intracoastal Waterway.',
        'On-site fitness center.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Aquarina real estate across its 18 neighborhoods, from oceanfront condos to riverfront homes, negotiates purchases in Melbourne Beach, and helps Aquarina owners price and sell.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  'harbor-island-beach-club': {
    name: 'Harbor Island Beach Club',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    // Title/description/keywords reworked 2026-10-14 (per Ryan): the page
    // averaged ~38th for "harbor island beach club" in Search Console, and
    // his keyword list targets "Harbor Island Beach Club for sale" plus the
    // shorter "Harbor Island homes/condos for sale" / "Harbor Island real
    // estate" that buyers also type. "Harbor Island" alone is shared with
    // Harbour Island (Tampa) and Harbor Island (SC), so the copy always
    // ties it to Melbourne Beach.
    seo: {
      // Renamed 2026-11-26 (per Ryan: "do these now") to match what buyers
      // search and the page's H1; the page had slipped from 11th to 26th
      // for "harbor island beach club".
      title: 'Harbor Island Beach Club Homes & Condos For Sale | Melbourne Beach',
      description:
        'Browse Harbor Island Beach Club homes and condos for sale — a gated ocean-to-river community in Melbourne Beach, FL with a private beach, 42-slip marina and nightly rentals allowed. Harbor Island real estate.',
      keywords: [
        'Harbor Island Beach Club',
        'Harbor Island Beach Club for sale',
        'Harbor Island Beach Club homes for sale',
        'Harbor Island Beach Club condos for sale',
        'Harbor Island Beach Club real estate',
        'Harbor Island homes for sale',
        'Harbor Island condos for sale',
        'Harbor Island real estate',
        'Harbor Island Melbourne Beach',
        'Lennar Harbor Island Beach Club',
        'Harbor Island Beach Club Melbourne Beach FL',
        'Harbor Island Beach Club nightly rentals',
      ],
    },
    seoByType: {
      Home: {
        title: 'Harbor Island Beach Club Homes for Sale | Melbourne Beach, FL',
        description:
          'Browse Harbor Island Beach Club homes for sale — Lennar-built single-family homes in a gated ocean-to-river Melbourne Beach, FL community with a private marina. Harbor Island homes on A1A.',
        keywords: [
          'Harbor Island Beach Club homes for sale',
          'Harbor Island homes for sale',
          'Lennar Harbor Island Beach Club',
          'Harbor Island Beach Club single family homes',
          'Harbor Island Beach Club real estate',
          'Harbor Island Beach Club Melbourne Beach homes',
        ],
      },
      Condo: {
        title: 'Harbor Island Beach Club Condos for Sale | Melbourne Beach, FL',
        description:
          'Browse Harbor Island Beach Club condos for sale — riverfront and ocean-view condos in a gated Melbourne Beach, FL community with a private beach and marina, where nightly rentals are allowed.',
        keywords: [
          'Harbor Island Beach Club condos for sale',
          'Harbor Island condos for sale',
          'Harbor Island Beach Club condominiums',
          'Harbor Island Beach Club real estate',
          'Harbor Island Beach Club Melbourne Beach condos',
        ],
      },
    },
    placeDescription:
      'Harbor Island Beach Club is a gated, 146-unit community of single-family homes, oceanfront villas, and condominiums in Melbourne Beach, Florida, between the Indian River and the Atlantic Ocean.',
    about: [
      'Harbor Island Beach Club is a gated, 146-unit community on the barrier island just south of Melbourne Beach, Florida, between the Indian River and the Atlantic Ocean. Developed by Phoenix Park Development, it mixes 54 single-family homes, 4 oceanfront villas, and 88 riverfront and ocean-view condominiums — so Harbor Island Beach Club homes for sale and condos for sale share the same gated setting.',
      'Residents get private beach access on the Atlantic, riverfront privileges on the Indian River, a resort-style pool and spa, shaded cabanas, and a private marina with 42 boat slips and direct Intracoastal Waterway access. The single-family homes are Lennar-built, most of them roughly 3,200–4,650 square feet. Every home and condo here is zoned for Gemini Elementary, Hoover Middle, and Melbourne High School, and HOA fees run about $370/month on most single-family homes and about $575 to $1,010/month on most condos.',
      'Often called simply Harbor Island, it’s not to be confused with Harbour Island in Tampa or Harbor Island in South Carolina. Harbor Island Beach Club sits on A1A south of the town of Melbourne Beach, a short drive from Sebastian Inlet to the south and the Melbourne Causeway to the north, so owners get a quiet, gated beach community with mainland shopping, dining, and Melbourne Orlando International Airport about 20–30 minutes away. With only 146 homes, villas, and condos, Harbor Island Beach Club listings for sale come up a few at a time; set a listing alert on this page to hear about new ones first.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Harbor Island Beach Club real estate — single-family homes, oceanfront villas, and riverfront or ocean-view condos — and negotiate purchases in Melbourne Beach.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  // Remaining neighborhood pages (2026-10-03, per Ryan: "do the same for
  // the neighborhood pages"). Lansing Island, Tortoise Island and Suntree
  // from their NEIGHBORHOOD_AREA_GUIDE_CONTENT; Beach Woods and South
  // Merritt Island (no Area Guide yet) only from facts already documented
  // in this file (BEACH_WOODS_SUBDIVISION_NAMES / SOUTH_MERRITT_ISLAND_LAT_MAX
  // comments, the Merritt Island and Melbourne Beach city guides).
  // `aboutHeading` overrides the default "About {name} {area} Real Estate".
  'lansing-island': {
    name: 'Lansing Island',
    area: 'Indian Harbour Beach',
    areaPath: '/indian-harbour-beach',
    // Links to the other guard-gated waterfront island community (2026-10-16,
    // per Ryan: Lansing Island rarely has listings).
    related: {
      label: 'More waterfront neighborhoods nearby',
      links: [
        { href: '/neighborhoods/tortoise-island', label: 'Tortoise Island homes for sale' },
        { href: '/neighborhoods/harbour-isles', label: 'Harbour Isles homes for sale' },
        { href: '/neighborhoods/harbour-lights', label: 'Harbour Lights homes for sale' },
      ],
    },
    // Title/description/keywords reworked 2026-10-16 (per Ryan: nowhere in
    // results for "Lansing Island for sale" / "Lansing Island homes for
    // sale"). Its MLS listings carry a Satellite Beach address, so the copy
    // names both towns.
    seo: {
      title: 'Lansing Island For Sale | Homes | Indian Harbour Beach, FL',
      description:
        'Browse Lansing Island homes for sale — waterfront estates on a guard-gated island in Indian Harbour Beach, FL, reached by a covered drawbridge. Lansing Island real estate, recent sales and alerts.',
      keywords: ['Lansing Island', 'Lansing Island for sale', 'Lansing Island homes for sale', 'Lansing Island real estate', 'Lansing Island Indian Harbour Beach', 'Lansing Island Satellite Beach', 'Lansing Island Florida', 'Lansing Island waterfront homes', 'Lansing Island FL'],
    },
    placeDescription:
      'Lansing Island is a private, guard-gated island community in Indian Harbour Beach, Florida, reached by a single causeway and covered drawbridge, with direct water access from nearly every homesite.',
    about: [
      'Lansing Island is a private, guard-gated island community in Indian Harbour Beach, reached by a single causeway and covered drawbridge past a 24-hour manned gatehouse. Fronting the Indian River Lagoon, with the Banana River to the west and the Grand Canal to the east, nearly every Lansing Island homesite has direct water access, about a mile from the Atlantic.',
      'Lansing Island is all single-family homes — no condos or vacant lots. Homes range roughly 3,000 to over 10,000 square feet on homesites typically three-quarters of an acre to a little over an acre. Residents share a clubhouse, tennis, pickleball and basketball courts, a resort-style pool, a fitness center, and a playground. Area sources most often cite Ocean Breeze Elementary, DeLaura Middle, and Satellite High School — confirm by address.',
      'Lansing Island is in Indian Harbour Beach, Florida, on Brevard County’s barrier island, though its homes are listed on the MLS with a Satellite Beach address — not to be confused with Lansing, Michigan. Lansing Island listings are rare, so set a listing alert on this page to hear about the next one first, and see recent Lansing Island sales below. Buyers looking for the same guard-gated waterfront lifestyle often compare Tortoise Island in Satellite Beach.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Lansing Island homes, from waterfront family homes to luxury estates, negotiates purchases in Indian Harbour Beach, and helps Lansing Island owners price and sell.',
    secondaryLink: { href: '/indian-harbour-beach/area-guide', label: 'explore the Indian Harbour Beach Area Guide' },
  },
  'tortoise-island': {
    name: 'Tortoise Island',
    area: 'Satellite Beach',
    areaPath: '/satellite-beach',
    related: {
      label: 'Other gated communities nearby',
      links: [
        { href: '/neighborhoods/lansing-island', label: 'Lansing Island homes for sale' },
        { href: '/neighborhoods/montecito', label: 'Montecito homes for sale' },
      ],
    },
    seo: {
      title: 'Tortoise Island Homes for Sale | Satellite Beach, FL',
      // Description/keywords extended 2026-10-15 (per Ryan) after the first
      // weekly ranking email: "tortoise island homes for sale" (one of the
      // site's best-converting searches) slipped, and "tortoise island
      // satellite beach" sat near 50. Title left as is.
      description:
        'Browse Tortoise Island homes for sale — a 24-hour guard-gated waterfront community in Satellite Beach, FL with deep-water canals and private docks. Tortoise Island real estate in South Patrick Shores.',
      keywords: ['Tortoise Island homes for sale', 'Tortoise Island real estate', 'Tortoise Island Satellite Beach', 'Tortoise Island Satellite Beach FL', 'Tortoise Island South Patrick Shores', 'Tortoise Island waterfront homes', 'Tortoise Island FL'],
    },
    placeDescription:
      'Tortoise Island is a 24-hour guard-gated waterfront community in South Patrick Shores, Satellite Beach, Florida, with 357 homesites on about 210 acres along deep-water canals and the Banana and Indian Rivers.',
    about: [
      'Tortoise Island is a 24-hour guard-gated waterfront community in South Patrick Shores, with a Satellite Beach address, entered through a single gate off Tortoise Drive near the Pineda Causeway. Its 357 homesites (about 340 built homes) on roughly 210 acres sit along deep-water canals and the Banana and Indian Rivers, and most Tortoise Island homes for sale have private docks with direct boating access to the Intracoastal Waterway.',
      'Tortoise Island is all single-family homes — no condos or vacant lots. Built out mostly between the late 1970s and early 2000s, homes sit on homesites mostly between a quarter and just under half an acre. Homes run about 2,300–6,700 square feet, most of them riverfront. The Tortoise Island Recreation Center offers a pool, a fitness center, four tennis and four pickleball courts, a game room, a rentable clubhouse, and a free boat ramp for residents, and homes are zoned for Sea Park Elementary, DeLaura Middle, and Satellite High School.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Tortoise Island real estate, from riverfront homes with private docks to canal-front homes, and negotiate purchases in Satellite Beach.',
    secondaryLink: { href: '/satellite-beach/area-guide', label: 'explore the Satellite Beach Area Guide' },
  },
  // Modern Duran (2026-11-01, per Ryan). From Élan Builders' Modern Duran
  // page, the listings Ryan shared ("just 19 homesites along a private,
  // single cul-de-sac street") and the live MLS: HOA $1,756/quarter plus
  // $250/year; zoned Quest / Viera Middle / Viera High; 4 sales in 2 years,
  // median about $1.48M. Written fresh, not copied.
  // 2026-12-27: HOA corrected to about $1,900/quarter (current listing
  // $1,756 + $144; May 2026 sale $1,900; the homesite shows $6,176/year).
  // Golf position and 19 lots from viera.com; builder starting prices
  // conflict (Élan "from $1.2M", viera.com "$1.5M's"). No CDD: a 2026
  // county tax bill Ryan pulled lists none (one plat, 19 lots). Recheck each November.
  'modern-duran': {
    name: 'Modern Duran',
    area: 'Viera',
    areaPath: '/viera',
    aboutHeading: 'About Modern Duran Real Estate',
    related: {
      label: 'Other gated luxury communities in Viera',
      links: [
        { href: '/neighborhoods/adelaide', label: 'Adelaide homes for sale' },
        { href: '/neighborhoods/aripeka', label: 'Aripeka homes for sale' },
        { href: '/neighborhoods/summer-lakes', label: 'Summer Lakes homes for sale' },
      ],
    },
    seo: {
      title: 'Modern Duran Homes for Sale in Viera, FL | Gated Golf Homes',
      description:
        // Not "Browse … for sale — …", so the page doesn't prefix a live
        // "from $X" that would quote a homesite's price as a home's.
        'Modern Duran homes and homesites for sale in Viera, FL: live prices, recent sales and HOA dues for 19 gated modern homesites by Élan Builders on Duran Golf Club.',
      keywords: [
        'Modern Duran',
        'Modern Duran Viera',
        'Modern Duran homes for sale',
        'Modern Duran at Viera',
        'Modern Duran Melbourne FL',
        'Viera modern homes for sale',
        'Duran Golf Club homes for sale',
      ],
    },
    placeDescription:
      'Modern Duran is a private, gated community of 19 modern luxury homesites on a single cul-de-sac overlooking Duran Golf Club in Viera, Florida, with homes designed by architect Phil Kean and built by Élan Builders.',
    about: [
      'Modern Duran is Viera’s only community built around modern architecture: a private, gated enclave of just 19 homesites on a single cul-de-sac, overlooking Duran Golf Club with lake, preserve and golf course views. Its homes carry Melbourne, FL 32940 addresses on the MLS, but the community is part of Viera, close to the golf club, trails and parks, The Avenue Viera, schools and Viera Hospital.',
      'Homes are designed by architect Phil Kean, AIA, and built by Élan Builders: clean, open, light-filled modern designs with smart-home security, audio and climate control, and custom pools and spas. Lawn care and irrigation are handled by the association, so it’s a low-maintenance lifestyle. With so few homesites, usually only one or two homes, or the occasional homesite, are for sale at a time, and most homes sell for well over $1 million.',
      'HOA dues run about $1,900 a quarter; confirm the dues and flood zone on each listing. Homes are zoned for Quest Elementary, Kennedy or Viera Middle, and Viera High School. Thinking of visiting Élan’s team about building? Contact Ryan first: when a buyer registers with a builder without an agent, the builder may not allow one to represent them later. Set an alert below to hear the moment a Modern Duran home or homesite comes on the market.',
    ],
    amenities: {
      heading: 'Modern Duran Highlights',
      items: [
        'Private, gated community of 19 homesites on one cul-de-sac.',
        'Golf course, lake and preserve views over Duran Golf Club.',
        'Modern homes designed by Phil Kean, AIA, built by Élan Builders.',
        'Smart-home security, audio and climate control; custom pools and spas.',
        'Lawn care and irrigation maintained by the association.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers find and negotiate Modern Duran homes and homesites, works alongside Élan Builders on new construction, and helps Modern Duran owners price and sell.',
    secondaryLink: { href: '/viera/area-guide', label: 'explore the Viera Area Guide' },
  },
  // Indian River Colony Club and Baytree (2026-12-23, per Ryan: "just build
  // them now"). Facts from the live MLS (6 active, 53 sales since Oct 2024
  // for IRCC; 3 active, 69 sales for Baytree) and their listing remarks.
  // Written fresh, not copied. Both carry Melbourne, FL 32940 addresses but
  // sit in the Viera area, so they live with Modern Duran under Viera.
  'indian-river-colony-club': {
    name: 'Indian River Colony Club',
    area: 'Viera',
    areaPath: '/viera',
    aboutHeading: 'About Indian River Colony Club Real Estate',
    related: {
      label: 'Other 55+ communities in Viera',
      links: [
        { href: '/neighborhoods/heritage-isle', label: 'Heritage Isle homes for sale' },
        { href: '/neighborhoods/del-webb-viera', label: 'Del Webb at Viera homes for sale' },
        { href: '/neighborhoods/bridgewater-at-viera', label: 'Bridgewater at Viera homes for sale' },
      ],
    },
    seo: {
      title: 'Indian River Colony Club Homes for Sale | Gated 55+ Golf Community, Viera FL',
      description:
        'Browse Indian River Colony Club homes for sale — a gated 55+ country club community in Viera, FL, home to over 600 military veterans, with an 18-hole golf course and a home maintenance program.',
      keywords: [
        'Indian River Colony Club homes for sale',
        'Indian River Colony Club',
        'IRCC Melbourne FL',
        'Indian River Colony Club Viera',
        'military retirement community Florida',
        '55+ golf communities Brevard County',
        'veteran retirement community Melbourne FL',
      ],
    },
    placeDescription:
      'Indian River Colony Club (IRCC) is a private, gated 55+ country club community in the Viera area of Melbourne, Florida (32940), known for its military veteran community, an 18-hole, par-72 golf course and a home maintenance program for every home.',
    about: [
      'Indian River Colony Club, often called IRCC, is a private, gated 55+ country club community in the Viera area, with Melbourne, FL 32940 addresses. It is known for its military community: more than 600 residents are veterans, and the streets carry names like Freedom Drive, Independence Avenue and Pioneer Drive. Many buyers come for the camaraderie as much as the golf.',
      'The club is the center of daily life: an 18-hole, par-72 golf course, fine dining with an executive chef, the casual 19th Hole restaurant and bar, a fitness center, a heated pool, tennis, croquet, bocce and shuffleboard, and more than 60 clubs and activity groups. An extensive home maintenance program looks after each home’s exterior, so owners can travel or simply enjoy the club.',
      'Most homes are single-family, built from 1988 to 1990 in named models like the Bangor, Raleigh, Montpelier and Hartford, about 1,350 to 3,250 square feet, many with golf course and lake views; a few newer homes were built in the 2000s and 2020s. Since late 2024, IRCC homes have sold for about $250,000 to $625,000, around $350,000 at the middle. The monthly fee, about $1,340 to $1,460 on recent listings, covers the club and the home maintenance program; confirm the current fee, what it includes, and the 55+ rules on each listing.',
    ],
    amenities: {
      heading: 'Indian River Colony Club Highlights',
      items: [
        'Private, gated 55+ country club community in Viera.',
        'Home to more than 600 military veterans.',
        '18-hole, par-72 golf course with lake views.',
        'Fine dining with an executive chef, plus the 19th Hole restaurant and bar.',
        'Fitness center, heated pool, tennis, croquet, bocce and shuffleboard.',
        'More than 60 clubs and activity groups.',
        'Home maintenance program for every home.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Indian River Colony Club homes with Viera’s other 55+ communities, like Heritage Isle and Del Webb at Viera, works with veterans using VA loans, and helps IRCC owners price and sell.',
    secondaryLink: { href: '/viera/area-guide', label: 'explore the Viera Area Guide' },
  },
  baytree: {
    name: 'Baytree',
    area: 'Viera',
    areaPath: '/viera',
    aboutHeading: 'About Baytree Real Estate',
    related: {
      label: 'Other gated communities in Viera',
      links: [
        { href: '/neighborhoods/adelaide', label: 'Adelaide homes for sale' },
        { href: '/neighborhoods/summer-lakes', label: 'Summer Lakes homes for sale' },
        { href: '/neighborhoods/suntree', label: 'Suntree homes for sale' },
      ],
    },
    seo: {
      title: 'Baytree Homes for Sale | Guard-Gated Golf Community, Viera FL',
      description:
        'Browse Baytree homes for sale — a guard-gated golf community of about 650 homes in Viera, FL, built 1994–2005, with a clubhouse, pool and fitness center.',
      keywords: [
        'Baytree homes for sale',
        'Baytree Melbourne FL',
        'Baytree Viera',
        'Isles of Baytree homes for sale',
        'Baytree golf community',
        'gated golf communities Viera',
      ],
    },
    placeDescription:
      'Baytree is a guard-gated golf community of about 650 single-family homes in the Viera area of Melbourne, Florida (32940), built from 1994 to 2005 around a championship golf course, with a clubhouse, pool and fitness center.',
    about: [
      'Baytree is a guard-gated golf community of about 650 single-family homes in the Viera area, with Melbourne, FL 32940 addresses. The championship golf course runs through the middle of the community, so many homes back up to a fairway, a lake or a nature preserve. A 24-hour staffed gate, a clubhouse, a pool and a fitness center are part of community life, and the Brevard Zoo, the Linear Trail and The Avenue Viera are all close by.',
      'Homes were built from 1994 to 2005 in several sections, including Isles of Baytree, Balmoral, Arundel and The Hamlet. Most are pool homes of about 1,700 to 3,500 square feet, with a handful of custom estates up to about 7,000. Since late 2024, Baytree homes have sold for about $300,000 to $1.2 million, around $700,000 at the middle.',
      'HOA fees depend on the section, from a modest yearly master fee to about $800 a quarter in some neighborhoods; listings note no CDD fee. Homes are zoned for Quest Elementary, DeLaura Middle and Viera High School. Confirm the fees and school zoning on each listing.',
    ],
    amenities: {
      heading: 'Baytree Highlights',
      items: [
        'Guard-gated community of about 650 homes, with a 24-hour staffed gate.',
        'Championship golf course through the middle of the community.',
        'Clubhouse, pool and fitness center.',
        'Many homes on the golf course, a lake or a preserve.',
        'Close to the Brevard Zoo, the Linear Trail and The Avenue Viera.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Baytree’s sections and golf course homes with Viera’s other gated communities, and helps Baytree owners price and sell.',
    secondaryLink: { href: '/viera/area-guide', label: 'explore the Viera Area Guide' },
  },
  // Harbour Lights (2026-11-01, per Ryan). From the live MLS: homes built
  // 1994-2002, about 2,000-4,600 sq ft; 3 sales in the last year (median
  // about $835K); HOA about $180-320 a quarter; amenities per the listings:
  // tennis, pickleball, basketball, playground, park; zoned Surfside /
  // DeLaura / Satellite. Only one of six recent listings was canal-front
  // (west side of Island View Drive, on the Grand Canal), so it's described
  // as mostly non-waterfront — not as Google's AI summary had it.
  'harbour-lights': {
    name: 'Harbour Lights',
    area: 'Indian Harbour Beach',
    areaPath: '/indian-harbour-beach',
    aboutHeading: 'About Harbour Lights Real Estate',
    related: {
      label: 'More neighborhoods nearby',
      links: [
        { href: '/neighborhoods/lansing-island', label: 'Lansing Island homes for sale' },
        { href: '/neighborhoods/harbour-isles', label: 'Harbour Isles homes for sale' },
      ],
    },
    seo: {
      title: 'Harbour Lights Homes for Sale | Indian Harbour Beach, FL',
      description:
        'Browse Harbour Lights homes for sale — 1990s pool homes near the Grand Canal and Lansing Island in Indian Harbour Beach, FL, with tennis and pickleball.',
      keywords: [
        'Harbour Lights',
        'Harbour Lights Indian Harbour Beach',
        'Harbour Lights homes for sale',
        'Harbor Lights Indian Harbour Beach',
        'Harbour Lights Satellite Beach',
        'Indian Harbour Beach homes for sale',
      ],
    },
    placeDescription:
      'Harbour Lights is a neighborhood of single-family homes along Island View Drive and Waterside Drive in Indian Harbour Beach, Florida (32937), between the Grand Canal and South Patrick Drive, across the canal from Lansing Island.',
    about: [
      'Harbour Lights (also spelled Harbor Lights) is a neighborhood of single-family homes along Island View Drive and Waterside Drive in Indian Harbour Beach, between the Grand Canal and South Patrick Drive, across the canal from Lansing Island and close to the Satellite Beach line. Some homes carry Satellite Beach addresses on the MLS; it’s the same neighborhood, and this page shows both.',
      'Homes were built from the mid-1990s to the early 2000s and run about 2,000 to 4,600 square feet, many with pools and on lots around a quarter acre. Most are interior homes, a short walk or bike ride from the water; a few on the west side of Island View Drive back onto the Grand Canal. Residents share tennis and pickleball courts, a basketball court, a park and a playground.',
      'HOA fees run about $180 to $320 a quarter; confirm the fee and flood zone on each listing. Homes are zoned for Surfside Elementary, DeLaura Middle and Satellite High School, and the beach is a few minutes east. Only a few Harbour Lights homes sell each year, so set an alert below to hear about new listings first.',
    ],
    amenities: {
      heading: 'Harbour Lights Highlights',
      items: [
        'Tennis and pickleball courts, a basketball court, a park and a playground.',
        'Quiet streets next to the Grand Canal, across from Lansing Island.',
        '1990s and early-2000s pool homes on lots around a quarter acre.',
        'A few canal-front homes on the Grand Canal.',
        'Zoned for Surfside Elementary, DeLaura Middle and Satellite High.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Harbour Lights homes, negotiates purchases in Indian Harbour Beach and Satellite Beach, and helps Harbour Lights owners price and sell.',
    secondaryLink: { href: '/indian-harbour-beach/area-guide', label: 'explore the Indian Harbour Beach Area Guide' },
  },
  // Catalina Isle Estates (2026-12-01, per Ryan). From the live MLS: 40 home
  // sales in two years, median about $430,000 ($250K-$1.03M); built mostly
  // 1963-1968, about 1,190-1,900 sq ft; a bit over half on canals off Sykes
  // Creek; no mandatory HOA; zoned Audubon / Jefferson / Merritt Island High;
  // island-named streets (Waikiki, Molaki, Maikai, Tiki, Outrigger).
  'catalina-isle': {
    name: 'Catalina Isle Estates',
    area: 'Merritt Island',
    areaPath: '/merritt-island',
    aboutHeading: 'About Catalina Isle Estates Real Estate',
    seo: {
      title: 'Catalina Isle Estates Homes for Sale | Merritt Island, FL',
      description:
        'Browse Catalina Isle Estates homes for sale on Merritt Island, FL — canal-front homes with docks off Sykes Creek, with prices, recent sales and schools.',
      keywords: [
        'Catalina Isle Estates',
        'Catalina Isle Merritt Island',
        'Catalina Isle Estates homes for sale',
        'Merritt Island canal homes for sale',
        'Merritt Island waterfront homes under $500K',
      ],
    },
    placeDescription:
      'Catalina Isle Estates is a canal neighborhood on Merritt Island, Florida (32953), with 1960s single-family homes on canals off Sykes Creek, on island-named streets such as Waikiki, Molaki, Maikai, Tiki and Outrigger Drives and Catalina Isle Drive.',
    postalCode: '32953',
    about: [
      'Catalina Isle Estates is a 1960s canal neighborhood on Merritt Island, east of Courtenay Parkway, with canals that lead to Sykes Creek and on to the Banana River. Its streets carry island names — Waikiki, Molaki, Maikai, Tiki, Outrigger and Catalina Isle Drives and Montego Bay Drive — and Merritt Square Mall and the shops along SR 520 are a short drive away.',
      'Most homes were built from about 1963 to 1968 and run about 1,200 to 1,900 square feet, many updated, some with pools. A little over half of recent listings and sales were canal-front, with seawalls, docks and boat lifts. Over the past two years, Catalina Isle Estates homes have sold from about $250,000 to $1 million, with a median around $430,000, among the most affordable ways onto the water on Merritt Island.',
      'There’s no mandatory HOA. Homes are zoned for Audubon Elementary, Jefferson Middle and Merritt Island High. On any canal home, ask about the seawall, dock and lift and the canal depth and bridges on the way to Sykes Creek for your boat, and get a flood insurance quote during your inspection period.',
    ],
    amenities: {
      heading: 'Catalina Isle Estates Highlights',
      items: [
        'Canal-front homes with seawalls, docks and boat lifts, on canals off Sykes Creek.',
        'One of the more affordable waterfront neighborhoods on Merritt Island.',
        'No mandatory HOA.',
        'Zoned for Audubon Elementary, Jefferson Middle and Merritt Island High.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Catalina Isle Estates homes, from canal-front homes with docks to interior homes, negotiates purchases on Merritt Island, and helps Catalina Isle owners price and sell.',
    secondaryLink: { href: '/merritt-island/homes-for-sale', label: 'see all Merritt Island homes for sale' },
  },
  // Indialantic by the Sea (2026-12-01, per Ryan). From the live MLS: 111
  // sales in two years (mostly homes, some condos), median about $720,000
  // ($380K-$4.75M); homes from the 1950s to new builds, about 1,500-3,500
  // sq ft; a few oceanfront and riverfront; most no HOA; zoned Indialantic /
  // Hoover / Melbourne High; the original town grid around 5th Avenue.
  'indialantic-by-the-sea': {
    name: 'Indialantic by the Sea',
    area: 'Indialantic',
    areaPath: '/indialantic',
    aboutHeading: 'About Indialantic by the Sea Real Estate',
    seo: {
      title: 'Indialantic by the Sea Homes for Sale | Indialantic, FL',
      description:
        'Browse Indialantic by the Sea homes for sale — the walkable original town of Indialantic, FL, near the beach, the 5th Avenue boardwalk and the river, with prices, recent sales and schools.',
      keywords: [
        'Indialantic by the Sea',
        'Indialantic by the Sea homes for sale',
        'Indialantic FL homes for sale',
        'homes near Indialantic boardwalk',
        'walk to the beach Indialantic',
      ],
    },
    placeDescription:
      'Indialantic by the Sea is the original town grid of Indialantic, Florida (32903), between the Indian River and the Atlantic around 5th Avenue (SR 192), with single-family homes, a few condos and townhomes, and streets such as Miami, Tampa, Cocoa, Wave Crest and Wayne Avenues and Riverside Drive.',
    postalCode: '32903',
    about: [
      'Indialantic by the Sea is the original town of Indialantic, laid out on a walkable grid between the Indian River and the Atlantic around 5th Avenue, where the Melbourne Causeway (SR 192) meets the beach. Its streets — Miami, Tampa, Cocoa, Wave Crest and Wayne Avenues and N and S Riverside Drive — are a short walk or bike ride to the Indialantic Boardwalk, the restaurants on 5th Avenue and Miramar Avenue, the Publix on Miramar and the river parks.',
      'Homes range from 1950s beach cottages to new construction, about 1,500 to 3,500 square feet, with a few oceanfront homes on A1A and riverfront homes on Riverside Drive. Over the past two years, Indialantic by the Sea properties have sold from about $380,000 to $4.75 million, with a median around $720,000.',
      'Most homes have no HOA. Homes are zoned for Indialantic Elementary, Hoover Middle and Melbourne High, and downtown Melbourne and Holmes Regional Medical Center are about 10 minutes across the causeway. Ask about the roof, flood zone and wind mitigation on any home, and get insurance quotes during your inspection period.',
    ],
    amenities: {
      heading: 'Indialantic by the Sea Highlights',
      items: [
        'Walk or bike to the beach, the Indialantic Boardwalk and the 5th Avenue restaurants.',
        'A mix of 1950s beach cottages, remodeled homes and new construction.',
        'A few oceanfront homes on A1A and riverfront homes on Riverside Drive.',
        'Zoned for Indialantic Elementary, Hoover Middle and Melbourne High.',
        'About 10 minutes to downtown Melbourne and Holmes Regional Medical Center.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Indialantic by the Sea homes, from beach cottages to new construction, negotiates purchases in Indialantic, and helps Indialantic owners price and sell.',
    secondaryLink: { href: '/indialantic/homes-for-sale', label: 'see all Indialantic homes for sale' },
  },
  // Waterway Estates (2026-12-01, per Ryan). From the live MLS: 35 home
  // sales in two years, median about $680,000 ($410K-$1.33M); built mostly
  // 1961-1969, about 1,330-2,375 sq ft; about four in five on canals; no
  // mandatory HOA; zoned Sea Park or Holland / DeLaura / Satellite High.
  'waterway-estates': {
    name: 'Waterway Estates',
    area: 'Satellite Beach',
    areaPath: '/satellite-beach',
    aboutHeading: 'About Waterway Estates Real Estate',
    seo: {
      title: 'Waterway Estates Homes for Sale | Satellite Beach, FL',
      description:
        'Browse Waterway Estates homes for sale in Satellite Beach, FL — canal-front homes with docks and Banana River access, with prices, recent sales and schools.',
      keywords: [
        'Waterway Estates',
        'Waterway Estates Satellite Beach',
        'Waterway Estates homes for sale',
        'Satellite Beach canal homes for sale',
        'Satellite Beach waterfront homes',
      ],
    },
    placeDescription:
      'Waterway Estates is a canal neighborhood in Satellite Beach, Florida (32937), with single-family homes on canals off the Banana River, on streets named for birds and the sea — Sandpiper, Cardinal, Penguin, Sparrow and Thrush Drives, Neptune, Nautilus and Coral Reef Drives.',
    postalCode: '32937',
    about: [
      'Waterway Estates is a canal neighborhood on the river side of Satellite Beach, laid out in the 1960s around canals that lead to the Banana River. Its streets carry bird and sea names — Sandpiper, Cardinal, Penguin, Sparrow and Thrush Drives and N and S Neptune, Nautilus and Coral Reef Drives — and the beach is a few minutes east across A1A.',
      'Most homes were built from about 1961 to 1969, many since remodeled or rebuilt, and run about 1,330 to 2,400 square feet, often with pools. About four in five recent listings and sales were canal-front, with seawalls, docks and boat lifts. Over the past two years, Waterway Estates homes have sold from about $410,000 to $1.33 million, with a median around $680,000.',
      'There’s no mandatory HOA, only an optional neighborhood fee on some streets. Homes are zoned for Sea Park or Holland Elementary, DeLaura Middle and Satellite High. On any canal home, ask about the seawall, dock and lift and the route and bridges to the river for your boat, and get a flood insurance quote during your inspection period.',
    ],
    amenities: {
      heading: 'Waterway Estates Highlights',
      items: [
        'Canal-front homes with seawalls, docks and boat lifts, and access to the Banana River.',
        'A few minutes to the beach across A1A.',
        'No mandatory HOA.',
        'Zoned for Sea Park or Holland Elementary, DeLaura Middle and Satellite High.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Waterway Estates homes, from canal-front homes with docks to interior pool homes, negotiates purchases in Satellite Beach, and helps Waterway Estates owners price and sell.',
    secondaryLink: { href: '/satellite-beach/homes-for-sale', label: 'see all Satellite Beach homes for sale' },
  },
  // Villa de Palmas (2026-12-01, per Ryan). From the live MLS: 44 home sales
  // in two years, median about $566,500 ($299.5K-$1.45M); built mostly
  // 1968-1997, about 1,750-2,950 sq ft; about two in five on canals (Sykes
  // Cove, off Sykes Creek); HOA about $525-$550 a year on many listings;
  // zoned Carroll / Jefferson / Merritt Island High.
  'villa-de-palmas': {
    name: 'Villa de Palmas',
    area: 'Merritt Island',
    areaPath: '/merritt-island',
    aboutHeading: 'About Villa de Palmas Real Estate',
    seo: {
      title: 'Villa de Palmas Homes for Sale | Merritt Island, FL',
      description:
        'Browse Villa de Palmas and Sykes Cove homes for sale on Merritt Island, FL — pool homes and canal-front homes off Sykes Creek, with prices, recent sales and schools.',
      keywords: [
        'Villa de Palmas',
        'Villa de Palmas Merritt Island',
        'Villa de Palmas homes for sale',
        'Sykes Cove Merritt Island',
        'Merritt Island canal homes for sale',
      ],
    },
    placeDescription:
      'Villa de Palmas is a neighborhood on Merritt Island, Florida (32953), off Sykes Creek, with single-family pool homes and canal-front homes in its Sykes Cove section, on Spanish-named streets such as Via De La Reina, Via Havarre and Cordoba, Cadiz and Castile Courts.',
    postalCode: '32953',
    about: [
      'Villa de Palmas is a neighborhood on north-central Merritt Island, along Sykes Creek, with Spanish-named streets — Via De La Reina, Via Havarre, and Cordoba, Cadiz, Castile and San Lorenzo Courts — and, in its Villa de Palmas Sykes Cove sections, homes on Sykes Creek Drive, Sykes Loop Drive and Cove Loop Drive along canals off the creek.',
      'Homes were built from the late 1960s through the late 1990s and run about 1,750 to 2,950 square feet, most with pools. About two in five recent listings and sales were canal-front, with docks and seawalls; the rest are interior pool homes. Over the past two years, Villa de Palmas homes have sold from about $300,000 to $1.45 million, with a median around $565,000.',
      'Many homes pay an HOA of about $525 to $550 a year; some streets have only an optional fee. Homes are zoned for Carroll Elementary, Jefferson Middle and Merritt Island High. On any canal home, ask about the seawall and dock and the route to the Banana River for your boat, and get a flood insurance quote during your inspection period.',
    ],
    amenities: {
      heading: 'Villa de Palmas Highlights',
      items: [
        'Pool homes on quiet, Spanish-named streets.',
        'Canal-front homes off Sykes Creek in the Sykes Cove section.',
        'A modest HOA of about $525–$550 a year on many homes.',
        'Zoned for Carroll Elementary, Jefferson Middle and Merritt Island High.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Villa de Palmas homes, from canal-front homes on Sykes Cove to interior pool homes, negotiates purchases on Merritt Island, and helps Villa de Palmas owners price and sell.',
    secondaryLink: { href: '/merritt-island/homes-for-sale', label: 'see all Merritt Island homes for sale' },
  },
  // Diana Shores (2026-12-01, per Ryan). From the live MLS: 44 home sales in
  // two years, median about $638,500 ($300K-$920K); built mostly 1966-1978,
  // about 1,500-2,270 sq ft; about two-thirds riverfront/canal-front; no
  // mandatory HOA (a voluntary $20-$50 a year on some); zoned Mila /
  // Jefferson / Merritt Island High; streets named for stars and planets.
  'diana-shores': {
    name: 'Diana Shores',
    area: 'Merritt Island',
    areaPath: '/merritt-island',
    aboutHeading: 'About Diana Shores Real Estate',
    seo: {
      title: 'Diana Shores Homes for Sale | Merritt Island, FL',
      description:
        'Browse Diana Shores homes for sale on Merritt Island, FL — canal-front homes with docks and Banana River access, with prices, recent sales and schools.',
      keywords: [
        'Diana Shores',
        'Diana Shores Merritt Island',
        'Diana Shores homes for sale',
        'Diana Shores Merritt Island FL',
        'Merritt Island canal homes for sale',
        'Merritt Island waterfront homes',
      ],
    },
    placeDescription:
      'Diana Shores is a waterfront neighborhood on Merritt Island, Florida (32953), with single-family homes on canals off the Banana River, on streets named for stars and planets — Diana Boulevard, Artemis Boulevard, Mercury, Mars and Saturn Streets and Vega and Ursa Avenues.',
    postalCode: '32953',
    about: [
      'Diana Shores is a waterfront neighborhood on the east side of Merritt Island, on canals that lead to the Banana River. Its streets carry celestial names — Diana and Artemis Boulevards, Mercury, Mars, Saturn and Venus Streets, Vega and Ursa Avenues and courts such as Cepheus, Taurus and Scorpious — a nod to the island’s space-coast neighbor, Kennedy Space Center.',
      'Most homes were built from the mid-1960s to the late 1970s, many since updated, and run about 1,500 to 2,300 square feet, often with pools. About two-thirds of recent listings and sales were canal-front, with seawalls, docks and boat lifts; interior homes give a lower-priced way into the neighborhood. Over the past two years, Diana Shores homes have sold from about $300,000 to $920,000, with a median around $640,000.',
      'There’s no mandatory HOA, only an optional neighborhood fee of about $20 to $50 a year on some streets. Homes are zoned for Mila Elementary, Jefferson Middle and Merritt Island High. On any canal home, ask about the seawall, dock and lift and the canal’s depth and bridge clearances for your boat, and get a flood insurance quote during your inspection period.',
    ],
    amenities: {
      heading: 'Diana Shores Highlights',
      items: [
        'Canal-front homes with seawalls, docks and boat lifts, and access to the Banana River.',
        'Pool homes on quiet streets named for stars and planets.',
        'No mandatory HOA.',
        'Zoned for Mila Elementary, Jefferson Middle and Merritt Island High.',
        'About 15 minutes to Cocoa Beach and Port Canaveral.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Diana Shores homes, from canal-front homes with docks to interior pool homes, negotiates purchases on Merritt Island, and helps Diana Shores owners price and sell.',
    secondaryLink: { href: '/merritt-island/homes-for-sale', label: 'see all Merritt Island homes for sale' },
  },
  // Cocoa Isles (2026-12-01, per Ryan). From the live MLS: 54 home sales in
  // two years, median about $817,500 ($405K-$2.4M); built mostly 1959-1980,
  // about 1,400-3,600 sq ft; about half riverfront/canal-front; no HOA;
  // zoned Roosevelt / Cocoa Beach Jr/Sr High; island-named
  // streets; includes the Country Club section.
  'cocoa-isles': {
    name: 'Cocoa Isles',
    area: 'Cocoa Beach',
    areaPath: '/cocoa-beach',
    aboutHeading: 'About Cocoa Isles Real Estate',
    seo: {
      title: 'Cocoa Isles Homes for Sale | Cocoa Beach, FL',
      description:
        'Browse Cocoa Isles homes for sale in Cocoa Beach, FL — canal-front homes with docks and Banana River access minutes from the beach, with prices, recent sales and schools.',
      keywords: [
        'Cocoa Isles',
        'Cocoa Isles Cocoa Beach',
        'Cocoa Isles homes for sale',
        'Cocoa Beach canal homes for sale',
        'Cocoa Beach waterfront homes',
        'Cocoa Isles Country Club',
      ],
    },
    placeDescription:
      'Cocoa Isles is a waterfront neighborhood on the river side of Cocoa Beach, Florida (32931), with single-family homes on canals off the Banana River, on streets named for islands — Samar, Bali and Java Roads and Antigua, Jamaica, Cyprus and Trinidad Drives.',
    postalCode: '32931',
    about: [
      'Cocoa Isles is a waterfront neighborhood on the west, river side of Cocoa Beach, built in additions from the late 1950s on, with canals that lead to the Banana River. Its streets are named for islands — Samar, Bali, Java, Bermuda and Trinidad Roads and Antigua, Jamaica and Cyprus Drives — and the Country Club section sits near the Cocoa Beach Country Club. The beach, Ron Jon Surf Shop and the shops along Minutemen Causeway are a few minutes east.',
      'Most homes were built from about 1959 to 1980, many remodeled or rebuilt, and run about 1,400 to 3,600 square feet, often with pools. About half of recent listings and sales were canal-front, with seawalls, docks and boat lifts. Over the past two years, Cocoa Isles homes have sold from about $405,000 to $2.4 million, with a median around $820,000; canal-front and interior homes price very differently, so compare each home with sales on its own kind of lot.',
      'There’s no HOA. Homes are zoned for Roosevelt Elementary and Cocoa Beach Jr./Sr. High. On any canal home, ask about the seawall, dock and lift and the canal’s depth and bridge clearances for your boat, and get a flood insurance quote during your inspection period.',
    ],
    amenities: {
      heading: 'Cocoa Isles Highlights',
      items: [
        'Canal-front homes with seawalls, docks and boat lifts, and access to the Banana River.',
        'A few minutes to the beach, Ron Jon Surf Shop and downtown Cocoa Beach.',
        'Near the Cocoa Beach Country Club.',
        'No HOA.',
        'Zoned for Roosevelt Elementary and Cocoa Beach Jr./Sr. High.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Cocoa Isles homes, from canal-front homes with docks to interior pool homes, negotiates purchases in Cocoa Beach, and helps Cocoa Isles owners price and sell.',
    secondaryLink: { href: '/cocoa-beach/area-guide', label: 'explore the Cocoa Beach Area Guide' },
  },
  // Harbour Isles (2026-11-01, per Ryan). From the live MLS (12 sales in two
  // years, median about $1.11M; 9 in the last year at about $1.25M; homes
  // built 1963-1971 plus rebuilds to 2009, about 2,300-5,600 sq ft; HOA none
  // or a voluntary $25 a year; zoned Ocean Breeze / Hoover / Satellite) and
  // the listings' own waterfront details (deep-water canal frontage, docks
  // and lifts, Banana River access, some "no fixed bridges"). Not gated.
  'harbour-isles': {
    name: 'Harbour Isles',
    area: 'Indian Harbour Beach',
    areaPath: '/indian-harbour-beach',
    aboutHeading: 'About Harbour Isles Real Estate',
    related: {
      label: 'More neighborhoods nearby',
      links: [
        { href: '/neighborhoods/lansing-island', label: 'Lansing Island homes for sale' },
        { href: '/neighborhoods/harbour-lights', label: 'Harbour Lights homes for sale' },
        { href: '/neighborhoods/tortoise-island', label: 'Tortoise Island homes for sale' },
      ],
    },
    seo: {
      title: 'Harbour Isles Homes for Sale | Indian Harbour Beach, FL',
      description:
        'Browse Harbour Isles homes for sale — deep-water canal homes with docks and Banana River access in Indian Harbour Beach, FL, minutes from the beach.',
      keywords: [
        'Harbour Isles',
        'Harbour Isles Indian Harbour Beach',
        'Harbour Isles homes for sale',
        'Harbor Isles Indian Harbour Beach',
        'Harbor Isles homes for sale',
        'Indian Harbour Beach waterfront homes',
        'Indian Harbour Beach canal homes for sale',
      ],
    },
    placeDescription:
      'Harbour Isles is a waterfront neighborhood in Indian Harbour Beach, Florida (32937), with single-family homes on deep-water canals off the Banana River, on streets named for Bahamas islands — Cat Cay, Bimini, Bahama, Eleuthera and Andros.',
    about: [
      'Harbour Isles (also spelled Harbor Isles) is a waterfront neighborhood in Indian Harbour Beach, on Brevard’s barrier island between the Banana River and the Atlantic. Its streets, named for Bahamas islands — Cat Cay Lane, Bimini Lane, Bahama Drive, Eleuthera Lane and Andros Lane — wind along deep-water canals, several ending in quiet cul-de-sacs, and the beach and shopping are a few minutes away.',
      'Most homes date from the mid-1960s and early 1970s, many since remodeled or rebuilt, and run about 2,300 to over 5,600 square feet. More than half sit on navigable canals with seawalls, docks and boat lifts and quick access to the Banana River, and some canals have no fixed bridges, so larger boats can reach the Intracoastal. Interior homes, many with pools, give a lower-priced way into the neighborhood. Waterfront and interior homes price very differently, so compare each home with sales on its own kind of lot.',
      'There’s no mandatory HOA, just an optional neighborhood fee of about $25 a year on some streets. Homes are zoned for Ocean Breeze Elementary, Hoover Middle and Satellite High School. On any canal home, ask about the seawall, dock and lift condition and get a flood insurance quote during your inspection period. Harbour Isles homes don’t come up often; set an alert below to hear about new listings first.',
    ],
    amenities: {
      heading: 'Harbour Isles Highlights',
      items: [
        'Deep-water canals with docks and boat lifts, and quick access to the Banana River.',
        'Some canals with no fixed bridges to the Intracoastal.',
        'Quiet streets and cul-de-sacs a few minutes from the beach.',
        'No mandatory HOA.',
        'Zoned for Ocean Breeze Elementary, Hoover Middle and Satellite High.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Harbour Isles homes, from deep-water canal homes with docks to interior pool homes, negotiates purchases in Indian Harbour Beach, and helps Harbour Isles owners price and sell.',
    secondaryLink: { href: '/indian-harbour-beach/area-guide', label: 'explore the Indian Harbour Beach Area Guide' },
  },
  // Montecito (2026-11-01, per Ryan). Facts from the community profiles he
  // pasted where they agree (builders, beach path, clubhouse, architecture,
  // home sizes), checked against the live MLS listings: gated, clubhouse,
  // fitness center, pool, playground, jogging path, beach access; zoned
  // Sea Park / DeLaura / Satellite High; homes built 2006, townhomes
  // 2010-2020 at about 2,300-2,950 sq ft; HOA about $200-270 a quarter.
  // Written fresh, not copied from those pages.
  // Lake Washington (2026-11-08, per Ryan) — see MAINLAND_NEIGHBORHOOD_PAGES.
  'lake-washington': {
    name: 'Lake Washington',
    area: 'Melbourne',
    areaPath: '/melbourne',
    aboutHeading: 'About Lake Washington Real Estate',
    seo: {
      title: 'Lake Washington Homes for Sale | Melbourne, FL',
      description:
        'Browse Lake Washington homes for sale in Melbourne, FL — the Enclave and Reserve at Lake Washington and Lake Washington Acres, near Brevard’s largest lake.',
      keywords: [
        'Lake Washington',
        'Lake Washington homes for sale',
        'Lake Washington Melbourne FL',
        'Lake Washington real estate',
        'Reserve at Lake Washington',
        'Enclave at Lake Washington',
        'Lake Washington Acres',
        'homes for sale near Lake Washington Melbourne',
      ],
    },
    placeDescription:
      'Lake Washington is an area of west Melbourne, Florida (32934), named for Brevard County’s largest freshwater lake, with neighborhoods including the Enclave and Reserve at Lake Washington and Lake Washington Acres.',
    postalCode: '32934',
    about: [
      'Lake Washington, at about 4,362 acres, is Brevard County’s largest lake and the 41st largest in Florida, west of Melbourne, and it is Melbourne’s main source of drinking water. It is a well-known fishing lake for largemouth bass, black crappie, bluegill and shellcracker. Lake Washington Road runs east from the lake toward Wickham Road, and the neighborhoods along it carry the lake’s name. Lake Washington Park, at the end of Lake Washington Road, has a boat ramp, a fishing pier, picnic pavilions and a playground.',
      'This page shows the neighborhoods near the lake: the Enclave at Lake Washington and the Reserve at Lake Washington, with larger single-family homes by I-95, and Lake Washington Acres, with larger lots off Lake Washington Road. Subdivisions that only share the name, like Lake Washington Townhomes, the Preserve and Lake Washington Oaks out by Wickham Park, aren’t included.',
      'Downtown Melbourne is under 8 miles away, and Melbourne Orlando International Airport, Wickham Park, Baytree National Golf Links and the shops along Wickham Road are a short drive, with the Pineda Causeway and the beaches about 20 minutes. HOA fees, flood zones and any deed restrictions vary by neighborhood, so check them on each listing; every Lake Washington listing on this page comes from the MLS and updates hourly.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Lake Washington homes, tour properties, and negotiate from first showing to closing.',
  },
  // Cocoa Village (2026-11-08, per Ryan) — see MAINLAND_NEIGHBORHOOD_PAGES.
  'cocoa-village': {
    name: 'Cocoa Village',
    area: 'Cocoa',
    areaPath: null,
    aboutHeading: 'About Cocoa Village Real Estate',
    seo: {
      title: 'Cocoa Village Homes & Condos for Sale | Cocoa, FL',
      description:
        'Browse Cocoa Village homes and condos for sale — riverfront condos and historic homes in the walkable downtown of Cocoa, FL, on the Indian River.',
      keywords: [
        'Cocoa Village',
        'Cocoa Village homes for sale',
        'Cocoa Village condos for sale',
        'Cocoa Village real estate',
        'Cocoa Village FL',
        'Cocoa Village riverfront condos',
        'homes for sale in Cocoa Village',
        'historic Cocoa Village',
      ],
    },
    placeDescription:
      'Cocoa Village is the historic, walkable downtown and riverfront district of Cocoa, Florida (32922), on the Indian River, with shops, restaurants, the Cocoa Village Playhouse and Cocoa Riverfront Park.',
    postalCode: '32922',
    about: [
      'Cocoa Village is the historic downtown of Cocoa, Florida, on the west bank of the Indian River across from Merritt Island. Its brick-lined, tree-shaded streets are full of locally owned boutiques, antique shops, galleries, restaurants and coffee shops, including S.F. Travis Hardware, in business since 1885. The Cocoa Village Playhouse, in the restored 1924 Aladdin Theater, is on the National Register of Historic Places, and Cocoa Riverfront Park has an amphitheater, a splash pad and a boardwalk along the river.',
      'Homes in and around the village range from older single-family homes on its tree-lined side streets to condos along the river, from mid-rise buildings to luxury riverfront condos with Indian River views. This page shows homes and condos from about Stone Street to just north of King Street (State Road 520), between US-1 and the Indian River, including the riverfront condos along Riverside Drive and North Indian River Drive.',
      'Cocoa Village hosts art and craft festivals, holiday parades, concerts and car shows through the year. Cocoa Beach is about 15 minutes east over the State Road 520 causeway, Port Canaveral about 20 minutes, Kennedy Space Center about 25 minutes and Orlando about an hour. Riverfront properties often fall in a FEMA flood zone, so check the zone, HOA fee and rental rules on any listing; every Cocoa Village listing on this page comes from the MLS and updates hourly.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Cocoa Village homes and riverfront condos, tour properties, and negotiate from first showing to closing.',
  },
  montecito: {
    name: 'Montecito',
    area: 'Satellite Beach',
    areaPath: '/satellite-beach',
    aboutHeading: 'About Montecito Real Estate',
    related: {
      label: 'Other gated communities in Satellite Beach',
      links: [{ href: '/neighborhoods/tortoise-island', label: 'Tortoise Island homes for sale' }],
    },
    seo: {
      // "Townhomes" added 2026-11-02 (per Ryan) — most Montecito listings
      // are townhomes; one page covers both rather than splitting them.
      title: 'Montecito Homes & Townhomes for Sale | Satellite Beach, FL',
      description:
        'Browse Montecito homes for sale — single-family homes and townhomes in a gated Satellite Beach community with a beach path, clubhouse and pool.',
      keywords: [
        'Montecito Satellite Beach',
        'Montecito homes for sale',
        'Montecito Satellite Beach homes for sale',
        'Montecito Satellite Beach FL',
        'Montecito townhomes for sale',
        'Montecito real estate',
        'Satellite Beach gated community',
      ],
    },
    placeDescription:
      'Montecito is a gated beachside community in Satellite Beach, Florida (32937), with Mediterranean- and French Country-style single-family homes and townhomes, a private beach path to the Atlantic, a clubhouse, pool and fitness center.',
    about: [
      'Montecito is a gated community in Satellite Beach, on the barrier island between the Banana River and the Atlantic Ocean, where the beach is a short walk away by the community’s own beach path. Built in phases from the mid-2000s, it’s one of the newer neighborhoods in a city where most homes date from decades earlier, with paver driveways, tile roofs, lamp-lined streets, lakes and Mediterranean and French Country architecture.',
      'Montecito has two kinds of homes. Single-family homes, built by builders including Mercedes Homes and Holiday Builders, run about 1,800 to 3,100 square feet. Townhomes run from about 1,500 square feet in the earlier phases to nearly 3,000 in the newer ones built through 2020, typically with three bedrooms, two-and-a-half or three baths and a one- or two-car garage, some with private courtyards. Townhomes are listed on the MLS as condos, so this page shows both.',
      'HOA fees run about $200 to $270 a quarter, depending on the phase; confirm the fee, what it covers, any CDD and the flood zone on each listing. Montecito homes are zoned for Sea Park Elementary, DeLaura Middle and Satellite High School, and Patrick Space Force Base and the Pineda Causeway are a few minutes away. Every Montecito listing on this page comes from the MLS and updates hourly; set an alert to hear about new ones first.',
    ],
    amenities: {
      heading: 'Montecito Amenities',
      items: [
        'Gated entrance with controlled access.',
        'Private beach path to the Atlantic Ocean.',
        'Beach clubhouse with a fitness center and gathering space.',
        'Community pool and playground.',
        'Lakes, walking paths, sidewalks and landscaped, lamp-lined streets.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Montecito homes and townhomes across its phases, negotiates purchases in Satellite Beach, and helps Montecito owners price and sell.',
    secondaryLink: { href: '/satellite-beach/area-guide', label: 'explore the Satellite Beach Area Guide' },
  },
  suntree: {
    name: 'Suntree',
    area: 'Melbourne',
    areaPath: '/melbourne',
    homeOnly: true,
    aboutHeading: 'About Suntree Real Estate',
    seo: {
      title: 'Suntree Homes for Sale & Real Estate | Melbourne, FL',
      description:
        'Browse Suntree homes for sale — golf-course estates, family homes, villas, and condos in Melbourne’s established master-planned community near Viera.',
      keywords: ['Suntree homes for sale', 'Suntree FL homes for sale', 'Suntree real estate', 'Suntree Melbourne FL', 'Suntree Country Club homes'],
    },
    placeDescription:
      'Suntree is a large, established master-planned community with a Melbourne, Florida address, along North Wickham Road between Melbourne and Viera, centered on Suntree Country Club.',
    about: [
      'Suntree is a large, established master-planned community with a Melbourne address, along the North Wickham Road corridor between Melbourne and Viera. Its roughly 6,470 homes span dozens of sub-neighborhoods — Suntree Woods, Holiday Springs, Lake Pointe, the golf-course Enclaves, Cypress Cove’s condos, and more — built mostly from the 1970s to the 2000s, with larger lots and a mature tree canopy.',
      'Suntree Country Club anchors the community with 36 holes of championship golf designed by Robert Trent Jones Jr. and Arnold Palmer, and more than 45 miles of lakes, parks, and trails run throughout. Homes range from villas and condos to single-family homes and golf-course estates. Most homes are zoned for Suntree Elementary, DeLaura Middle, and Viera High School.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Suntree real estate across its many sub-neighborhoods, from golf-course estates to villas and condos, and negotiate purchases in Melbourne.',
    secondaryLink: { href: '/best-neighborhoods-melbourne', label: 'compare the best neighborhoods in Melbourne' },
  },
  'south-merritt-island': {
    name: 'South Merritt Island',
    area: 'Merritt Island',
    areaPath: '/merritt-island',
    homeOnly: true,
    aboutHeading: 'About South Merritt Island Real Estate',
    // 2026-10-16 (per Ryan): description, keywords, a third About paragraph,
    // FAQs and links to the Merritt Island riverfront and homes pages; the
    // Merritt Island pages link back from a neighborhood row at the top.
    related: {
      label: 'More Merritt Island',
      links: [
        { href: '/merritt-island/riverfront-listings', label: 'Merritt Island riverfront homes' },
        { href: '/merritt-island/homes-for-sale', label: 'All Merritt Island homes for sale' },
      ],
    },
    seo: {
      title: 'South Merritt Island Homes for Sale | Merritt Island, FL',
      description:
        // "South Tropical Trail homes" added 2026-11-01 (per Ryan: a lot of
        // people search the street name). Kept short so the live version
        // ("20 South Merritt Island homes for sale from $535K — …") fits
        // Google's ~155-character snippet.
        'Browse South Merritt Island homes for sale — South Tropical Trail homes, riverfront and canal homes on the south end of Merritt Island, FL.',
      keywords: ['South Merritt Island homes for sale', 'South Merritt Island real estate', 'South Merritt Island FL', 'homes for sale South Merritt Island FL', 'South Merritt Island riverfront homes', 'South Merritt Island waterfront homes', 'Merritt Island homes for sale', 'South Tropical Trail homes'],
    },
    placeDescription:
      'South Merritt Island is the residential south end of Merritt Island, Florida, south of Randon Lane, Crooked Mile Road, and Hilltop Lane, between the Indian River and the Banana River.',
    about: [
      'South Merritt Island is the quieter, residential south end of Merritt Island — everything south of Randon Lane, Crooked Mile Road, and Hilltop Lane, along South Tropical Trail, the main road down the south end of the island, which is why many buyers search for South Tropical Trail homes. Like the rest of the island, it sits between the Indian River and the Banana River rather than on the Atlantic, with Cocoa Beach a short drive east.',
      'South Merritt Island is unincorporated Brevard County. Riverfront and low-lying areas commonly fall in FEMA’s AE flood zone while inland areas sit in the lower-risk X zone, and most Merritt Island neighborhoods carry no HOA or a modest one — confirm the flood zone and any fees on each listing. Most Merritt Island addresses are zoned for Jefferson Middle and Merritt Island High School; confirm zoning for the specific address.',
      'The island narrows toward its southern tip, where the Banana River meets the Indian River, so South Merritt Island homes for sale include riverfront homes on either river and canal-front homes, many with private docks, alongside homes on quiet streets off South Tropical Trail. Every South Merritt Island listing on this page comes from the MLS and updates hourly; set an alert to hear about new ones first, or browse all Merritt Island riverfront homes.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare South Merritt Island real estate, from riverfront homes to quiet residential streets, negotiates purchases on Merritt Island, and helps South Merritt Island owners price and sell.',
    secondaryLink: { href: '/merritt-island/area-guide', label: 'explore the Merritt Island Area Guide' },
  },
  'beach-woods': {
    name: 'Beach Woods',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    seo: {
      title: 'Beach Woods Condos & Townhomes for Sale | Melbourne Beach',
      description:
        'Browse Beach Woods condos and townhomes for sale — a gated river-to-ocean community in Melbourne Beach with villas, townhomes, and beachfront units.',
      keywords: ['Beach Woods condos for sale', 'Beach Woods Melbourne Beach', 'Beach Woods townhomes for sale', 'Beach Woods real estate', 'Beach Woods Melbourne Beach FL'],
    },
    placeDescription:
      'Beach Woods is a gated community in Melbourne Beach, Florida, stretching from the Indian River Lagoon to the Atlantic Ocean, with townhomes, villas, single-family homes, beachfront units, and a riverside condominium.',
    about: [
      'Beach Woods is a gated community in Melbourne Beach that stretches from the Indian River Lagoon to the Atlantic Ocean, with town homes, villas, quads, single-family residences, beachfront units, and a six-story riverside condominium.',
      'Built out in numbered phases, Beach Woods homes are listed in the MLS as condos across several subdivision names, so this page gathers every Beach Woods listing in one place. Each carries a community association fee covering exterior maintenance, insurance, and shared amenities — confirm the fee, what it covers, and the flood zone on each listing. Most Melbourne Beach addresses are zoned for Gemini Elementary, Hoover Middle, and Melbourne High School.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Beach Woods real estate, from riverside condos to beachfront units and townhomes, and negotiate purchases in Melbourne Beach.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  // Floridana Beach (2026-10-05) — from Ryan's pasted profile and the
  // active listings he shared (mostly single-family homes built from the
  // 1950s to 2024). See MELBOURNE_BEACH_NEIGHBORHOOD_PAGES.
  'floridana-beach': {
    name: 'Floridana Beach',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    aboutHeading: 'About Floridana Beach Real Estate',
    seo: {
      title: 'Floridana Beach Homes for Sale | Melbourne Beach, FL',
      description:
        'Browse Floridana Beach homes for sale — a quiet, river-to-ocean community on South A1A in Melbourne Beach with deeded beach access and an old Florida feel.',
      keywords: [
        'Floridana Beach homes for sale',
        'Floridana Beach real estate',
        'Floridana Beach Melbourne Beach FL',
        'South Melbourne Beach homes for sale',
        'Melbourne Beach oceanfront homes',
      ],
    },
    placeDescription:
      'Floridana Beach is a quiet, primarily residential community along South Highway A1A in Melbourne Beach, Florida (32951), stretching from the Atlantic Ocean to the Indian River Lagoon on Brevard County’s South Beaches.',
    about: [
      'Floridana Beach is a quiet, mostly residential community along South Highway A1A in Melbourne Beach, on the narrow stretch of barrier island that Brevard calls the South Beaches. It runs from the Atlantic Ocean to the Indian River Lagoon, and it’s known for a mellow, old Florida surf-town feel: no high-rises, no commercial strip, and beaches that stay uncrowded on weekdays and weekends alike.',
      'The Floridana Beach Civic Association maintains deeded private beach accesses and a community park and clubhouse for residents and members. Homes are mostly single-family, from 1950s and 1970s beach cottages and ranch homes to new construction, on streets like Floridana Avenue, Angeles Road, Matanzas Road, Margarita Road, and Estrella Road, plus oceanfront homes right on A1A.',
      'Residents surf, surf fish, beachcomb, and kayak or boat on the lagoon side. The Indian River Lagoon Preserve State Park is next door, the Archie Carr National Wildlife Refuge — one of the most important sea turtle nesting beaches in the world — is close by, and Sebastian Inlet State Park is a short drive south. Dogs aren’t allowed on the beach. Oceanfront and low-lying lots can fall in a FEMA flood zone, so confirm the flood zone, any civic association dues, and school zoning on each listing.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes lives in Melbourne Beach and helps buyers compare Floridana Beach homes, from oceanfront A1A homes to cottages on the lagoon side, and negotiate purchases on the South Beaches.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  // Island Shores (2026-12-05, per Ryan: ChatGPT names it among the best
  // Melbourne Beach neighborhoods). From the live MLS: 19 home sales in two
  // years, $516K-$1.79M, median about $800K; built mostly 1956-1973 plus a
  // few new homes; lots about 0.3-0.5 acre; most with no mandatory HOA.
  'island-shores': {
    name: 'Island Shores',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    aboutHeading: 'About Island Shores Real Estate',
    seo: {
      title: 'Island Shores Homes for Sale | Melbourne Beach, FL',
      description:
        'Browse Island Shores homes for sale — single-family homes on big lots a short walk to the beach in Melbourne Beach, FL, most with no HOA, near Ocean Avenue, with prices, recent sales and schools.',
      keywords: [
        'Island Shores Melbourne Beach',
        'Island Shores homes for sale',
        'Island Shores of Melbourne Beach',
        'Island Shores real estate',
        'SOFA Melbourne Beach homes for sale',
        'walk to the beach Melbourne Beach homes',
      ],
    },
    placeDescription:
      'Island Shores of Melbourne Beach is a neighborhood of single-family homes on large lots in Melbourne Beach, Florida (32951), between US 192 and Ocean Avenue in the area locals call SOFA (south of Fifth Avenue), on streets such as Banyan Way, Hibiscus Trail, Magnolia Avenue, Oak Street, Shannon Avenue and Poinsettia Road.',
    postalCode: '32951',
    about: [
      'Island Shores of Melbourne Beach is a quiet neighborhood of single-family homes between US 192 and Ocean Avenue, in the area locals call SOFA (south of Fifth Avenue). Its streets — Banyan Way, Hibiscus Trail, Magnolia Avenue, Oak Street, Shannon Avenue, Poinsettia Road and Orange Street — are a few blocks from the beach, and a short bike or golf-cart ride to Ryckman Park, the Melbourne Beach Pier, the library and the restaurants on Ocean Avenue. The Publix in Indialantic is about 1.4 miles away.',
      'Most homes are 1950s to 1970s concrete-block ranch and pool homes of about 1,250 to 2,700 square feet on lots of roughly a third to half an acre, with a few newer homes of about 3,500 square feet. Over the past two years, 19 Island Shores homes sold from about $516,000 to $1.79 million, with a median around $800,000, and homes come up for sale only a few times a year.',
      'Most homes have no mandatory HOA, and the big lots often have room for a boat or RV. Some streets share a deeded private beach access with about 20 homes, with small voluntary dues. Homes are zoned for Gemini Elementary, Hoover Middle and Melbourne High. Confirm the flood zone, any beach access association, and current short-term rental rules on each home, and get insurance quotes during your inspection period.',
    ],
    amenities: {
      heading: 'Island Shores Highlights',
      items: [
        'A few blocks to the beach, with deeded private beach access on some streets.',
        'Big lots of about a third to half an acre, most with no mandatory HOA.',
        'A bike or golf-cart ride to Ryckman Park, the Melbourne Beach Pier and Ocean Avenue.',
        'About 1.4 miles to the Publix in Indialantic.',
        'Zoned for Gemini Elementary, Hoover Middle and Melbourne High.',
      ],
    },
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes lives in Melbourne Beach and helps buyers compare Island Shores homes, from original 1960s pool homes to new construction, negotiates purchases near the town center, and helps Island Shores owners price and sell.',
    secondaryLink: { href: '/best-neighborhoods-melbourne-beach', label: 'compare the best neighborhoods in Melbourne Beach' },
  },
  // Crystal Lakes (2026-10-05) — from Ryan's pasted profile and community
  // map. See MELBOURNE_BEACH_NEIGHBORHOOD_PAGES.
  'crystal-lakes': {
    name: 'Crystal Lakes',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    aboutHeading: 'About Crystal Lakes Real Estate',
    seo: {
      title: 'Crystal Lakes Homes for Sale | Melbourne Beach, FL',
      description:
        'Browse Crystal Lakes homes for sale — custom homes on oversized lots with deepwater canal and Indian River access, a short walk to the beach in Melbourne Beach, FL.',
      keywords: [
        'Crystal Lakes homes for sale',
        'Crystal Lakes Melbourne Beach',
        'Crystal Lakes real estate',
        'Melbourne Beach canalfront homes',
        'Melbourne Beach riverfront homes for sale',
      ],
    },
    placeDescription:
      'Crystal Lakes is a casual canal and riverfront neighborhood just west of the 5000 block of South Highway A1A in Melbourne Beach, Florida (32951), with custom single-family homes on oversized lots and deepwater canal and Indian River access.',
    about: [
      'Crystal Lakes is a relaxed neighborhood just west of the 5000 block of South Highway A1A in Melbourne Beach, reaching from Palm Drive to the Indian River between Spoonbill Lane to the north and Atlantic Drive to the south, with streets like Riggs Avenue, Ross Avenue, and Lakeview Drive. Quiet cul-de-sacs mix dry lots with deepwater canalfront and riverfront homes that lead out to the Indian River.',
      'Homes are custom single-family residences of about 1,500 to 4,000 square feet on generous lots of roughly a quarter to a third of an acre. Deeded and public beach access, with parking, is right across A1A from Atlantic Drive — a short walk or golf-cart ride from most homes. Listings here are tightly held and don’t come up often.',
      'Most homes use private wells and septic systems, and the HOA fee is very low, around $50 a year — ask for well, septic, and seawall or dock inspections on any purchase. Homes are commonly zoned for Gemini Elementary, Hoover Middle, and Melbourne High School. Canalfront and low-lying lots can fall in a FEMA flood zone, so confirm the flood zone and school zoning on each listing.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes lives in Melbourne Beach and helps buyers compare Crystal Lakes homes, from deepwater canalfront and riverfront homes to dry lots near the beach, and negotiate purchases on the South Beaches.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  // Indian Landing (2026-10-05) — from Ryan's pasted profile, community
  // map and the listings he shared. See MELBOURNE_BEACH_NEIGHBORHOOD_PAGES.
  'indian-landing': {
    name: 'Indian Landing',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    aboutHeading: 'About Indian Landing Real Estate',
    seo: {
      title: 'Indian Landing Homes for Sale | Gated Community, Melbourne Beach FL',
      description:
        'Browse Indian Landing homes for sale — a gated ocean-to-river community in Melbourne Beach with deeded beach access, a fishing pier, boat ramp, clubhouse, and pool.',
      keywords: [
        'Indian Landing homes for sale',
        'Indian Landing Melbourne Beach',
        'Indian Landing real estate',
        'gated communities Melbourne Beach',
        'Melbourne Beach riverfront homes for sale',
      ],
    },
    placeDescription:
      'Indian Landing is a gated ocean-to-river community in South Melbourne Beach, Florida (32951), with oceanfront, riverfront, canalfront, and lakefront homes and townhomes.',
    about: [
      'Indian Landing is a gated community in South Melbourne Beach that runs from the Atlantic Ocean to the Indian River, on private streets like Sea Dunes Drive, Pentland Drive, Solway Drive, Clyde Street, Moray Place, and Tay Court. Homes include oceanfront, riverfront, canalfront, and lakefront single-family homes, plus townhomes with docks, built with consistent architecture under the community’s deed restrictions, which also rule out short-term rentals.',
      'Residents have deeded beach access, a community fishing pier on the river, a boat ramp with boat storage, a clubhouse, and a community pool. The HOA fee covers the private roads, the gated entrance, and landscaping — confirm the current fee and the rental rules on each listing. Driftwood Plaza, with a Publix, is a short drive away.',
      'Between the ocean and the river, residents boat, fish, and spend time on the beach, and the clubhouse hosts community events. Oceanfront, riverfront, and low-lying lots can fall in a FEMA flood zone, so confirm the flood zone and school zoning on each listing.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes lives in Melbourne Beach and helps buyers compare Indian Landing homes, from canal and lakefront homes to oceanfront and riverfront properties, and negotiate purchases on the South Beaches.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  // Melbourne Shores (2026-10-05) — from Ryan's pasted profile, community
  // map and the active listings he shared (MLS subdivisions "Melbourne
  // Shores Subd", "Melbourne Shores 1St Addn", "...2nd Addn").
  'melbourne-shores': {
    name: 'Melbourne Shores',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    aboutHeading: 'About Melbourne Shores Real Estate',
    seo: {
      title: 'Melbourne Shores Homes for Sale | Melbourne Beach, FL',
      description:
        'Browse Melbourne Shores homes for sale — an ocean-to-river neighborhood on South A1A in Melbourne Beach with a private beach park, river park, fishing pier, and boat ramp.',
      keywords: [
        'Melbourne Shores homes for sale',
        'Melbourne Shores Melbourne Beach',
        'Melbourne Shores real estate',
        'Melbourne Shores FL',
        'South Melbourne Beach homes for sale',
      ],
    },
    placeDescription:
      'Melbourne Shores is a quiet ocean-to-river residential community on South Highway A1A in Melbourne Beach, Florida (32951), about 8 miles south of downtown Melbourne Beach.',
    about: [
      'Melbourne Shores is a quiet, ocean-to-river neighborhood on South Highway A1A, about 8 miles south of downtown Melbourne Beach, between the Atlantic Ocean and the Indian River Lagoon. Its streets are named for shorebirds — Heron, Ibis, Flamingo, Cardinal, and Pelican Drives — running from Oceanside Drive to Riverside Drive, just south of Indian Mound Drive.',
      'The voluntary Melbourne Shores Property Owners Association funds and maintains two private parks: an ocean park with deeded beach access, parking, a picnic area, shaded seating, a barbecue, and bike racks, and a river park with a fishing pier, boat launch ramp, small boat and kayak storage, and a children’s playground. Public conservation land with a nature trail borders the neighborhood to the south, and sea turtles nest on the beaches near the Archie Carr National Wildlife Refuge.',
      'Homes are mostly single-family, plus some townhomes, built from the late 1950s to new construction, with an old Florida coastal feel. Riverfront and low-lying lots can fall in a FEMA flood zone, so confirm the flood zone and school zoning on each listing.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes lives in Melbourne Beach and helps buyers compare Melbourne Shores homes, from riverfront homes on Riverside Drive to homes a short walk from the ocean park, and negotiate purchases on the South Beaches.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  // Turtle Bay (2026-10-05) — from Ryan's pasted profile and community map.
  // See MELBOURNE_BEACH_NEIGHBORHOOD_PAGES.
  'turtle-bay': {
    name: 'Turtle Bay',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    aboutHeading: 'About Turtle Bay Real Estate',
    seo: {
      title: 'Turtle Bay Homes for Sale | Gated Community, Melbourne Beach FL',
      description:
        'Browse Turtle Bay homes for sale — a small gated community in Melbourne Beach with riverfront homes, a private beachfront cabana, a fishing dock, and tennis courts.',
      keywords: [
        'Turtle Bay homes for sale',
        'Turtle Bay Melbourne Beach',
        'Turtle Bay real estate',
        'gated communities Melbourne Beach',
        'Melbourne Beach riverfront homes for sale',
      ],
    },
    placeDescription:
      'Turtle Bay is a small gated community on the Indian River side of South Highway A1A in Melbourne Beach, Florida (32951), about 3 miles south of the Driftwood shopping center, with a private beachfront cabana across A1A.',
    about: [
      'Turtle Bay is a small gated community about 3 miles south of the Driftwood shopping center in South Melbourne Beach. Its homes sit along Loggerhead Drive and Terrapin Court around a central lake, between South A1A and the Indian River, with county and federal preserve land nearby.',
      'Homes were built from the early 1990s to the 2010s, and recent sales ranged from about 2,650 to 4,750 square feet, on lots from a quarter acre to a little over half an acre; some larger homes sit directly on the river. Residents share a private beachfront cabana across A1A with bathrooms, a shower, a locker room with assigned lockers, and a grilling area, plus a riverfront dock for fishing and sunsets and two tennis courts.',
      'Listings in Turtle Bay are few and far between, so it pays to be ready when one comes up. Community association fees apply — confirm the current fee and what it covers, along with the flood zone and school zoning, on each listing.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes lives in Melbourne Beach and helps buyers find Turtle Bay homes, including riverfront homes that rarely come up for sale, and negotiate purchases on the South Beaches.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  // Sunnyland Beach (2026-10-05) — from Ryan's pasted profile and the
  // active listings he shared. See MELBOURNE_BEACH_NEIGHBORHOOD_PAGES.
  'sunnyland-beach': {
    name: 'Sunnyland Beach',
    area: 'Melbourne Beach',
    areaPath: '/melbourne-beach',
    aboutHeading: 'About Sunnyland Beach Real Estate',
    seo: {
      title: 'Sunnyland Beach Homes for Sale | Melbourne Beach, FL',
      description:
        'Browse Sunnyland Beach homes for sale — canalfront, riverfront, and oceanfront homes with private beach access on South A1A in Melbourne Beach, near Sebastian Inlet.',
      keywords: [
        'Sunnyland Beach homes for sale',
        'Sunnyland Beach Melbourne Beach',
        'Sunnyland Beach real estate',
        'Melbourne Beach canal homes for sale',
        'South Melbourne Beach waterfront homes',
      ],
    },
    placeDescription:
      'Sunnyland Beach is a quiet, low-density residential and boating community on the 7300 block of South Highway A1A in Melbourne Beach, Florida (32951), stretching from the Atlantic Ocean to the Indian River.',
    about: [
      'Sunnyland Beach is a quiet, low-density neighborhood on the 7300 block of South Highway A1A in South Melbourne Beach, entered off Beverly Court. It runs from the Atlantic Ocean to the Indian River, with streets like Arrowhead Lane, Hiawatha Way, Mohican Way, and Nikomas Way, and canals that give many homes their own docks and a short boat run to Sebastian Inlet. The Archie Carr National Wildlife Refuge is nearby.',
      'Homes are mostly single-family — canalfront, riverfront, and oceanfront — with occasional vacant lots. Most have 3 to 4 bedrooms and about 1,500 to over 3,200 square feet, built mainly from the mid-1970s through the 2020s. Residents have private deeded beach access, and the voluntary Property Owners Association keeps annual dues minimal.',
      'Water comes from the community-run South Brevard Water Co-Op’s reverse-osmosis treatment system, and homes are on private septic tanks, so ask for the septic inspection and water co-op details on any purchase. Waterfront and low-lying lots can fall in a FEMA flood zone, so confirm the flood zone and school zoning on each listing.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes lives in Melbourne Beach and helps buyers compare Sunnyland Beach homes, from canalfront homes with docks to oceanfront A1A homes, and negotiate purchases on the South Beaches.',
    secondaryLink: { href: '/melbourne-beach/area-guide', label: 'explore the Melbourne Beach Area Guide' },
  },
  // Viera West neighborhood pages (2026-10-04) — see VIERA_WEST_NEIGHBORHOOD_PAGES.
  // Del Webb at Viera facts added 2026-10-04 from delwebb.com (community
  // page, read via the research helper session): manned gatehouse, 30,000
  // sq ft Catamaran Clubhouse, 12 pickleball courts, Villa/Scenic/
  // Distinctive/Echelon collections, 1,405–3,453 sq ft, from $363,990.
  'del-webb-viera': {
    name: 'Del Webb at Viera',
    areaPath: '/viera-west',
    aboutHeading: 'About Del Webb at Viera Real Estate',
    seo: {
      title: 'Del Webb Viera Homes for Sale | Gated 55+ Community, Viera FL',
      description:
        'Browse Del Webb at Viera homes for sale — a gated 55+ community with new and resale homes, a 30,000 sq ft clubhouse, and 12 pickleball courts in Viera, FL.',
      keywords: [
        'Del Webb Viera homes for sale',
        'Del Webb at Viera',
        'Del Webb Viera new homes',
        'Del Webb Viera Catamaran Clubhouse',
        '55+ communities Viera',
        'Del Webb Melbourne FL',
      ],
    },
    placeDescription:
      'Del Webb at Viera is a gated 55+ community by Del Webb in Viera West, Florida (32940), with single-family homes and villas on a network of ponds and the 30,000-square-foot Catamaran Clubhouse.',
    about: [
      'Del Webb at Viera is a gated 55+ community by Del Webb, PulteGroup’s active-adult brand, in Viera West. Single-family homes and villas are set along a network of ponds, many with water views, behind a manned gatehouse. Del Webb is still building here, so buyers can choose a new home or a resale — this page shows both from the MLS.',
      'The community centers on the waterfront Catamaran Clubhouse, with about 30,000 square feet under roof: the Salt & Ember tavern and grille, an outdoor bar, a ballroom, craft and hobby rooms, a movement studio, and a fitness center. Outside are a zero-entry resort pool with lap lanes, cabanas, a spa, fire pits, an event lawn, 12 pickleball courts, tennis, dog parks, and a community garden, plus clubs from bocce and yoga to mahjongg and book club. The Shoppes at Lake Andrew are about 4 miles away, and Viera Regional Park and the Brevard Zoo about 5.',
      'New homes come in four collections: Villa (about 1,579 sq ft), Scenic (about 1,405–1,655 sq ft), Distinctive (about 1,670–2,080 sq ft), and Echelon (about 2,269–3,453 sq ft), most with two to four bedrooms and two- or three-car garages. In December 2026, Del Webb listed new homes from $363,990 (Ellenwood villa) to $761,490 (Stellar Grand). Del Webb’s sales center and model homes are at 8926 Coventina Way. HOA dues run about $335 to $385 a month on recent MLS listings and sales; confirm the current fee, what it covers, any CDD fee, and the 55+ occupancy rules on each listing.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare new and resale Del Webb at Viera homes across all four collections, alongside Viera West’s other 55+ communities like Heritage Isle and Bridgewater at Viera, and can represent you on a new-construction purchase.',
    secondaryLink: { href: '/viera-west/area-guide', label: 'explore the Viera West Area Guide' },
  },
  // Heritage Isle facts added 2026-10-04 from details Ryan pasted (a 55+
  // community profile): 478 acres, ~1,500 homes, gated, built 2005–2017,
  // resale only, 21,000 sq ft clubhouse, next to Duran Golf Club, HOA
  // $279–$532/mo. Rewritten rather than copied to avoid duplicate content.
  // 2026-12-27: home count (1,606) and CDD fees from the Heritage Isle at
  // Viera CDD's FY 2026/27 budget (board agenda, July 21, 2026; amounts on
  // November 2026 tax bills). HOA dues and years built from 110 MLS records
  // (for sale, pending, sold in the past 12 months). Update CDD each fall.
  'heritage-isle': {
    name: 'Heritage Isle',
    areaPath: '/viera-west',
    aboutHeading: 'About Heritage Isle Viera Real Estate',
    seo: {
      title: 'Heritage Isle Homes for Sale in Viera, FL | Gated 55+ Community',
      description:
        'Heritage Isle homes for sale in Viera, FL, a gated 55+ community: live prices, HOA and CDD fees by home type, and recent sales. Condos, villas & houses.',
      keywords: [
        'Heritage Isle Viera homes for sale',
        'Heritage Isle Viera',
        'Heritage Isle 55+ community',
        'Heritage Isle condos for sale',
        'Heritage Isle Melbourne FL',
        'gated 55+ communities Viera',
      ],
    },
    placeDescription:
      'Heritage Isle is a gated, 478-acre 55+ active adult community of about 1,600 homes in Viera West, Florida, built between 2004 and 2017 and centered on a 21,000-square-foot clubhouse next to Duran Golf Club.',
    about: [
      'Heritage Isle is a gated 55+ active adult community covering 478 acres in Viera West, with about 1,600 homes built between 2004 and 2017. Its villages are linked by landscaped Legacy Boulevard and pedestrian bridges, and the community sits right next to Duran Golf Club’s 18-hole championship course and 9-hole par-3 course. It has drawn recognition since opening, including Florida Today readers’ “Best 55+ Community in Brevard County” and a National Association of Home Builders Innovation Award in 2005.',
      'Life centers on the 21,000-square-foot Heritage Isle Club, with a fitness center, ballroom, library, computer center, billiards, card, game, and arts and crafts rooms, plus a resort-style pool and outdoor courts for tennis, bocce, shuffleboard, basketball, and horseshoes. A full-time activities director runs a busy calendar of clubs, classes, dances, and group trips.',
      'Every sale here is a resale, across four home types: elevator condo buildings with covered parking and screened porches overlooking the golf course (about 1,194–1,408 sq ft, 2–3 bedrooms, 2 baths); attached villas, duplexes, and townhomes (about 1,337–1,842 sq ft); and single-family homes from Lennar’s Manors and Estates collections (about 1,582–2,615 sq ft, 2–4 bedrooms) and a small number of semi-custom Burgoon-Berger Heritage Collection homes. HOA dues depend on the home type, and every home also pays a yearly CDD fee on its tax bill; both are listed by home type on this page.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Heritage Isle condos, villas, and single-family homes with Viera West’s other 55+ communities, like Del Webb at Viera and Bridgewater at Viera, and negotiate purchases from first showing to closing.',
    secondaryLink: { href: '/viera-west/area-guide', label: 'explore the Viera West Area Guide' },
  },
  // Bridgewater at Viera facts added 2026-10-04 from details Ryan pasted (a
  // 55+ community profile): Lennar, 408 acres, ~870 homes, built 2017–2023,
  // gated, resale only, 23,000 sq ft clubhouse, HOA $171–$548/mo.
  'bridgewater-at-viera': {
    name: 'Bridgewater at Viera',
    areaPath: '/viera-west',
    aboutHeading: 'About Bridgewater at Viera Real Estate',
    seo: {
      title: 'Bridgewater at Viera Homes for Sale | 55+ Villas, Prices & HOA',
      description:
        'Bridgewater at Viera homes for sale: live prices, HOA dues and recent sales by home size in this gated 55+ Lennar community. Villas, Grand Villas & Classic homes.',
      keywords: [
        'Bridgewater at Viera homes for sale',
        'Bridgewater Viera 55+',
        'Bridgewater at Viera Lennar',
        'Bridgewater at Viera HOA',
        'gated 55+ communities Viera',
        '55+ communities Melbourne FL',
      ],
    },
    placeDescription:
      'Bridgewater at Viera is a gated, 408-acre 55+ community of about 870 Lennar homes in Viera West, Florida, built between 2017 and 2023 around a 23,000-square-foot clubhouse.',
    about: [
      'Bridgewater at Viera is a gated 55+ community of about 870 homes on 408 acres in Viera West, built by Lennar between 2017 and 2023. The community is now complete, so every home for sale is a resale. It is not the Bridgewater neighborhood on South Merritt Island — this page shows only Bridgewater at Viera listings.',
      'Residents share a 23,000-square-foot clubhouse complex with a fitness center, aerobics studio, arts and crafts studio, theater, and café, plus a resort-style pool and patio with an outdoor bar, and courts for tennis, pickleball, and bocce. North Wickham Road shopping and dining, Health First’s Viera Hospital, and Duran Golf Club are all close by.',
      'Lennar built three collections here: the Villas (about 1,593–1,916 sq ft, two bedrooms plus a den, two-car garage), the Grand Villas (about 1,822–2,389 sq ft, two to three bedrooms plus a den), and the Classic series (about 2,434 to more than 2,700 sq ft, three bedrooms plus a den, three-car garage). HOA dues run about $490 to $550 a month, plus a small yearly CDD fee on the tax bill; confirm both, and the community’s 55+ occupancy rules, before you make an offer.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Bridgewater at Viera’s Villas, Grand Villas, and Classic homes with Viera West’s other 55+ communities, like Del Webb at Viera and Heritage Isle, and negotiate purchases from first showing to closing.',
    secondaryLink: { href: '/viera-west/area-guide', label: 'explore the Viera West Area Guide' },
  },
  // Sonoma at Viera facts added 2026-10-04 from a community profile Ryan
  // pasted: gated, 384 homesites on 75–130 ft lots, Lennar and
  // Burgoon-Berger, 1,500–3,600 sq ft, park with courts, fishing dock and
  // pavilion; follow-up details (3–5 bedrooms, ¼–½ acre lots, pickleball,
  // playground, sand volleyball, reservable pavilion, Publix across the
  // street, Rockledge mailing addresses) from sources Ryan pasted.
  'sonoma-at-viera': {
    name: 'Sonoma at Viera',
    // In-text link to Adelaide next door (2026-10-08, per Ryan) — the
    // About section's "Nearby" line; see app/neighborhoods/[slug]/page.js.
    nearby: { href: '/neighborhoods/adelaide', label: 'Adelaide homes for sale', note: 'gated, custom-home community on Lake Adelaide' },
    areaPath: '/viera-west',
    aboutHeading: 'About Sonoma at Viera Real Estate',
    seo: {
      title: 'Sonoma at Viera Homes for Sale | Gated Community, Viera FL',
      description:
        'Browse Sonoma at Viera homes for sale — a gated Viera West community of 384 homesites by Lennar and Burgoon-Berger, with lake views, a park and fishing dock.',
      keywords: [
        'Sonoma at Viera homes for sale',
        'Sonoma Viera',
        'Sonoma South Viera',
        'Sonoma Rockledge FL',
        'gated communities Viera',
        'Sonoma at Viera real estate',
        'Viera West homes for sale',
      ],
    },
    placeDescription:
      'Sonoma at Viera is a gated community of 384 homesites in northern Viera West, Florida, near Summer Lakes, with single-family homes by Lennar and Burgoon-Berger, many on the water.',
    about: [
      'Sonoma at Viera is a gated community of 384 homesites in the northern part of Viera West, just south of Summer Lakes, with palm-lined streets and many homes carrying a Rockledge mailing address. Homes were built by Lennar and Burgoon-Berger on lots from about 75 to 130 feet wide, and many look out over the community’s lakes. The MLS lists homes across Sonoma at Viera Phases 1–4 and Sonoma South, all gathered on this page.',
      'Homes range from about 1,500 to 3,600 square feet with three to five bedrooms and two- or three-car garages, on lots from roughly a quarter to nearly half an acre, often with brick paver driveways, hurricane shutters, and upgraded cabinetry. Sonoma’s own recreation park has tennis, pickleball, and basketball courts, a playground, a sand volleyball court, a fishing dock, and a pavilion with restrooms that residents can reserve. Publix is right across the street, and The Avenue Viera, Health First’s Viera Hospital, and Duran Golf Club are a short drive away.',
      'Like most of Viera West, homes carry an HOA fee and often a community development district (CDD) fee — confirm both, and the flood zone, on each listing. Sonoma homes sold or listed on the MLS since late 2024 are zoned for Manatee Elementary and Viera High School, with middle school mostly Kennedy and some Viera Middle; confirm with Brevard Public Schools for the specific address.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Sonoma at Viera homes with nearby Viera West neighborhoods like Summer Lakes, and negotiate purchases from first showing to closing.',
    secondaryLink: { href: '/viera-west/area-guide', label: 'explore the Viera West Area Guide' },
  },
  // Strom Park facts added 2026-10-04 from a neighborhood profile Ryan
  // pasted: ~343 single-family homes, built mostly 2014–2017 by Viera
  // Builders, lake/preserve lots, pedestrian trails, off Lake Andrew Drive.
  'strom-park': {
    name: 'Strom Park',
    areaPath: '/viera-west',
    aboutHeading: 'About Strom Park Viera Real Estate',
    seo: {
      title: 'Strom Park Homes for Sale | Viera Builders, Viera West FL',
      description:
        'Browse Strom Park homes for sale — about 343 Viera Builders homes in Viera West with lake and preserve lots and walking trails, off Lake Andrew Drive.',
      keywords: [
        'Strom Park Viera homes for sale',
        'Strom Park Viera',
        'Strom Park Viera Builders',
        'Strom Park real estate',
        'Viera West homes for sale',
        'homes for sale 32940',
      ],
    },
    placeDescription:
      'Strom Park is a neighborhood of about 343 single-family homes in Viera West, Florida (32940), built mostly between 2014 and 2017 by Viera Builders, with lake and preserve lots and pedestrian trails.',
    about: [
      'Strom Park is a family-oriented neighborhood of about 343 single-family homes in Viera West, built mostly between 2014 and 2017 by Viera Builders. It sits off Lake Andrew Drive with quick access to I-95, The Avenue Viera, Health First’s Viera Hospital, and the Costco and Publix shopping nearby.',
      'Homes range from roughly 1,800 to more than 3,200 square feet, most with two- or three-car garages and open floor plans, and many lots back up to a lake or preserve. Pedestrian-only trails wind through the neighborhood for walking, jogging, and biking.',
      'Strom Park is deed-restricted, and like most of Viera West, homes carry an HOA fee and often a community development district (CDD) fee — confirm both, and the flood zone, on each listing. Strom Park homes sold or listed on the MLS since late 2024 are nearly all zoned for Quest Elementary and Viera High School, with middle school split between DeLaura and Viera Middle; confirm with Brevard Public Schools for the specific address.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Strom Park homes with Viera Builders’ newer communities and other Viera West neighborhoods, and negotiate purchases from first showing to closing.',
    secondaryLink: { href: '/viera-west/area-guide', label: 'explore the Viera West Area Guide' },
  },
  // Arrivas Village facts added 2026-10-04 from a community overview Ryan
  // pasted: Spanish Colonial architecture, courtyards with optional summer
  // kitchens, golf-cart friendly, Duran Golf Club right behind it. Its
  // "from the low $300s" pricing was left out as outdated. Follow-up profile
  // added: ~200 homes in two phases, zero-lot-line/rear-entry alley design,
  // across from The Avenue Viera, pool/dog park/playground, association
  // exterior painting and landscaping for many homes.
  'arrivas-village': {
    name: 'Arrivas Village',
    areaPath: '/viera-west',
    aboutHeading: 'About Arrivas Village Viera Real Estate',
    // Title/keywords updated 2026-10-15 (per Ryan): the first weekly
    // ranking email showed "arrivas village" at #1 and "arrivas village
    // homes for sale" at ~10, so the title now matches the same
    // "Homes for Sale & Real Estate | Viera, FL" pattern as the other
    // Viera communities, and an FAQ was added (NEIGHBORHOOD_LISTINGS_FAQ).
    seo: {
      title: 'Arrivas Village Homes for Sale & Real Estate | Viera, FL',
      description:
        'Browse Arrivas Village homes for sale — Spanish Colonial courtyard homes in central Viera, across from The Avenue Viera and next to Duran Golf Club. Arrivas Village real estate in Viera, FL.',
      keywords: [
        'Arrivas Village',
        'Arrivas Village homes for sale',
        'Arrivas Village real estate',
        'Arrivas Village Viera homes for sale',
        'Arrivas Village Viera',
        'Arrivas Village Viera Builders',
        'Spanish Colonial homes Viera',
        'homes near Duran Golf Club',
        'Viera West homes for sale',
      ],
    },
    placeDescription:
      'Arrivas Village is a Viera Builders neighborhood of just over 200 Spanish Colonial-style courtyard homes in central Viera West, Florida, across from The Avenue Viera and directly behind Duran Golf Club.',
    about: [
      'Arrivas Village is a Viera Builders neighborhood in central Viera West, known for its Spanish Colonial architecture — arched doorways, wrought-iron gates, and barrel-tile roofs on many homes. Its just-over-200 single-family courtyard homes, built in two phases, use zero-lot-line designs with rear-entry garages off alleys, which keeps the sidewalk-lined streets open and walkable. Homes were designed around outdoor living, with balconies, verandas, and private courtyards, some with summer kitchens, along with energy-efficient features.',
      'Arrivas Village sits across from The Avenue Viera’s shops, restaurants, and movie theater, with Duran Golf Club right behind it, and residents share a community pool, dog park, and playground. It’s a golf-cart-friendly part of Viera — residents ride to breakfast, Viera’s parks, the USSSA Space Coast ballpark complex, or a Friday night game at Viera High School — and the association handles exterior painting and landscaping for many homes, so confirm what a specific home’s fees cover.',
      'Like most of Viera West, homes carry an HOA fee and often a community development district (CDD) fee — confirm both, and the flood zone, on each listing. Arrivas Village homes sold or listed on the MLS since late 2024 are nearly all zoned for Quest Elementary and Viera High School, with middle school mostly Kennedy and some Viera Middle; confirm with Brevard Public Schools for the specific address.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Arrivas Village homes with Viera Builders’ newer communities like Reeling Park, and negotiate purchases from first showing to closing.',
    secondaryLink: { href: '/viera-west/area-guide', label: 'explore the Viera West Area Guide' },
  },
  // Avalonia (2026-10-18, per Ryan: "a community by Viera Builders in Viera
  // West"). Facts from Viera's own site (viera.com: Addison Village Club
  // membership, fees apply) and broker pages Ryan pointed to (four
  // single-story paired and 4-plex villa plans, about 1,481-1,809 sq ft, 3
  // bed / 2 bath, 2-car garages; HOA covers exterior paint, roof care, lawn
  // and pest control — dues not published). A 2022-built resale on
  // Avalonia Drive is in MLS area "Viera West of I 95". Pricing left out
  // (dated "from" prices). Corrected the same day from Ryan's screenshot of
  // its 8 active listings (1,458-2,536 sq ft, all 3 bed / 2 bath, on
  // Avalonia Drive, Cache Creek Lane and Tethys Court): it has single-family
  // homes as well as villas, not villas only. Addison Village and the club's
  // zero-entry and lap pools from livingspacecoast.com (Ryan's link) via
  // search results; the page itself couldn't be fetched from here. Its links go to the other Viera Builders
  // communities; the Viera Builders link grid links back.
  avalonia: {
    name: 'Avalonia',
    areaPath: '/viera-west',
    aboutHeading: 'About Avalonia Viera Real Estate',
    related: {
      label: 'Other Viera Builders communities',
      links: [
        { href: '/neighborhoods/pangea-park', label: 'Pangea Park' },
        { href: '/neighborhoods/reeling-park', label: 'Reeling Park' },
        { href: '/neighborhoods/laurasia', label: 'Laurasia' },
        { href: '/neighborhoods/arrivas-village', label: 'Arrivas Village' },
        { href: '/neighborhoods/viera-builders-communities-viera-west', label: 'All Viera Builders communities' },
      ],
    },
    seo: {
      title: 'Avalonia Homes for Sale & Real Estate | Viera, FL',
      description:
        'Browse Avalonia homes for sale — single-family homes and maintenance-free villas by Viera Builders in Viera West, with Addison Village Club membership. Avalonia real estate in Viera, FL.',
      keywords: [
        'Avalonia',
        'Avalonia Viera',
        'Avalonia for sale',
        'Avalonia homes for sale',
        'Avalonia villas for sale',
        'Avalonia houses for sale',
        'Avalonia Viera homes for sale',
        'Avalonia real estate',
        'Avalonia Viera Builders',
        'Viera villas for sale',
      ],
    },
    placeDescription:
      'Avalonia is a Viera Builders community of single-family homes and single-story paired and 4-plex villas in Viera West, Florida, near The Avenue Viera, with membership to the Addison Village Club.',
    postalCode: '32940',
    about: [
      'Avalonia is a Viera Builders community in Viera West’s Addison Village with both single-family homes and maintenance-free villas. Viera Builders has sold out Avalonia (November 2026), so homes here are resales. Avalonia homes for sale run roughly 1,400–1,800 square feet, most with 3 bedrooms and 2 baths, on streets like Avalonia Drive, Cache Creek Lane, and Tethys Court. The single-story paired and 4-plex villas come in four floor plans of about 1,481–1,809 square feet with 2-car garages, and are listed as condos on the MLS.',
      'The villas are built for low-maintenance living: according to recent listings, their HOA covers exterior paint, roof care, lawn care, and pest control — confirm the current dues and what they include on each listing. Residents can join the Addison Village Club, the amenity center for Addison Village’s newer Viera Builders neighborhoods like Avalonia and Reeling Park, with zero-entry and lap pools (membership fees apply), and Avalonia is a short drive from The Avenue Viera’s shops and restaurants.',
      'Like most of Viera West, homes carry an HOA fee and often a community development district (CDD) fee — confirm both, and the flood zone, on each listing. Every Avalonia listing on this page comes from the MLS and updates hourly; set an alert to hear about new Avalonia homes for sale first.',
    ],
    agentLine:
      'Ryan Pohl of Brevard Coastal Homes helps buyers compare Avalonia homes and villas with Viera Builders’ other communities, tour homes, and negotiate purchases from first showing to closing, and helps Avalonia owners price and sell.',
    secondaryLink: { href: '/viera-west/area-guide', label: 'explore the Viera West Area Guide' },
  },
};

export const ADELAIDE_PRICE_BANDS = [
  { label: 'Up to $2 Million', priceMax: 2000000 },
  { label: '$2 Million to $3 Million', priceMin: 2000000, priceMax: 3000000 },
  { label: '$3 Million to $4 Million', priceMin: 3000000, priceMax: 4000000 },
  { label: 'Above $4 Million', priceMin: 4000000 },
];

// Aripeka (neighborhood page, /neighborhoods/aripeka) — per Ryan
// (2026-08-05): drop Condos/Townhomes from the Property Type dropdown (it's
// a single-family/land community) and use these three price bands instead
// of the site-wide default. See app/neighborhoods/[slug]/page.js, which
// passes these to FilterBar only when slug === 'aripeka'.
export const ARIPEKA_PROPERTY_TYPE_OPTIONS = ['Home', 'Land'];
export const ARIPEKA_PRICE_BANDS = [
  { label: 'Under $1 Million', priceMax: 1000000 },
  { label: '$1 Million to $1.5 Million', priceMin: 1000000, priceMax: 1500000 },
  { label: 'Above $1.5 Million', priceMin: 1500000 },
];

// Harbor Island Beach Club (neighborhood page,
// /neighborhoods/harbor-island-beach-club) — per Ryan (2026-08-05): drop
// Land from the Property Type dropdown (keeps Home/Condo), use these three
// price bands, and hides the Waterfront dropdown entirely (unlike Lansing
// Island/Tortoise Island, which just exclude Oceanfront — this page drops
// Waterfront altogether). See app/neighborhoods/[slug]/page.js, which
// passes these to FilterBar only when slug === 'harbor-island-beach-club'.
export const HARBOR_ISLAND_BEACH_CLUB_PROPERTY_TYPE_OPTIONS = ['Home', 'Condo'];
export const HARBOR_ISLAND_BEACH_CLUB_PRICE_BANDS = [
  { label: 'Under $800,000', priceMax: 800000 },
  { label: '$800,000 to $1 Million', priceMin: 800000, priceMax: 1000000 },
  { label: 'Above $1 Million', priceMin: 1000000 },
];

// Viera Builders Communities Viera West (neighborhood page,
// /neighborhoods/viera-builders-communities-viera-west) — per Ryan
// (2026-08-05): a new "Neighborhood" dropdown listing this community's 6
// sub-communities, shown alphabetically, placed before the Property Type
// dropdown. Filters via a `subdivision` URL param, matched server-side
// against the backend's listings.subdivision column (added 2026-08-05 —
// see backend/src/db/schema.sql) — real once the Spark MLS feed is
// connected and listings carry a SubdivisionName. See
// app/neighborhoods/[slug]/page.js, passed to FilterBar only when
// slug === 'viera-builders-communities-viera-west'.
export const VIERA_BUILDERS_COMMUNITIES_VIERA_WEST_NEIGHBORHOOD_OPTIONS = [
  'Atlin Cove',
  'Avalonia',
  'Crossmolina',
  'Farallon Fields',
  'Laurasia',
  'Pangea Park',
  'Reeling Park',
];

// The same 6 Viera Builders Communities Viera West sub-communities above,
// but as their own richer records (slug + name + comingSoon flag) — per
// Ryan (2026-08-05): each gets its own full listing page at
// /neighborhoods/<slug>, built exactly like every other neighborhood page
// (same template, FilterBar, map, listings grid — see
// app/neighborhoods/[slug]/page.js), plus a new "Communities" dropdown in
// the top nav (components/Nav.js) linking to all 6, alphabetically, with
// Atlin Cove marked "(Coming Soon)" since it has no data yet. These aren't
// real rows in the backend's `neighborhoods` table (no MLS/community data
// exists for them), so page.js special-cases these slugs to build a
// stand-in neighborhood object client-side instead of fetching one — see
// the VIERA_BUILDERS_SUB_COMMUNITIES lookup there.
// Order is by listing availability, not alphabetical (2026-09-15, per Ryan,
// in two steps): first Atlin Cove moved from its original alphabetical spot
// (1st) to last ("Can you put the Atlin Cove link last on the pages since
// it doesn't have any listings yet" — it's the one comingSoon:true entry
// with no active inventory). Then Crossmolina and Farallon Fields moved
// down too ("move Crossmolina, Farallon Fields to the end too because they
// dont have any listings") — confirmed live at the time (0 results each),
// vs. Laurasia (4), Pangea Park (15), and Reeling Park (17), which do have
// active listings and so stay up front. Atlin Cove is kept last of the
// three zero-listing entries since it's the most permanently empty one
// (marked comingSoon, no MLS data will ever populate under this slug until
// Ryan says otherwise) vs. Crossmolina/Farallon Fields, which are real
// subdivisions that are simply between listings right now and could show
// results again at any time. If Crossmolina, Farallon Fields, or any other
// entry here starts showing listings again, move it back up out of the
// no-listings group — this order isn't alphabetical anymore, so it needs a
// person (or a future Claude) to actively revisit it rather than assuming
// it'll self-correct.
// This single array is the one source of truth both link lists render from
// in-order (no separate sorting logic in page.js): the hub page's
// 2-column/3-row grid (app/neighborhoods/[slug]/page.js's
// isVieraBuildersCommunitiesVieraWest block, which just .map()s this
// array) and each individual sub-community page's "See also" sibling-links
// line (same file's subCommunity block, which .filter()s this array but
// keeps its order) — so reordering it here alone reorders both places,
// everywhere this array is read.
// `blurb` (2026-10-03, per Ryan — the community pages weren't showing up
// in Google): a one-line description shown under each link on the Viera
// Builders Communities Viera West hub page, so the hub carries real text
// about every community instead of bare links. From each community's
// NEIGHBORHOOD_AREA_GUIDE_CONTENT entry.
// Hub page title/description (2026-10-03, per Ryan) — the backend's
// templated title for /neighborhoods/viera-builders-communities-viera-west
// runs past its 70-character cap and gets cut off with an ellipsis
// ("...| Viera Builders…"), and its description is generic. Used by
// app/neighborhoods/[slug]/page.js's generateMetadata.
export const VIERA_BUILDERS_HUB_SEO = {
  title: 'Viera Builders Communities in Viera West, FL | Homes for Sale',
  description:
    'New-construction homes for sale in Viera Builders’ Viera West communities: Laurasia, Pangea Park, Reeling Park, Crossmolina, Farallon Fields & Atlin Cove.',
  keywords: [
    'Viera Builders homes for sale',
    'Viera Builders communities',
    'Viera West new construction',
    'Laurasia Viera',
    'Pangea Park Viera',
    'Reeling Park Viera',
    'Crossmolina Viera',
    'Farallon Fields Viera',
  ],
};

export const VIERA_BUILDERS_SUB_COMMUNITIES = [
  { slug: 'laurasia', name: 'Laurasia', blurb: 'Gated, Mediterranean-inspired homes near Duran Golf Club' },
  { slug: 'pangea-park', name: 'Pangea Park', blurb: 'New maintenance-free twinhomes (single-family lots sold out) with a pool, tennis, and pickleball' },
  { slug: 'reeling-park', name: 'Reeling Park', blurb: 'Spanish Colonial courtyard homes with Addison Village Club access' },
  { slug: 'crossmolina', name: 'Crossmolina', blurb: 'Homesites sold out; the builder’s last two finished homes, plus resales' },
  { slug: 'farallon-fields', name: 'Farallon Fields', blurb: 'Mid-century modern homes with a gated section and lakes' },
  // Now selling Phase I, with two models (per Ryan's Viera Builders contact, 2026-11-08).
  { slug: 'atlin-cove', name: 'Atlin Cove', blurb: 'Viera Builders’ newest community, now selling Phase I' },
];

// Viera Builders Communities Viera West (per Ryan, 2026-08-05) — used on
// BOTH the wrapper page (/neighborhoods/viera-builders-communities-viera-west)
// AND all 6 individual sub-community pages above: custom price bands
// (replacing the site-wide PRICE_BANDS default) and a Property Type list
// that drops Land (keeps Home/Condo only, same treatment as Harbor Island
// Beach Club — see HARBOR_ISLAND_BEACH_CLUB_PROPERTY_TYPE_OPTIONS above —
// since these are builder home/condo communities, not land parcels). See
// app/neighborhoods/[slug]/page.js, applied via
// isVieraBuildersCommunitiesVieraWest || subCommunity.
// Extra entries for the Viera Builders link grid (hub page and each
// community page) — Viera Builders communities built as Viera West
// neighborhood pages rather than sub-communities (2026-10-18, per Ryan:
// add Avalonia's link to the other Viera Builders communities). Shown
// before Atlin Cove, which stays last.
export const VIERA_BUILDERS_GRID_EXTRAS = [
  { slug: 'avalonia', name: 'Avalonia', blurb: 'Single-family homes and maintenance-free villas with Addison Village Club access' },
];
// MLS subdivision names the Viera Builders hub page lists: its
// sub-communities plus the grid extras (Avalonia's MLS name is exactly
// "Avalonia", checked against the live listings 2026-10-18).
export const VIERA_BUILDERS_HUB_SUBDIVISIONS = [
  ...VIERA_BUILDERS_SUB_COMMUNITIES.map((c) => c.name),
  ...VIERA_BUILDERS_GRID_EXTRAS.map((c) => c.name),
];

export const VIERA_BUILDERS_PRICE_BANDS = [
  { label: 'Up to $600,000', priceMax: 600000 },
  { label: '$600,000 to $799,999', priceMin: 600000, priceMax: 799999 },
  { label: '$800,000 to $1 Million', priceMin: 800000, priceMax: 1000000 },
  { label: 'Above $1 Million', priceMin: 1000000 },
];
export const VIERA_BUILDERS_PROPERTY_TYPE_OPTIONS = ['Home', 'Condo'];

// Beach Woods (Melbourne Beach, FL — neighborhood page,
// /neighborhoods/beach-woods) — per Ryan (2026-09-19, pasting an aerial map
// of the community plus a link to https://www.beachwoodsmb.com/home/, the
// community's own Property Owners Association site): "create a new page
// for the Beach woods condos in Melbourne Beach Florida & then put a link
// for this page on the Melbourne Beach Condos page. Include all the condos
// & townhomes from all the phases & located in the subdivision." Like
// VIERA_BUILDERS_SUB_COMMUNITIES above, Beach Woods isn't a real
// `neighborhoods` table row, so it's built as a stand-in neighborhood
// client-side instead (see app/neighborhoods/[slug]/page.js's
// isBeachWoods) and filtered by `subdivision` rather than a real
// neighborhood_id.
// This list is every MLS SubdivisionName variant actually seen for this
// community, confirmed live 2026-09-19 by pulling every current Melbourne
// Beach listing straight from the backend API and matching subdivision
// names containing "Beach Wood". The POA's own site describes one
// community — spanning "town homes, villas, quads, single family
// residences, beachfront units and a six-story riverside condominium" —
// built out in numbered phases ("Stage 1" through at least "Stage 8"),
// which is why the MLS carries it as 8 differently-named subdivisions
// rather than one. All 8 are typed "Condo" in the MLS feed (no separate
// Townhome property_type exists in this feed — Beach Woods' townhome-style
// buildings are still tagged Condo, same as e.g. "Windjammer Townhouses
// Condo" elsewhere in Melbourne Beach), so the page just hides the
// Property Type dropdown entirely (see hidePropertyType in page.js) rather
// than needing its own Property Type options constant.
// This is an exact-match list against listings.subdivision (see
// listings.controller.js's `l.subdivision IN (...)`), not a prefix/
// substring match — if a listing ever appears under a Stage number not
// listed here (e.g. a Stage 3 or Stage 9 the current inventory happens not
// to include), confirm its exact MLS SubdivisionName spelling before
// adding it, rather than guessing.
export const BEACH_WOODS_SUBDIVISION_NAMES = [
  'Beach Woods Stage 1 Phase 1',
  'Beach Woods Stage 2 Phase 1',
  // Stages 3, 7 (3-A, 3-B) and 9 added 2026-12-27 from two years of MLS
  // listings: an active Stage 3 condo and two sales were missing.
  'Beach Woods Stage 3 Phase 1',
  'Beach Woods Stage 4',
  'Beach Woods Stage 5 Phase 1',
  'Beach Woods Stage 6',
  'Beach Woods Stage 7 Phase 2',
  'Beach Woods Stage 7 Phase 3-A',
  'Beach Woods Stage 7 Phase 3-B',
  'Beach Woods Stage 8',
  'Beach Woods Stage 9 Phase 1',
  'Riverside Condos at Beach Woods Ph I',
];

// Aquarina (neighborhood page, /neighborhoods/aquarina) — per Ryan
// (2026-09-20): unlike Beach Woods above, Aquarina IS a real
// `neighborhoods` table row (id 4), and most of its listings do get
// correctly tied to it during sync — but a number of its sub-associations'
// MLS SubdivisionName values don't get linked, for reasons that aren't
// fully clear (it's NOT simply "doesn't contain the word Aquarina" — e.g.
// "Aquarina PUD Stage 2" contains it and still wasn't tied — so don't
// assume a rule here without checking live). Aquarina Beach & CC is a
// large master-planned community made up of many separately-named
// sub-associations. Rather than trust whatever matching the sync job does
// (or chase it down further), this page's listings query
// (app/neighborhoods/[slug]/page.js's isAquarina) filters directly by this
// explicit subdivision list instead of the real neighborhood_id — same
// stand-in-style `subdivision` filtering as Beach Woods/Viera Builders,
// just layered on top of a real neighborhood row rather than replacing it
// entirely (the neighborhood object/SEO content still comes from the
// backend as normal; only the listings query is overridden).
// Built in two passes, both confirmed live by pulling every current
// Melbourne Beach listing from the backend API and checking each
// unlinked one's subdivision name and description for genuine Aquarina
// membership (a "near Aquarina Golf & Country Club" or "right next to
// Aquarina Country Club" mention in the description means a NEARBY,
// separate community — e.g. Sunnyland Beach, St Andrews Village — and
// was deliberately left off this list, not missed):
//  - 2026-09-20 (first pass): the 9 names already tied to Aquarina's
//    neighborhood_id, plus Egret Trace Condo and Tidewater Condo No 1
//    (found when a listing at 264 Aquarina Boulevard showed up on the
//    Melbourne Beach Condos page but not here).
//  - 2026-09-20 (second pass, per Ryan flagging a Space Coast MLS
//    screenshot for 7607 Kiawah Way / MLS #1065538, subdivision "Maritime
//    Hammock" — its own public remarks read "Maritime Hammock at
//    Aquarina..."): added Maritime Hammock, plus two more found by the
//    same description-based sweep — The Hammock Condo I ("IN THE
//    SOUGHT-AFTER AQUARINA BEACH & COUNTRY CLUB...") and Aquarina PUD
//    Stage 2 (an oceanfront vacant lot).
// Exact-match against listings.subdivision, same caveat as
// BEACH_WOODS_SUBDIVISION_NAMES above — if a new Aquarina sub-association's
// listing doesn't show up here later, confirm its exact MLS SubdivisionName
// spelling AND genuine membership (vs. a merely-nearby community) before
// adding it, rather than guessing.
export const AQUARINA_SUBDIVISION_NAMES = [
  'Ocean Dunes Condominium at Aquarina Beach Ph I',
  'Ocean Dunes Condominium at Aquarina Beach Ph II',
  'Ocean Dunes Condominium at Aquarina Beach Ph III',
  'Spoonbill Villas at Aquarina Stage 3 Tract III',
  'Aquarina PUD Stage 1',
  'Aquarina PUD Stage 2',
  'Cranes Point at Aquarina',
  'The Marlin at Aquarina Condo Ph I',
  'Ocean Breeze at Aquarina',
  'Sea Hawk Place at Aquarina Phase 2',
  'Egret Trace Condo',
  'Tidewater Condo No 1',
  'Maritime Hammock',
  'The Hammock Condo I',
];

// Aquarina listing filter (2026-10-07, per Ryan: Aquarina has 18
// neighborhoods, but its Recently Sold section only showed 4 sales). The
// exact list above came from active listings only and missed sub-
// associations with nothing for sale at the time (Osprey Villas, Blue
// Heron, Sandpiper Cove, River Oaks, Cranes Point Ph 2, ...). A full dump
// of MLS areas 384/385 subdivision names showed every Aquarina sub-
// association either has "Aquarina" in its name or is one of the four
// below, so the page now matches by name fragment within Melbourne Beach.
// St Andrews Village and Sunnyland Groves (next door) stay out.
export const AQUARINA_SUBDIVISION_PATTERNS = [
  'Aquarina',
  'Maritime Hammock',
  'Egret Trace Condo',
  'Tidewater Condo No 1',
  'The Hammock Condo I',
];
export const AQUARINA_LISTINGS_FILTER = {
  city: 'melbourne-beach',
  subdivisionLike: AQUARINA_SUBDIVISION_PATTERNS.join(','),
};

// Tortoise Island (Satellite Beach) — added 2026-09-23, per Ryan flagging
// that this neighborhood page (along with Summer Lakes, Lansing Island,
// and South Merritt Island) had gone empty. Confirmed live: every
// currently-active Tortoise Island listing's MLS SubdivisionName is
// phase/unit-suffixed ("Tortoise Island Ph 1 PUD", "Ph 4 PUD", "Ph 3 Unit
// 2 PUD", "Ph 2 Unit 2 PUD", "Ph 3 Unit 1 PUD Replat of Tr D") rather than
// the neighborhoods table's plain "Tortoise Island" name, so the sync
// job's exact-match neighborhood_id assignment
// (backend/src/services/listingMapper.service.js) never ties any of them
// to it — same root cause as AQUARINA_SUBDIVISION_NAMES above. This page's
// listings query (app/neighborhoods/[slug]/page.js) filters directly by
// this explicit list instead of neighborhood_id, same stand-in-style
// `subdivision` filtering layered on top of a real neighborhood row.
// Deliberately excludes "Tortoise View Villas" and "Tortoise View
// Estates" — confirmed via their own MLS descriptions ("Set within
// desirable Tortoise View Villas...", "...rarely available Tortoise View
// Estates") to be their own separately-named nearby communities, not
// Tortoise Island itself — same false-positive caution as Aquarina's list.
// If a new phase/unit shows up later and its listing doesn't appear here,
// confirm its exact MLS SubdivisionName spelling (and genuine membership)
// before adding it, rather than guessing.
// 'Tortoise Island Ph 2 Unit 1 PUD' added same day, found by cross-checking
// this list against a competitor site (denovorealty.com) that draws from
// the same Space Coast MLS board — its listing at 855 Hawksbill Island Dr
// (MLS #1065059) uses this exact subdivision text. That specific listing
// isn't in this site's own database yet (checked all statuses — genuinely
// absent, not just unlinked), a separate sync gap from the subdivision-name
// matching this list fixes; flagged to Ryan rather than silently ignored.
// The name is still added here so the match is ready the moment that
// listing (or another one in this sub-phase) does get synced.
export const TORTOISE_ISLAND_SUBDIVISION_NAMES = [
  'Tortoise Island Ph 1 PUD',
  'Tortoise Island Ph 2 Unit 1 PUD',
  'Tortoise Island Ph 2 Unit 2 PUD',
  // Without "PUD" (2026-12-27): 457 Turtle Circle's $1.775M sale was missing.
  'Tortoise Island Ph 3 Unit 1',
  'Tortoise Island Ph 3 Unit 1 PUD Replat of Tr D',
  'Tortoise Island Ph 3 Unit 2 PUD',
  'Tortoise Island Ph 4 PUD',
];

// Summer Lakes (Rockledge/Viera) — added 2026-09-23, same day and same
// root cause as TORTOISE_ISLAND_SUBDIVISION_NAMES above (per Ryan flagging
// the same empty-neighborhood-page issue for this community too).
// Confirmed live: every currently-active Summer Lakes listing's MLS
// SubdivisionName is phase-suffixed ("Summer Lakes Phase 1 Viera Central
// PUD-A Portion O", "Summer Lakes Phase 2 Viera Central PUD A Portio",
// "Summer Lakes Phase 3") rather than the neighborhoods table's plain
// "Summer Lakes" name. This page's listings query (app/neighborhoods/
// [slug]/page.js) filters directly by this list instead of neighborhood_id
// — see TORTOISE_ISLAND_SUBDIVISION_NAMES's comment above for the fuller
// explanation of why (same mechanism, same day).
export const SUMMER_LAKES_SUBDIVISION_NAMES = [
  'Summer Lakes Phase 1 Viera Central PUD-A Portion O',
  'Summer Lakes Phase 2 Viera Central PUD A Portio',
  'Summer Lakes Phase 3',
];

// Viera West neighborhood pages (2026-10-04, per Ryan: link Del Webb,
// Heritage Isle, Strom Park, Sonoma at Viera, Arrivas Village and
// Bridgewater at Viera from the Viera West pages). None is a backend
// neighborhood row, so — like Beach Woods — each page is synthetic and
// filters listings itself: MLS area 217 (Viera West of I-95) plus any
// subdivision name containing one of `subdivisionLike` (case-insensitive,
// backend `subdivisionLike`), so new MLS phases ("Del Webb at Viera Phase
// 5", "Heritage Isle PUD Phase 9") show up without a code change. Names
// confirmed against the live MLS feed's area-217 subdivision list on
// 2026-10-04; `senior` marks communities whose every listing carries the
// MLS SeniorCommunityYN flag (55+).
export const VIERA_WEST_NEIGHBORHOOD_PAGES = {
  'del-webb-viera': {
    name: 'Del Webb at Viera',
    subdivisionLike: ['Del Webb'],
    senior: true,
    h1: 'Del Webb at Viera Homes For Sale - Gated 55+ Community in Viera, Florida',
    intro:
      'Explore new and resale homes for sale in Del Webb at Viera, a gated 55+ community in Viera West built around the 30,000 sq ft Catamaran Clubhouse. We can help you compare floor plans, tour homes, and negotiate from first showing to closing.',
  },
  'heritage-isle': {
    name: 'Heritage Isle',
    subdivisionLike: ['Heritage Isle'],
    senior: true,
    h1: 'Heritage Isle Homes For Sale - Gated 55+ Community in Viera, Florida',
    intro:
      'Explore homes and condos for sale in Heritage Isle, a gated 55+ community of about 1,600 homes in Viera West, next to Duran Golf Club. We can help you compare condos, villas, and single-family homes, tour properties, and negotiate from first showing to closing.',
  },
  'bridgewater-at-viera': {
    name: 'Bridgewater at Viera',
    // 'Bridgewater' also catches "Bridgewater Phase 2"; Bridge Central at
    // Viera is on Bridgewater's Great Belt Circle (2026-10-07 MLS check).
    subdivisionLike: ['Bridgewater', 'Bridge Central at Viera'],
    senior: true,
    h1: 'Bridgewater at Viera Homes For Sale - Gated 55+ Community in Viera, Florida',
    intro:
      'Explore homes for sale in Bridgewater at Viera, a gated 55+ Lennar community of about 870 homes in Viera West. We can help you compare its Villas, Grand Villas, and Classic homes, tour properties, and negotiate from first showing to closing.',
  },
  'sonoma-at-viera': {
    name: 'Sonoma at Viera',
    subdivisionLike: ['Sonoma'],
    h1: 'Sonoma at Viera Homes For Sale - Gated Community in Viera, Florida',
    intro:
      'Explore homes for sale in Sonoma at Viera, a gated Viera West community of 384 homesites near Summer Lakes, with many lakefront lots. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'strom-park': {
    name: 'Strom Park',
    subdivisionLike: ['Strom Park'],
    h1: 'Strom Park Homes For Sale - Viera, Florida',
    intro:
      'Explore homes for sale in Strom Park, a Viera Builders neighborhood of about 343 homes in Viera West, with lake and preserve lots and walking trails. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'arrivas-village': {
    name: 'Arrivas Village',
    subdivisionLike: ['Arrivas Village'],
    h1: 'Arrivas Village Homes For Sale - Viera, Florida',
    intro:
      'Explore homes for sale in Arrivas Village, a Viera Builders neighborhood of Spanish Colonial-style homes with private courtyards, right behind Duran Golf Club in the heart of Viera West. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  // Avalonia (2026-10-18, per Ryan) — see COMMUNITY_SEO.avalonia.
  avalonia: {
    name: 'Avalonia',
    subdivisionLike: ['Avalonia'],
    h1: 'Avalonia Homes For Sale - Viera, Florida',
    intro:
      'Explore homes for sale in Avalonia, a Viera Builders community of single-family homes and maintenance-free villas in Viera West, with Addison Village Club membership. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
};

// Listing filter for a VIERA_WEST_NEIGHBORHOOD_PAGES slug (see above).
export function vieraWestNeighborhoodFilter(slug) {
  const page = VIERA_WEST_NEIGHBORHOOD_PAGES[slug];
  return page ? { mlsArea: VIERA_WEST_MLS_AREA, subdivisionLike: page.subdivisionLike.join(',') } : null;
}

// Melbourne Beach neighborhood pages (2026-10-05, per Ryan, who lives in
// Melbourne Beach and wants the site to focus there). Same synthetic-page
// setup as VIERA_WEST_NEIGHBORHOOD_PAGES, but filtered to Melbourne Beach
// city listings whose MLS subdivision name contains `subdivisionLike`.
export const MELBOURNE_BEACH_NEIGHBORHOOD_PAGES = {
  'floridana-beach': {
    name: 'Floridana Beach',
    subdivisionLike: ['Floridana'],
    h1: 'Floridana Beach Homes For Sale - Melbourne Beach, Florida',
    intro:
      'Explore homes for sale in Floridana Beach, a quiet, residential river-to-ocean community along South A1A in Melbourne Beach, with deeded beach access through the Floridana Beach Civic Association. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'crystal-lakes': {
    name: 'Crystal Lakes',
    subdivisionLike: ['Crystal Lake'],
    h1: 'Crystal Lakes Homes For Sale - Melbourne Beach, Florida',
    intro:
      'Explore homes for sale in Crystal Lakes, a laid-back canal and riverfront neighborhood just west of the 5000 block of South A1A in Melbourne Beach, with custom homes on oversized lots, deepwater canals to the Indian River, and beach access across A1A. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  // Island Shores (2026-12-05, per Ryan). MLS name "Island Shores of
  // Melbourne Beach".
  'island-shores': {
    name: 'Island Shores',
    subdivisionLike: ['Island Shores'],
    h1: 'Island Shores Homes For Sale - Walk to the Beach in Melbourne Beach, Florida',
    intro:
      'Explore homes for sale in Island Shores, a quiet neighborhood of single-family homes on big lots between US 192 and Ocean Avenue in Melbourne Beach, a few blocks from the beach and a short ride to Ryckman Park and the pier. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'indian-landing': {
    name: 'Indian Landing',
    subdivisionLike: ['Indian Landing'],
    h1: 'Indian Landing Homes For Sale - Gated Community in Melbourne Beach, Florida',
    intro:
      'Explore homes for sale in Indian Landing, a gated ocean-to-river community in South Melbourne Beach with deeded beach access, a fishing pier, boat ramp, clubhouse, and pool. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'melbourne-shores': {
    name: 'Melbourne Shores',
    subdivisionLike: ['Melbourne Shores'],
    h1: 'Melbourne Shores Homes For Sale - Melbourne Beach, Florida',
    intro:
      'Explore homes for sale in Melbourne Shores, a quiet ocean-to-river neighborhood on South A1A in Melbourne Beach with its own private ocean park and river park with a fishing pier and boat ramp. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'turtle-bay': {
    name: 'Turtle Bay',
    subdivisionLike: ['Turtle Bay'],
    h1: 'Turtle Bay Homes For Sale - Gated Community in Melbourne Beach, Florida',
    intro:
      'Explore homes for sale in Turtle Bay, a small gated river-to-ocean community in South Melbourne Beach with a private beachfront cabana, riverfront fishing dock, and tennis courts. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'sunnyland-beach': {
    name: 'Sunnyland Beach',
    subdivisionLike: ['Sunnyland'],
    // Sunnyland Groves (7800 block of S A1A, near Aquarina) is a separate
    // subdivision, per Ryan 2026-10-06.
    excludeSubdivisionLike: ['Sunnyland Groves'],
    h1: 'Sunnyland Beach Homes For Sale - Melbourne Beach, Florida',
    intro:
      'Explore homes for sale in Sunnyland Beach, a quiet boating community on the 7300 block of South A1A in Melbourne Beach, running from the Atlantic to the Indian River with canalfront, riverfront, and oceanfront homes and private beach access. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
};

// Beachside neighborhood pages (2026-11-01, per Ryan) in Satellite Beach
// and Indian Harbour Beach: same setup as the Melbourne Beach pages above —
// listings matched by subdivision name within the page's city (citySlug).
// Montecito's MLS subdivisions are its phases ("Montecito Phase 1A", ...);
// Harbour Isles' are "Harbour Isles", "Harbour Isles 1st Addn", etc. — and
// the city keeps out Cocoa Beach's unrelated "Harbor Isles" condos.
export const BEACHSIDE_NEIGHBORHOOD_PAGES = {
  // Catalina Isle Estates and Indialantic by the Sea (2026-12-01, per Ryan).
  'catalina-isle': {
    citySlug: 'merritt-island',
    cityName: 'Merritt Island',
    name: 'Catalina Isle Estates',
    subdivisionLike: ['Catalina Isle'],
    h1: 'Catalina Isle Estates Homes for Sale - Canal Homes on Merritt Island, Florida',
    intro:
      'Explore homes for sale in Catalina Isle Estates, a 1960s canal neighborhood on Merritt Island where many homes have docks and boat lifts on canals off Sykes Creek. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'indialantic-by-the-sea': {
    citySlug: 'indialantic',
    cityName: 'Indialantic',
    name: 'Indialantic by the Sea',
    subdivisionLike: ['Indialantic By The Sea'],
    h1: 'Indialantic by the Sea Homes for Sale - Walk to the Beach in Indialantic, Florida',
    intro:
      'Explore homes for sale in Indialantic by the Sea, the original town grid of Indialantic between the Indian River and the Atlantic, a short walk or bike ride to the beach and the 5th Avenue boardwalk. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  // Waterway Estates and Villa de Palmas (2026-12-01, per Ryan): the busiest
  // canal neighborhoods in Satellite Beach and Merritt Island by MLS sales.
  'waterway-estates': {
    citySlug: 'satellite-beach',
    cityName: 'Satellite Beach',
    name: 'Waterway Estates',
    subdivisionLike: ['Waterway Estates'],
    h1: 'Waterway Estates Homes for Sale - Canal-Front Homes in Satellite Beach, Florida',
    intro:
      'Explore homes for sale in Waterway Estates, a canal neighborhood in Satellite Beach where most homes sit on canals with docks and access to the Banana River, a short drive from the beach. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'villa-de-palmas': {
    citySlug: 'merritt-island',
    cityName: 'Merritt Island',
    name: 'Villa de Palmas',
    subdivisionLike: ['Villa De Palmas'],
    h1: 'Villa de Palmas Homes for Sale - Sykes Creek and Sykes Cove, Merritt Island, Florida',
    intro:
      'Explore homes for sale in Villa de Palmas, a neighborhood of pool homes on Merritt Island, including canal-front homes in the Sykes Cove section off Sykes Creek. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  // Diana Shores and Cocoa Isles (2026-12-01, per Ryan): ChatGPT named both
  // from other sites for "merritt island / cocoa beach homes for sale".
  'diana-shores': {
    citySlug: 'merritt-island',
    cityName: 'Merritt Island',
    name: 'Diana Shores',
    subdivisionLike: ['Diana Shores'],
    h1: 'Diana Shores Homes for Sale - Canal-Front Homes on Merritt Island, Florida',
    intro:
      'Explore homes for sale in Diana Shores, a waterfront neighborhood on Merritt Island where most homes sit on canals with seawalls and docks and access to the Banana River. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'cocoa-isles': {
    citySlug: 'cocoa-beach',
    cityName: 'Cocoa Beach',
    name: 'Cocoa Isles',
    subdivisionLike: ['Cocoa Isles'],
    h1: 'Cocoa Isles Homes for Sale - Canal-Front Homes in Cocoa Beach, Florida',
    intro:
      'Explore homes for sale in Cocoa Isles, a waterfront neighborhood on the river side of Cocoa Beach where many homes sit on canals with docks and boat lifts and access to the Banana River, minutes from the beach. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  montecito: {
    citySlug: 'satellite-beach',
    cityName: 'Satellite Beach',
    name: 'Montecito',
    subdivisionLike: ['Montecito'],
    h1: 'Montecito Homes for Sale - Gated Beachside Community in Satellite Beach, Florida',
    intro:
      'Explore single-family homes and townhomes for sale in Montecito, a gated community in Satellite Beach with a beach path to the ocean, a clubhouse, pool and fitness center. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  'harbour-isles': {
    citySlug: 'indian-harbour-beach',
    cityName: 'Indian Harbour Beach',
    name: 'Harbour Isles',
    subdivisionLike: ['Harbour Isle', 'Harbor Isle'],
    h1: 'Harbour Isles Homes for Sale - Deep-Water Canal Homes in Indian Harbour Beach, Florida',
    intro:
      'Explore homes for sale in Harbour Isles, a waterfront neighborhood in Indian Harbour Beach where many homes sit on deep-water canals with docks and quick boating access to the Banana River. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  // Harbour Lights homes carry Indian Harbour Beach or Satellite Beach
  // addresses, so it matches in both (`cities`).
  'harbour-lights': {
    citySlug: 'indian-harbour-beach',
    cityName: 'Indian Harbour Beach',
    cities: ['indian-harbour-beach', 'satellite-beach'],
    name: 'Harbour Lights',
    subdivisionLike: ['Harbour Light', 'Harbor Light'],
    h1: 'Harbour Lights Homes for Sale - Indian Harbour Beach, Florida',
    intro:
      'Explore homes for sale in Harbour Lights, a neighborhood of 1990s single-family homes along the Grand Canal across from Lansing Island in Indian Harbour Beach, with community tennis, pickleball and a playground. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
};

// Viera neighborhood pages (2026-11-01, per Ryan). Modern Duran's MLS city
// is Melbourne and its MLS area is "Viera West of I 95", but it's marketed
// as Modern Duran at Viera, by Duran Golf Club — so it sits under Viera,
// matched by subdivision name alone (the name is unique).
export const VIERA_NEIGHBORHOOD_PAGES = {
  'modern-duran': {
    name: 'Modern Duran',
    subdivisionLike: ['Modern Duran'],
    h1: 'Modern Duran Homes for Sale - Gated Modern Luxury Community in Viera, Florida',
    intro:
      'Explore homes and homesites for sale in Modern Duran, a private, gated community of 19 modern homes on a single cul-de-sac overlooking Duran Golf Club in Viera. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  // 2026-12-23 (per Ryan). MLS subdivisions: "Indian River Colony Club PUD
  // Phase …" and "Tract H at Indian River Colony Club"; Baytree's are
  // "Baytree PUD …", "Isles of Baytree …", "Arundel - Baytree …" and
  // "Balmoral Baytree …" (all Melbourne 32940; the names are unique).
  'indian-river-colony-club': {
    name: 'Indian River Colony Club',
    subdivisionLike: ['Indian River Colony Club'],
    h1: 'Indian River Colony Club Homes for Sale - Gated 55+ Golf Community in Viera, Florida',
    intro:
      'Explore homes for sale in Indian River Colony Club, a private, gated 55+ country club community in Viera, home to more than 600 military veterans, with an 18-hole golf course and a home maintenance program. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
  baytree: {
    name: 'Baytree',
    subdivisionLike: ['Baytree'],
    h1: 'Baytree Homes for Sale - Guard-Gated Golf Community in Viera, Florida',
    intro:
      'Explore homes for sale in Baytree, a guard-gated golf community of about 650 homes in Viera, with a clubhouse, pool and fitness center. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
};

// Mainland neighborhood pages (2026-11-08, per Ryan: buyer leads for Cocoa
// Village, without serving the rest of Cocoa). Cocoa is a hidden city in
// the backend: only listings inside the Cocoa Village box are synced
// (backend src/config/listingRules.js AREA_ONLY_CITIES), so the whole
// city filter is the village. There is no Cocoa city page (`noCityPage`).
export const MAINLAND_NEIGHBORHOOD_PAGES = {
  'cocoa-village': {
    citySlug: 'cocoa',
    cityName: 'Cocoa',
    noCityPage: true,
    name: 'Cocoa Village',
    latitude: 28.354,
    longitude: -80.7262,
    filters: { oceanfront: false, riverfront: true, waterfront: true },
    h1: 'Cocoa Village Homes & Condos for Sale - Historic Riverfront Downtown in Cocoa, Florida',
    intro:
      'Explore homes and condos for sale in Cocoa Village, the walkable historic downtown of Cocoa on the Indian River, with shops, restaurants, the Cocoa Village Playhouse and Cocoa Riverfront Park a short walk away. We can help you compare homes and riverfront condos, tour properties, and negotiate from first showing to closing.',
  },
  // Lake Washington (2026-11-08, per Ryan). Melbourne MLS subdivisions
  // named "Lake Washington" near the lake: the Enclave, Reserve and Acres.
  // 2026-11-09 (per Ryan): the Townhomes, Preserve and Oaks out by Wickham
  // Park (and the Woodlands, also well east of the lake) only share the
  // name, so they're left out.
  'lake-washington': {
    citySlug: 'melbourne',
    cityName: 'Melbourne',
    name: 'Lake Washington',
    subdivisionLike: ['Lake Washington'],
    excludeSubdivisionLike: ['Lake Washington Townhomes', 'Preserve at Lake Washington', 'Lake Washington Oaks', 'Woodlands of Lake Washington'],
    h1: 'Lake Washington Homes for Sale - Melbourne, Florida',
    intro:
      'Explore homes for sale in the Lake Washington neighborhoods of west Melbourne, near Brevard’s largest lake: the Enclave and Reserve at Lake Washington and Lake Washington Acres. We can help you compare homes, tour properties, and negotiate from first showing to closing.',
  },
};

// Every synthetic neighborhood landing page, with the city it belongs to.
export const NEIGHBORHOOD_LANDING_PAGES = {
  ...Object.fromEntries(
    Object.entries(VIERA_WEST_NEIGHBORHOOD_PAGES).map(([slug, page]) => [
      slug,
      { ...page, citySlug: 'viera-west', cityName: 'Viera West' },
    ])
  ),
  ...Object.fromEntries(
    Object.entries(MELBOURNE_BEACH_NEIGHBORHOOD_PAGES).map(([slug, page]) => [
      slug,
      { ...page, citySlug: 'melbourne-beach', cityName: 'Melbourne Beach' },
    ])
  ),
  ...BEACHSIDE_NEIGHBORHOOD_PAGES,
  ...Object.fromEntries(
    Object.entries(VIERA_NEIGHBORHOOD_PAGES).map(([slug, page]) => [slug, { ...page, citySlug: 'viera', cityName: 'Viera' }])
  ),  ...MAINLAND_NEIGHBORHOOD_PAGES,
};

// Listing filter for a NEIGHBORHOOD_LANDING_PAGES slug.
export function neighborhoodLandingFilter(slug) {
  if (VIERA_WEST_NEIGHBORHOOD_PAGES[slug]) return vieraWestNeighborhoodFilter(slug);
  if (VIERA_NEIGHBORHOOD_PAGES[slug]) return { subdivisionLike: VIERA_NEIGHBORHOOD_PAGES[slug].subdivisionLike.join(',') };
  // The backend only keeps Cocoa Village listings for Cocoa (see above).
  if (MAINLAND_NEIGHBORHOOD_PAGES[slug]) {
    const m = MAINLAND_NEIGHBORHOOD_PAGES[slug];
    if (!m.subdivisionLike) return { city: m.citySlug };
    return {
      city: m.citySlug,
      subdivisionLike: m.subdivisionLike.join(','),
      ...(m.excludeSubdivisionLike && { excludeSubdivisionLike: m.excludeSubdivisionLike.join(',') }),
    };
  }
  const page = MELBOURNE_BEACH_NEIGHBORHOOD_PAGES[slug] || BEACHSIDE_NEIGHBORHOOD_PAGES[slug];
  if (!page) return null;
  // A beachside page can span two cities (`cities`, e.g. Harbour Lights).
  const beachside = BEACHSIDE_NEIGHBORHOOD_PAGES[slug];
  return {
    city: beachside ? (beachside.cities || [beachside.citySlug]).join(',') : 'melbourne-beach',
    subdivisionLike: page.subdivisionLike.join(','),
    ...(page.excludeSubdivisionLike && { excludeSubdivisionLike: page.excludeSubdivisionLike.join(',') }),
  };
}

// Melbourne Beach neighborhood links (2026-10-05, per Ryan) — every
// Melbourne Beach neighborhood page, shown as a link row on the Melbourne
// Beach listing pages (components/NeighborhoodLinkRow.js) and on each of
// those neighborhood pages. Same order as the nav's Melbourne Beach tab.
export const MELBOURNE_BEACH_NEIGHBORHOOD_LINKS = [
  { href: '/neighborhoods/aquarina', label: 'Aquarina' },
  { href: '/neighborhoods/beach-woods', label: 'Beach Woods' },
  { href: '/neighborhoods/crystal-lakes', label: 'Crystal Lakes' },
  { href: '/neighborhoods/floridana-beach', label: 'Floridana Beach' },
  { href: '/neighborhoods/harbor-island-beach-club', label: 'Harbor Island Beach Club' },
  { href: '/neighborhoods/indian-landing', label: 'Indian Landing' },
  { href: '/neighborhoods/island-shores', label: 'Island Shores' },
  { href: '/neighborhoods/melbourne-shores', label: 'Melbourne Shores' },
  { href: '/neighborhoods/sunnyland-beach', label: 'Sunnyland Beach' },
  { href: '/neighborhoods/turtle-bay', label: 'Turtle Bay' },
];

// Lansing Island (Indian Harbour Beach, per Ryan 2026-10-03; originally
// labeled Satellite Beach here) — added 2026-09-23, same day and same
// root cause as TORTOISE_ISLAND_SUBDIVISION_NAMES above. Unlike Tortoise
// Island/Summer Lakes, this page had ZERO listings anywhere in the backend
// (any status) matching "Lansing" by any keyword search, so the phase-
// suffix theory couldn't be confirmed from the live listings feed alone —
// Ryan pinpointed the community's boundary on a map (Island View Drive
// running through it) and then pulled the one home currently listed there
// directly from Space Coast MLS/FlexMLS: 281 Lansing Island Drive,
// Satellite Beach, MLS #1078258, Active Under Contract (so it won't appear
// on this page even now — this page only shows Active), Subdivision:
// "Lansing Island Phase 4", Public Remarks confirming "the prestigious
// gated community of Lansing Island." That single confirmed record is
// listed below. Only Phase 4 is confirmed — Ryan said no other homes are
// currently for sale in Lansing Island, so Phases 1-3's exact MLS
// SubdivisionName spelling is unverified; add them here (same "Lansing
// Island Phase N" pattern) only once an actual listing confirms the exact
// text, rather than guessing ahead of the data the way
// TORTOISE_ISLAND_SUBDIVISION_NAMES's other phases could be, since those
// were all visible live at the time.
export const LANSING_ISLAND_SUBDIVISION_NAMES = ['Lansing Island Phase 4'];
// 2026-10-16 (per Ryan: the page doesn't rank for "Lansing Island for
// sale"): match any MLS subdivision containing "Lansing Island" (every
// phase, active and sold), the same way ARIPEKA_LISTINGS_FILTER does, so
// the page shows recent sales instead of sitting empty between listings.
export const LANSING_ISLAND_LISTINGS_FILTER = { subdivisionLike: 'Lansing Island' };

// Suntree (neighborhood page, /neighborhoods/suntree, parent city Melbourne)
// — per Ryan (2026-09-23), flagging "hardly any listings" show on the page
// vs. a competitor site (denovorealty.com/suntree/) showing far more. Same
// root cause as Tortoise Island/Summer Lakes above: only 8 of the 70 active
// Melbourne listings whose MLS SubdivisionName contains "Suntree" had ever
// gotten linked to this neighborhood's neighborhood_id (and only 4 of
// those 8 were even visible, the rest condo units getting filtered as data-
// quality artifacts elsewhere) — every "Stage"/"Tract"/"Phase"/"Unit"-
// suffixed variant (e.g. "Sawgrass at Suntree Phase 3", "Courtyards
// Suntree PUD Stage 5 Tr 62 Unit 3") was falling through the same exact-
// name match gap. Unlike Tortoise Island/Lansing Island, "Suntree" itself
// is a distinctive enough proper name that every SubdivisionName
// containing it (case-insensitive) was treated as a safe match without
// needing per-listing description checks — verified via a live data pull
// the same day (38 distinct spellings, all clearly Suntree PUD stages/
// sub-communities, no unrelated "Suntree"-named look-alikes found).
//
// Follow-up same day, per Ryan — the competitor's "Suntree" page casts a
// much wider net than the "Suntree"-named list above: paging through all
// 120 of its listings turned up ~48 more distinct SubdivisionName-less-
// related communities, which fall into 4 groups. Presented to Ryan (via
// AskUserQuestion) rather than guessed in wholesale, same as every other
// community-boundary call this session:
//   1. Baytree (golf community, immediately adjacent) — APPROVED, added below.
//   2. Indian River Colony Club (a separately-branded 55+ community for
//      military veterans) — NOT approved, left out.
//   3. Viera East sub-communities (Lakes at Viera E, Bayhill at Viera E,
//      Greens at Viera E, Three Fountains of Viera, Wingate Estates/Viera N
//      PUD, Viera Tracts BB and V) — NOT approved, left out; these are
//      literally "Viera," which this site already treats as its own city
//      (citySlug 'viera').
//   4. The remaining long tail of otherwise-unrelated community names (San
//      Marino Estates, Casabella, Capron Ridge, Six Mile Creek, etc.,
//      spilling into Rockledge for a few) — APPROVED, added below.
// One name from the competitor's own list was dropped regardless of the
// above: "Reeling Park" is already one of this site's own Viera Builders
// Communities Viera West sub-communities (see VIERA_BUILDERS_SUB_
// COMMUNITIES above) — folding it in here would show the same listings
// miscategorized under two different communities. Another, "Crane Creek
// Hgts Unrec Subd," was dropped as a false positive found during
// verification: its one live listing (2343 Grant Street) is zip 32901,
// downtown Melbourne near the actual Crane Creek — nowhere near Suntree's
// 32940 corridor — unlike "Crane Creek Unit 2 Phase 3/4" (kept below),
// which are both genuinely in 32940. Every other name below was verified
// against this site's own live data (not just copied from the competitor's
// display text — capitalization differs, e.g. "PUD" vs "Pud," and the
// backend's subdivision match is an exact string match) and its address's
// zip code checked against the 32940/Rockledge-32955 Suntree-area corridor.
//
// 2026-12-27 (per Ryan, "Build Suntree"): the exact-name list missed 21
// active listings and 146 sales, so the page now matches name fragments
// inside a box around Suntree. New phases and any new "... Suntree ..." name
// show up on their own. The box keeps same-named places out (Quail Ridge in
// 32935, Cypress Cove in 32934, Silver Lake Estates in Rockledge). Everything
// on the old list is still covered. Ashwood Lakes stays Phases 4 and 5 only.
export const SUNTREE_SUBDIVISION_PATTERNS = [
  'Suntree',
  'Arundel - Baytree',
  'Baytree PUD',
  'Isles of Baytree',
  'Balmoral Baytree',
  'St Andrews Manor',
  'St Andrews Townhomes',
  'St Andrews Isle',
  'Sabal Palm Estates',
  'Magnolia Springs',
  'Magnolia Pointe',
  'Mission Lake Villas',
  'West Lake Village',
  'Hampton Park',
  'San Marino Estates',
  'Casabella',
  'Coral Springs',
  'Vizcaya Estates',
  'Forest Lake Village',
  'Summerwood',
  'Mandarin Lakes',
  'Capron Ridge',
  'Six Mile Creek',
  'Misty Creek',
  'Foxhall',
  'Admiralty Lakes',
  'Windsor Estates',
  'Devons Glen',
  'Crane Creek Unit',
  'Carriage Park Condo',
  'Tralee Bay Shores',
  'Deer Lakes',
  'Ashwood Lakes Phase 4',
  'Ashwood Lakes Phase 5',
  'Ameri-Cana Resorts',
  'Waterford Place',
  'Waterford Pointe',
  'Legends Unit',
  'Renaissance Pointe',
  'Regents Walk',
  'Emerald Pointe',
  'Muirfield Villas',
  'Cypress Cove',
  'Quail Ridge Townhouses',
];
export const SUNTREE_BOUNDS = { latMin: 28.19, latMax: 28.3, lngMin: -80.74, lngMax: -80.67 };
export const SUNTREE_LISTINGS_FILTER = {
  subdivisionLike: SUNTREE_SUBDIVISION_PATTERNS.join(','),
  ...SUNTREE_BOUNDS,
};

// South Merritt Island (neighborhood page,
// /neighborhoods/south-merritt-island) — per Ryan (2026-08-05): its own
// Price dropdown bands, replacing the site-wide PRICE_BANDS default. See
// app/neighborhoods/[slug]/page.js, passed to FilterBar only when
// slug === 'south-merritt-island'.
export const SOUTH_MERRITT_ISLAND_PRICE_BANDS = [
  { label: 'Up to $800,000', priceMax: 800000 },
  { label: '$800,000 to $1.5 Million', priceMin: 800000, priceMax: 1500000 },
  { label: 'Above $1.5 Million', priceMin: 1500000 },
];

// South Merritt Island's listings query (2026-09-23, per Ryan, after the
// neighborhood page showed 0 listings — same symptom as Tortoise Island/
// Summer Lakes/Lansing Island, but a different root cause and fix). Ryan
// defined the community geographically rather than by name: "for south
// merritt island page listings I would use all the listings south of of
// Randon lane, crooked mile road, & hilltop lane that all run east to
// west. Everything south of the red line I drew in merritt island" (a
// hand-drawn line across a Google Maps screenshot). A curated
// subdivision-name list (the TORTOISE_ISLAND_SUBDIVISION_NAMES-style
// pattern used for the other three) doesn't fit this: it isn't one
// community with a handful of MLS SubdivisionName spellings, it's
// "everything below a latitude" — and a live pull of all 393 active
// Merritt Island listings the same day found ~16% of them have no
// subdivision name recorded at all, which would silently drop real South
// Merritt Island listings from any name-based list. Every listing does
// carry a latitude, though, so this filters geographically instead — see
// listings.controller.js's `latMax`/`latMin` support in the backend repo
// (added the same day) and this page's listingsFilterParams below, which
// passes `{ city: 'merritt-island', latMax: SOUTH_MERRITT_ISLAND_LAT_MAX }`
// only for this one neighborhood.
//
// Calibrated from that same live pull: the only listings actually sitting
// on Randon Lane/Crooked Mile Road (Hilltop Lane had no active listings)
// were 4 "Georgiana Settlement" addresses at latitudes 28.279863-28.283822
// — i.e. the boundary itself isn't a single exact latitude (the roads
// aren't perfectly straight), it's a narrow band. This threshold is set
// just above the northernmost of those (28.283822), so listings fronting
// the boundary roads themselves are counted as South Merritt Island (the
// same side Ryan's line was drawn along), and anything north of the band
// is excluded. Sanity-checked against the full dataset: 23 of 393 active
// Merritt Island listings fall at/below this latitude, all with
// plausible South Merritt Island street names (S Tropical Trail, Hillview
// Circle, Honeyridge Lane, etc.) — no obviously-wrong inclusions.
export const SOUTH_MERRITT_ISLAND_LAT_MAX = 28.2839;

// Adelaide's Beds/Baths dropdowns start higher than the site-wide default
// (per Ryan, 2026-08-05) to match the community's larger homes — Beds
// starts at 3+ (drops 1+/2+), Baths starts at 2+ (drops 1+). See
// app/neighborhoods/[slug]/page.js, passed to FilterBar only for Adelaide.
export const ADELAIDE_BED_OPTIONS = [3, 4, 5];
export const ADELAIDE_BATH_OPTIONS = [2, 3, 4];

// Aripeka's Beds/Baths dropdowns (per Ryan, 2026-08-05): Beds starts at 3+
// (drops 1+/2+, same range as Adelaide's), Baths drops only 1+ (starts at 2+).
export const ARIPEKA_BED_OPTIONS = [3, 4, 5];
export const ARIPEKA_BATH_OPTIONS = [2, 3, 4];

// Harbor Island Beach Club's Beds/Baths dropdowns (per Ryan, 2026-08-05):
// drop 1+ and 2+ from BOTH — Beds starts at 3+ (same as Aripeka/Adelaide),
// but Baths also starts at 3+ here (unlike Aripeka's 2+), since Ryan asked
// for 1+/2+ removed from Baths too, not just 1+. Beds also got a 6+ option
// added on top (per Ryan, 2026-08-05).
export const HARBOR_ISLAND_BEACH_CLUB_BED_OPTIONS = [3, 4, 5, 6];
export const HARBOR_ISLAND_BEACH_CLUB_BATH_OPTIONS = [3, 4];

/**
 * City/neighborhood `thumbnail` values from the backend are bare filenames
 * (e.g. "cocoa-beach-pier.jpg") referencing the design handoff's asset
 * images, copied into public/place-photos/ during the frontend build. This
 * builds the actual path Next's <Image> should use.
 */
export function placePhotoUrl(thumbnail) {
  return thumbnail ? `/place-photos/${thumbnail}` : null;
}

/**
 * Agent/business contact info shown on Property Detail, Contact Us, etc.
 * Mirrors backend/.env's BUSINESS_NAME/BUSINESS_PHONE/BUSINESS_EMAIL — set
 * the NEXT_PUBLIC_ equivalents in frontend/.env so they stay in sync.
 *
 * licenseNumber added 2026-09-25/26 (see BROKERAGE_INFO's comment below for
 * the full history) — this is Ryan's own individual FL sales associate
 * license number, confirmed directly by Ryan. Plain hardcoded value, same
 * reasoning as BROKERAGE_INFO below: compliance/legal text shouldn't
 * silently go blank the way NEXT_PUBLIC_BUSINESS_PHONE did in the past.
 */


// --- Area Guide pages (2026-09-24, per Ryan) -------------------------------
//
// Ryan's ask, working through a suggestion he'd gotten for improving city
// page SEO without cluttering the listings pages (especially on mobile):
// "can I put all that information on a page that is linked to a page like
// Melbourne Beach Homes. That way it doesn't look too busy or take up too
// much room on mobile searches... I want the pages to be very easy to
// navigate without a lot of text." Approved rollout order: Melbourne Beach
// first as a working example, then the same treatment across the other
// cities and neighborhoods.
//
// Two pieces per city:
//   1. A dedicated /{citySlug}/area-guide page (see
//      app/[citySlug]/area-guide/page.js) holding the in-depth
//      schools/flood-zone/HOA/market/neighborhood/lifestyle content.
//   2. A short "<City> Area Guide" link + a collapsed, tap-to-open FAQ
//      (CITY_LISTINGS_FAQ below) added to that city's own Homes/Condos/
//      Land/Oceanfront pages (app/[citySlug]/[propertySlug]/page.js) —
//      per Ryan: "Add a collapsed FAQ at the bottom, below the listings.
//      Show 4-5 questions that open when tapped." Kept to a handful of
//      short Q&As so the listings page itself stays scannable; the guide
//      page carries the fuller version of the same material.
//
// CITY_AREA_GUIDE_SLUGS gates both pieces so a city with no guide content
// yet doesn't grow a dead link or an empty FAQ block. Add a city's slug
// here (and its own entries below) as the rollout continues.
export const CITY_AREA_GUIDE_SLUGS = [
  'melbourne-beach',
  // Second wave (2026-09-24, per Ryan: "Start the other cities") — same
  // content sourcing approach as Melbourne Beach: schools/HOA figures
  // pulled from live MLS records on the site's own listings, lifestyle/
  // geography facts from each city's Wikipedia page, flood-zone guidance
  // kept general/parcel-cautious throughout. See CITY_AREA_GUIDE_CONTENT
  // below for the sourcing notes specific to Viera East/Viera West, whose
  // direct city-level listing counts are too thin to draw school/HOA
  // figures from on their own.
  'cocoa-beach',
  'indialantic',
  'indian-harbour-beach',
  'melbourne',
  'rockledge',
  'satellite-beach',
  'viera',
  'merritt-island',
  'viera-west',
];

// FAQ content per CITY_AREA_GUIDE_SLUGS entry — shown via components/Faq.js
// both in the collapsed accordion on the listings pages and again (same
// content, reused rather than duplicated) near the bottom of that city's
// own Area Guide page.
//
// Sourcing notes, so these stay honest as they're extended to other cities:
//  - Schools: not guessed — pulled from the elementarySchool/middleSchool/
//    highSchool fields already present on live Melbourne Beach MLS
//    listings (188 Home+Condo listings checked 2026-09-24: Gemini
//    Elementary/Hoover Middle/Melbourne High on 181 of them, ~96%),
//    cross-checked against Niche.com's own Melbourne Beach school list,
//    which named the same three schools independently.
//  - HOA fee range: pulled from real assocFee values on live Melbourne
//    Beach listings the same day (samples from $50-60/mo voluntary fees on
//    plain single-family homes up to $1,306/mo on an Aquarina oceanfront
//    condo) — not a single town-wide number, since it isn't one.
//  - Flood zones: kept general/cautious on purpose. Melbourne Beach is a
//    barrier island, so AE/VE coastal zones are common there, but the
//    exact zone is parcel-specific and Claude has no access to a
//    per-address FEMA lookup — the answer below points buyers to FEMA's
//    own Flood Map Service Center rather than asserting a zone for any
//    specific property.
// Area Guide page body content, one entry per CITY_AREA_GUIDE_SLUGS city —
// see app/[citySlug]/area-guide/page.js. Kept short per section
// deliberately (Ryan: "very easy to navigate without a lot of text") —
// this is meant to be scanned, not read start to finish. Market stats
// aren't hardcoded here since they'd go stale; the guide page computes
// those live from the same /api/listings the rest of the site uses (see
// getMarketSnapshot in the page itself).
export const CITY_AREA_GUIDE_CONTENT = {
  'melbourne-beach': {
    intro:
      'Melbourne Beach is a quiet barrier-island town between the Indian River Lagoon and the Atlantic Ocean, with no high-rises, a classic small-beach-town feel, and easy access to Sebastian Inlet.',
    lifestyle:
      "Incorporated in 1923, Melbourne Beach covers just 1.4 square miles and stays low-rise: the town caps homes in its residential districts at 28 feet. It's a popular spot for retirees and second-home buyers (median age is 52) drawn to the quieter pace compared to Cocoa Beach or Satellite Beach further north. The Melbourne Beach address also runs well past the town limits, south along A1A toward Sebastian Inlet, where communities like Aquarina and Harbor Island Beach Club are. Val M. Steele Park (formerly Coconut Point Park), a sea turtle nesting beach, is a few miles south of town.",
    schools:
      'Based on current MLS records for Melbourne Beach listings, the large majority of homes are zoned for Gemini Elementary, Hoover Middle School, and Melbourne High School (Brevard Public Schools). School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    floodZones:
      "As a barrier island, parts of Melbourne Beach sit in FEMA flood zones: AE is common along the river and VE along the oceanfront edge, while the higher ground in between is often lower-risk X. The zone affects whether a lender requires flood insurance. The exact zone is specific to each parcel — look up any address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: "Most single-family homes in Melbourne Beach carry no HOA, or just a small voluntary neighborhood fee. Condo and townhome communities are different — buildings like Aquarina and Beach Woods have real monthly or quarterly association fees covering exterior maintenance, insurance, and shared amenities, mostly about $300 to $1,320 a month as of December 2026. Always confirm the fee on the specific listing.",
    neighborhoods: [
      {
        name: 'Aquarina',
        href: '/neighborhoods/aquarina',
        blurb: 'Gated oceanfront-to-riverfront golf community north of Sebastian Inlet.',
      },
      {
        // Swapped for Tortoise Island (2026-09-24, per Ryan: "Tortoise
        // island is not in Melbourne beach. You can add harbor island
        // Beach club in its place.") — Tortoise Island removed from this
        // list (2026-10-03: re-homed to Satellite Beach's list once Ryan
        // confirmed the city; the NEIGHBORHOODS seed data still disagrees).
        // Harbor Island Beach Club itself is technically seeded under
        // Indian Harbour Beach (see NEIGHBORHOODS in the backend's
        // seed.js), same situation as its existing "Melbourne Beach FL
        // Homes/Condos for sale" heading on its own neighborhood page
        // (app/neighborhoods/[slug]/page.js's isHarborIslandBeachClub
        // block) — Ryan treats it as a Melbourne Beach community by
        // reputation/marketing even though the backend's city field says
        // otherwise, so this follows that same established precedent.
        name: 'Harbor Island Beach Club',
        href: '/neighborhoods/harbor-island-beach-club',
        blurb: 'Gated ocean-to-river community of homes, villas, and condos with a private beach and marina.',
      },
      {
        name: 'Beach Woods',
        href: '/neighborhoods/beach-woods',
        blurb: 'Condo and townhome community across several phases, near the beach.',
      },
      // Added 2026-10-05 with the new Melbourne Beach neighborhood pages.
      {
        name: 'Crystal Lakes',
        href: '/neighborhoods/crystal-lakes',
        blurb: 'Custom homes on oversized lots with deepwater canals to the Indian River, just west of A1A.',
      },
      {
        name: 'Floridana Beach',
        href: '/neighborhoods/floridana-beach',
        blurb: 'Quiet, old Florida river-to-ocean community on South A1A with deeded beach access.',
      },
      {
        name: 'Indian Landing',
        href: '/neighborhoods/indian-landing',
        blurb: 'Gated ocean-to-river community with a fishing pier, boat ramp, clubhouse, and pool.',
      },
      {
        name: 'Island Shores',
        href: '/neighborhoods/island-shores',
        blurb: 'Single-family homes on big lots a few blocks from the beach, near Ocean Avenue, most with no HOA.',
      },
      {
        name: 'Melbourne Shores',
        href: '/neighborhoods/melbourne-shores',
        blurb: 'Ocean-to-river neighborhood with private beach and river parks, a fishing pier, and boat ramp.',
      },
      {
        name: 'Sunnyland Beach',
        href: '/neighborhoods/sunnyland-beach',
        blurb: 'Canalfront, riverfront, and oceanfront homes with docks and a short boat run to Sebastian Inlet.',
      },
      {
        name: 'Turtle Bay',
        href: '/neighborhoods/turtle-bay',
        blurb: 'Small gated community with riverfront homes, a beachfront cabana, and a fishing dock.',
      },
    ],
  },

  // --- Second wave (2026-09-24, per Ryan: "Start the other cities") -------
  // Sourcing notes for all 9 entries below, same standard as Melbourne
  // Beach: schools/HOA figures pulled from the elementarySchool/
  // middleSchool/highSchool/assocFee fields on live MLS listings for each
  // city (checked 2026-09-24); lifestyle/geography facts from each city's
  // own Wikipedia page (Cocoa Beach, Indialantic, Indian Harbour Beach,
  // Melbourne, Rockledge, Satellite Beach, Merritt Island, Viera, Viera
  // West, Viera East all have their own pages); flood-zone guidance kept
  // general/parcel-cautious throughout, same reasoning as Melbourne
  // Beach's own entry above. Viera and Viera West are the one exception
  // worth flagging: their direct city-level listing counts were far too
  // thin (0-2 records) to draw school/HOA figures from, so those two
  // entries instead pull from their own neighborhood pages (Aripeka for
  // Viera East; Adelaide/Summer Lakes/Viera Builders Communities Viera
  // West for Viera West) — still real live listing data, just scoped one
  // level down since the city-level query alone wasn't usable. Both are
  // low-volume, high-end master-planned areas, which is also why their
  // sample HOA fees skew much higher than the beach cities.
  'cocoa-beach': {
    intro:
      "Cocoa Beach is Brevard County's best-known beach town — a barrier island built around surfing, the Cocoa Beach Pier, and easy access to Kennedy Space Center launches, with far more condos for sale than houses.",
    lifestyle:
      "Incorporated in 1925, Cocoa Beach stretches along about 6 miles of Atlantic oceanfront with canal neighborhoods and the Thousand Islands, a conservation area popular with kayakers, on the Banana River side. It's Florida's surfing capital — home to Ron Jon Surf Shop and the hometown of champion surfer Kelly Slater — and popular with both full-time residents and second-home buyers, with Kennedy Space Center launches visible from the beach.",
    schools:
      "Elementary students in Cocoa Beach are zoned for Roosevelt Elementary. Cape View Elementary in Cape Canaveral closed after the 2025–26 school year and merged into Roosevelt, though some MLS listings still show it. Nearly every home is zoned for Cocoa Beach Jr/Sr High School (Brevard Public Schools) for both middle and high school. Confirm current zoning with Brevard Public Schools before buying with a specific school in mind.",
    floodZones:
      "Most of Cocoa Beach is in FEMA's lower-risk Zone X. By FEMA's map, about 1 in 6 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), mainly along the oceanfront and some riverfront and canal streets. Lenders usually require flood insurance in a high-risk zone, and it's still worth a quote in Zone X. The exact zone is parcel-specific — look up any address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: "Cocoa Beach's market leans heavily toward condos, so HOA fees are the norm rather than the exception — as of December 2026, most condos for sale here run roughly $560 to $1,100 a month. Most single-family homes here have no HOA. Always confirm the fee on the specific listing.",
    neighborhoods: [],
  },

  indialantic: {
    intro:
      'Indialantic is a small, established barrier-island town connected to mainland Melbourne by causeway, with a quieter, more residential feel than Cocoa Beach to the north.',
    lifestyle:
      "Incorporated in 1952 as Indialantic-By-The-Sea, the town covers just over a square mile between the Indian River Lagoon and the Atlantic Ocean. It's a mature, established community — median age 52 — with its own police and fire departments, and its stretch of Route A1A has been recognized as one of Florida's best scenic drives.",
    schools:
      'Current MLS records show Indialantic listings are essentially unanimous on school zoning: Indialantic Elementary, Hoover Middle School, and Melbourne High School (Brevard Public Schools). Zoning can still change over time, so confirm current boundaries with Brevard Public Schools before buying with a specific school in mind.',
    floodZones:
      "Most of Indialantic is in FEMA's lower-risk Zone X. By FEMA's map, only about 2% of the homes and condos listed or sold here in the past year sit in a high-risk zone (AE or VE), along the river and at the ocean's edge. Lenders usually require flood insurance in a high-risk zone, and it's still worth a quote in Zone X. The exact zone is parcel-specific — look up any address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: "Most single-family homes in Indialantic carry no HOA or a modest annual fee — as of December 2026, about $25 to $320 a month where there is one. Condo buildings along the beach carry higher fees, mostly about $480 to $1,800 a month depending on the building. Always confirm the fee on the specific listing.",
    neighborhoods: [],
  },

  'indian-harbour-beach': {
    intro:
      'Indian Harbour Beach is a mid-size barrier-island city between Indialantic and Satellite Beach, with a mix of single-family neighborhoods and waterfront condo communities.',
    lifestyle:
      'Incorporated in 1955, Indian Harbour Beach covers 2.67 square miles between the Atlantic Ocean and the Banana River. It was the first community on the East Coast certified NOAA Tsunami Ready, and its beaches and river shoreline support nesting sea turtles and manatee habitat.',
    schools:
      'Current MLS records show most Indian Harbour Beach listings are zoned for Ocean Breeze Elementary, Hoover Middle School, and Satellite High School (Brevard Public Schools), though a share of listings are zoned for DeLaura Middle instead. Confirm current boundaries with Brevard Public Schools before buying with a specific school in mind.',
    floodZones:
      "Most of Indian Harbour Beach is in FEMA's lower-risk Zone X. By FEMA's map, about 4% of the homes and condos listed or sold here in the past year sit in a high-risk zone (AE or VE), mainly along the river and canals. Lenders usually require flood insurance in a high-risk zone, and it's still worth a quote in Zone X. The exact zone is parcel-specific — look up any address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: 'HOA fees vary widely here — as of December 2026, most condos for sale run about $440 to $1,010 a month, while many single-family homes have no HOA. Some communities, like guard-gated Lansing Island, have their own association fees. Always confirm the fee on the specific listing.',
    neighborhoods: [
      {
        name: 'Lansing Island',
        href: '/neighborhoods/lansing-island',
        blurb: 'Guard-gated island community of waterfront homes between the Banana River and Indian River Lagoon.',
      },
      {
        name: 'Harbour Isles',
        href: '/neighborhoods/harbour-isles',
        blurb: 'Deep-water canal homes with docks and Banana River access, a few minutes from the beach.',
      },
      {
        name: 'Harbour Lights',
        href: '/neighborhoods/harbour-lights',
        blurb: '1990s pool homes by the Grand Canal across from Lansing Island, with tennis and pickleball.',
      },
      // Harbor Island Beach Club removed (2026-10-03, per Ryan: it's in
      // Melbourne Beach, where it's already listed — the backend's
      // NEIGHBORHOODS seed parents it to Indian Harbour Beach by mistake).
    ],
  },

  melbourne: {
    intro:
      "Melbourne is Brevard County's second-largest city, after Palm Bay — a mainland hub along the Indian River Lagoon with its own tech and defense industry base, two historic downtown districts, and everything from starter condos to riverfront estates.",
    lifestyle:
      "Incorporated in 1888 and merged with neighboring Eau Gallie in 1969, Melbourne is home to Melbourne Orlando International Airport, L3Harris Technologies' headquarters, and two separate downtown districts — Historic Downtown Melbourne and the Eau Gallie Arts District — each with its own restaurants and shops. It has about 88,000 residents (2025 estimate), with a younger median age than the beach towns to the east.",
    schools:
      'Melbourne is large enough that school zoning varies significantly by neighborhood — current listings are most commonly zoned for University Park, Quest, or Suntree Elementary; Johnson, DeLaura, or Stone Middle School; and Viera, Melbourne, or Eau Gallie High School (Brevard Public Schools). Always confirm the exact zoning for a specific address with Brevard Public Schools.',
    floodZones:
      "Melbourne sits mostly on the mainland along the Indian River Lagoon, so flood risk varies a lot by location — waterfront and low-lying areas near the river can fall into FEMA's AE flood zone, while most of the rest of the city sits in the lower-risk X zone. A small section of the city extends onto the barrier island, where AE/VE zones are more common. The exact zone is parcel-specific — look up any address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: 'Most older, established Melbourne neighborhoods have no HOA, while newer subdivisions and condo buildings do — as of December 2026, most homes for sale with a fee pay about $20 to $400 a month, and most condos about $160 to $840 a month. Always confirm the fee on the specific listing.',
    neighborhoods: [
      {
        name: 'Suntree',
        href: '/neighborhoods/suntree',
        blurb: 'Large, established community on the north side of Melbourne, including Baytree.',
      },
    ],
  },

  rockledge: {
    intro:
      "Rockledge is Brevard County's oldest incorporated city — a mainland community along the Indian River Lagoon with a mix of historic riverfront homes and newer subdivisions west toward Viera.",
    lifestyle:
      "Founded in 1887, Rockledge is the oldest incorporated municipality in Brevard County, with a history rooted in citrus groves and early Indian River tourism. Today it's a mainland community of about 27,700 people bordered by Cocoa to the north and Viera/Melbourne to the south, with 17 public parks and a mature, established character — the median age is 46.6.",
    schools:
      'School zoning varies by neighborhood in Rockledge — current listings are most commonly zoned for Golfview, Andersen, Williams, or Manatee Elementary; Kennedy or McNair Middle School; and Rockledge or Viera High School (Brevard Public Schools). Confirm the exact zoning for a specific address with Brevard Public Schools.',
    floodZones:
      "Rockledge is a mainland city with no oceanfront, so flood risk here is generally lower than the barrier-island cities, but low-lying areas along the Indian River Lagoon can still fall into FEMA's AE flood zone while most of the rest of the city sits in the lower-risk X zone. The exact zone is parcel-specific — look up any address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: "Most of Rockledge's older, established neighborhoods carry no HOA, while newer subdivisions do — as of December 2026, most homes for sale with a fee pay about $15 to $410 a month, and most condos about $110 to $680 a month. Always confirm the fee on the specific listing.",
    neighborhoods: [],
  },

  'satellite-beach': {
    intro:
      'Satellite Beach is the largest beachside community in South Brevard County — a barrier island city just south of Patrick Space Force Base with an affluent, established residential character.',
    lifestyle:
      "Incorporated in 1957, Satellite Beach sits between the Atlantic Ocean and the Banana River with about 7.7 miles of shoreline including beaches and canals. It's known for an early commitment to solar power and beach restoration, and sea turtle nesting on its beaches.",
    schools:
      'Current MLS records show most Satellite Beach listings are zoned for DeLaura Middle School and Satellite High School (Brevard Public Schools), with elementary zoning split mainly between Sea Park, Surfside, and Holland Elementary depending on the neighborhood. Confirm current zoning with Brevard Public Schools before buying with a specific school in mind.',
    floodZones:
      "Most of Satellite Beach is in FEMA's lower-risk Zone X. By FEMA's map, about 1 in 9 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), nearly all of them oceanfront condos. Lenders usually require flood insurance in a high-risk zone, and it's still worth a quote in Zone X. The exact zone is parcel-specific — look up any address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: 'HOA fees in Satellite Beach vary by condo building — as of December 2026, most condos for sale run about $165 to $1,100 a month, with a median around $720 — while single-family homes are more likely to have no HOA or a smaller one. Always confirm the fee on the specific listing.',
    // Tortoise Island (2026-10-03, per Ryan: "Tortoise island is located
    // in Satellite Beach") — removed from Melbourne Beach's list 2026-09-24
    // but never re-homed until Ryan confirmed the city.
    neighborhoods: [
      {
        name: 'Tortoise Island',
        href: '/neighborhoods/tortoise-island',
        blurb: 'Guard-gated waterfront community on deep-water canals in South Patrick Shores.',
      },
      {
        name: 'Montecito',
        href: '/neighborhoods/montecito',
        blurb: 'Gated community of homes and townhomes with a beach path, clubhouse and pool.',
      },
    ],
  },

  viera: {
    // Renamed back from "Viera East" to "Viera" (2026-09-24, per Ryan: "Lets
    // do Viera then instead of viera east") — see cityListingsQueryParams's
    // VIERA_LAT_MIN/etc. comment for the full reasoning (SEO: bare "Viera"
    // has far higher search volume, and matches how Zillow itself already
    // splits this geography) and the backend's renameVieraBackFromEast
    // migration for the corresponding DB-level city name change. Every
    // "Viera East" below was swapped to "Viera" to match; the one place that
    // needed more than a find-and-replace was the lifestyle paragraph's
    // "split into Viera East and Viera West" (now "split into Viera and
    // Viera West"), which still reads correctly as two named halves.
    intro:
      "Viera is the original, east-of-I-95 half of the Viera master-planned community: inland, close to the Brevard Zoo, with The Avenue Viera's shops and restaurants just across I-95 and more than 100 miles of trails.",
    lifestyle:
      'Developed by the Viera Company (A. Duda & Sons) starting in 1989, Viera spans about 14,500 acres split into Viera and Viera West, with roughly half the land set aside for conservation. Viera itself has around 11,700 residents across a mix of neighborhoods, including several active-adult communities, plus the Brevard Zoo, with The Avenue Viera\'s shops and restaurants, Duran Golf Club and the USSSA Space Coast Complex (formerly Space Coast Stadium) just across I-95.',
    schools:
      'Homes in Viera are commonly zoned for Viera Elementary, Viera Middle School, and Viera High School (Brevard Public Schools), though exact zoning can vary by neighborhood. Confirm current boundaries with Brevard Public Schools before buying with a specific school in mind.',
    floodZones:
      "Viera sits inland, well away from the coast, so most of the community falls into FEMA's lower-risk X flood zone rather than the AE/VE zones common on the barrier islands. Some low-lying areas near ponds or preserved wetlands can still carry a flood zone designation — look up any specific address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: 'Nearly every home in Viera belongs to an HOA, and many neighborhoods also fall within a community development district (CDD), a separate fee that funds roads, parks, and other infrastructure built as part of the master plan. Combined HOA and CDD costs vary a lot by neighborhood and amenities — always confirm both fees on the specific listing.',
    neighborhoods: [
      {
        name: 'Aripeka',
        href: '/neighborhoods/aripeka',
        blurb: 'Gated, wooded custom-home community on the south side of Viera.',
      },
      {
        name: 'Modern Duran',
        href: '/neighborhoods/modern-duran',
        blurb: 'Private, gated enclave of 19 modern homes overlooking Duran Golf Club.',
      },
      {
        name: 'Baytree',
        href: '/neighborhoods/baytree',
        blurb: 'Guard-gated golf community of about 650 homes, built 1994–2005.',
      },
      {
        name: 'Indian River Colony Club',
        href: '/neighborhoods/indian-river-colony-club',
        blurb: 'Gated 55+ country club community, home to more than 600 military veterans.',
      },
    ],
  },

  'merritt-island': {
    intro:
      'Merritt Island is a large, unincorporated river-island community between the Indian River and Banana River — not oceanfront itself, but bordered on the north by Kennedy Space Center and the Merritt Island National Wildlife Refuge.',
    lifestyle:
      "Merritt Island stretches roughly 40 miles between the mainland and the true barrier islands (Cocoa Beach, Cape Canaveral), so it fronts the Indian and Banana Rivers rather than the Atlantic directly. It's unincorporated Brevard County — residents voted decisively against becoming its own city in 1988 — with a median age of about 50 and a mix of established central neighborhoods and quieter residential areas to the south. The north end borders the Merritt Island National Wildlife Refuge, home to roughly 356 bird species.",
    schools:
      'Current MLS records show the large majority of Merritt Island listings are zoned for Jefferson Middle School and Merritt Island High School (Brevard Public Schools), with elementary zoning split mainly between Carroll, Tropical, and Audubon Elementary depending on the neighborhood. Confirm current zoning with Brevard Public Schools before buying with a specific school in mind.',
    floodZones:
      "Merritt Island sits between the Indian River and Banana River rather than directly on the Atlantic, so flood risk varies with proximity to the water — riverfront and low-lying areas commonly fall into FEMA's AE flood zone, while inland parts of the island sit in the lower-risk X zone. The exact zone is parcel-specific — look up any address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: 'Most Merritt Island single-family neighborhoods carry no HOA or a modest one — as of December 2026, most homes for sale with a fee pay about $25 to $145 a month — while most condos run about $120 to $1,170 a month. Always confirm the fee on the specific listing.',
    neighborhoods: [
      {
        name: 'South Merritt Island',
        href: '/neighborhoods/south-merritt-island',
        blurb: 'Everything south of Randon Lane, Crooked Mile Road, and Hilltop Lane.',
      },
    ],
  },

  'viera-west': {
    intro:
      'Viera West is the newer, faster-growing half of the Viera master-planned community, sitting west of I-95 with a family-oriented mix of established and newly built neighborhoods.',
    lifestyle:
      "Viera West's population nearly tripled between 2010 and 2020 (6,641 to 16,688 residents) as new phases of the master plan continued building out west of I-95. It's a family-oriented community — about 64% married couples and nearly a third with kids under 18 — with a younger median age (45.2) than most other cities on this site, plus its own share of the shops, schools, and recreation the broader Viera plan offers.",
    schools:
      'Homes in Viera West are zoned for Viera High School. Elementary and middle schools vary by neighborhood — most current listings are zoned for Quest, Viera, Christa McAuliffe or Manatee Elementary, and Kennedy, Viera, DeLaura or Johnson Middle School (Brevard Public Schools). Confirm current boundaries with Brevard Public Schools before buying with a specific school in mind.',
    floodZones:
      "Viera West sits inland, well away from the coast, so most of the community falls into FEMA's lower-risk X flood zone rather than the AE/VE zones common on the barrier islands. Some low-lying areas near ponds or preserved wetlands can still carry a flood zone designation — look up any specific address on FEMA's Flood Map Service Center, or ask us and we'll pull it for a listing you're considering.",
    hoa: 'As in Viera, nearly every home in Viera West belongs to an HOA, and many neighborhoods also fall within the Viera Stewardship District, a community development district (CDD) with a separate fee funding roads, parks, and other master-plan infrastructure. Combined HOA and CDD costs vary widely by neighborhood — as of December 2026, HOA fees alone run about $55 to $505 a month for most homes for sale. Always confirm both fees on the specific listing.',
    neighborhoods: [
      {
        name: 'Adelaide',
        href: '/neighborhoods/adelaide',
        blurb: 'Gated, custom-home community on Lake Adelaide in northern Viera.',
      },
      {
        name: 'Summer Lakes',
        href: '/neighborhoods/summer-lakes',
        blurb: 'Gated lakefront estate community in northern Viera.',
      },
      {
        name: 'Viera Builders Communities',
        href: '/neighborhoods/viera-builders-communities-viera-west',
        blurb: 'Newer builder communities across Viera West, including Reeling Park.',
      },
    ],
  },
};

export const CITY_LISTINGS_FAQ = {
  'melbourne-beach': [
    {
      q: 'Is Melbourne Beach, FL a good place to live?',
      a: "Melbourne Beach is a quiet, low-density barrier island town between the Indian River Lagoon and the Atlantic Ocean, with no high-rise buildings and easy access to Sebastian Inlet. It's popular with retirees and second-home buyers looking for a slower pace than the busier beach towns to the north.",
    },
    {
      q: 'What schools serve Melbourne Beach?',
      a: 'Most Melbourne Beach addresses are zoned for Gemini Elementary, Hoover Middle School, and Melbourne High School (Brevard Public Schools). Zoning can vary by exact address and does change over time, so confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'Are there HOA fees in Melbourne Beach?',
      a: "It depends on the property. Most single-family homes have no HOA or only a small voluntary neighborhood fee, while condo and townhome communities like Aquarina and Beach Woods carry a monthly or quarterly association fee that covers exterior maintenance, insurance, and shared amenities. Always confirm the fee on the specific listing you're considering.",
    },
    {
      q: 'What flood zones are in Melbourne Beach?',
      a: "As a barrier island community, parts of Melbourne Beach fall into FEMA flood zones, AE mostly along the river and VE along the oceanfront edge, though the exact zone depends on the specific parcel and can affect whether flood insurance is required. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Melbourne Beach on a barrier island?',
      a: "Yes. Melbourne Beach sits on the barrier island between the Indian River Lagoon and the Atlantic Ocean, just south of Indialantic. The town itself is about 1.4 square miles, but Melbourne Beach addresses continue south along A1A to Sebastian Inlet.",
    },
  ],

  'cocoa-beach': [
    {
      q: 'Is Cocoa Beach, FL a good place to live?',
      a: "Cocoa Beach is Florida's surfing capital — a barrier island town with about 6 miles of Atlantic oceanfront, the Cocoa Beach Pier, and Kennedy Space Center launches visible from the beach. It has a large condo market alongside its oceanside and canal-front single-family neighborhoods.",
    },
    {
      q: 'What schools serve Cocoa Beach?',
      a: 'Elementary students in Cocoa Beach are zoned for Roosevelt Elementary. Cape View Elementary in Cape Canaveral closed after the 2025–26 school year and merged into Roosevelt, though some MLS listings still show it. Nearly every home is zoned for Cocoa Beach Jr/Sr High School (Brevard Public Schools) for both middle and high school. Confirm current zoning with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'Are there HOA fees in Cocoa Beach?',
      a: "Cocoa Beach leans heavily toward condos, so HOA fees are common — as of December 2026, most condos for sale here run roughly $560 to $1,100 a month. Most single-family homes here have no HOA. Always confirm the fee on the specific listing.",
    },
    {
      q: 'What flood zones are in Cocoa Beach?',
      a: "Most of Cocoa Beach is in FEMA's lower-risk Zone X. By FEMA's map, about 1 in 6 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), mainly along the oceanfront and some riverfront and canal streets. Lenders usually require flood insurance in a high-risk zone, and it's still worth a quote in Zone X. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Cocoa Beach on a barrier island?',
      a: 'Yes. Cocoa Beach sits on a barrier island between the Atlantic Ocean and the Banana River, with Cape Canaveral to the north and Patrick Space Force Base to the south. The Banana River side has canal-front neighborhoods and the Thousand Islands conservation area.',
    },
  ],

  indialantic: [
    {
      q: 'Is Indialantic, FL a good place to live?',
      a: "Indialantic is a small, established barrier-island town connected to mainland Melbourne by causeway, with a quieter feel than Cocoa Beach to the north. It's a mature community — median age 52 — known for its scenic stretch of Route A1A.",
    },
    {
      q: 'What schools serve Indialantic?',
      a: 'Indialantic listings are essentially unanimous on school zoning: Indialantic Elementary, Hoover Middle School, and Melbourne High School (Brevard Public Schools). Zoning can still change over time, so confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'Are there HOA fees in Indialantic?',
      a: 'Most single-family homes in Indialantic have no HOA or a modest annual fee, about $25 to $320 a month where there is one as of December 2026. Condo buildings along the beach carry higher fees, mostly about $480 to $1,800 a month depending on the building. Always confirm the fee on the specific listing.',
    },
    {
      q: 'What flood zones are in Indialantic?',
      a: "Most of Indialantic is in FEMA's lower-risk Zone X. By FEMA's map, only about 2% of the homes and condos listed or sold here in the past year sit in a high-risk zone (AE or VE), along the river and at the ocean's edge. Lenders usually require flood insurance in a high-risk zone, and it's still worth a quote in Zone X. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Indialantic on a barrier island?',
      a: "Yes. Indialantic sits on the barrier island between the Indian River Lagoon and the Atlantic Ocean, connected to mainland Melbourne by the Melbourne Causeway. It's just over a square mile, incorporated in 1952 as Indialantic-By-The-Sea.",
    },
  ],

  'indian-harbour-beach': [
    {
      q: 'Is Indian Harbour Beach, FL a good place to live?',
      a: 'Indian Harbour Beach is a mid-size barrier-island city between Indialantic and Satellite Beach, with a mix of single-family neighborhoods and waterfront condo communities. It was the first East Coast community certified NOAA Tsunami Ready.',
    },
    {
      q: 'What schools serve Indian Harbour Beach?',
      a: 'Most Indian Harbour Beach listings are zoned for Ocean Breeze Elementary, Hoover Middle School, and Satellite High School (Brevard Public Schools), though some listings are zoned for DeLaura Middle instead. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'Are there HOA fees in Indian Harbour Beach?',
      a: 'HOA fees vary widely here — as of December 2026, most condos for sale run about $440 to $1,010 a month, while many single-family homes have no HOA. Some communities, like guard-gated Lansing Island, have their own association fees. Always confirm the fee on the specific listing.',
    },
    {
      q: 'What flood zones are in Indian Harbour Beach?',
      a: "Most of Indian Harbour Beach is in FEMA's lower-risk Zone X. By FEMA's map, about 4% of the homes and condos listed or sold here in the past year sit in a high-risk zone (AE or VE), mainly along the river and canals. Lenders usually require flood insurance in a high-risk zone, and it's still worth a quote in Zone X. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Indian Harbour Beach on a barrier island?',
      a: 'Yes. Indian Harbour Beach sits on a barrier island between the Atlantic Ocean and the Banana River, about 3 miles north of Indialantic and just south of Satellite Beach. It was incorporated in 1955.',
    },
  ],

  melbourne: [
    {
      q: 'Is Melbourne, FL a good place to live?',
      a: "Melbourne is Brevard County's second-largest city, after Palm Bay — a mainland hub on the Indian River Lagoon with its own tech and defense industry base (including L3Harris Technologies' headquarters), Melbourne Orlando International Airport, and two historic downtown districts.",
    },
    {
      q: 'What schools serve Melbourne?',
      a: 'Melbourne is large enough that school zoning varies significantly by neighborhood — listings are most commonly zoned for University Park, Quest, or Suntree Elementary; Johnson, DeLaura, or Stone Middle School; and Viera, Melbourne, or Eau Gallie High School (Brevard Public Schools). Always confirm the exact zoning for a specific address with Brevard Public Schools.',
    },
    {
      q: 'Are there HOA fees in Melbourne?',
      a: 'Most older, established Melbourne neighborhoods have no HOA, while newer subdivisions and condo buildings do — as of December 2026, most homes for sale with a fee pay about $20 to $400 a month, and most condos about $160 to $840 a month. Always confirm the fee on the specific listing.',
    },
    {
      q: 'What flood zones are in Melbourne?',
      a: "Melbourne sits mostly on the mainland along the Indian River Lagoon, so flood risk varies by location — waterfront areas can fall into FEMA's AE flood zone while most of the city sits in the lower-risk X zone. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Melbourne on the ocean?',
      a: "No, not for the most part. Melbourne sits mainly on the mainland along the Indian River Lagoon, with only a small section extending onto the barrier island. For oceanfront listings, see our Melbourne Beach or Indialantic pages instead.",
    },
  ],

  rockledge: [
    {
      q: 'Is Rockledge, FL a good place to live?',
      a: "Rockledge is Brevard County's oldest incorporated city (founded 1887) — a mainland community along the Indian River Lagoon with a mix of historic riverfront homes and newer subdivisions toward Viera.",
    },
    {
      q: 'What schools serve Rockledge?',
      a: 'School zoning varies by neighborhood in Rockledge — listings are most commonly zoned for Golfview, Andersen, Williams, or Manatee Elementary; Kennedy or McNair Middle School; and Rockledge or Viera High School (Brevard Public Schools). Confirm the exact zoning for a specific address with Brevard Public Schools.',
    },
    {
      q: 'Are there HOA fees in Rockledge?',
      a: "Most of Rockledge's older, established neighborhoods carry no HOA, while newer subdivisions do — as of December 2026, most homes for sale with a fee pay about $15 to $410 a month, and most condos about $110 to $680 a month. Always confirm the fee on the specific listing.",
    },
    {
      q: 'What flood zones are in Rockledge?',
      a: "Rockledge is a mainland city with no oceanfront, so flood risk is generally lower than the barrier-island cities, though low-lying areas along the Indian River Lagoon can still fall into FEMA's AE flood zone. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Rockledge on the water?',
      a: 'Rockledge fronts the Indian River Lagoon on its east side but has no oceanfront — it sits entirely on the mainland between Cocoa to the north and Viera/Melbourne to the south.',
    },
  ],

  'satellite-beach': [
    {
      q: 'Is Satellite Beach, FL a good place to live?',
      a: 'Satellite Beach is the largest beachside community in South Brevard County — a barrier island city just south of Patrick Space Force Base with an established, residential character.',
    },
    {
      q: 'What schools serve Satellite Beach?',
      a: 'Most Satellite Beach listings are zoned for DeLaura Middle School and Satellite High School (Brevard Public Schools), with elementary zoning split mainly between Sea Park, Surfside, and Holland Elementary. Confirm current zoning with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'Are there HOA fees in Satellite Beach?',
      a: 'HOA fees vary by condo building here — as of December 2026, most condos for sale run about $165 to $1,100 a month, with a median around $720 — while single-family homes are more likely to have no HOA or a smaller one. Always confirm the fee on the specific listing.',
    },
    {
      q: 'What flood zones are in Satellite Beach?',
      a: "Most of Satellite Beach is in FEMA's lower-risk Zone X. By FEMA's map, about 1 in 9 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), nearly all of them oceanfront condos. Lenders usually require flood insurance in a high-risk zone, and it's still worth a quote in Zone X. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Satellite Beach on a barrier island?',
      a: 'Yes. Satellite Beach sits on a barrier island between the Atlantic Ocean and the Banana River, incorporated in 1957. Its beaches support nesting loggerhead and green sea turtles.',
    },
  ],

  viera: [
    {
      q: 'Is Viera, FL a good place to live?',
      a: "Viera is the original, east-of-I-95 half of the Viera master-planned community: inland, close to the Brevard Zoo, with The Avenue Viera's shops and restaurants just across I-95 and more than 100 miles of trails.",
    },
    {
      q: 'What schools serve Viera?',
      a: 'Homes in Viera are commonly zoned for Viera Elementary, Viera Middle School, and Viera High School (Brevard Public Schools), though exact zoning can vary by neighborhood. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'Are there HOA or CDD fees in Viera?',
      a: 'Nearly every home in Viera belongs to an HOA, and many neighborhoods also fall within a community development district (CDD), a separate fee funding roads, parks, and other master-plan infrastructure. Always confirm both fees on the specific listing.',
    },
    {
      q: 'What flood zones are in Viera?',
      a: "Viera sits inland, well away from the coast, so most of the community falls into FEMA's lower-risk X flood zone rather than the AE/VE zones common on the barrier islands. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Viera on the water?',
      a: "No. Viera is inland, roughly 8 miles along I-95, developed by the Viera Company (A. Duda & Sons) starting in 1989. About half the master plan's 14,500 acres is set aside for conservation rather than waterfront development.",
    },
  ],

  'merritt-island': [
    {
      q: 'Is Merritt Island, FL a good place to live?',
      a: 'Merritt Island is a large, unincorporated river-island community between the Indian River and Banana River, bordered on the north by Kennedy Space Center and the Merritt Island National Wildlife Refuge. Residents voted against becoming its own city in 1988.',
    },
    {
      q: 'What schools serve Merritt Island?',
      a: 'The large majority of Merritt Island listings are zoned for Jefferson Middle School and Merritt Island High School (Brevard Public Schools), with elementary zoning split mainly between Carroll, Tropical, and Audubon Elementary. Confirm current zoning with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'Are there HOA fees on Merritt Island?',
      a: 'Most Merritt Island single-family neighborhoods carry no HOA or a modest one — as of December 2026, most homes for sale with a fee pay about $25 to $145 a month — while most condos run about $120 to $1,170 a month. Always confirm the fee on the specific listing.',
    },
    {
      q: 'What flood zones are on Merritt Island?',
      a: "Merritt Island sits between the Indian River and Banana River rather than directly on the Atlantic, so flood risk varies with proximity to the water — riverfront areas commonly fall into FEMA's AE flood zone while inland areas sit in the lower-risk X zone. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Merritt Island oceanfront?',
      a: "No. Merritt Island sits between the Indian River and the Banana River/Mosquito Lagoon — the true barrier islands (Cocoa Beach, Cape Canaveral) front the Atlantic. Merritt Island stretches about 40 miles north to south.",
    },
  ],

  'viera-west': [
    {
      q: 'Is Viera West, FL a good place to live?',
      a: "Viera West is the newer, faster-growing half of the Viera master-planned community, sitting west of I-95 with a family-oriented mix of established and newly built neighborhoods — its population nearly tripled between 2010 and 2020.",
    },
    {
      q: 'What schools serve Viera West?',
      a: 'Homes in Viera West are zoned for Viera High School. Elementary and middle schools vary by neighborhood — most current listings are zoned for Quest, Viera, Christa McAuliffe or Manatee Elementary, and Kennedy, Viera, DeLaura or Johnson Middle School (Brevard Public Schools). Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'Are there HOA or CDD fees in Viera West?',
      a: 'As in Viera, nearly every home in Viera West belongs to an HOA, and many neighborhoods also fall within the Viera Stewardship District, a community development district (CDD) with a separate fee funding roads, parks, and other infrastructure. As of December 2026, HOA fees alone run about $55 to $505 a month for most homes for sale. Always confirm both fees on the specific listing.',
    },
    {
      q: 'What flood zones are in Viera West?',
      a: "Viera West sits inland, well away from the coast, so most of the community falls into FEMA's lower-risk X flood zone rather than the AE/VE zones common on the barrier islands. Look up any address on FEMA's Flood Map Service Center, or ask us and we can pull it for a listing you're interested in.",
    },
    {
      q: 'Is Viera West a new community?',
      a: "Yes, relatively — Viera West's population nearly tripled from 6,641 residents in 2010 to 16,688 in 2020 as new phases of the master plan built out west of I-95. It's a family-oriented area, with about 64% married-couple households and nearly a third with kids under 18.",
    },
  ],
};

// --- Neighborhood-level "About" content (2026-09-24, per Ryan, following ---
// the SEO audit's recommendation to build real content for the
// higher-inventory neighborhoods rather than leaving every neighborhood
// page's body copy generic/templated — see the backend's
// buildNeighborhoodSeo, whose introCopy is the same boilerplate sentence
// for every neighborhood and isn't even rendered on the frontend today).
// Piloting with Adelaide only (11 active listings, the audit's top
// candidate alongside Harbor Island Beach Club); more neighborhoods added
// here one at a time as Ryan sends source material for each — see
// app/neighborhoods/[slug]/page.js, which renders this content below the
// listings grid via the same GuideSection pattern as CITY_AREA_GUIDE_
// CONTENT above, per Ryan's "Do it how you did it on the city pages."
//
// Adelaide sourcing (2026-09-24): community/builder facts (acreage, the
// four sections, amenities, builder names, price framing) from three
// pages Ryan sent — adelaideinviera.com (community's own site, including
// its /amenities/ page), arhomes.com's Rosewood Homes/Adelaide listing,
// and carpenterkessel.com's Adelaide development page. Schools and HOA
// figures instead come from live MLS data on Adelaide's own active
// listings (checked 2026-09-24, matching this file's existing "pull from
// real listings" standard for every other schools/HOA figure in this
// file) rather than the marketing sites, which didn't specify either:
// of 11 active listings with school data, 9 of 10 with an elementary
// school listed show Manatee Elementary, all 10 with a high school listed
// show Viera High, and middle school splits Kennedy (6) vs. Viera Middle
// School (2) — Manatee/Kennedy/Viera High is the dominant zoning, called
// out as such below rather than as a certainty. HOA fees cluster tightly
// at $1,225/quarter ($4,900/year) across 9 of 11 listings, with two
// billed annually at $4,900–$5,300 (the same $1,225/quarter rate,
// annualized) — so despite Adelaide having four differently-built
// sections, one HOA figure reasonably covers nearly all of them. Price
// range ($2.35M–$5.5M) and square footage (3,550–5,499 sq ft) pulled from
// the same live listings, discarding one obvious data-quality outlier
// ($12,500 — a per-sqft or rental figure miscategorized as price, not a
// real sale price for a custom home here); this range also matches what
// carpenterkessel.com's own page cites independently, which corroborates
// it. No flood-zone section — Adelaide is an inland, lake-centered
// community, not a barrier-island/coastal one, so the flood-zone framing
// every coastal city guide above uses doesn't apply here; GuideSection
// already renders nothing when a field is left out.
export const NEIGHBORHOOD_AREA_GUIDE_CONTENT = {
  // Viera Builders Communities sub-community sourcing (2026-09-24, per
  // Ryan: "can you do the same thing for the 6 communities listed under
  // viera builders" — pointing at the same grid VIERA_BUILDERS_SUB_
  // COMMUNITIES above renders). These 5 entries (laurasia, pangea-park,
  // reeling-park, crossmolina, farallon-fields) cover 5 of the 6 —
  // atlin-cove is deliberately excluded, matching this file's own
  // VIERA_BUILDERS_SUB_COMMUNITIES comment and sitemap.js's existing
  // gating: it's marked comingSoon with genuinely zero MLS data (re-
  // confirmed live today — a subdivision-filtered query for "Atlin Cove"
  // still returns 0 results, same as when it was first flagged
  // 2026-09-15), unlike Crossmolina/Farallon Fields below which are real,
  // currently-empty-but-active subdivisions. Sourced from the 11 pages
  // Ryan sent across vierabuilders.com (the builder's own community pages
  // for each, plus its communities index and a Farallon Fields blog post)
  // and viera.com (Viera Company's own neighborhood pages for 5 of the
  // 6). Schools cited consistently across every source as Viera
  // Elementary/Viera Middle School/Viera High School/Viera Charter School
  // — the standard Viera Builders slate — corroborated by live MLS data
  // for Laurasia/Pangea Park/Reeling Park below (with Reeling Park's
  // Quest Elementary/DeLaura Middle pattern as the one real exception,
  // confirmed live rather than assumed from the standard slate). Every
  // homesitesTitle override below reads 'New Construction Homes' (or
  // 'New Homes & Condos' for Pangea Park, which genuinely mixes both) —
  // unlike Adelaide/Aripeka's 'Homesites & Builders' default, these are
  // single-builder (Viera Builders only) new-construction communities,
  // not multi-builder custom-homesite ones, so neither the default title
  // nor "Homes & Estates"/"Homes & Homesites" (used for the resale-only
  // communities elsewhere in this file) fit.
  //
  // Laurasia (5 active MLS listings, all clean — no rental/data-quality
  // artifacts): schools unanimous Viera Elementary/Viera High, middle
  // school Viera Middle School on 4 of 5 (1 shows plain "Viera"); HOA a
  // flat $400/quarter across all 5; price $985,000-$1,225,000, sqft
  // 2,931-5,189, lots 0.21-0.5 acres, all built 2024-2025 (matches
  // vierabuilders.com's "starting in the $750s" as a launch price — active
  // resale/remaining inventory now runs higher).
  //
  // Pangea Park (20 listings pulled, 2 discarded as rental artifacts —
  // ids showing $4,500 and $3,000 against sqft that exactly matches other
  // for-sale listings at $829,999/3,243 sqft and typical condo sizes,
  // same "price-per-sqft far below any genuine sale" pattern lib/api.js's
  // own isDataQualityArtifact filter already catches sitewide): 18 clean
  // listings split 2 homes ($769,900-$829,999, 2,766-3,243 sqft) and 16
  // condos ($428,000-$496,000, 1,481-1,921 sqft). Schools: Viera
  // Elementary most common (some condo listings show no elementary
  // field), Viera High unanimous where present, middle school split
  // Viera Middle School (most, especially condos) vs. Johnson Middle
  // School (the 2 homes). HOA: condos $1,225-$1,480/quarter; the one home
  // with a fee showed ~$1,024/year instead (a different billing structure
  // for the home side vs. the condo side).
  //
  // Reeling Park (20 listings pulled, 2 discarded as rental artifacts —
  // $3,800 and $4,650 against sqft matching genuine $649,500/$2,517-sqft
  // and similar for-sale comps): 18 clean home listings (no condos here,
  // matching every source's "courtyard homes" framing), $556,790-
  // $1,175,000, 1,850-3,738 sqft, lots 0.09-0.23 acres. Schools: Quest
  // Elementary/DeLaura Middle dominant (13 and 12 of 18 respectively),
  // Viera Elementary/Viera Middle School also serve part of the
  // community, Viera High effectively unanimous. HOA mostly $585-$676/
  // quarter, with one earlier-built listing billed $400 semi-annually
  // instead.
  //
  // Crossmolina and Farallon Fields both re-confirmed at 0 active MLS
  // listings live today (matching this file's own VIERA_BUILDERS_SUB_
  // COMMUNITIES comment noting both were already "between listings" as of
  // 2026-09-15) — with no live listings to draw from, their homesites/
  // schools/HOA fields below say so honestly and lean on vierabuilders.com's
  // own published starting prices, sqft ranges, and school lists instead
  // of "based on current MLS listings" framing, same approach used for
  // Lansing Island above.
  laurasia: {
    intro:
      'Laurasia is a gated, new-construction community by Viera Builders in Viera, offering 14 floor plans across two collections — Inglenook and Silverado — with Mediterranean-inspired architecture. It’s a walkable, golf-cart-friendly community close to Duran Golf Club, The Avenue Viera, and the Brevard Zoo.',
    amenities:
      'Laurasia includes shaded, tree-lined walking trails, open green space for games and gatherings, and a modern playground, with an outdoor adult workout area planned. Every home comes with Viera Builders’ Healthy Home Advantage program, FPL BuildSmart® energy-efficient construction, and Brilliant Smart Home technology built in, plus a 2-year builder warranty and 10-year structural warranty.',
    homesitesTitle: 'New Construction Homes',
    homesites:
      'Laurasia is built exclusively by Viera Builders, with one- and two-story floor plans from its Inglenook and Silverado collections. Homes run about 2,670–3,940 square feet on lots roughly a quarter- to half-acre.',
    schools:
      'Based on current MLS listings for Laurasia, homes are zoned for Viera Elementary, Viera Middle School, and Viera High School (Brevard Public Schools) — Viera Builders’ own site additionally lists Viera Charter School (K–8) as an option. School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'HOA fees in Laurasia are billed quarterly and run a consistent $400/quarter (roughly $1,600/year) based on current MLS listings. Always confirm the exact fee on the specific listing you’re considering.',
  },

  'pangea-park': {
    intro:
      'Pangea Park is a new-construction community by Viera Builders in South Viera. The builder now builds only maintenance-free twinhomes (paired villas) here; its single-family lots are all sold, so single-family homes come up only as resales.',
    amenities:
      'Residents share a neighborhood park with a pavilion, playground, tennis courts, and a lap pool. Every home includes Google Smart Home products and FPL BuildSmart® energy-efficient construction designed to cut energy costs by up to 30%, plus Viera Builders’ Healthy Home Advantage certification.',
    homesitesTitle: 'New Twinhomes & Resales',
    homesites:
      'Pangea Park is built exclusively by Viera Builders. New construction is now twinhomes only: maintenance-free paired villas of roughly 1,480–1,920 sq ft (listed as townhouses on the MLS), from the Iris, Lilac, Emerald, and Sapphire plans. The single-family lots are all sold; those homes, roughly 1,730–3,880 sq ft, come up as resales. The villa HOA covers lawn care, pest control, exterior paint, the roof, and exterior home insurance.',
    schools:
      'Based on current MLS listings for Pangea Park, most homes are zoned for Viera Elementary and Viera High School, with middle school split between Viera Middle School (about three quarters of homes) and Johnson Middle School. School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'It depends on the home type. Villas (twinhomes) run about $1,225 to $1,480 a quarter, or roughly $410 to $490 a month, and that covers lawn care, pest control, exterior paint, the roof and exterior insurance. Single-family homes mostly run $150 to $240 a quarter, or $640 to $690 a quarter for homes with lawn care included. Many listings also show a second fee of about $260 a year. Dues change, so confirm the exact amounts for the home you’re considering.',
  },

  'reeling-park': {
    intro:
      'Reeling Park is a new-construction, courtyard-home community by Viera Builders in Viera, built around Traditional Neighborhood Design principles with Spanish Colonial-inspired architecture from its San Marco and Castillo Courtyard Collections — a style similar to Florida’s own St. Augustine.',
    amenities:
      'Reeling Park includes a dog park, a half-basketball court, a tot-lot playground, a sand volleyball court, a multi-use soccer field, picnic areas, and a pavilion with restrooms, plus membership to Addison Village Club’s two swimming pools, tennis, and pickleball facilities. Homes offer optional golf-cart garages, and every home is built to FPL BuildSmart® standards designed to save up to 30% on energy bills.',
    homesitesTitle: 'New Construction Homes',
    homesites:
      'Reeling Park is built exclusively by Viera Builders, with courtyard-style homes from its San Marco and Castillo Courtyard Collections (1,850–2,852 sq ft per the builder). Homes run about 1,850–3,738 square feet on lots roughly a tenth to a quarter acre.',
    schools:
      'Based on current MLS listings for Reeling Park, most homes are zoned for Quest Elementary (some for Viera Elementary) and Viera High School, with middle school split between Viera Middle School and DeLaura Middle School. School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'HOA fees in Reeling Park are billed quarterly and typically run $585–$676 based on current MLS listings, with one earlier-built listing instead billed semi-annually at $400. Always confirm the exact fee on the specific listing you’re considering.',
  },

  crossmolina: {
    intro:
      'Crossmolina is a new-construction community by Viera Builders in Viera, offering one- and two-story homes from its Mia and Ellis floor plan collections. Homes range 1,960–3,108 square feet with flexible layouts supporting multigenerational living.',
    amenities:
      'Crossmolina includes a resort-style community pool, a park, recreational trails, and scenic conservation areas and lakes. Every home comes with Viera Builders’ Healthy Home Advantage program, Brilliant Smart Home technology, FPL BuildSmart® energy-efficient construction, and a 2-year builder warranty plus 10-year structural warranty.',
    homesitesTitle: 'New Construction Homes',
    homesites:
      'Crossmolina is built exclusively by Viera Builders, with one- and two-story floor plans from its Mia and Ellis collections (1,960–3,108 sq ft). The builder’s homesites here are sold out; as of December 2026 two finished homes were left. After that, homes here come up as resales.',
    schools:
      'Viera Builders lists Crossmolina as zoned for Viera Elementary, Viera Middle School, and Viera High School (Brevard Public Schools), with Viera Charter School (K–8) also an option — the same slate serving Viera Builders’ other communities nearby. MLS listings here differ on the middle school, so confirm the zoning for your address with Brevard Public Schools.',
    hoa: 'The two finished homes for sale in the MLS in December 2026 show HOA dues of $1,100 a year, about $92 a month. Other recent listings show $1,300 a year, so confirm the dues for the exact address.',
  },

  'farallon-fields': {
    intro:
      'Farallon Fields is a new-construction community by Viera Builders in west Viera, with one- and two-story homes inspired by mid-century modern design. Homes range from 1,721 to 3,825 square feet, with a gated section available for added privacy.',
    amenities:
      'Farallon Fields includes walking and golf-cart paths, lakes and parks throughout the community, a playground and covered pavilion with restrooms, and a golf-cart path with a safe underpass connecting directly to Viera Elementary School. A community pool is planned. Every home comes with Viera Builders’ Healthy Home Advantage program, Brilliant Smart Home technology, and FPL BuildSmart® energy-efficient construction.',
    homesitesTitle: 'New Construction Homes',
    homesites:
      'Farallon Fields is built exclusively by Viera Builders, with 19 one- and two-story floor plans from 1,721 to 3,825 square feet, starting at $517,400 (Charlotte) as of December 2026. You can build one or buy a finished quick move-in home.',
    schools:
      'Viera Builders lists Farallon Fields as zoned for Viera Elementary, Viera Middle School, and Viera High School (Brevard Public Schools), with Viera Charter School (K–8) also an option, and notes a golf-cart path with a safe underpass connecting directly to Viera Elementary. MLS listings here all show Viera High School but differ on the elementary and middle schools (some show Christa McAuliffe Elementary and DeLaura Middle), so confirm the zoning for your address with Brevard Public Schools.',
    hoa: 'The Farallon Fields homes for sale or under contract in the MLS in December 2026 show HOA dues of $175 a quarter, about $58 a month. Homes sold in the past two years listed other amounts, up to $490 a quarter, and a few added a second fee of $260 a year. Dues can depend on the section, so confirm them for the exact address.',
  },

  // Lansing Island sourcing (2026-09-24): all facts below come from the
  // four pages Ryan sent — carpenterkessel.com's development page,
  // lansingisland.net (the community's own site, though light on detail),
  // teamandonia.com's guide, and karrprofessionalgroup.com's community
  // page. Unlike every other neighborhood built out so far, Lansing
  // Island has ZERO active MLS listings as of this writing — confirmed by
  // re-checking both the LANSING_ISLAND_SUBDIVISION_NAMES filter (0
  // results) and a broad keyword search across all Indian Harbour Beach/
  // Satellite Beach listings for "lansing" in subdivision or address
  // fields (also 0 results), same root cause LANSING_ISLAND_SUBDIVISION_
  // NAMES's own comment above already documented on 2026-09-23. With no
  // live listings to fall back on, schools/HOA/price/sqft below are
  // sourced entirely from the four pages rather than "based on current
  // MLS listings" framing used elsewhere in this file, and say so
  // explicitly rather than implying MLS confirmation that doesn't exist.
  // Price range is genuinely wide and inconsistent across sources
  // (carpenterkessel.com: $1.2M-$5M; karrprofessionalgroup.com: existing
  // homes "starting at $500,000"; teamandonia.com: ~$3M average list,
  // ~$2.5M median sale, $4.9M highest recent sale) — given as a full
  // range covering all of them rather than picking one. Schools: Ocean
  // Breeze Elementary, DeLaura Middle School, and Satellite High School
  // are each named by 2 of the 4 sources (teamandonia.com and
  // karrprofessionalgroup.com); karrprofessionalgroup.com additionally
  // lists Hoover Middle School and Indian Harbour Montessori (pre-K-6) as
  // options, included as alternatives. No HOA fee dollar figure appears
  // on any of the four sources, so that field says so honestly instead of
  // guessing. Sets homesitesTitle: 'Homes & Homesites' (see
  // app/neighborhoods/[slug]/page.js) since — like Aripeka — Lansing
  // Island genuinely mixes existing resale homes with buildable vacant
  // lots (ARIPEKA_PROPERTY_TYPE_OPTIONS's Home/Land options apply to
  // isLansingIsland too), but unlike Aripeka/Adelaide, no source names a
  // specific builder here, so the default 'Homesites & Builders' title
  // would overstate what's actually known.
  'lansing-island': {
    intro:
      'Lansing Island is a private, guard-gated barrier-island community in Indian Harbour Beach, reached by a single causeway and covered drawbridge past a manned guardhouse. Fronting the Indian River Lagoon with the Banana River to the west and the Grand Canal to the east, nearly every homesite has direct water access, about a mile from the Atlantic Ocean.',
    amenities:
      'A 24-hour guarded gatehouse with drawbridge access controls the island’s single entry. Residents share a clubhouse (hardwood floors, a granite bar, and a fireplace, per the community’s own site) used for events, plus tennis, pickleball, and basketball courts, a resort-style pool, a fitness center, and a playground. Nearby public parks — Algonquin Sports Complex, Oars and Paddles Park, Gleason Park, and Pelican Park — add beach access and additional recreation a few minutes away.',
    // Reworded 2026-10-03 (per Ryan: "Lansing island doesnt have condos or
    // lots either") — was "mixes existing resale homes with ready-to-build
    // vacant lots for custom construction", from the sources above.
    homesitesTitle: 'Homes & Estates',
    homesites:
      'Lansing Island is all single-family homes — no condos or vacant lots — and no single builder is tied to the community. Homes here range roughly 3,000 to over 10,000 square feet on homesites typically three-quarters of an acre to a little over an acre, with some larger parcels approaching two acres.',
    schools:
      'Area real estate sources most commonly cite Ocean Breeze Elementary, DeLaura Middle School, and Satellite High School for Lansing Island, with Hoover Middle School and Indian Harbour Montessori (pre-K–6) also mentioned as options. Confirm current school boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    // Updated 2026-11-06 from MLS records of recent sales.
    hoa: 'Based on Space Coast MLS records of recent Lansing Island sales, HOA fees run about $544 to $657 a month. Fees change over time, so confirm the current fee on any listing.',
  },

  // Tortoise Island sourcing (2026-09-24): community/amenity facts from
  // three of the four pages Ryan sent — carpenterkessel.com's development
  // page and both pages from the community's own neighborhood-association
  // site (tortoiseislandsouthpatrickshoresneighborhood.org, its homepage
  // and a "living in Tortoise Island" post). The fourth link,
  // maxliferealty.com/tortoise-island, turned out to describe a different,
  // unrelated community also named "Tortoise Island" — a private
  // peninsula development in Sebastian, Indian River County (~40 min
  // south of Melbourne, per that page itself), not the Brevard County
  // community in South Patrick Shores/Satellite Beach every other source
  // (and this site's own TORTOISE_ISLAND_SUBDIVISION_NAMES/backend
  // neighborhood row) describes — excluded entirely rather than risk
  // blending two different places' facts. Schools/HOA/price/sqft/lot size
  // instead come from live MLS data on Tortoise Island's own 11 active
  // listings (checked 2026-09-24, matched via
  // TORTOISE_ISLAND_SUBDIVISION_NAMES above rather than neighborhood_id —
  // see that constant's own comment for why), same standard as every
  // other entry in this file: all 11 are clean (no data-quality
  // artifacts), built 1979–2002 (a built-out, established community, not
  // active new construction — same reasoning as Summer Lakes below, hence
  // the homesitesTitle override), 9 of 11 Riverfront. Schools are
  // unanimous across all 11 listings (Sea Park Elementary, DeLaura Middle
  // School, Satellite High School) — notably different from the
  // association site's own claimed "Surfside Elementary," so the MLS data
  // is used here rather than the marketing claim, consistent with this
  // file's standing "MLS over marketing site" rule for schools. HOA fees
  // are billed monthly, $338–$570 across the 11 listings, most commonly
  // $380 (5 of 11). Price ($899K–$2.375M) and sqft (2,317–6,664) both
  // pulled from the same 11 listings.
  'tortoise-island': {
    intro:
      'Tortoise Island is a 24-hour guard-gated, waterfront community in South Patrick Shores, accessed through a single entry off Tortoise Drive near the Pineda Causeway and I-95. Built out mostly between the late 1970s and early 2000s across 357 homesites on about 210 acres, it sits along deep-water canals and the Banana/Indian River, with most homesites offering direct water access.',
    amenities:
      'A single guarded entry point and round-the-clock security give Tortoise Island a private, resort-like feel. The Tortoise Island Recreation Center anchors the community with a pool, fitness center, tennis and pickleball courts, and a clubhouse available for events, plus walking paths and native habitat preserved for the community’s namesake gopher tortoises. Most homes have private docks with direct boating access to the Banana River, Indian River Lagoon, and Intracoastal Waterway.',
    homesitesTitle: 'Homes & Estates',
    homesites:
      'Tortoise Island is a built-out, established community rather than new construction — homes here date mostly from the late 1970s to early 2000s on homesites mostly between a quarter and just under half an acre. Most homes are waterfront with private dock access and run roughly 2,300–6,700 square feet.',
    schools:
      'Based on current MLS listings for Tortoise Island, homes are zoned for Sea Park Elementary, DeLaura Middle School, and Satellite High School (Brevard Public Schools). School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'HOA fees in Tortoise Island are billed monthly and run $338–$570 based on current MLS listings, most commonly $355 to $380/month. Always confirm the exact fee on the specific listing you’re considering.',
  },

  // Summer Lakes sourcing (2026-09-24): community/amenity facts from four
  // pages Ryan sent — carpenterkessel.com and teamandonia.com's Summer
  // Lakes development pages, deroythornton.com's development page, and
  // hoabulletinboard.com's HOA listing page for "SLVWFL" (Summer Lakes at
  // Viera West). The three real-estate sites broadly agree (guard-gated,
  // ~80-acre central lake, nearly acre-sized lots, custom-built estate
  // homes) but none names a specific builder — carpenterkessel/
  // deroythornton both use vague framing ("regional builders," "Brevard
  // County's leading luxury builders") rather than naming names, and the
  // HOA bulletin board page didn't have the fee amount posted either
  // (just governance/activities generalities), so schools/HOA/price/sqft/
  // lot size all come from live MLS data on Summer Lakes' own listings
  // instead (checked 2026-09-24, same standard as every other entry in
  // this file, matched via SUMMER_LAKES_SUBDIVISION_NAMES above rather
  // than neighborhood_id — see that constant's own comment): all 4 active
  // listings are clean (no rental-mislabeled or bad-sqft artifacts this
  // time) and, notably, all 4 show yearBuilt 2006–2007 — meaning Summer
  // Lakes, despite the marketing pages' "custom-built estate homes"
  // language, is actually a built-out, established community rather than
  // an active new-construction site today (no current homesites or
  // builder to list), which is why homesitesTitle below overrides to
  // 'Homes & Estates' rather than the default 'Homesites & Builders'
  // (same reasoning as Harbor Island Beach Club/Suntree/Aquarina).
  // Schools split Manatee Elementary (3 of 4) vs. Viera Elementary (1 of
  // 4) and Kennedy Middle School (2 of 4) vs. Viera Middle School (2 of
  // 4), with Viera High School unanimous (4 of 4). HOA fees are billed
  // semi-annually at $1,125 on 3 of 4 listings and $1,175 on the fourth
  // (roughly $2,250–$2,350/year). Price ($1.325M–$2.4999M), sqft
  // (3,223–8,987), and lot size (0.73–0.88 acres) all pulled from the
  // same 4 listings — the lot-size range corroborates teamandonia.com's
  // "nearly acre-sized homesites" description independently.
  'summer-lakes': {
    intro:
      'Summer Lakes is a gated, lakefront community in northern Viera, built around an approximately 80-acre central lake crossed by a pedestrian trestle bridge and laced with walking and jogging paths. Built out mainly in 2005–2007, its homesites run nearly a full acre — some of the most spacious, mature lots of any gated community in Viera.',
    amenities:
      'A gated entrance and a full-time homeowners association maintain the community’s common areas, wide sidewalks, and jogging paths. The centerpiece lake supports kayaking, paddle boating, and sailing, and many homesites back directly onto the water with private docks. Summer Lakes sits minutes from The Avenue Viera’s shopping and dining, Duran Golf Club, and Viera Hospital.',
    homesitesTitle: 'Homes & Estates',
    homesites:
      'Summer Lakes is a built-out estate-home community rather than an active new-construction site — homes here date mainly from 2005–2007 on nearly acre-sized lots (about 0.7 to 0.95 acres for most homes sold since 2021, and up to about 1.6 acres), many with private docks, saltwater pools, and outdoor summer kitchens. Homes range roughly 3,200–9,000 square feet.',
    schools:
      'Based on current MLS listings for Summer Lakes, nearly all homes are zoned for Manatee Elementary, with middle school split between Kennedy Middle School and Viera Middle School, with Viera High School unanimous across every listing. School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'HOA fees in Summer Lakes are billed semi-annually and run $1,125–$1,175 per installment (roughly $2,250–$2,350 per year) based on current MLS listings. Always confirm the exact fee on the specific listing you’re considering.',
  },

  // Aquarina sourcing (2026-09-24): community/golf-course/amenity facts
  // from four pages Ryan sent — aquarinacc.com, aquarinacountryclub.com,
  // and aquarinabeachandcountryclub.com (three separate sites covering
  // the community/club/real estate side) plus a TripAdvisor page for the
  // golf course itself. Unlike every other neighborhood built out so far,
  // Aquarina had only 1 active MLS listing as of this writing (the audit
  // flagged it as the thinnest of the candidates considered, and it's
  // still just 1 today) — Ryan asked for it built anyway, so this leans
  // more heavily on the substantial, specific community/club facts above
  // (course design, membership structure, governance) rather than MLS
  // patterns, and is honest in a few places below about that thin
  // inventory rather than papering over it with invented "current
  // listings" framing the way Adelaide/Aripeka/HIBC/Suntree's entries
  // legitimately can. The one listing itself (an $850,000, 2,216 sq ft
  // oceanfront-area condo, $1,596/month HOA, no school fields populated)
  // is cited as exactly that — one data point, not a pattern. Schools
  // instead lean on Melbourne Beach's own established zoning (Gemini
  // Elementary/Hoover Middle/Melbourne High, from CITY_AREA_GUIDE_CONTENT
  // above) since Aquarina sits within Melbourne Beach and that city's Area
  // Guide already lists Aquarina as one of its neighborhoods — framed as
  // "typical for the area" rather than MLS-confirmed for Aquarina
  // specifically, since the one listing here has no school data attached.
  // Sets homesitesTitle: 'Homes, Condos & Villas' (see
  // app/neighborhoods/[slug]/page.js), same reasoning as Harbor Island
  // Beach Club/Suntree — no single builder or homesite inventory here
  // either.
  aquarina: {
    intro:
      'Aquarina is a gated, oceanfront-to-riverfront community on the barrier island north of Sebastian Inlet, spanning both sides of A1A within the Archie Carr National Wildlife Refuge — one of the few Brevard communities with direct ocean and river access inside one gated footprint. It’s built out as 18 distinct neighborhoods, from oceanfront condos and riverfront single-family homes to villas and townhomes, centered on Aquarina Golf & Country Club.',
    amenities:
      'The centerpiece is an 18-hole, par-62 championship golf course (Audubon Certified) that winds from the Atlantic dunes through oak and sabal palm groves and mangrove marshes past 11 lakes, plus six clay tennis courts, a private Beach Club with direct ocean access, a fishing dock and boat launch on the river, a fitness center, a community center and library, and the on-site Aqua Bar & Grill restaurant. Golf and tennis are open to both residents and the public.',
    homesitesTitle: 'Homes, Condos & Villas',
    homesites:
      'Aquarina’s 18 neighborhoods span a wide range of property types — oceanfront condos, riverfront single-family homes, villas, and townhomes — so pricing varies widely by neighborhood and waterfront exposure rather than following one typical range. Active inventory here is limited at any given time, so new listings are worth watching closely.',
    schools:
      'Aquarina sits within Melbourne Beach, where most addresses are zoned for Gemini Elementary, Hoover Middle School, and Melbourne High School (Brevard Public Schools). School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'HOA structure varies significantly across Aquarina’s 18 neighborhoods — oceanfront condos, riverfront homes, and villas each carry their own association dues on top of the Aquarina Community Services Association’s master fee. Always confirm the exact fee, and what it covers, on the specific listing you’re considering.',
  },

  // Suntree sourcing (2026-09-24): background facts (history, sub-
  // neighborhoods, golf, trail network) from five pages Ryan sent —
  // carpenterkessel.com and homes.com's Suntree guides, Suntree's own
  // neighborhood-association site (suntreemelbourneneighborhood.org, both
  // its homepage and a "neighbor's guide" post), and livingspacecoast.com.
  // Deliberately excludes Baytree, even though one source's "Major
  // Neighborhoods" section covered it alongside Suntree — the backend's
  // own `neighborhoods` table treats Baytree as a separate, distinct
  // community from Suntree, not a sub-part of it, so folding it in here
  // would misrepresent what this page is actually about. Schools/HOA/
  // price/sqft instead come from live MLS data on Suntree's own 8 active
  // listings (checked 2026-09-24, same standard as every other entry
  // here): after discarding 4 listings that are clearly rentals
  // mislabeled as Condo sales (three $1,900–$2,250 "Condo" listings at
  // Cypress Cove, plus one $3,050 "Home" — the same kind of data-quality
  // artifact lib/api.js's getListings already filters out of the site's
  // own listing grids), 4 real for-sale homes remain: $290,000–$670,000,
  // 1,534–2,382 sq ft, across four different named sub-subdivisions
  // (Suntree Woods, Suntree PUD Stage 4, Lake Pointe, Holiday Springs) —
  // itself good evidence for the "many distinct sub-neighborhoods" framing
  // every source describes. Schools split Suntree Elementary (6 of 8,
  // with Quest and Viera Elementary each appearing once — matches two
  // sources naming Quest as a nearby option), DeLaura Middle (6 of 8), and
  // Viera High (unanimous, 8 of 8). HOA fees ranged $257–$1,260/year
  // equivalent across the 4 listings with a fee, consistent with sources
  // describing one master association plus separate per-subdivision dues.
  // Sets homesitesTitle: 'Homes, Condos & Communities' (see
  // app/neighborhoods/[slug]/page.js) — like Harbor Island Beach Club,
  // "Homesites & Builders" doesn't fit a decades-old, multi-subdivision
  // community with no single builder or homesite inventory.
  suntree: {
    intro:
      'Suntree is a large, established master-planned community in unincorporated Melbourne, built out mostly between the 1970s and 2000s (median year built around 1994) along the North Wickham Road corridor between Melbourne and Viera. With roughly 6,470 homes spread across dozens of named sub-neighborhoods — from golf-course estates to maintenance-free villas and condos — it’s more mature and varied than Brevard’s newer master-planned communities, with larger lots and a mature tree canopy.',
    amenities:
      'Suntree Country Club anchors the community with 36 holes of championship golf designed by Robert Trent Jones Jr. and Arnold Palmer, plus tennis and pickleball courts. A network of more than 45 miles of interconnected lakes, parks, and walking trails runs throughout, including Rotary Park at Suntree (trails, a playground, a dog park, and a butterfly garden) and the Brevard Zoo Linear Park Trail. Wickham Road’s shopping corridor — Publix, Target, and dozens of restaurants — sits within the community.',
    homesitesTitle: 'Homes, Condos & Communities',
    homesites:
      'Suntree isn’t one builder or one subdivision — it’s a collection of many distinct sub-neighborhoods (Suntree Woods, Holiday Springs, Lake Pointe, the golf-course Enclaves, and Cypress Cove’s condos among them), each with its own architecture and price point. Single-family homes typically run roughly 1,500–2,400 sq ft, alongside condos, villas, and larger golf-course estates.',
    schools:
      'Based on current MLS records for Suntree listings, most homes are zoned for Suntree Elementary (Quest Elementary and a few others serve parts of the community), DeLaura Middle School and Viera High School. School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'Suntree has one master association plus a separate HOA for each of its many sub-neighborhoods, so fees vary significantly by address — based on current MLS listings, most single-family homes pay about $240 to $2,800 a year (around $720 at the middle), while most condos and townhomes pay about $265 to $530 a month, which covers more. Always confirm the exact fee on the specific listing you’re considering.',
  },

  // Harbor Island Beach Club sourcing (2026-09-24): community/developer
  // facts (unit mix, amenities, marina, pricing history) from five pages
  // Ryan sent — harborislandbeachclub.com (the community's own site),
  // carpenterkessel.com and homesbyvillatel.com's development pages, and
  // two vacation-rental sites (happypalmstays.com, stayorlando.com) whose
  // listings independently corroborate the amenities and unit types.
  // Schools/HOA/price/sqft instead come from live MLS data on HIBC's own
  // 14 active listings (checked 2026-09-24, same standard as every other
  // entry here): all 14 are zoned for Gemini Elementary, Hoover Middle
  // School, and Melbourne High — unanimous, and notably the same schools
  // Melbourne Beach's own Area Guide cites, which corroborates treating
  // HIBC as a Melbourne Beach community here despite its backend `city`
  // field reading Indian Harbour Beach (see this file's other HIBC
  // comments for that established precedent). Of the 14 listings, 5 are
  // single-family homes ($879K–$2.75M, 2,519–4,683 sq ft) and 9 are
  // condos ($690K–$1.199M, 1,652–2,161 sq ft after discarding one
  // listing with an obviously bad sqft value) — both cited below rather
  // than merged, since they're genuinely different products. HOA fees
  // span a wide $296–$1,008/month range (one listing bills $1,926/
  // quarter, the same rate as the $642.50/month entries, just annualized
  // differently) — given as a range rather than one figure, since it
  // varies by building and unit type here more than at Adelaide or
  // Aripeka. Unit-mix totals (54 homes + 4 oceanfront villas + 40
  // riverfront condos + 48 ocean-view condos = 146) come straight from
  // harborislandbeachclub.com/homesbyvillatel.com and cross-add correctly,
  // so used as-is. Sets homesitesTitle: 'Homes & Condos' (see
  // app/neighborhoods/[slug]/page.js) since "Homesites & Builders" —
  // this file's default title, written for custom-build communities like
  // Adelaide/Aripeka — doesn't fit a developer-built mix of product
  // types the way it does there.
  'harbor-island-beach-club': {
    intro:
      'Harbor Island Beach Club is a gated, 146-unit community on the barrier island just south of Melbourne Beach, between the Indian River and the Atlantic Ocean. Developed by Phoenix Park Development, it mixes 54 single-family homes, 4 oceanfront villas, and 88 riverfront and ocean-view condominiums, giving buyers a choice between a home, a villa, or maintenance-free condo living inside the same gated community.',
    amenities:
      'Residents get private beach access on the Atlantic and riverfront privileges on the Indian River, plus a resort-style pool and spa, shaded cabanas, and a private marina with 42 boat slips and direct Intracoastal Waterway access. The community is golf-cart and pet friendly, with bike paths running along A1A.',
    homesitesTitle: 'Homes & Condos',
    homesites:
      'Harbor Island Beach Club offers three ways to live in the community: Lennar-built single-family homes, 4 oceanfront villas, and 88 riverfront or ocean-view condos. Most single-family homes run about 3,200–4,650 sq ft, and condos about 1,650–2,150 sq ft.',
    schools:
      'Based on current MLS records for Harbor Island Beach Club listings, every home and condo here is zoned for Gemini Elementary, Hoover Middle School, and Melbourne High School (Brevard Public Schools) — the same schools that serve Melbourne Beach proper. School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'HOA fees vary by building and unit type in Harbor Island Beach Club, about $370/month on most single-family homes and about $575 to $1,010/month on most condos, based on 2026 MLS listings and sales. Some listings add a second fee. Always confirm the exact fee on the specific listing you’re considering.',
    // Nightly rentals (2026-11-03, per Ryan: allowed here, and a draw for
    // investors and second-home buyers).
    rentals:
      'Harbor Island Beach Club is one of the few communities in the Melbourne Beach area that allows nightly rentals, so owners can rent their home or condo to vacationers when they aren’t using it. That makes it a popular choice for second-home buyers and investors who want rental income. Rental rules are set by the community’s association and can change, so confirm the current rules, along with any county registration and tourist tax requirements, before you buy.',
  },

  // Aripeka sourcing (2026-09-24): community/builder facts from six pages
  // Ryan sent — viera.com's own Aripeka page, and a page from each of the
  // 4 builders who build there (buildingalifestyle.com/LifeStyle Homes,
  // cdshomebuilders.com/CDS Builders, stanleyhomesinc.com/Stanley Homes,
  // joyal-homes.com/Joyal Homes), plus carpenterkessel.com's Aripeka
  // development page. Schools/HOA/price/sqft instead come from live MLS
  // data on Aripeka's own listings (checked 2026-09-24, same standard as
  // every other neighborhood/city entry in this file): of 8 active
  // listings, all 6 with an elementary school listed show Viera
  // Elementary and all 8 with a high school listed show Viera High —
  // both unanimous; middle school leans Viera Middle School over DeLaura
  // Middle School. HOA fees are billed semi-annually at $750
  // (~$1,500/year) on 6 of 8 listings. Aripeka's 8 active listings split
  // cleanly into 2 completed homes ($1.38M–$1.55M, 4,093–4,511 sq ft) and
  // 6 vacant homesites ($150K–$255K, roughly a quarter- to half-acre) —
  // both cited below, since Aripeka (unlike Adelaide) is one of the few
  // neighborhood pages that includes Land/homesites as a real property
  // type (see ARIPEKA_PROPERTY_TYPE_OPTIONS above). Builder-quoted
  // pricing/sqft ($1.2M+ starting, ~2,400–5,400 sq ft across builders)
  // is broader than what's active in the MLS right now, which makes
  // sense — most floor plans simply don't have a current listing at any
  // given moment — so both figures are given, framed as builder plans
  // vs. current listings respectively, rather than merged into one range.
  aripeka: {
    intro:
      'Aripeka is a roughly 400-acre gated community on the south side of Viera, built on former hunting land and laid out around preserving its mature oak, palm, and pine trees rather than clearing them. About 250 lots of varying sizes follow the natural terrain, giving it a wooded, old-Florida feel that stands apart from Viera’s newer, more manicured subdivisions.',
    amenities:
      'Aripeka is gated, with nature trails running throughout the community, pocket parks, and several lakes and ponds. Its centerpiece is a private family clubhouse with a catering kitchen and indoor and outdoor gathering spaces, along with a park built around the community’s oldest live oaks.',
    homesites:
      'Aripeka is a custom-build community with four builders: CDS Builders, Joyal Homes, LifeStyle Homes, and Stanley Homes. Floor plans range from roughly 2,400 to over 5,000 square feet depending on the builder and model. Vacant homesites, roughly a quarter-acre to half an acre, also come up for sale.',
    schools:
      'Based on current MLS records for Aripeka listings, homes are zoned for Viera Elementary and Viera High School (Brevard Public Schools), with middle school most commonly DeLaura Middle School (Viera Middle School is listed for some homes). Viera Charter School (K–8) is also nearby. School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'HOA fees in Aripeka run about $1,500 to $2,300 a year (roughly $125 to $190 a month) on 2026 MLS listings and sales, and some listings add a second fee of $260 a year. Always confirm the exact fee on the specific listing you’re considering.',
  },

  adelaide: {
    intro:
      'Adelaide is a 460-acre gated, custom-home community in northern Viera, built around Lake Adelaide and a 25-acre water-to-wetlands preserve. One of Brevard County’s higher-end new-construction communities, it’s made up of five sections — The Reserve, The Preserve, The Lakes, The Park, and The Ranch (the final phase) — with homesites from about a quarter acre near the front of the community to over an acre, more than a third of the community set aside as water or preservation area.',
    amenities:
      'A staffed guard gate controls entry. Residents share Tea Tree Park, a private 5-acre residents’ park, a 120-acre central recreational lake with a dock and boardwalk for paddle sports, tennis courts, a basketball half-court, a jogging trail system, a community pavilion, and a playground. Because so much of Adelaide is water or preserved wetlands, most homesites get a water or preserve view along with their privacy.',
    // Homes only, no condos or lots (per Ryan, 2026-10-03), so not the
    // default 'Homesites & Builders' heading.
    homesitesTitle: 'Homes & Builders',
    homesites:
      'Adelaide is custom-build only — there’s no production-builder tract here. AR Homes (Rosewood Homes, Inc.), Christopher Burton Luxury Homes, and Elan Builders are the community’s recognized builders. Adelaide is planned for 173 homesites across five sections: The Reserve’s 18 gated residences, The Preserve around the wetlands, The Lakes on or near the main lake, The Park’s 24 sites, and The Ranch (also called Ranch View), the final phase, now selling. Completed and under-construction homes run roughly 3,550–5,500 square feet.',
    schools:
      'Based on current MLS records for Adelaide listings, most homes are zoned for Manatee Elementary and Viera High School (Brevard Public Schools), with middle school split between Kennedy Middle School and Viera Middle School depending on the address. School zoning can vary by exact address and does change over time — confirm current boundaries directly with Brevard Public Schools before buying with a specific school in mind.',
    hoa: 'HOA fees in Adelaide are typically billed quarterly and run around $1,225/quarter (about $408 a month, or roughly $4,900/year) based on current MLS listings, fairly consistent across the community’s sections. Always confirm the exact fee on the specific listing you’re considering.',
  },
};

// Same pilot as NEIGHBORHOOD_AREA_GUIDE_CONTENT directly above (2026-09-24,
// per Ryan) — rendered via the same <Faq> component as CITY_LISTINGS_FAQ,
// below the listings grid on the neighborhood page. See that constant's
// own sourcing note for where each Adelaide fact came from.
export const NEIGHBORHOOD_LISTINGS_FAQ = {
  // Bridgewater at Viera (2026-12-27): HOA and sale prices from 102 Space
  // Coast MLS records (sizes and prices: sold in the past 12 months). CDD:
  // $135.40 on two 2026 county tax bills Ryan pulled, one in Bridgewater
  // Central and one in Bridgewater South. Update each November.
  'bridgewater-at-viera': [
    {
      q: 'How much are HOA fees in Bridgewater at Viera, and what do they cover?',
      a: 'Most homes pay about $490 to $550 a month, according to Space Coast MLS records of homes for sale and recently sold. Recent listings say the dues cover lawn care, the gated entry and the clubhouse amenities. Dues change, so confirm them for the exact home.',
    },
    {
      q: 'Does Bridgewater at Viera have a CDD fee?',
      a: 'Yes, but it’s small. The 2026 property tax bills we checked, for homes in two different sections, each show $135.40 a year for the Viera Stewardship District, listed on the bill as “Viera Stewardship CDD.” That’s separate from the monthly HOA dues. For comparison, Heritage Isle’s own CDD charges $1,141 to $1,565 a year. Check the tax bill for the exact home before you buy.',
    },
    {
      q: 'What’s the difference between the Villas, Grand Villas and Classic homes in Bridgewater?',
      a: 'Mostly size. The Villas are the smallest, about 1,560 to 1,920 square feet with two bedrooms and a den. The Grand Villas run about 1,820 to 2,400 square feet with two to three bedrooms and a den. The Classic homes are the largest, from about 2,430 to more than 2,700 square feet, with three bedrooms, a den and a three-car garage. Lennar built all three, and every home for sale now is a resale.',
    },
    {
      q: 'How much do Bridgewater at Viera homes sell for by size?',
      a: 'In the 12 months through December 27, 2026, 54 homes sold here. Homes under 1,700 square feet sold for a median of $380,000; 1,700 to 2,000 square feet, about $484,000; 2,000 to 2,420 square feet, $600,000; and larger homes, about $724,000. The full range was $340,000 to $805,000, from Space Coast MLS records.',
    },
    {
      q: 'Do you have to be 55 to live in Bridgewater at Viera?',
      a: 'Bridgewater at Viera is a 55+ community. Under federal rules for 55+ housing, at least 80% of occupied homes must have a resident who is 55 or older, and each association sets its own rules for younger spouses, other residents and visiting family. Ask for Bridgewater’s current rules before you make an offer.',
    },
  ],
  // Heritage Isle (2026-12-27): see its COMMUNITY_SEO entry for sources.
  'heritage-isle': [
    {
      q: 'How much are HOA fees in Heritage Isle, and what do they cover?',
      a: 'It depends on the home type. In Space Coast MLS records from the past 12 months, most houses pay about $380 to $410 a month, most villas and townhomes about $530 to $555, and the golf-view condo buildings on Toland Drive about $650. According to recent listings, dues for houses cover lawn care and scheduled exterior painting, villa dues add roof replacement, and condo dues add water, sewer, trash, cable and internet. Everyone gets the clubhouse and amenities. Dues change, so confirm them for the exact home.',
    },
    {
      q: 'Does Heritage Isle have a CDD fee?',
      a: 'Yes. On top of HOA dues, every home pays the Heritage Isle at Viera Community Development District once a year on its property tax bill. For 2026–27, the district’s budget sets it at $1,141 to $1,144 for condos and villas, $1,284 for duplexes, and $1,400 to $1,565 for single-family homes, depending on lot size. Paying the tax bill early lowers it slightly.',
    },
    {
      q: 'Do you have to be 55 to live in Heritage Isle?',
      a: 'Heritage Isle is a 55+ community. Under federal rules for 55+ housing, at least 80% of occupied homes must have a resident who is 55 or older, and each association sets its own rules for younger spouses, other residents and visiting family. Ask for Heritage Isle’s current rules before you make an offer.',
    },
    {
      q: 'Is Heritage Isle in Viera or Melbourne?',
      a: 'Both names are used. Heritage Isle is in Viera West, but its homes have Melbourne, FL 32940 mailing addresses, so you’ll see listings under either one.',
    },
  ],
  // Avalonia (2026-10-18): from its COMMUNITY_SEO `about` facts.
  avalonia: [
    {
      q: 'What kind of community is Avalonia in Viera, FL?',
      a: 'Avalonia is a Viera Builders community in Viera West with both single-family homes and maintenance-free, single-story paired and 4-plex villas. Homes run roughly 1,400–1,800 square feet, most with 3 bedrooms and 2 baths; the villas come in four floor plans of about 1,481–1,809 square feet with 2-car garages.',
    },
    {
      q: 'What does the Avalonia HOA cover?',
      // HOA amounts added 2026-11-14 (per Ryan's AI screenshot: Google quoted
      // Zillow's $433/month because this answer said dues weren't published).
      // From Space Coast MLS records of 73 Avalonia sales, Nov 2024 – Nov 2026.
      a: 'Based on Space Coast MLS records of recent Avalonia sales, HOA dues run about $433 a month for the villas and about $456 a month for single-family homes. For the villas, recent listings say the HOA covers exterior paint, roof care, lawn care, and pest control. Dues change, so confirm the current amount and what it includes on the specific listing — and check for a CDD fee as well.',
    },
    {
      q: 'Does Avalonia have a pool and amenities?',
      a: 'Avalonia residents can join the Addison Village Club, Viera’s nearby club with resort-style pools, tennis, pickleball, bocce, and croquet. Membership fees apply.',
    },
    {
      q: 'Who builds in Avalonia?',
      a: 'Avalonia is built by Viera Builders, the builder behind Pangea Park, Reeling Park, Laurasia, and Arrivas Village. Ryan Pohl can help you compare Avalonia homes and villas with Viera Builders’ other communities, from resales to any remaining new homes.',
    },
  ],
  // Arrivas Village (2026-10-15): from its COMMUNITY_SEO `about` facts.
  'arrivas-village': [
    {
      q: 'What kind of community is Arrivas Village in Viera, FL?',
      a: 'Arrivas Village is a Viera Builders neighborhood of just over 200 Spanish Colonial-style single-family courtyard homes in central Viera West, built in two phases, with arched doorways, wrought-iron gates, and barrel-tile roofs on many homes.',
    },
    {
      q: 'Where is Arrivas Village?',
      a: 'In central Viera West, across from The Avenue Viera’s shops, restaurants, and movie theater, with Duran Golf Club right behind it. It’s golf-cart-friendly, with easy rides to Viera’s parks, the USSSA Space Coast ballpark complex, and Viera High School.',
    },
    {
      q: 'What are the homes like in Arrivas Village?',
      a: 'Courtyard homes on zero-lot-line homesites with rear-entry garages off alleys, so the sidewalk-lined streets stay open and walkable. Homes were designed for outdoor living, with balconies, verandas, and private courtyards, some with summer kitchens.',
    },
    {
      q: 'What amenities does Arrivas Village have?',
      a: 'Residents share a community pool, dog park, and playground, and the association handles exterior painting and landscaping for many homes. Duran Golf Club and The Avenue Viera are a short walk or golf-cart ride away.',
    },
    {
      q: 'Are there HOA or CDD fees in Arrivas Village?',
      a: 'Yes. Like most of Viera West, homes carry an HOA fee and often a community development district (CDD) fee. Confirm both, and what the HOA covers, on each listing.',
    },
    {
      q: 'What schools serve Arrivas Village?',
      a: 'Arrivas Village homes sold or listed on the MLS since late 2024 are nearly all zoned for Quest Elementary and Viera High School, with middle school mostly Kennedy and some Viera Middle. School zoning can vary by exact address and changes over time, so confirm with Brevard Public Schools for a specific home.',
    },
  ],
  laurasia: [
    {
      q: 'What kind of community is Laurasia in Viera, FL?',
      a: 'Laurasia is a gated, new-construction community by Viera Builders offering 14 floor plans across two collections — Inglenook and Silverado — with Mediterranean-inspired architecture. It’s walkable and golf-cart-friendly, close to Duran Golf Club, The Avenue Viera, and the Brevard Zoo.',
    },
    {
      q: 'Who builds in Laurasia?',
      a: 'Laurasia is built exclusively by Viera Builders, with homes from its Inglenook and Silverado collections.',
    },
    {
      q: 'What amenities does Laurasia have?',
      a: 'Shaded, tree-lined walking trails, open green space for games and gatherings, and a modern playground, with an outdoor adult workout area planned. Every home includes Viera Builders’ Healthy Home Advantage program, FPL BuildSmart® construction, and Brilliant Smart Home technology.',
    },
    {
      q: 'What schools serve Laurasia?',
      a: 'Based on current MLS listings, Laurasia homes are zoned for Viera Elementary, Viera Middle School, and Viera High School, with Viera Charter School (K–8) also an option. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Laurasia?',
      a: 'HOA fees run a consistent $400 per quarter (roughly $1,600/year) based on current MLS listings. Always confirm the exact fee on the specific listing you’re considering.',
    },
  ],

  'pangea-park': [
    {
      q: 'What kind of community is Pangea Park in Viera, FL?',
      a: 'Pangea Park is a new-construction community by Viera Builders in South Viera. The builder now builds only maintenance-free twinhomes (paired villas) here; its single-family lots are all sold, so single-family homes come up only as resales.',
    },
    {
      q: 'Is Viera Builders still building single-family homes in Pangea Park?',
      a: 'No. All of Pangea Park’s single-family lots are sold, and Viera Builders now builds only twinhomes there: maintenance-free paired villas of roughly 1,480–1,920 sq ft, which the MLS lists as townhouses. The builder has about 15 move-in-ready twinhomes and will open more homesites later. Pangea Park’s single-family homes, roughly 1,730–3,880 sq ft, come up only as resales.',
    },
    {
      q: 'What amenities does Pangea Park have?',
      a: 'A neighborhood park with a pavilion, playground, tennis and pickleball courts, and a pool. Recent listings say the HOA also includes cable TV and internet. Every home includes Google Smart Home products and FPL BuildSmart® construction designed to cut energy costs by up to 30%.',
    },
    {
      q: 'What schools serve Pangea Park?',
      a: 'Based on current MLS listings, most Pangea Park homes are zoned for Viera Elementary and Viera High School, with middle school split between Viera Middle School (about three quarters of homes) and Johnson Middle School. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Pangea Park?',
      // 2026-12-27: from 146 MLS records (listed, pending, sold in 2 years).
      a: 'It depends on the home type. Villas (twinhomes) run about $1,225 to $1,480 a quarter, or roughly $410 to $490 a month, and that covers lawn care, pest control, exterior paint, the roof and exterior insurance. Single-family homes mostly run $150 to $240 a quarter, or $640 to $690 a quarter for homes with lawn care included. Many listings also show a second fee of about $260 a year. Dues change, so confirm the exact amounts for the home you’re considering.',
    },
    {
      // From two 2026 county tax bills Ryan pulled (a house and a villa, both
      // Phases 3 & 4). Update each November.
      q: 'Does Pangea Park have a CDD fee?',
      a: 'Yes. The 2026 property tax bills we checked show $1,135.30 a year for a single-family home and $885.32 for a villa, paid to the Viera Stewardship District and listed on the bill as “Viera Stewardship CDD.” It’s separate from HOA dues, and the amount may differ by phase or lot, so check the tax bill for the exact home.',
    },
    {
      q: 'How much do Pangea Park villas and single-family homes sell for?',
      a: 'In the 12 months through December 27, 2026, 24 single-family homes sold for $525,000 to $1,080,000, with a median of about $762,000, and 12 villas sold for $385,000 to $608,000, with a median of about $508,000, based on Space Coast MLS records.',
    },
  ],

  'reeling-park': [
    {
      q: 'What kind of community is Reeling Park in Viera, FL?',
      a: 'Reeling Park is a new-construction, courtyard-home community by Viera Builders built around Traditional Neighborhood Design principles, with Spanish Colonial-inspired architecture similar to Florida’s own St. Augustine.',
    },
    {
      q: 'Who builds in Reeling Park?',
      a: 'Reeling Park is built exclusively by Viera Builders, with courtyard-style homes from its San Marco and Castillo Courtyard Collections, ranging 1,850–2,852 square feet per the builder.',
    },
    {
      q: 'What amenities does Reeling Park have?',
      a: 'A dog park, a half-basketball court, a tot-lot playground, a sand volleyball court, a multi-use soccer field, picnic areas, and a pavilion with restrooms, plus membership to Addison Village Club’s two swimming pools, tennis, and pickleball facilities.',
    },
    {
      q: 'What schools serve Reeling Park?',
      a: 'Based on current MLS listings, most Reeling Park homes are zoned for Quest Elementary (some for Viera Elementary) and Viera High School, with middle school split between Viera Middle School and DeLaura Middle School. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Reeling Park?',
      a: 'HOA fees typically run $585–$676 per quarter based on current MLS listings, with one earlier-built listing instead billed semi-annually at $400. Always confirm the exact fee on the specific listing you’re considering.',
    },
  ],

  crossmolina: [
    {
      q: 'What kind of community is Crossmolina in Viera, FL?',
      a: 'Crossmolina is a new-construction community by Viera Builders offering one- and two-story homes from its Mia and Ellis floor plan collections. Homes range 1,960–3,108 square feet with flexible layouts for multigenerational living.',
    },
    {
      q: 'What amenities does Crossmolina have?',
      a: 'A resort-style community pool, a park, recreational trails, and scenic conservation areas and lakes. Every home includes Viera Builders’ Healthy Home Advantage program, Brilliant Smart Home technology, and FPL BuildSmart® construction.',
    },
    {
      q: 'What schools serve Crossmolina?',
      a: 'Viera Builders lists Crossmolina as zoned for Viera Elementary, Viera Middle School, and Viera High School, with Viera Charter School (K–8) also an option. MLS listings here differ on the middle school, so confirm the zoning for your address with Brevard Public Schools.',
    },
    {
      q: 'Are there still homes for sale in Crossmolina?',
      a: 'Viera Builders has sold out of homesites in Crossmolina, with two finished homes left as of December 2026. After those, homes here come up as resales. The Crossmolina page on this site shows what’s for sale in the Space Coast MLS, updated through the day.',
    },
  ],

  'farallon-fields': [
    {
      q: 'What kind of community is Farallon Fields in Viera, FL?',
      a: 'Farallon Fields is a new-construction community by Viera Builders in west Viera, with one- and two-story homes inspired by mid-century modern design. Homes range from 1,721 to 3,825 square feet, with a gated section available.',
    },
    {
      q: 'What amenities does Farallon Fields have?',
      a: 'Walking and golf-cart paths, lakes and parks throughout the community, a playground and covered pavilion with restrooms, and a golf-cart path with a safe underpass connecting directly to Viera Elementary School. A community pool is planned.',
    },
    {
      q: 'What schools serve Farallon Fields?',
      a: 'Viera Builders lists Farallon Fields as zoned for Viera Elementary, Viera Middle School, and Viera High School, with Viera Charter School (K–8) also an option. MLS listings here all show Viera High School but differ on the elementary and middle schools, so confirm the zoning for your address with Brevard Public Schools.',
    },
    {
      q: 'How much do new homes in Farallon Fields cost?',
      a: 'As of December 2026, Viera Builders’ Farallon Fields floor plans start at $517,400 for the 1,721-square-foot Charlotte and run to $905,400 for the 3,825-square-foot Renwick, before lot premiums and options. Plans in the gated section start at $761,400 (Raiford).',
    },
    {
      q: 'Are there finished homes for sale in Farallon Fields?',
      a: 'Usually a few. Viera Builders sells finished quick move-in homes here along with homes built from its floor plans, and resales come up too. The Farallon Fields page on this site shows what’s for sale in the Space Coast MLS, updated through the day. Contact Ryan for homes the builder hasn’t put in the MLS.',
    },
  ],

  'lansing-island': [
    {
      q: 'What kind of community is Lansing Island?',
      a: 'Lansing Island is a private, guard-gated barrier-island community in Indian Harbour Beach, reached by a single causeway and covered drawbridge past a manned guardhouse. It fronts the Indian River Lagoon, with the Banana River to the west and the Grand Canal to the east.',
    },
    {
      q: 'Is Lansing Island waterfront?',
      a: 'Yes — nearly every homesite on Lansing Island has direct water access via the Banana River or the Grand Canal, and the Atlantic Ocean is about a mile away.',
    },
    {
      q: 'What amenities does Lansing Island have?',
      a: 'A 24-hour guarded gatehouse with drawbridge access, a community clubhouse, tennis, pickleball, and basketball courts, a resort-style pool, a fitness center, and a playground, plus nearby public parks with beach access.',
    },
    {
      q: 'What kinds of homes are in Lansing Island?',
      a: 'Lansing Island is all single-family homes — no condos or vacant lots — ranging from waterfront family homes to luxury estates on homesites typically three-quarters of an acre to a little over an acre. Lansing Island listings are rare — set an alert on this page to be notified as soon as one hits the MLS.',
    },
    {
      q: 'What schools serve Lansing Island?',
      a: 'Area real estate sources most commonly cite Ocean Breeze Elementary, DeLaura Middle School, and Satellite High School, with Hoover Middle School and Indian Harbour Montessori also mentioned as options. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    // Added 2026-10-16 (per Ryan's "Lansing Island for sale" searches).
    {
      q: 'Is Lansing Island in Indian Harbour Beach or Satellite Beach?',
      a: 'Lansing Island is in Indian Harbour Beach, Florida, but its homes are listed on the MLS with a Satellite Beach address, so you’ll see both. It’s the same gated island community either way.',
    },
    {
      q: 'Are there homes for sale on Lansing Island right now?',
      a: 'Lansing Island listings are rare. Any current Lansing Island homes for sale appear at the top of this page, with recent sales below. Set an alert to be emailed the moment a new one is listed, or call or text Ryan Pohl at 321-350-7661.',
    },
    {
      q: 'Are there similar communities to Lansing Island?',
      a: 'Tortoise Island in Satellite Beach is the closest match: another 24-hour guard-gated waterfront community of single-family homes with private docks and direct boating access. With about 340 homes, it’s a larger community, so more homes come up for sale there.',
    },
  ],

  // South Merritt Island (2026-10-16, per Ryan).
  'south-merritt-island': [
    {
      q: 'Where is South Merritt Island?',
      a: 'South Merritt Island is the residential south end of Merritt Island, Florida — everything south of Randon Lane, Crooked Mile Road, and Hilltop Lane, along roads like South Tropical Trail. It sits between the Indian River and the Banana River, with Cocoa Beach a short drive east.',
    },
    {
      q: 'Is South Merritt Island waterfront?',
      a: 'Much of it is. The island narrows toward its southern tip, where the Banana River meets the Indian River, so South Merritt Island has riverfront homes on both rivers and canal-front homes, many with private docks, as well as inland homes on quiet residential streets.',
    },
    {
      q: 'Is South Merritt Island part of a city?',
      a: 'No. Merritt Island, including South Merritt Island, is unincorporated Brevard County, so it’s governed by the county rather than a city. Most single-family neighborhoods carry no HOA or a modest one; confirm any fees on the specific listing.',
    },
    {
      q: 'What schools serve South Merritt Island?',
      a: 'Most Merritt Island addresses are zoned for Jefferson Middle and Merritt Island High School, with elementary zoning split mainly between Carroll, Tropical, and Audubon Elementary. Confirm current boundaries with Brevard Public Schools for the specific address.',
    },
    {
      q: 'What flood zone is South Merritt Island in?',
      a: 'Riverfront and low-lying areas commonly fall in FEMA’s AE flood zone, while inland areas sit in the lower-risk X zone. Check the exact zone and flood insurance cost for any home you’re considering.',
    },
  ],

  // Harbour Lights (2026-11-01): from its COMMUNITY_SEO facts.
  'harbour-lights': [
    {
      q: 'Is Harbour Lights waterfront?',
      a: 'Mostly not. Most Harbour Lights homes are interior homes a short walk from the water; a few on the west side of Island View Drive back onto the Grand Canal, across from Lansing Island.',
    },
    {
      q: 'What amenities does Harbour Lights have?',
      a: 'Residents share tennis and pickleball courts, a basketball court, a park and a playground. HOA fees run about $180 to $320 a quarter.',
    },
    {
      q: 'Is Harbour Lights in Indian Harbour Beach or Satellite Beach?',
      a: 'It’s in Indian Harbour Beach near the Satellite Beach line, and some homes carry Satellite Beach addresses on the MLS. This page shows homes with either address.',
    },
    {
      q: 'What schools serve Harbour Lights?',
      a: 'Homes are zoned for Surfside Elementary, DeLaura Middle and Satellite High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],

  'catalina-isle': [
    {
      q: 'Is Catalina Isle Estates on Merritt Island waterfront?',
      a: 'Partly. A little over half of recent Catalina Isle Estates listings and sales were canal-front, with seawalls, docks and boat lifts on canals off Sykes Creek; the rest are interior homes.',
    },
    {
      q: 'Does Catalina Isle Estates have an HOA?',
      a: 'No mandatory HOA. Confirm on each listing.',
    },
    {
      q: 'What schools serve Catalina Isle Estates?',
      a: 'Homes are zoned for Audubon Elementary, Jefferson Middle and Merritt Island High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],
  'indialantic-by-the-sea': [
    {
      q: 'Can you walk to the beach from Indialantic by the Sea?',
      a: 'Yes. Indialantic by the Sea is the original town grid around 5th Avenue, and most homes are a short walk or bike ride to the beach, the Indialantic Boardwalk and the restaurants on 5th Avenue and Miramar Avenue.',
    },
    {
      q: 'Does Indialantic by the Sea have an HOA?',
      a: 'Most homes have no HOA; condos and some townhomes do. Confirm on each listing.',
    },
    {
      q: 'What schools serve Indialantic by the Sea?',
      a: 'Homes are zoned for Indialantic Elementary, Hoover Middle and Melbourne High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],
  'waterway-estates': [
    {
      q: 'Is Waterway Estates in Satellite Beach waterfront?',
      a: 'Mostly. About four in five recent Waterway Estates listings and sales were canal-front, with seawalls, docks and boat lifts and access to the Banana River.',
    },
    {
      q: 'Does Waterway Estates have an HOA?',
      a: 'No mandatory HOA. Some streets have an optional neighborhood fee. Confirm on each listing.',
    },
    {
      q: 'What schools serve Waterway Estates?',
      a: 'Homes are zoned for Sea Park or Holland Elementary, DeLaura Middle and Satellite High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],
  'villa-de-palmas': [
    {
      q: 'Is Villa de Palmas on Merritt Island waterfront?',
      a: 'Partly. About two in five recent listings and sales were canal-front homes off Sykes Creek, mostly in the Sykes Cove section; the rest are interior pool homes.',
    },
    {
      q: 'Does Villa de Palmas have an HOA?',
      a: 'Many homes pay an HOA of about $525 to $550 a year; some streets have only an optional fee. Confirm on each listing.',
    },
    {
      q: 'What schools serve Villa de Palmas?',
      a: 'Homes are zoned for Carroll Elementary, Jefferson Middle and Merritt Island High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],
  // Diana Shores and Cocoa Isles (2026-12-01): from their COMMUNITY_SEO facts.
  'diana-shores': [
    {
      q: 'Is Diana Shores on Merritt Island waterfront?',
      a: 'Mostly. About two-thirds of recent Diana Shores listings and sales were canal-front, with seawalls, docks and boat lifts and access to the Banana River. Interior pool homes are also available.',
    },
    {
      q: 'Does Diana Shores have an HOA?',
      a: 'No mandatory HOA. Some streets have an optional neighborhood fee of about $20 to $50 a year. Confirm on each listing.',
    },
    {
      q: 'What schools serve Diana Shores?',
      a: 'Homes are zoned for Mila Elementary, Jefferson Middle and Merritt Island High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],
  'cocoa-isles': [
    {
      q: 'Is Cocoa Isles in Cocoa Beach waterfront?',
      a: 'About half of recent Cocoa Isles listings and sales were canal-front, with seawalls, docks and boat lifts and access to the Banana River. Interior homes, many with pools, are a few minutes from the beach.',
    },
    {
      q: 'Does Cocoa Isles have an HOA?',
      a: 'No. Cocoa Isles homes have no HOA. Confirm on each listing.',
    },
    {
      q: 'What schools serve Cocoa Isles?',
      a: 'Homes are zoned for Roosevelt Elementary and Cocoa Beach Jr./Sr. High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],
  // Harbour Isles (2026-11-01): from its COMMUNITY_SEO facts.
  'harbour-isles': [
    {
      q: 'Is Harbour Isles in Indian Harbour Beach waterfront?',
      a: 'Mostly. More than half of Harbour Isles homes sit on deep-water canals with seawalls, docks and boat lifts and quick access to the Banana River, and some canals have no fixed bridges to the Intracoastal. Interior homes, many with pools, are also available.',
    },
    {
      q: 'What do homes in Harbour Isles cost?',
      a: 'Over the past year, Harbour Isles homes sold for a median of about $1.25 million, from around $520,000 for interior homes to over $2 million for large canal-front homes. The live listings and recent sales on this page show current prices.',
    },
    {
      q: 'Does Harbour Isles have an HOA?',
      a: 'No mandatory HOA. Some streets have an optional neighborhood fee of about $25 a year. Confirm on each listing.',
    },
    {
      q: 'What schools serve Harbour Isles?',
      a: 'Homes are zoned for Ocean Breeze Elementary, Hoover Middle and Satellite High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],

  // Modern Duran (2026-11-01): from its COMMUNITY_SEO facts.
  'modern-duran': [
    {
      q: 'How many homes are in Modern Duran?',
      a: 'Just 19 homesites, on a single private, gated cul-de-sac overlooking Duran Golf Club in Viera. Usually only one or two homes, or the occasional homesite, are for sale at a time.',
    },
    {
      q: 'Who builds the homes in Modern Duran?',
      a: 'Élan Builders, with modern home designs by architect Phil Kean, AIA. If you’re thinking of building, contact Ryan before visiting the builder so he can represent you, at no cost to you.',
    },
    // Added 2026-11-07 (per Ryan's AI Overview screenshot: "buy a vacant lot
    // to build, or move-in ready?"). Élan's own site: exclusive builder.
    {
      q: 'Can I buy a lot in Modern Duran and build?',
      a: 'Yes, homesites come up for sale now and then, but Élan Builders is the community’s exclusive builder, so buying a lot means building an Élan home. Contact Ryan before talking to the builder so he can represent you, at no cost to you.',
    },
    {
      q: 'What do Modern Duran homes cost?',
      a: 'The four Modern Duran homes sold between April 2025 and May 2026 closed at $1.25 million to $1.6 million, for about 2,850 to 3,480 square feet, according to Space Coast MLS records. For a new Élan home, advertised starting prices range from $1.2 million to the $1.5 millions depending on the source, so confirm current pricing before you plan a build.',
    },
    {
      q: 'How much are HOA fees in Modern Duran?',
      a: 'About $1,900 a quarter, or roughly $633 a month, on the most recent home listings; the homesite for sale shows $6,176 a year. The association takes care of lawn care and irrigation. Dues have gone up in recent years, so confirm the current amount.',
    },
    {
      q: 'Does Modern Duran have a CDD fee?',
      a: 'We didn’t find one. The 2026 property tax bill we checked for a Modern Duran home lists no CDD or Viera Stewardship District fee, only the county’s charges for trash, stormwater and fire service. Some nearby communities do pay one: Bridgewater at Viera’s is about $135 a year, and Heritage Isle’s is $1,141 to $1,565. Check the tax bill for the exact home before you buy.',
    },
    {
      q: 'Is Modern Duran on the golf course?',
      a: 'Yes. Modern Duran overlooks the third fairway of Duran Golf Club, with lake, preserve and sunset views, and it’s within walking distance of the club and its restaurant. Duran Golf Club is a public course.',
    },
    {
      q: 'What schools serve Modern Duran?',
      a: 'Homes are zoned for Quest Elementary, Kennedy or Viera Middle, and Viera High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],

  // Indian River Colony Club and Baytree (2026-12-23): from their
  // COMMUNITY_SEO facts (live MLS listings and remarks).
  'indian-river-colony-club': [
    {
      q: 'Is Indian River Colony Club a 55+ community?',
      a: 'Yes. Indian River Colony Club (IRCC) is a private, gated 55+ country club community in the Viera area of Melbourne, FL. Confirm the age and occupancy rules on each listing.',
    },
    {
      q: 'Is Indian River Colony Club a military community?',
      a: 'It is known for it: more than 600 residents are military veterans, and the community has a patriotic, close-knit feel. Veterans buying here can use a VA loan, and some sellers even offer an assumable VA loan.',
    },
    {
      q: 'What amenities does Indian River Colony Club have?',
      a: 'An 18-hole, par-72 golf course, fine dining with an executive chef, the 19th Hole restaurant and bar, a fitness center, a heated pool, tennis, croquet, bocce, shuffleboard and more than 60 clubs and activity groups.',
    },
    {
      q: 'What does it cost to live in Indian River Colony Club?',
      a: 'Since late 2024, homes have sold for about $250,000 to $625,000, around $350,000 at the middle. The monthly fee, about $1,340 to $1,460 on recent listings, covers the club and a home maintenance program for each home’s exterior. Confirm the current fee and what it includes on each listing.',
    },
    {
      q: 'How old are the homes in Indian River Colony Club?',
      a: 'Most were built from 1988 to 1990, in models like the Bangor, Raleigh, Montpelier and Hartford, about 1,350 to 3,250 square feet. A few newer homes were built in the 2000s and 2020s.',
    },
  ],

  baytree: [
    {
      q: 'Is Baytree a gated community?',
      a: 'Yes. Baytree is guard-gated, with a 24-hour staffed entrance, and has about 650 single-family homes in the Viera area of Melbourne, FL.',
    },
    {
      q: 'Is Baytree a golf community?',
      a: 'Yes. A championship golf course runs through the middle of Baytree, and many homes back up to a fairway, a lake or a preserve. The community also has a clubhouse, a pool and a fitness center.',
    },
    {
      q: 'What do homes in Baytree cost?',
      a: 'Since late 2024, Baytree homes have sold for about $300,000 to $1.2 million, around $700,000 at the middle. Most are pool homes of about 1,700 to 3,500 square feet built from 1994 to 2005, with a few larger custom estates.',
    },
    {
      q: 'What is the HOA fee in Baytree?',
      a: 'It depends on the section: a modest yearly master fee, and about $800 a quarter in some neighborhoods like Balmoral. Listings note no CDD fee. Confirm the fees on each listing.',
    },
    {
      q: 'What schools serve Baytree?',
      a: 'Homes are zoned for Quest Elementary, DeLaura Middle and Viera High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],

  // Montecito (2026-11-01): from its COMMUNITY_SEO facts.
  montecito: [
    {
      q: 'Is Montecito in Satellite Beach a gated community?',
      a: 'Yes. Montecito has a gated entrance with controlled access, and residents share a beach clubhouse with a fitness center, a community pool, a playground, lakes and walking paths.',
    },
    {
      q: 'How close is Montecito to the beach?',
      a: 'Very close. Montecito has its own beach path, so the Atlantic is a short walk from the neighborhood.',
    },
    {
      q: 'What types of homes are in Montecito?',
      a: 'Single-family homes of about 1,800 to 3,100 square feet, built from the mid-2000s, and townhomes of about 1,500 to nearly 3,000 square feet built through 2020. The townhomes are listed on the MLS as condos; this page shows both.',
    },
    {
      q: 'What are the HOA fees and schools in Montecito?',
      a: 'HOA fees run about $200 to $270 a quarter depending on the phase; confirm the fee and any CDD on each listing. Homes are zoned for Sea Park Elementary, DeLaura Middle and Satellite High School.',
    },
    {
      // 2026-12-11, per Ryan's Bing screenshots: Bing quotes the Montecito
      // CDD's own site (about 102 acres, established 2005).
      q: 'Does Montecito have a CDD?',
      a: 'Yes. Montecito is part of the Montecito Community Development District (CDD), a special district established in 2005 that covers about 102 acres and funds and maintains the community’s shared improvements and amenities. CDD assessments usually appear on the property tax bill, so check the amount on each listing along with the HOA fee.',
    },
  ],

  'tortoise-island': [
    {
      q: 'What kind of community is Tortoise Island in Satellite Beach, FL?',
      a: 'Tortoise Island is a 24-hour guard-gated, waterfront community in South Patrick Shores, with a Satellite Beach address, accessed through a single entry off Tortoise Drive near the Pineda Causeway. It’s built out across 357 homesites on about 210 acres, with homes dating mostly from the late 1970s to early 2000s, along deep-water canals and the Banana/Indian River.',
    },
    {
      q: 'Is Tortoise Island waterfront?',
      a: 'Yes — most homes have direct water access. Most Tortoise Island listings are riverfront or canal-front with private docks, offering boating access to the Banana River, Indian River Lagoon, and Intracoastal Waterway, and residents also get a free community boat ramp.',
    },
    {
      // Depths and "no bridge" from MLS listings, 2024-2026 (2026-12-27).
      q: 'Can you keep a large boat in Tortoise Island?',
      a: 'Often, depending on the lot. Many Tortoise Island homes have private docks and boat lifts, and recent MLS listings along the Grand Canal and nearby canals describe deep water, from about 17 to 20 feet on two of them, with no bridges between the dock and the Banana River. Those are sellers’ figures, and depth varies from canal to canal. Before you buy, have the depth at the dock checked at low water, look at the seawall and lift, and check bridge heights on the route you plan to take beyond the Banana River.',
    },
    {
      q: 'Is Tortoise Island gated?',
      a: 'Yes. Tortoise Island has a single entry with a 24-hour guard gate off Tortoise Drive, near the Pineda Causeway, which gives it a private, resort-like feel.',
    },
    {
      q: 'What kinds of homes are in Tortoise Island?',
      a: 'All single-family homes — no condos or vacant lots. Most were built between the late 1970s and early 2000s on homesites mostly between a quarter and just under half an acre, and run about 2,300–6,700 square feet, most of them on the water.',
    },
    {
      q: 'What amenities does Tortoise Island have?',
      a: 'The Tortoise Island Recreation Center offers a pool, fitness center, tennis and pickleball courts, and a clubhouse for events, plus walking paths and preserved native habitat for the community’s namesake gopher tortoises. A single guarded entry provides round-the-clock security.',
    },
    {
      q: 'What schools serve Tortoise Island?',
      a: 'Based on MLS listings, Tortoise Island homes are zoned for Sea Park Elementary, DeLaura Middle School, and Satellite High School. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Tortoise Island?',
      a: 'HOA fees are billed monthly and run $338–$570 based on current MLS listings, most commonly $355 to $380/month. Always confirm the exact fee on the specific listing you’re considering.',
    },
  ],

  'summer-lakes': [
    {
      q: 'What kind of community is Summer Lakes in Viera, FL?',
      a: 'Summer Lakes is a gated, lakefront community in northern Viera built around an approximately 80-acre central lake. Homes were built mainly in 2005–2007 on nearly acre-sized lots, connected by walking paths and a pedestrian trestle bridge across the lake.',
    },
    {
      q: 'Is Summer Lakes a new-construction community?',
      a: 'No — Summer Lakes is built out, with homes dating mainly from 2005–2007. Rather than new construction, buyers here are purchasing an established estate home on a mature, nearly acre-sized lot.',
    },
    {
      q: 'What amenities does Summer Lakes have?',
      a: 'A gated entrance, wide sidewalks and jogging paths, and a central lake used for kayaking, paddle boating, and sailing, crossed by a pedestrian trestle bridge. Many homesites include private docks. Summer Lakes is also close to The Avenue Viera and Duran Golf Club.',
    },
    // Added 2026-12-11 (per Ryan: Bing's AI called Summer Lakes
    // "guard-gated", quoting this site; it's gated with no security guard).
    {
      q: 'Does Summer Lakes have a guard gate?',
      a: 'No. Summer Lakes is a gated community, but there’s no security guard at the gate.',
    },
    {
      q: 'What schools serve Summer Lakes?',
      a: 'Based on current MLS listings, nearly all Summer Lakes homes are zoned for Manatee Elementary, with middle school split between Kennedy Middle School and Viera Middle School, with Viera High School unanimous. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Summer Lakes?',
      a: 'HOA fees are billed semi-annually and run $1,125–$1,175 per installment (roughly $2,250–$2,350/year) based on current MLS listings. Always confirm the exact fee on the specific listing you’re considering.',
    },
    // Added 2026-10-16 (per Ryan's keyword list; Ryan: Summer Lakes is
    // technically in Rockledge). "Summer Lakes Viera West",
    // "Summer Lakes Rockledge", "Summer Lakes in Viera").
    {
      q: 'Is Summer Lakes in Viera or Rockledge?',
      a: 'Summer Lakes is part of the Viera master-planned community in Brevard County, Florida, but it’s technically in Rockledge, FL — which is why it’s also called Summer Lakes Rockledge (or Summer Lakes Viera West). It’s minutes from The Avenue Viera, Duran Golf Club, and Viera Hospital.',
    },
    {
      q: 'How do I sell my house in Summer Lakes?',
      a: 'Ryan Pohl of Brevard Coastal Homes can prepare a free market analysis based on recent Summer Lakes sales, lot size, and lakefront exposure. Call or text Ryan at 321-350-7661, or request a home value on the Looking to Sell page.',
    },
  ],

  aquarina: [
    {
      q: 'What kind of community is Aquarina in Melbourne Beach, FL?',
      a: 'Aquarina is a gated, oceanfront-to-riverfront community on the barrier island north of Sebastian Inlet, within the Archie Carr National Wildlife Refuge. It’s built out as 18 distinct neighborhoods — oceanfront condos, riverfront homes, villas, and townhomes — centered on Aquarina Golf & Country Club.',
    },
    {
      q: 'Is Aquarina a golf community?',
      a: 'Yes — Aquarina Golf & Country Club is an 18-hole, par-62, Audubon Certified course that winds from the Atlantic dunes to the Indian River past 11 lakes. It’s open to both residents and the public, along with six clay tennis courts.',
    },
    {
      q: 'What amenities does Aquarina have?',
      a: 'A private Beach Club with direct ocean access, a fishing dock and boat launch on the river, a fitness center, a community center and library, and the on-site Aqua Bar & Grill restaurant, in addition to the golf course and tennis courts.',
    },
    {
      q: 'What schools serve Aquarina?',
      a: 'Aquarina sits within Melbourne Beach, where most addresses are zoned for Gemini Elementary, Hoover Middle School, and Melbourne High School. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'How much inventory is typically available in Aquarina?',
      a: 'Aquarina is largely built out, so active listings are limited at any given time and spread across its 18 neighborhoods. Set an alert on this page to hear about new Aquarina listings as soon as they hit the MLS.',
    },
    {
      q: 'Are there condos for sale in Aquarina?',
      a: 'Yes — Aquarina’s condo associations include Ocean Dunes Condominium at Aquarina Beach, The Marlin at Aquarina, Egret Trace, Tidewater, and The Hammock. Each has its own association dues on top of the Aquarina master fee, so compare the total HOA and what it covers on each listing.',
    },
    {
      q: 'How do I sell my house in Aquarina?',
      a: 'Ryan Pohl of Brevard Coastal Homes can prepare a free market analysis based on recent Aquarina sales in your neighborhood and waterfront exposure. Call or text Ryan at 321-350-7661, or request a home value on the Looking to Sell page.',
    },
  ],

  suntree: [
    {
      q: 'What kind of community is Suntree in Melbourne, FL?',
      a: 'Suntree is a large, established master-planned community built out mostly between the 1970s and 2000s along the North Wickham Road corridor between Melbourne and Viera. It has roughly 6,470 homes across dozens of named sub-neighborhoods, from golf-course estates to villas and condos.',
    },
    {
      q: 'Is Suntree a golf community?',
      a: 'Suntree Country Club has 36 holes of championship golf designed by Robert Trent Jones Jr. and Arnold Palmer, plus tennis and pickleball. Golf-course-adjacent homes are just one part of Suntree, though — the community also includes villas, condos, and non-golf single-family neighborhoods.',
    },
    {
      q: 'What schools serve Suntree?',
      a: 'Based on current MLS listings, most Suntree homes are zoned for Suntree Elementary (Quest and a few other elementary schools serve parts of the community), DeLaura Middle School and Viera High School. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Suntree?',
      a: 'Suntree has one master association plus a separate HOA for each sub-neighborhood, so fees vary by address — based on current MLS listings, most single-family homes pay about $240 to $2,800 a year (around $720 at the middle), and most condos and townhomes about $265 to $530 a month. Always confirm the exact fee on the listing you’re considering.',
    },
    {
      q: 'How old are homes in Suntree?',
      a: 'Suntree was built out mostly between the 1970s and 2000s, with a median year built around 1994 — older and more established than newer master-planned communities like Viera, with larger lots and mature trees.',
    },
  ],

  'harbor-island-beach-club': [
    {
      q: 'What kind of community is Harbor Island Beach Club?',
      a: 'Harbor Island Beach Club is a gated, 146-unit community on the barrier island just south of Melbourne Beach, between the Indian River and the Atlantic. It mixes 54 single-family homes, 4 oceanfront villas, and 88 riverfront and ocean-view condominiums, developed by Phoenix Park Development.',
    },
    {
      q: 'What’s the difference between the homes, villas, and condos in Harbor Island Beach Club?',
      a: 'The single-family homes are Lennar-built (most of them roughly 3,200–4,650 sq ft); the 4 oceanfront villas are custom units directly on the Atlantic; and the 88 condos are riverfront or ocean-view. ',
    },
    {
      q: 'What schools serve Harbor Island Beach Club?',
      a: 'Based on current MLS listings, every home and condo in Harbor Island Beach Club is zoned for Gemini Elementary, Hoover Middle School, and Melbourne High School — the same schools that serve Melbourne Beach proper. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Harbor Island Beach Club?',
      a: 'HOA fees vary by building and unit type, about $370/month on most single-family homes and about $575 to $1,010/month on most condos, based on 2026 MLS listings and sales. Some listings add a second fee. Always confirm the exact fee on the listing you’re considering.',
    },
    {
      q: 'Are nightly rentals allowed in Harbor Island Beach Club?',
      a: 'Yes. Harbor Island Beach Club is one of the few communities in the Melbourne Beach area that allows nightly rentals, which is why it is popular with investors and second-home buyers who want rental income. Rules are set by the association and can change, so confirm the current rental rules, and any county registration and tourist tax requirements, before you buy.',
    },
    {
      q: 'What amenities does Harbor Island Beach Club have?',
      a: 'Private beach access on the Atlantic, riverfront privileges on the Indian River, a resort-style pool and spa, shaded cabanas, and a private marina with 42 boat slips and direct Intracoastal Waterway access. The community is also golf-cart and pet friendly.',
    },
    {
      q: 'Are pets and golf carts allowed in Harbor Island Beach Club?',
      a: 'Yes. Harbor Island Beach Club is pet friendly and golf-cart friendly, so residents can get around the gated community, the beach club, and the marina by golf cart. Pets follow the association’s rules, and guests in rental homes follow the pet policy of the home they book.',
    },
  ],

  aripeka: [
    {
      q: 'What kind of community is Aripeka in Viera, FL?',
      a: 'Aripeka is a roughly 400-acre gated community on the south side of Viera, built on former hunting land and laid out to preserve its mature oak, palm, and pine trees. About 250 lots of varying sizes follow the natural terrain, giving it a wooded, old-Florida feel.',
    },
    // Added 2026-11-07 (per Ryan's AI Overview audit: "aripeka fl for sale"
    // returned the Gulf Coast town).
    {
      q: 'Is this Aripeka in Viera or the town of Aripeka on Florida’s Gulf Coast?',
      a: 'This is Aripeka in Viera: a gated, custom-home community in Brevard County on Florida’s east coast, with Melbourne, FL 32940 addresses. It’s not the small town of Aripeka on the Gulf Coast, in Hernando and Pasco counties north of Tampa, on the other side of the state, with very different homes and prices.',
    },
    {
      q: 'Who builds in Aripeka?',
      a: 'Aripeka is a custom-build community with four builders: CDS Builders, Joyal Homes, LifeStyle Homes, and Stanley Homes. ',
    },
    {
      q: 'Can I buy a vacant lot in Aripeka?',
      a: 'Yes — Aripeka includes both completed custom homes and available vacant homesites. Lots are generally a quarter-acre to half an acre, ready to build with one of the community’s four builders.',
    },
    {
      q: 'What schools serve Aripeka?',
      a: 'Based on current MLS listings, Aripeka homes are zoned for Viera Elementary and Viera High School, with middle school most commonly DeLaura Middle School (Viera Middle School is listed for some homes). Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Aripeka?',
      a: 'HOA fees run about $1,500 to $2,300 a year (roughly $125 to $190 a month) on 2026 MLS listings and sales, and some listings add a second fee of $260 a year. Always confirm the exact fee on the listing you’re considering.',
    },
    // Added 2026-12-11 (per Ryan's Bing screenshots: Bing's AI quoted
    // Viera.com for model hours). Hours and pets confirmed by Ryan.
    {
      q: 'What are the Aripeka model home hours?',
      a: 'Hours vary by builder: LifeStyle Homes (1746 Gracewood Drive) and Joyal Homes (1756 Gracewood Drive) are open Monday through Saturday 10 AM to 5 PM and Sunday noon to 5 PM; CDS Builders (1726 Gracewood Drive) is open Monday through Saturday 10 AM to 6 PM and Sunday noon to 6 PM; and Stanley Homes (8350 Waxwing Circle) is open Monday through Saturday 10:30 AM to 5 PM and Sunday noon to 4 PM. Contact Ryan before you visit and he’ll go with you.',
    },
    {
      q: 'Are pets allowed in Aripeka?',
      a: 'Yes. Dogs and cats are allowed in Aripeka. As in any HOA community, check the association’s current rules for the home you’re considering.',
    },
  ],

  adelaide: [
    // 2026-11-10 (per Ryan's AI screenshot: "how many lots are there in
    // adelaide viera?" was answered from the developer's site).
    {
      q: 'How many homesites are in Adelaide?',
      a: 'Adelaide is planned for 173 homesites across five sections: The Reserve (18 homes behind private double gates), The Park (24 homesites), The Lakes (larger homesites around 120-acre Lake Adelaide), The Preserve (homesites along a 25-acre water-to-wetlands preserve) and The Ranch (also called Ranch View), the final phase, now selling. Homesites run from about a quarter acre near the front of the community to over an acre and a half. Most are sold through the builders rather than listed on the MLS, so ask Ryan which homesites are available now.',
    },
    {
      q: 'What kind of community is Adelaide in Viera, FL?',
      a: 'Adelaide is a 460-acre, staffed-gate community of fully custom single-family homes in northern Viera, built around Lake Adelaide and a 25-acre water-to-wetlands preserve. It’s split into five sections — The Reserve, The Preserve, The Lakes, The Park, and The Ranch (the final phase) — with homesites from about a quarter acre near the front of the community to over an acre.',
    },
    {
      q: 'Who builds in Adelaide?',
      a: 'Adelaide is custom-build only, with no production-builder tract. AR Homes (Rosewood Homes, Inc.), Christopher Burton Luxury Homes, and Elan Builders are the community’s recognized builders.',
    },
    {
      q: 'What schools serve Adelaide?',
      a: 'Based on current MLS listings, most Adelaide homes are zoned for Manatee Elementary and Viera High School, with middle school split between Kennedy Middle School and Viera Middle School by address. Confirm current boundaries with Brevard Public Schools before buying based on a specific school.',
    },
    {
      q: 'What is the HOA fee in Adelaide?',
      a: 'HOA fees run around $1,225 per quarter (about $408 a month, or roughly $4,900/year) based on current MLS listings, fairly consistent across Adelaide’s sections. Always confirm the exact fee on the listing you’re considering.',
    },
    {
      q: 'What amenities does Adelaide have?',
      a: 'A staffed guard gate, Tea Tree Park (a private 5-acre residents’ park), a 120-acre central lake with a dock and boardwalk for paddle sports, tennis courts, a basketball half-court, jogging trails, a community pavilion, and a playground — plus water or preserve views on most homesites, since over a third of the community is set aside as water or wetlands.',
    },
    // Added 2026-12-11 (per Ryan's Bing screenshots: Bing's AI quoted BEX
    // Realty for pets and Zillow for lot sizes). Pets confirmed by Ryan.
    {
      q: 'Are pets allowed in Adelaide?',
      a: 'Yes. Dogs and cats are allowed in Adelaide. As in any HOA community, check the association’s current rules for the home you’re considering.',
    },
    {
      q: 'How big are the lots in Adelaide?',
      a: 'Most Adelaide homesites are half an acre to over an acre, many with water views. The Park’s 24 homesites near the front are smaller, about a quarter to a third of an acre, and The Lakes has oversized homesites on or next to Lake Adelaide.',
    },
    // Added 2026-10-07 (per Ryan) to match how buyers search: "Adelaide in
    // Viera", "Adelaide Viera FL", model home tours.
    {
      q: 'Where is Adelaide in Viera, FL?',
      a: 'Adelaide is in northern Viera in Brevard County, Florida, with Rockledge, FL 32955 addresses, built around Lake Adelaide and a 25-acre water-to-wetlands preserve. It’s part of the Viera master-planned community, close to Viera’s shopping, dining, schools, and I-95.',
    },
    {
      // Hours added 2026-11-29 (per Ryan: Google's AI Overview quotes them
      // from AR Homes and Viera.com). Builder reps' names and phones left out.
      q: 'What are the Adelaide model home hours?',
      a: 'The Adelaide model homes are open Monday through Saturday from 10 AM to 5 PM and Sunday from noon to 5 PM: AR Homes’ (Rosewood Homes) Lumina model at 3639 Lake Adelaide Place and Christopher Burton Luxury Homes’ model at 3717 Upper Floridian Way. Elan Builders doesn’t have an open model right now. Hours can change on holidays, so contact Ryan Pohl before you visit — he’ll confirm the hours, set up private tours with each builder and go with you, at no cost to you.',
    },
    {
      q: 'Can I tour the model homes in Adelaide?',
      a: 'Yes. AR Homes (Rosewood Homes) shows its Lumina model at 3639 Lake Adelaide Place (the home has sold but is still its model), and Christopher Burton Luxury Homes shows its model at 3717 Upper Floridian Way, featured in the 2026 Parade of Homes. Elan Builders doesn’t have an open model right now, but Ryan can connect you with its team. Register with your own agent before your first visit so you keep independent representation — Ryan Pohl can schedule model tours with each builder.',
    },
    // Added 2026-10-16 (per Ryan's keyword list: "Adelaide Viera West",
    // "Adelaide Rockledge", "sell my house Adelaide").
    {
      q: 'Is Adelaide in Viera West or Rockledge?',
      a: 'Adelaide is part of the Viera master-planned community, on the Viera West side west of I-95. Its homes are listed on the MLS with a Rockledge, FL city address, which is why it’s sometimes called Adelaide Rockledge — it’s the same gated community.',
    },
    {
      q: 'How do I sell my house in Adelaide?',
      a: 'Ryan Pohl of Brevard Coastal Homes can prepare a free market analysis based on recent Adelaide sales and how your home compares with new custom builds in the community. Call or text Ryan at 321-350-7661, or request a home value on the Looking to Sell page.',
    },
  ],

  // Written Q&A for pages that only had live answers (2026-11-05, per Ryan:
  // Google's AI answers quote Q&A). Built only from each page's own About
  // text (COMMUNITY_SEO / landing page content), already approved — no new
  // claims. HOA questions are left out where the live MLS-based HOA answer
  // covers it.
  'beach-woods': [
    {
      q: 'What kind of community is Beach Woods?',
      a: 'Beach Woods is a gated community in Melbourne Beach that stretches from the Indian River Lagoon to the Atlantic Ocean, with townhomes, villas, quads, single-family residences, beachfront units, and a six-story riverside condominium.',
    },
    {
      q: 'Why are Beach Woods homes listed as condos?',
      a: 'Beach Woods was built out in numbered phases, and its homes are listed in the MLS as condos across several subdivision names. This page gathers every Beach Woods listing in one place.',
    },
    {
      q: 'What does a Beach Woods community fee cover?',
      a: 'Each home carries a community association fee covering exterior maintenance, insurance, and shared amenities. Confirm the fee, what it covers, and the flood zone on each listing.',
    },
    {
      q: 'What schools serve Beach Woods?',
      a: 'Most Melbourne Beach addresses, including Beach Woods, are zoned for Gemini Elementary, Hoover Middle, and Melbourne High School. Confirm school zoning on each listing.',
    },
  ],
  'crystal-lakes': [
    {
      q: 'Where is Crystal Lakes in Melbourne Beach?',
      a: 'Crystal Lakes is just west of the 5000 block of South Highway A1A in Melbourne Beach, reaching from Palm Drive to the Indian River between Spoonbill Lane and Atlantic Drive, with streets like Riggs Avenue, Ross Avenue, and Lakeview Drive.',
    },
    {
      q: 'Does Crystal Lakes have waterfront homes?',
      a: 'Yes. Quiet cul-de-sacs mix dry lots with deepwater canalfront and riverfront homes that lead out to the Indian River. Homes are custom single-family residences of about 1,500 to 4,000 square feet on lots of roughly a quarter to a third of an acre.',
    },
    {
      q: 'Does Crystal Lakes have beach access?',
      a: 'Yes. Deeded and public beach access, with parking, is right across A1A from Atlantic Drive — a short walk or golf-cart ride from most homes.',
    },
    {
      q: 'Is there an HOA in Crystal Lakes?',
      a: 'Yes, and the fee is very low, around $50 a year. Most homes use private wells and septic systems, so ask for well, septic, and seawall or dock inspections on any purchase.',
    },
    {
      q: 'What schools serve Crystal Lakes?',
      a: 'Homes are commonly zoned for Gemini Elementary, Hoover Middle, and Melbourne High School. Confirm school zoning and the flood zone on each listing.',
    },
  ],
  'floridana-beach': [
    {
      q: 'What is Floridana Beach like?',
      a: 'Floridana Beach is a quiet, mostly residential community along South Highway A1A in Melbourne Beach, running from the Atlantic Ocean to the Indian River Lagoon. It has a mellow, old Florida surf-town feel: no high-rises, no commercial strip, and uncrowded beaches.',
    },
    {
      q: 'Does Floridana Beach have beach access?',
      a: 'Yes. The Floridana Beach Civic Association maintains deeded private beach accesses, plus a community park and clubhouse for residents and members. Dogs aren’t allowed on the beach.',
    },
    {
      q: 'What kinds of homes are in Floridana Beach?',
      a: 'Mostly single-family homes, from 1950s and 1970s beach cottages and ranch homes to new construction, on streets like Floridana Avenue, Angeles Road, Matanzas Road, Margarita Road, and Estrella Road, plus oceanfront homes right on A1A.',
    },
    {
      q: 'Is there an HOA in Floridana Beach?',
      a: 'There’s no traditional HOA; the Floridana Beach Civic Association maintains the beach accesses, park, and clubhouse. Confirm any civic association dues, the flood zone, and school zoning on each listing.',
    },
  ],
  'island-shores': [
    {
      q: 'Where is Island Shores in Melbourne Beach?',
      a: 'Island Shores of Melbourne Beach is between US 192 and Ocean Avenue, in the area locals call SOFA (south of Fifth Avenue), on streets such as Banyan Way, Hibiscus Trail, Magnolia Avenue, Oak Street and Shannon Avenue. It is a few blocks from the beach and about 1.4 miles from the Publix in Indialantic.',
    },
    {
      q: 'How much do homes cost in Island Shores?',
      a: 'Over the past two years, 19 Island Shores homes sold from about $516,000 to $1.79 million, with a median around $800,000. Original 1950s–1970s pool homes sell at the lower end, and remodeled and new homes at the top. The box at the top of this page shows current listings and the past 12 months of sales, live from the MLS.',
    },
    {
      q: 'Does Island Shores have an HOA?',
      a: 'Most Island Shores homes have no mandatory HOA. Some streets share a deeded private beach access with about 20 homes and small voluntary dues. Confirm on each listing.',
    },
    {
      q: 'What schools serve Island Shores?',
      a: 'Homes are zoned for Gemini Elementary, Hoover Middle and Melbourne High School. Confirm zoning with Brevard Public Schools for a specific address.',
    },
  ],
  'indian-landing': [
    {
      q: 'What kind of community is Indian Landing?',
      a: 'Indian Landing is a gated community in South Melbourne Beach that runs from the Atlantic Ocean to the Indian River, with oceanfront, riverfront, canalfront, and lakefront single-family homes, plus townhomes with docks.',
    },
    {
      q: 'What amenities does Indian Landing have?',
      a: 'Residents have deeded beach access, a community fishing pier on the river, a boat ramp with boat storage, a clubhouse, and a community pool.',
    },
    {
      q: 'Are short-term rentals allowed in Indian Landing?',
      a: 'No. Indian Landing’s deed restrictions rule out short-term rentals. Confirm the current rental rules on each listing.',
    },
  ],
  'melbourne-shores': [
    {
      q: 'Where is Melbourne Shores?',
      a: 'Melbourne Shores is an ocean-to-river neighborhood on South Highway A1A, about 8 miles south of downtown Melbourne Beach, just south of Indian Mound Drive. Its streets are named for shorebirds: Heron, Ibis, Flamingo, Cardinal, and Pelican Drives.',
    },
    {
      q: 'Does Melbourne Shores have beach and river access?',
      a: 'Yes. The voluntary Melbourne Shores Property Owners Association maintains an ocean park with deeded beach access, parking, and a picnic area, and a river park with a fishing pier, boat launch ramp, small boat and kayak storage, and a playground.',
    },
    {
      q: 'Is there an HOA in Melbourne Shores?',
      a: 'The property owners association is voluntary. Confirm any dues, the flood zone, and school zoning on each listing.',
    },
    {
      q: 'What kinds of homes are in Melbourne Shores?',
      a: 'Mostly single-family homes, plus some townhomes, built from the late 1950s to new construction, with an old Florida coastal feel.',
    },
  ],
  'sonoma-at-viera': [
    {
      q: 'What kind of community is Sonoma at Viera?',
      a: 'Sonoma at Viera is a gated community of 384 homesites in the northern part of Viera West, just south of Summer Lakes. Homes were built by Lennar and Burgoon-Berger, and many look out over the community’s lakes. Many carry a Rockledge mailing address.',
    },
    {
      q: 'How big are homes in Sonoma at Viera?',
      a: 'Homes range from about 1,500 to 3,600 square feet with three to five bedrooms and two- or three-car garages, on lots from roughly a quarter to nearly half an acre.',
    },
    {
      q: 'What amenities does Sonoma at Viera have?',
      a: 'Sonoma’s recreation park has tennis, pickleball, and basketball courts, a playground, a sand volleyball court, a fishing dock, and a reservable pavilion. Publix is right across the street, and The Avenue Viera, Viera Hospital, and Duran Golf Club are a short drive away.',
    },
    {
      q: 'What schools serve Sonoma at Viera?',
      a: 'Sonoma homes sold or listed on the MLS since late 2024 are zoned for Manatee Elementary and Viera High School, with middle school mostly Kennedy and some Viera Middle. Confirm with Brevard Public Schools for the specific address.',
    },
  ],
  'strom-park': [
    {
      q: 'What kind of community is Strom Park?',
      a: 'Strom Park is a family-oriented neighborhood of about 343 single-family homes in Viera West, built mostly between 2014 and 2017 by Viera Builders, off Lake Andrew Drive.',
    },
    {
      q: 'How big are homes in Strom Park?',
      a: 'Homes range from roughly 1,800 to more than 3,200 square feet, most with two- or three-car garages and open floor plans. Many lots back up to a lake or preserve, and pedestrian-only trails wind through the neighborhood.',
    },
    {
      q: 'Is there a CDD fee in Strom Park?',
      a: 'Like most of Viera West, homes carry an HOA fee and often a community development district (CDD) fee. Confirm both, and the flood zone, on each listing.',
    },
    {
      q: 'What schools serve Strom Park?',
      a: 'Strom Park homes sold or listed on the MLS since late 2024 are nearly all zoned for Quest Elementary and Viera High School, with middle school split between DeLaura and Viera Middle. Confirm with Brevard Public Schools for the specific address.',
    },
  ],
  'sunnyland-beach': [
    {
      q: 'Where is Sunnyland Beach?',
      a: 'Sunnyland Beach is a quiet, low-density neighborhood on the 7300 block of South Highway A1A in South Melbourne Beach, entered off Beverly Court. It runs from the Atlantic Ocean to the Indian River.',
    },
    {
      q: 'Is Sunnyland Beach good for boating?',
      a: 'Yes. Canals give many homes their own docks and a short boat run to Sebastian Inlet. Homes are mostly canalfront, riverfront, and oceanfront single-family homes.',
    },
    {
      q: 'Is there an HOA in Sunnyland Beach?',
      a: 'The Property Owners Association is voluntary and keeps annual dues minimal. Residents have private deeded beach access.',
    },
    {
      q: 'What about water and sewer in Sunnyland Beach?',
      a: 'Water comes from the community-run South Brevard Water Co-Op’s reverse-osmosis system, and homes are on private septic tanks, so ask for the septic inspection and water co-op details on any purchase.',
    },
  ],
  'turtle-bay': [
    {
      q: 'What kind of community is Turtle Bay?',
      a: 'Turtle Bay is a small gated community about 3 miles south of the Driftwood shopping center in South Melbourne Beach, with homes along Loggerhead Drive and Terrapin Court around a central lake, between South A1A and the Indian River.',
    },
    {
      q: 'Does Turtle Bay have beach access?',
      a: 'Yes. Residents share a private beachfront cabana across A1A with bathrooms, a shower, a locker room with assigned lockers, and a grilling area, plus a riverfront dock and two tennis courts.',
    },
    {
      q: 'How big are homes in Turtle Bay?',
      a: 'Homes were built from the early 1990s to the 2010s, and recent sales ranged from about 2,650 to 4,750 square feet, on lots from a quarter acre to a little over half an acre. Some larger homes sit directly on the river. Listings are few and far between.',
    },
  ],
  'viera-builders-communities-viera-west': [
    {
      q: 'Which Viera Builders communities are in Viera West?',
      // The six communities on this page (2026-12-01, per Ryan).
      a: 'Six: Laurasia (gated, Mediterranean-style homes), Reeling Park (Spanish Colonial courtyard homes), Crossmolina (homesites sold out, a few finished homes left), Farallon Fields (single-family homes, with a gated section), Atlin Cove (Viera Builders’ newest community, now selling Phase I) and Avalonia (sold out, so homes there are resales). Each has its own page on this site.',
    },
  ],
};

// --- Viera West geographic override (2026-09-24, per Ryan) -----------------
//
// While building Viera West's Area Guide, its city listings pages
// (app/[citySlug]/[propertySlug]/page.js) turned out to be showing 0
// results — the same class of bug as Suntree and South Merritt Island
// earlier this session, just not yet noticed since Viera West's Area
// Guide didn't exist to surface it. A live data pull traced the cause:
// every Adelaide (a Viera West neighborhood) listing's MLS `city` field
// actually reads "Rockledge", never "Viera West" — so `city=viera-west`
// was never going to match anything, regardless of how much real
// inventory exists there.
//
// Ryan defined the fix geographically, the same way he defined South
// Merritt Island: "Everything west of interstate 95 is viera west...
// Interstate 95 is the cutoff" (sent with a marked-up map screenshot,
// later corroborated by homes.com's own Viera West neighborhood boundary
// map, whose polygon also runs along I-95 on the east side). Longitude
// bounding (see the backend's lngMax/lngMin in listings.controller.js)
// handles the east/west cutoff the same way SOUTH_MERRITT_ISLAND_LAT_MAX
// handles a north/south one.
//
// Threshold calibration (2026-09-24): Adelaide's own listings (confirmed
// west of I-95 by Ryan) range up to longitude -80.7427; Ashwood Lakes/
// Admiralty Lakes (Suntree-area listings confirmed EAST of I-95 per
// Ryan's prior "not west of I-95" instruction, at almost the same
// latitude — see SUNTREE_SUBDIVISION_PATTERNS's comment) start at
// -80.735966. -80.74 sits cleanly between the two, corroborated from both
// sides independently. latMin/latMax bound the north-south extent of the
// broader Viera area so this stays a "west of I-95, in Viera" filter
// rather than reaching into unrelated parts of the county that happen to
// sit at the same longitude.
export const VIERA_WEST_LAT_MIN = 28.15;
export const VIERA_WEST_LAT_MAX = 28.33;
export const VIERA_WEST_LNG_MAX = -80.74;

// Viera (2026-09-24, per Ryan: "Lets do Viera then instead of viera east.
// Also there will be plenty of listings that overlap Viera & Viera west
// which is fine.") — the backend city row this powers was just renamed
// back from "Viera East" to "Viera" (see the backend's migrations.js
// renameVieraBackFromEast), but the plain `city: 'viera'` filter has the
// exact same root-cause bug VIERA_WEST_LAT_MIN etc. fixed above: a live
// pull showed Viera's own listings carry MLS `city` values of "Melbourne"
// or "Rockledge", never "Viera" — so this needed the same geographic
// treatment, not just the rename.
//
// Unlike Viera West, Ryan didn't give an exact boundary for this side
// beyond the implicit complement of "west of I-95 is Viera West" — and he
// explicitly said overlap with Viera West's own listings is fine, so this
// doesn't need to be a razor-precise mirror of VIERA_WEST_LNG_MAX. It's
// calibrated instead from real listing data to keep the net roughly
// centered on the actual Viera master-planned community and out of
// clearly-unrelated areas that happen to share the same lat/lng band:
//   - lngMin -80.74 starts at the same I-95 threshold Viera West's own
//     lngMax uses (see above) — the deliberate overlap Ryan said was fine.
//   - lngMax -80.66 comes from the real longitude range of listings whose
//     address is actually zip 32940 (Viera's own postal zip) in a live
//     pull: -80.739 to -80.660. Without this cap, the query reaches clean
//     past Viera into the barrier islands (Satellite Beach, Cocoa Beach,
//     Indian Harbour Beach all showed up past roughly -80.62).
//   - latMin 28.19 / latMax 28.27 tightens VIERA_WEST_LAT_MIN/MAX's wider
//     28.15-28.33 band specifically to exclude two other real, unrelated
//     areas that overlap it in longitude: West Melbourne/Eau Gallie
//     subdivisions (Lake Crest, Greystone, Pebble Creek, Monaco Estates,
//     etc. — all zip 32934/32935, clustered at lat 28.151-28.186, just
//     south of Viera's own 32940 listings, which start at 28.186) and
//     South Merritt Island (Bridgewater, Hidden Creek, Marsh Harbor, etc.
//     — zip 32952, clustered at lat 28.273-28.324, just north of Viera's
//     32940 listings, which top out at 28.264). Both sit close enough in
//     latitude to Viera's own range that the wider Viera West band would
//     have pulled them in; tightening to 28.19-28.27 excludes them while
//     still keeping every 32940-zip listing found in the sample.
export const VIERA_LAT_MIN = 28.19;
export const VIERA_LAT_MAX = 28.27;
export const VIERA_LNG_MIN = -80.74;
export const VIERA_LNG_MAX = -80.66;

// Every city's listings pages default to a plain `{ city: slug }` filter
// — Viera and Viera West are the two exceptions, needed because neither
// city's real MLS `city` field ever actually says "Viera" or "Viera West"
// (see both constants' comments above). Used by both
// app/[citySlug]/page.js (the combined "Listings" page) and
// app/[citySlug]/[propertySlug]/page.js (Homes/Condos/Land/Oceanfront),
// including that file's buildListingCountPrefix, plus
// app/[citySlug]/area-guide/page.js's own live Market Snapshot — all four
// call sites previously queried `city: citySlug` unconditionally and got
// ~0 results back for both cities as a result.
//
// 2026-10-04 (per Ryan: non-Viera West homes on /viera-west, "Interstate 95
// is the east boundary"): Viera West now filters on Space Coast MLS's own
// area "217 - Viera West of I 95" instead of a lat/lng box — I-95 runs on a
// diagonal, so no rectangle could follow it (MLS area 217's homes reach
// longitude -80.715, well east of the old -80.74 cutoff). Viera keeps its
// box but leaves out area 217 so the two pages don't overlap.
export const VIERA_WEST_MLS_AREA = '217 - Viera West of I 95';

// Aripeka listing filter (2026-10-07): the MLS spells some of its listings
// "ARIPEKA  AT VIERA PHASE 1" (capitals, double space), which the backend's
// exact-name neighborhood link misses, so match any subdivision containing
// "Aripeka" instead (the name is unique in Brevard's MLS).
export const ARIPEKA_LISTINGS_FILTER = { subdivisionLike: 'Aripeka' };

export function cityListingsQueryParams(citySlug) {
  if (citySlug === 'viera-west') {
    return { mlsArea: VIERA_WEST_MLS_AREA };
  }
  if (citySlug === 'viera') {
    return {
      latMin: VIERA_LAT_MIN,
      latMax: VIERA_LAT_MAX,
      lngMin: VIERA_LNG_MIN,
      lngMax: VIERA_LNG_MAX,
      excludeMlsArea: VIERA_WEST_MLS_AREA,
      // The box's east edge reaches the south tip of Merritt Island across
      // the Indian River (2026-10-15, per Ryan: 5140 Del Sol Drive showed
      // on /viera/homes-for-sale).
      excludeCity: 'merritt-island',
    };
  }
  if (citySlug === 'melbourne-beach') {
    // Mobile home and RV-resort parks left off every Melbourne Beach page
    // (2026-10-27, per Ryan: harder to buy than regular homes, and he
    // doesn't work with them) — listings, counts, Recently Sold, alerts.
    return { city: citySlug, excludeSubdivisionLike: MELBOURNE_BEACH_MOBILE_HOME_PARKS };
  }
  return { city: citySlug };
}

// MLS subdivision names (matched anywhere in the name) of Melbourne Beach's
// mobile home / RV-resort parks — see cityListingsQueryParams.
export const MELBOURNE_BEACH_MOBILE_HOME_PARKS = 'Outdoor Resorts,A1A Condo Park,Leisure Living';

// SEO audit fix (2026-09-24, per Ryan: "Lets do this next", pasting the
// audit doc's "Strategic (this quarter)" row — "Wire the backend's
// existing ItemList schema into city/neighborhood listing pages... GET
// /api/seo/listing-collection already builds this... but nothing in the
// frontend calls it — those pages only carry BreadcrumbList today").
// ItemList structured data tells Google "this is a real results page
// listing N items" (can surface as a rich-result carousel), layered on
// top of the BreadcrumbList every city/neighborhood page already gets
// from getCitySeo/getNeighborhoodSeo/getOceanfrontSeo's jsonLd.
//
// The backend endpoint this audit row names (confirmed live: GET
// /api/seo/listing-collection?entityType=city|neighborhood&slug=...)
// works for a plain city page, but isn't used here — it re-queries
// listings from scratch by `city_id`/`neighborhood_id` with no
// page/sort/filter awareness, which has three problems every call site
// below already has to work around some other way:
//  1. `neighborhood_id` is known incomplete for several neighborhoods
//     (Tortoise Island, Summer Lakes, Lansing Island, Aquarina, Suntree —
//     see each *_SUBDIVISION_NAMES constant above), which filter by
//     `subdivision` text match instead. Calling the backend endpoint with
//     entityType=neighborhood for these would silently reintroduce the
//     exact "0 active listings" bug already found and fixed once in this
//     project's Area Guide Market Snapshot (see getListingsFilterParams's
//     comment in app/neighborhoods/[slug]/area-guide/page.js).
//  2. The 6 Viera Builders Communities sub-communities, Beach Woods, and
//     South Merritt Island aren't real `neighborhoods`/`cities` table
//     rows at all (see VIERA_BUILDERS_SUB_COMMUNITIES/
//     BEACH_WOODS_SUBDIVISION_NAMES's own comments) — the backend
//     endpoint 404s for every one of them.
//  3. It ignores pagination/sort/price-beds-baths filtering entirely
//     (always the same first-50-by-insertion-order slice), so it
//     wouldn't necessarily match what a visitor filtering the grid, or
//     viewing page 2, actually sees.
//
// Built here instead, directly from whatever `listings` array a page has
// already fetched with its own correct listingsFilterParams/
// cityListingsQueryParams — this guarantees the ItemList always matches
// what's actually rendered, which is also what Google's structured data
// guidelines require (markup must describe visible content), rather than
// adding a second, separately-filtered fetch that can silently drift from
// it. `total` (not listings.length) is used for numberOfItems per
// schema.org's ItemList spec — the true count across every page, not just
// how many ListItem entries this one page/request includes.
const SITE_URL = 'https://brevardcoastalhomes.com';
export function buildItemListSchema({ pageTitle, path, listings, total, pageStart = 1 }) {
  if (!listings || !listings.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: pageTitle,
    url: `${SITE_URL}${path}`,
    numberOfItems: typeof total === 'number' ? total : listings.length,
    itemListElement: listings.map((listing, i) => ({
      '@type': 'ListItem',
      position: pageStart + i,
      url: `${SITE_URL}/listings/${listing.id}`,
      name: listing.address,
    })),
  };
}

// Community + agent structured data for COMMUNITY_SEO pages (2026-10-03,
// per Ryan). A `Place` entity for the community itself (so search engines
// and AI tools tie the name to Viera, FL rather than another place with the
// same name) and a `RealEstateAgent` naming it as an area served. Tied to
// the entry's `area` (default Viera). geo is
// included only when the backend's neighborhood row has coordinates, and
// postalCode only where confirmed — never guessed.
export function buildCommunitySchema(slug, { latitude, longitude } = {}, community = COMMUNITY_SEO[slug]) {
  if (!community) return [];
  const pageUrl = `${SITE_URL}/neighborhoods/${slug}`;
  const place = {
    '@context': 'https://schema.org',
    '@type': 'Place',
    '@id': `${pageUrl}#community`,
    name: community.name,
    alternateName: `${community.name} ${community.area || 'Viera'}`,
    description: community.placeDescription,
    url: pageUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: community.area || 'Viera',
      addressRegion: 'FL',
      ...(community.postalCode ? { postalCode: community.postalCode } : {}),
      addressCountry: 'US',
    },
    containedInPlace: {
      '@type': 'Place',
      name: `${community.area || 'Viera'}, FL`,
      // No area page for Cocoa (areaPath: null).
      ...(community.areaPath !== null ? { url: `${SITE_URL}${community.areaPath || '/viera'}` } : {}),
    },
    ...(latitude != null && longitude != null
      ? { geo: { '@type': 'GeoCoordinates', latitude, longitude } }
      : {}),
  };
  const agent = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: AGENT_INFO.businessName,
    url: SITE_URL,
    ...(AGENT_INFO.phone ? { telephone: AGENT_INFO.phone } : {}),
    ...agentSchemaFields(SITE_URL),
    areaServed: [
      { '@id': `${pageUrl}#community` },
      { '@type': 'Place', name: `${community.area || 'Viera'}, FL` },
      { '@type': 'AdministrativeArea', name: 'Brevard County, FL' },
    ],
  };
  return [place, agent];
}

// City page SEO (2026-10-03, per Ryan: "any suggestions for all of the
// melbourne beach pages?" → "yes do all 6"). Per-page title/description/
// keywords, an optional H1, a page-specific intro sentence that replaces
// the generic "Discover {type} for sale in {city}…" paragraph every city
// page shares (Google treats identical boilerplate across ~70 pages as
// filler), and an "About" section below the listings. Keys are the city
// slug, then `listings` for /{city} or the property slug for
// /{city}/{propertySlug}. Facts come from CITY_AREA_GUIDE_CONTENT /
// CITY_LISTINGS_FAQ for the city.
//
// Melbourne Beach: the MLS "Melbourne Beach" address covers the 1.4-square-
// mile town plus the unincorporated beachside communities south along A1A
// to Sebastian Inlet (Aquarina, Harbor Island Beach Club), so the copy
// says so. It also separates Melbourne Beach from mainland Melbourne
// across the lagoon, which search engines and AI tools often conflate.
export const CITY_PAGE_SEO = {
  'melbourne-beach': {
    name: 'Melbourne Beach',
    placeDescription:
      'Melbourne Beach is a low-rise barrier island town in Brevard County, Florida, between the Indian River Lagoon and the Atlantic Ocean, separate from mainland Melbourne and near Sebastian Inlet.',
    relatedLinks: [
      { href: '/melbourne-beach', label: 'All Melbourne Beach real estate' },
      { href: '/melbourne-beach/homes-for-sale', label: 'Homes for sale' },
      { href: '/melbourne-beach/condos-for-sale', label: 'Condos for sale' },
      { href: '/melbourne-beach/land-for-sale', label: 'Lots & land for sale' },
      { href: '/melbourne-beach/oceanfront-homes-for-sale', label: 'Oceanfront homes' },
      { href: '/melbourne-beach/oceanfront-condos-for-sale', label: 'Oceanfront condos' },
      { href: '/melbourne-beach/oceanfront-listings', label: 'All oceanfront listings' },
      { href: '/melbourne-beach/riverfront-listings', label: 'Riverfront listings' },
      { href: '/neighborhoods/aquarina', label: 'Aquarina' },
      { href: '/neighborhoods/harbor-island-beach-club', label: 'Harbor Island Beach Club' },
      { href: '/neighborhoods/beach-woods', label: 'Beach Woods' },
      { href: '/melbourne-beach/area-guide', label: 'Melbourne Beach Area Guide' },
    ],
    pages: {
      listings: {
        // Title and keywords updated 2026-10-15 (per Ryan's Melbourne Beach
        // keyword list: "Melbourne Beach FL real estate", "Melbourne Beach
        // for sale", "Melbourne Beach luxury real estate", ...).
        title: 'Melbourne Beach FL Real Estate | Homes, Condos & Land',
        description:
          'Melbourne Beach real estate in one place — homes, condos, and land for sale on the barrier island between the Indian River and Atlantic, near Sebastian Inlet.',
        keywords: ['Melbourne Beach real estate', 'Melbourne Beach FL real estate', 'Melbourne Beach Florida real estate', 'Melbourne Beach for sale', 'Melbourne Beach luxury real estate', 'Melbourne Beach homes for sale', 'Melbourne Beach condos for sale', 'Melbourne Beach land for sale', 'realtors Melbourne Beach', 'real estate agents Melbourne Beach'],
        h1: 'Melbourne Beach, FL Real Estate — Homes, Condos & Land for Sale',
        intro:
          'Browse every Melbourne Beach home, condo, and lot for sale in one place. Melbourne Beach is a quiet barrier island town between the Indian River Lagoon and the Atlantic Ocean — separate from mainland Melbourne across the lagoon — with no high-rises and easy access to Sebastian Inlet.',
        aboutHeading: 'About Melbourne Beach Real Estate',
        about: [
          'Melbourne Beach real estate covers the 1.4-square-mile town itself — incorporated in 1923, with a 28-foot height limit on homes — plus the beachside communities that share its Melbourne Beach address south along A1A to Sebastian Inlet, including Aquarina, Harbor Island Beach Club, and Beach Woods. Most of it is single-family homes and low-rise condo buildings, on the ocean, on the river, and in between.',
          'It’s popular with retirees and second-home buyers drawn to a slower pace than Cocoa Beach or Satellite Beach. Most addresses are zoned for Gemini Elementary, Hoover Middle, and Melbourne High School, and much of the island falls in FEMA coastal flood zones (AE/VE near the water), so check the flood zone and insurance on any property you’re considering.',
        ],
        agentNoun: 'real estate',
      },
      // Search Console (2026-10-11, per Ryan): "melbourne beach homes for
      // sale" averaged position ~15 (page 2), the most-seen search the site
      // could realistically win. Title leads with the "Melbourne Beach FL"
      // wording people search; the description starts with the live count
      // (liveCount); `areas` adds a where-to-buy section with links.
      'homes-for-sale': {
        title: 'Melbourne Beach FL Homes for Sale | Oceanfront & Riverfront',
        description:
          'Oceanfront, riverfront and beach homes, from the town to Aquarina and Sebastian Inlet. Updated hourly from the MLS.',
        liveCount: true,
        keywords: ['Melbourne Beach homes for sale', 'Melbourne Beach FL homes for sale', 'Melbourne Beach houses for sale', 'houses for sale Melbourne Beach', 'Melbourne Beach Florida houses for sale', 'Melbourne Beach luxury real estate', 'Melbourne Beach real estate', 'Melbourne Beach riverfront homes'],
        intro:
          'Browse Melbourne Beach homes for sale on the barrier island between the Indian River Lagoon and the Atlantic Ocean — a quiet, low-rise beach town separate from mainland Melbourne, minutes from Sebastian Inlet.',
        aboutHeading: 'About Melbourne Beach Homes for Sale',
        about: [
          'Melbourne Beach homes for sale range from classic beach cottages and riverfront homes in the 1.4-square-mile town to single-family homes in gated communities like Aquarina and Harbor Island Beach Club further south along A1A. Most single-family homes here carry no HOA, or only a small voluntary neighborhood fee.',
          'Most Melbourne Beach homes are zoned for Gemini Elementary, Hoover Middle, and Melbourne High School. As a barrier island, parts of the area sit in FEMA flood zones — AE is common along the river and VE along the oceanfront edge, with lower-risk X often on the higher ground in between — which affects flood insurance, so check the exact zone for any home you’re considering.',
        ],
        areasHeading: 'Where to find homes in Melbourne Beach',
        areas: [
          { label: 'In town', text: 'The 1.4-square-mile town around Ocean Avenue, Ryckman Park and the historic pier: beach cottages and older homes a short walk or bike ride from the beach, shops and restaurants.' },
          { label: 'Island Shores', href: '/neighborhoods/island-shores/homes-for-sale', text: 'Single-family homes on big lots between US 192 and Ocean Avenue, a few blocks from the beach, most with no HOA.' },
          { label: 'Oceanfront homes', href: '/melbourne-beach/oceanfront-homes-for-sale', text: 'Homes directly on the Atlantic along A1A, from the town south toward Sebastian Inlet.' },
          { label: 'Riverfront homes', href: '/melbourne-beach/riverfront-listings', text: 'Homes on the Indian River Lagoon side of the island, many with docks and sunset views.' },
          { label: 'Aquarina', href: '/neighborhoods/aquarina/homes-for-sale', text: 'A guard-gated community south of town with a golf course, clubhouse and both ocean and river access.' },
          { label: 'Harbor Island Beach Club', href: '/neighborhoods/harbor-island-beach-club/homes-for-sale', text: 'A gated beachside community with its own beach club and river access.' },
          { label: 'Other South Beaches neighborhoods', links: [
            { href: '/neighborhoods/floridana-beach/homes-for-sale', label: 'Floridana Beach' },
            { href: '/neighborhoods/melbourne-shores/homes-for-sale', label: 'Melbourne Shores' },
            { href: '/neighborhoods/turtle-bay/homes-for-sale', label: 'Turtle Bay' },
            { href: '/neighborhoods/sunnyland-beach/homes-for-sale', label: 'Sunnyland Beach' },
            { href: '/neighborhoods/crystal-lakes/homes-for-sale', label: 'Crystal Lakes' },
            { href: '/neighborhoods/indian-landing/homes-for-sale', label: 'Indian Landing' },
            { href: '/neighborhoods/beach-woods', label: 'Beach Woods' },
          ] },
        ],
        agentNoun: 'homes',
      },
      'condos-for-sale': {
        // 2026-10-15: "FL" title, live count, and the building comparison
        // table (COMPARISON_CITIES in lib/condoBuildings.js).
        title: 'Melbourne Beach FL Condos for Sale | Oceanfront & Riverside',
        description:
          'Low-rise oceanfront and riverside condos in Aquarina, Harbor Island Beach Club, Beach Woods and more, compared building by building. Updated hourly from the MLS.',
        liveCount: true,
        keywords: ['Melbourne Beach condos for sale', 'Melbourne Beach FL condos for sale', 'Melbourne Beach Florida condos for sale', 'condos for sale Melbourne Beach FL', 'Melbourne Beach oceanfront condos for sale', 'Melbourne Beach townhomes for sale', 'Melbourne Beach condo HOA fees'],
        intro:
          'Browse Melbourne Beach condos for sale — oceanfront, riverside, and in between — in a quiet, low-rise barrier island town between the Indian River Lagoon and the Atlantic, separate from mainland Melbourne.',
        aboutHeading: 'About Melbourne Beach Condos for Sale',
        about: [
          'Melbourne Beach has no high-rises, so condos for sale here are in low-rise buildings and townhome communities, from oceanfront buildings to riverside complexes. Communities like Aquarina, Harbor Island Beach Club, and Beach Woods each have their own association, and condo HOA fees range from roughly $50/month on smaller associations to $1,300+/month in full-amenity oceanfront buildings.',
          'Those fees typically cover exterior maintenance, building insurance, and shared amenities, so compare what’s included, not just the amount. Oceanfront buildings can be in one of FEMA’s high-risk coastal flood zones (AE, AO or VE), which can require flood insurance.',
        ],
        agentNoun: 'condos',
      },
      'land-for-sale': {
        title: 'Melbourne Beach Lots & Land for Sale | Melbourne Beach, FL',
        description:
          'Browse lots and land for sale in Melbourne Beach, FL — buildable homesites on the barrier island between the Indian River Lagoon and the Atlantic Ocean.',
        keywords: ['Melbourne Beach land for sale', 'Melbourne Beach lots for sale', 'Melbourne Beach FL land for sale', 'Melbourne Beach vacant land', 'Melbourne Beach homesites'],
        h1: 'Melbourne Beach, FL Lots & Land For Sale',
        intro:
          'Browse lots and land for sale in Melbourne Beach, a quiet barrier island town between the Indian River Lagoon and the Atlantic Ocean — separate from mainland Melbourne — where vacant homesites are limited by the island’s size.',
        aboutHeading: 'About Melbourne Beach Lots & Land',
        about: [
          'Vacant land is scarce in Melbourne Beach — the town itself covers just 1.4 square miles and is largely built out, so lots and land for sale tend to be infill homesites in town or parcels along A1A south toward Sebastian Inlet.',
          'Before buying a Melbourne Beach lot, check its FEMA flood zone (AE/VE zones near the water carry elevation requirements for new construction), zoning, and utilities. We can pull the flood zone for any lot and help connect you with local builders.',
        ],
        agentNoun: 'lots and land',
      },
      'oceanfront-homes-for-sale': {
        title: 'Melbourne Beach FL Oceanfront Homes for Sale | Beachfront',
        description:
          'Direct Atlantic beach access in a quiet, low-rise barrier island town, from the town south to Aquarina and Sebastian Inlet. Updated hourly from the MLS.',
        liveCount: true,
        keywords: ['Melbourne Beach oceanfront homes for sale', 'Melbourne Beach oceanfront homes', 'Melbourne Beach FL oceanfront homes', 'Melbourne Beach beachfront homes', 'oceanfront homes Melbourne Beach FL', 'Melbourne Beach luxury real estate'],
        intro:
          'Browse oceanfront homes for sale in Melbourne Beach, where the barrier island’s Atlantic side offers direct beach access in a quiet, low-rise town — separate from mainland Melbourne — near Sebastian Inlet.',
        aboutHeading: 'About Melbourne Beach Oceanfront Homes',
        about: [
          'Oceanfront homes in Melbourne Beach sit directly on the Atlantic side of the barrier island, from homes in the 1.4-square-mile town to gated communities further south along A1A. With no high-rises, the shoreline stays low-density, and Val M. Steele Park (formerly Coconut Point Park), a sea turtle nesting beach, is a few miles south of town.',
          'Oceanfront homes can fall in FEMA’s high-risk coastal flood zones (AE, AO or VE), which affects flood insurance and any future construction, and most Melbourne Beach homes are zoned for Gemini Elementary, Hoover Middle, and Melbourne High School. Check the exact flood zone for any oceanfront home you’re considering.',
        ],
        agentNoun: 'oceanfront homes',
      },
      'oceanfront-condos-for-sale': {
        title: 'Melbourne Beach FL Oceanfront Condos for Sale | Beachfront',
        description:
          'Low-rise buildings directly on the Atlantic, from smaller associations to full-amenity communities like Aquarina. Updated hourly from the MLS.',
        liveCount: true,
        keywords: ['Melbourne Beach oceanfront condos for sale', 'Melbourne Beach FL oceanfront condos', 'Melbourne Beach beachfront condos', 'oceanfront condos Melbourne Beach FL', 'Melbourne Beach condos for sale'],
        intro:
          'Browse oceanfront condos for sale in Melbourne Beach — low-rise buildings directly on the Atlantic in a quiet barrier island town separate from mainland Melbourne, near Sebastian Inlet.',
        aboutHeading: 'About Melbourne Beach Oceanfront Condos',
        about: [
          'Oceanfront condos in Melbourne Beach are in low-rise buildings, since the town has no high-rises, giving many units direct beach access without a tower’s density. Options run from smaller oceanfront associations to full-amenity buildings in communities like Aquarina and Harbor Island Beach Club.',
          'HOA fees on oceanfront condos here sit toward the higher end of the area’s roughly $50–$1,300+/month range, since they usually cover building insurance, exterior maintenance, and amenities on the coast. Oceanfront buildings fall in FEMA’s coastal flood zones — always confirm the fee, what it covers, and the building’s flood zone on the specific listing.',
        ],
        agentNoun: 'oceanfront condos',
      },
      'oceanfront-listings': {
        title: 'Melbourne Beach Oceanfront Real Estate | Homes & Condos',
        description:
          'Browse every oceanfront home and condo for sale in Melbourne Beach, FL — low-rise Atlantic beachfront in a quiet barrier island town near Sebastian Inlet.',
        keywords: ['Melbourne Beach oceanfront real estate', 'Melbourne Beach oceanfront homes and condos', 'Melbourne Beach beachfront property', 'oceanfront property Melbourne Beach FL'],
        intro:
          'Browse every oceanfront home and condo for sale in Melbourne Beach, a quiet, low-rise barrier island town between the Indian River Lagoon and the Atlantic — separate from mainland Melbourne — near Sebastian Inlet.',
        aboutHeading: 'About Melbourne Beach Oceanfront Real Estate',
        about: [
          'Oceanfront real estate in Melbourne Beach runs along the Atlantic side of the barrier island, from homes and low-rise condo buildings in the 1.4-square-mile town to gated communities like Aquarina and Harbor Island Beach Club further south along A1A. With no high-rises, the shoreline stays low-density, and Val M. Steele Park (formerly Coconut Point Park), a sea turtle nesting beach, is a few miles south of town.',
          'Oceanfront property can fall in FEMA’s high-risk coastal flood zones (AE, AO or VE), which affects flood insurance and any future construction, and oceanfront condo HOA fees sit toward the higher end of the area’s roughly $50–$1,300+/month range. Always confirm the flood zone — and for condos, the fee and what it covers — on the specific listing.',
        ],
        agentNoun: 'oceanfront homes and condos',
      },
      'riverfront-listings': {
        title: 'Melbourne Beach Riverfront Real Estate | Indian River Lagoon',
        description:
          'Browse Melbourne Beach riverfront homes, condos, and land for sale on the Indian River Lagoon, with the Atlantic just across A1A.',
        keywords: ['Melbourne Beach riverfront homes for sale', 'Melbourne Beach riverfront real estate', 'Melbourne Beach Indian River homes', 'riverfront property Melbourne Beach FL'],
        intro:
          'Browse riverfront homes, condos, and land for sale in Melbourne Beach, on the Indian River Lagoon side of a quiet barrier island town separate from mainland Melbourne, with the Atlantic just across A1A.',
        aboutHeading: 'About Melbourne Beach Riverfront Real Estate',
        about: [
          'Riverfront property in Melbourne Beach faces the Indian River Lagoon on the west side of the barrier island, from homes in the 1.4-square-mile town to riverfront communities like Harbor Island Beach Club further south along A1A — with the beach just across the road.',
          'Flood zones on the river side vary — AE/VE zones are common near the water, with X zones on higher ground — so check the exact zone for any riverfront property. Most Melbourne Beach addresses are zoned for Gemini Elementary, Hoover Middle, and Melbourne High School.',
        ],
        agentNoun: 'riverfront real estate',
      },
      // Oceanfront lots (2026-11-08, per Ryan) — see WATER_LAND_PAGES.
      'oceanfront-land-for-sale': {
        title: 'Melbourne Beach Oceanfront Lots for Sale | Build on A1A',
        h1: 'Melbourne Beach Oceanfront Lots for Sale',
        liveCount: true,
        description:
          'Oceanfront lots and land for sale in Melbourne Beach, FL, on the Atlantic side of A1A: build your own beach home. Updated hourly from the MLS.',
        keywords: [
          'Melbourne Beach oceanfront lots for sale',
          'Melbourne Beach oceanfront land for sale',
          'oceanfront lots Melbourne Beach FL',
          'beachfront lots for sale Brevard County',
          'oceanfront land A1A Melbourne Beach',
        ],
        intro:
          'Browse oceanfront lots for sale in Melbourne Beach, on the Atlantic side of A1A, where you can build your own beach home on a quiet, low-rise stretch of the Space Coast.',
        aboutHeading: 'About Melbourne Beach Oceanfront Lots',
        about: [
          'Melbourne Beach is one of the few places left on Florida’s east coast where you can still buy an oceanfront lot and build. Most of these lots sit along South A1A between the town and Sebastian Inlet, in a stretch with no high-rises, plenty of public beach access and protected sea turtle nesting beaches.',
          'Building on the ocean side comes with extra steps: Florida’s Coastal Construction Control Line (CCCL) permits, FEMA coastal flood zones (usually VE or AE) that set the elevation and foundation, sea turtle lighting rules and septic or sewer availability. Ask Ryan for the survey, flood zone and any CCCL details on a lot before you buy.',
        ],
        agentNoun: 'oceanfront lots',
      },
      // Riverfront & canal-front lots (2026-11-29, per Ryan: "maybe having
      // riverfront & canal front lots will produce a few consistent listings").
      'riverfront-land-for-sale': {
        title: 'Melbourne Beach Riverfront & Canal-Front Lots for Sale',
        h1: 'Melbourne Beach Riverfront & Canal-Front Lots for Sale',
        liveCount: true,
        description:
          'Riverfront and canal-front lots and land for sale in Melbourne Beach, FL, on the Indian River Lagoon side of the barrier island: build a waterfront home with a dock. Updated hourly from the MLS.',
        keywords: [
          'Melbourne Beach riverfront lots for sale',
          'Melbourne Beach canal front lots for sale',
          'Melbourne Beach waterfront lots for sale',
          'Melbourne Beach riverfront land for sale',
          'Indian River lots for sale Melbourne Beach',
          'waterfront lots South Brevard',
        ],
        intro:
          'Browse riverfront and canal-front lots for sale in Melbourne Beach, on the Indian River Lagoon side of the barrier island, where you can build a waterfront home with room for a dock and sunset views toward the mainland.',
        aboutHeading: 'About Melbourne Beach Riverfront & Canal-Front Lots',
        about: [
          'Melbourne Beach sits on a narrow barrier island, so a riverfront lot here puts you on the Indian River Lagoon with sunset views, and still a few minutes from the beach. Lots range from small canal-front homesites in established neighborhoods to multi-acre riverfront parcels and even small islands along South A1A toward Sebastian Inlet.',
          'Before you buy, check the flood zone (riverfront lots are often in FEMA’s AE zone, which sets the building elevation), whether there is an existing seawall or dock and what permits a new one needs, any conservation or wetland areas on the parcel, and whether the lot has sewer or needs septic. Ask Ryan for the survey, flood zone and dock details on any lot you’re considering.',
        ],
        agentNoun: 'riverfront and canal-front lots',
      },
    },
  },
};

// Town + agent structured data for CITY_PAGE_SEO cities (2026-10-03). A
// `Place` for the town (separating e.g. Melbourne Beach from mainland
// Melbourne) and a `RealEstateAgent` naming it as an area served. geo only
// when the backend's city row has coordinates.
export function buildCityPlaceSchema(citySlug, { latitude, longitude } = {}) {
  const config = CITY_PAGE_SEO[citySlug];
  if (!config) return [];
  const cityUrl = `${SITE_URL}/${citySlug}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Place',
      '@id': `${cityUrl}#place`,
      name: config.name,
      alternateName: [`${config.name}, FL`, ...(config.altNames || [])],
      description: config.placeDescription,
      url: cityUrl,
      address: { '@type': 'PostalAddress', addressLocality: config.name, addressRegion: 'FL', addressCountry: 'US' },
      containedInPlace: { '@type': 'AdministrativeArea', name: 'Brevard County, FL' },
      ...(latitude != null && longitude != null ? { geo: { '@type': 'GeoCoordinates', latitude, longitude } } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      name: AGENT_INFO.businessName,
      url: SITE_URL,
      ...(AGENT_INFO.phone ? { telephone: AGENT_INFO.phone } : {}),
      ...agentSchemaFields(SITE_URL),
      areaServed: [{ '@id': `${cityUrl}#place` }, { '@type': 'AdministrativeArea', name: 'Brevard County, FL' }],
    },
  ];
}

// Shared page templates for the other beach towns in CITY_PAGE_SEO
// (Cocoa Beach, Satellite Beach, Indialantic, Indian Harbour Beach —
// 2026-10-03, per Ryan: "roll it out"). Each town supplies its own facts
// (from CITY_AREA_GUIDE_CONTENT / CITY_LISTINGS_FAQ) and this builds the
// same six-page shape as Melbourne Beach's hand-written entry. Titles fall
// back to shorter variants to stay within ~60 characters.
function buildBeachTownSeo(t) {
  const n = t.name;
  const fit = (...options) => options.find((o) => o.length <= 60) || options[options.length - 1];
  const kw = (...phrases) => [...phrases, ...(t.altKeywords || [])];
  const p = `/${t.slug}`;
  return {
    name: n,
    altNames: t.altNames,
    placeDescription: t.placeDescription,
    relatedLinks: [
      { href: p, label: `All ${n} real estate` },
      { href: `${p}/homes-for-sale`, label: 'Homes for sale' },
      { href: `${p}/condos-for-sale`, label: 'Condos for sale' },
      { href: `${p}/land-for-sale`, label: 'Lots & land for sale' },
      { href: `${p}/oceanfront-homes-for-sale`, label: 'Oceanfront homes' },
      { href: `${p}/oceanfront-condos-for-sale`, label: 'Oceanfront condos' },
      { href: `${p}/oceanfront-listings`, label: 'All oceanfront listings' },
      { href: `${p}/riverfront-listings`, label: 'Riverfront listings' },
      ...(t.neighborhoods || []),
      // Only towns with an area guide (Cape Canaveral has none yet, 2026-11-07).
      ...(CITY_AREA_GUIDE_SLUGS.includes(t.slug) ? [{ href: `${p}/area-guide`, label: `${n} Area Guide` }] : []),
    ],
    pages: {
      listings: {
        title: fit(`${n} Real Estate | Homes, Condos & Land for Sale`, `${n} Real Estate | Homes, Condos & Land`),
        description: t.descriptions.listings,
        keywords: kw(`${n} real estate`, `${n} FL real estate`, `${n} homes for sale`, `${n} condos for sale`, `${n} land for sale`),
        h1: `${n}, FL Real Estate — Homes, Condos & Land for Sale`,
        intro: `Browse every ${n} home, condo, and lot for sale in one place. ${t.town}`,
        aboutHeading: `About ${n} Real Estate`,
        about: [t.overview, `${t.schools} ${t.flood}`],
        agentNoun: 'real estate',
      },
      'homes-for-sale': {
        title: fit(`${n} Homes for Sale | ${n}, FL`, `${n} Homes for Sale | Brevard County, FL`, `${n} Homes for Sale | FL`),
        description: t.descriptions.homes,
        keywords: kw(`${n} homes for sale`, `${n} FL homes for sale`, `${n} houses for sale`, `${n} real estate`),
        intro: `Browse ${n} homes for sale. ${t.town}`,
        aboutHeading: `About ${n} Homes for Sale`,
        about: [t.homes, `${t.schools} ${t.flood}`],
        agentNoun: 'homes',
      },
      'condos-for-sale': {
        title: fit(`${n} Condos for Sale | ${n}, FL`, `${n} Condos for Sale | Brevard County, FL`, `${n} Condos for Sale | FL`),
        description: t.descriptions.condos,
        keywords: kw(`${n} condos for sale`, `${n} FL condos for sale`, `${n} townhomes for sale`, `${n} condo HOA fees`),
        intro: `Browse ${n} condos for sale. ${t.town}`,
        aboutHeading: `About ${n} Condos for Sale`,
        about: [
          t.condos,
          `Condo HOA fees typically cover exterior maintenance, building insurance, and shared amenities, so compare what’s included, not just the amount. ${t.flood}`,
        ],
        agentNoun: 'condos',
      },
      'land-for-sale': {
        title: fit(`${n} Lots & Land for Sale | ${n}, FL`, `${n} Lots & Land for Sale | Brevard, FL`, `${n} Lots & Land for Sale | FL`),
        description: t.descriptions.land,
        keywords: kw(`${n} land for sale`, `${n} lots for sale`, `${n} FL land for sale`, `${n} vacant land`),
        h1: `${n}, FL Lots & Land For Sale`,
        intro: `Browse lots and land for sale in ${n}. ${t.town}`,
        aboutHeading: `About ${n} Lots & Land`,
        about: [
          t.land,
          `Before buying a ${n} lot, check its FEMA flood zone (AE/VE zones near the water carry elevation requirements for new construction), zoning, and utilities. We can pull the flood zone for any lot and help connect you with local builders.`,
        ],
        agentNoun: 'lots and land',
      },
      'oceanfront-homes-for-sale': {
        title: fit(`${n} Oceanfront Homes for Sale | Florida`, `${n} Oceanfront Homes for Sale | FL`),
        description: t.descriptions.oceanfrontHomes,
        keywords: kw(`${n} oceanfront homes for sale`, `${n} FL oceanfront homes`, `${n} beachfront homes`, `oceanfront homes ${n} FL`),
        intro: `Browse oceanfront homes for sale in ${n}. ${t.town}`,
        aboutHeading: `About ${n} Oceanfront Homes`,
        about: [
          `${t.ocean} Oceanfront homes here offer direct Atlantic beach access, and inventory is limited at any given time.`,
          `Oceanfront homes can fall in FEMA’s high-risk coastal flood zones (AE, AO or VE), which affects flood insurance and any future construction. ${t.schools}`,
        ],
        agentNoun: 'oceanfront homes',
      },
      'oceanfront-condos-for-sale': {
        title: fit(`${n} Oceanfront Condos for Sale | Florida`, `${n} Oceanfront Condos for Sale | FL`),
        description: t.descriptions.oceanfrontCondos,
        keywords: kw(`${n} oceanfront condos for sale`, `${n} FL oceanfront condos`, `${n} beachfront condos`, `oceanfront condos ${n} FL`),
        intro: `Browse oceanfront condos for sale in ${n}. ${t.town}`,
        aboutHeading: `About ${n} Oceanfront Condos`,
        about: [
          `${t.ocean} Oceanfront condos here give direct beach access, with amenities and association fees that vary by building.`,
          'Oceanfront condo HOA fees usually cover building insurance, exterior maintenance, and amenities on the coast, and oceanfront buildings fall in FEMA’s coastal flood zones — always confirm the fee, what it covers, and the building’s flood zone on the specific listing.',
        ],
        agentNoun: 'oceanfront condos',
      },
      'oceanfront-listings': {
        title: fit(`${n} Oceanfront Real Estate | Homes & Condos`, `${n} Oceanfront Homes & Condos | FL`),
        description: t.descriptions.oceanfrontListings,
        keywords: kw(`${n} oceanfront real estate`, `${n} oceanfront homes and condos`, `${n} beachfront property`, `oceanfront property ${n} FL`),
        intro: `Browse every oceanfront home and condo for sale in ${n}. ${t.town}`,
        aboutHeading: `About ${n} Oceanfront Real Estate`,
        about: [
          `${t.ocean} Oceanfront homes and condos here offer direct Atlantic beach access, and inventory is limited at any given time.`,
          'Oceanfront property can fall in FEMA’s high-risk coastal flood zones (AE, AO or VE), which affects flood insurance and any future construction, and oceanfront condo HOA fees usually cover building insurance, exterior maintenance, and amenities. Always confirm the flood zone — and for condos, the fee and what it covers — on the specific listing.',
        ],
        agentNoun: 'oceanfront homes and condos',
      },
      'riverfront-listings': {
        title: fit(`${n} Riverfront Real Estate | ${t.river}`, `${n} Riverfront Real Estate | FL`),
        description: t.descriptions.riverfrontListings,
        keywords: kw(`${n} riverfront homes for sale`, `${n} riverfront real estate`, `${n} ${t.river} homes`, `riverfront property ${n} FL`),
        intro: `Browse riverfront homes, condos, and land for sale in ${n}, on the ${t.river}. ${t.town}`,
        aboutHeading: `About ${n} Riverfront Real Estate`,
        about: [t.riverfront, `${t.flood} ${t.schools}`],
        agentNoun: 'riverfront real estate',
      },
    },
  };
}

// CITY_PAGE_SEO entries for the mainland/river-island cities (Melbourne,
// Rockledge, Merritt Island — 2026-10-03, per Ryan): their riverfront
// Listings page first, then (same day, "yes, do Melbourne, Rockledge and
// Merritt Island") their main, homes, condos and land pages. Not beach
// towns, so no oceanfront pages. `titleName` lets Melbourne's titles say
// "Melbourne, FL" (Melbourne, Australia dominates searches for the bare
// name). Also used for Viera and Viera West (same day), which have no
// riverfront Listings page — `riverfront` is optional.
function buildRiverCitySeo(t) {
  const n = t.name;
  const tn = t.titleName || n;
  const p = `/${t.slug}`;
  const fit = (...options) => options.find((o) => o.length <= 60) || options[options.length - 1];
  return {
    name: n,
    altNames: t.altNames,
    placeDescription: t.placeDescription,
    relatedLinks: [
      { href: p, label: `All ${n} real estate` },
      { href: `${p}/homes-for-sale`, label: 'Homes for sale' },
      { href: `${p}/condos-for-sale`, label: 'Condos for sale' },
      { href: `${p}/land-for-sale`, label: 'Lots & land for sale' },
      ...(t.riverfront ? [{ href: `${p}/riverfront-listings`, label: 'Riverfront listings' }] : []),
      ...(t.neighborhoods || []),
      // Only towns with an area guide (Cape Canaveral has none yet, 2026-11-07).
      ...(CITY_AREA_GUIDE_SLUGS.includes(t.slug) ? [{ href: `${p}/area-guide`, label: `${n} Area Guide` }] : []),
    ],
    pages: {
      // Optional: Viera/Viera West have no riverfront Listings page.
      ...(t.riverfront ? { 'riverfront-listings': {
        title: t.riverTitle,
        description: t.description,
        keywords: [`${n} riverfront homes for sale`, `${n} riverfront real estate`, `${n} waterfront homes`, `riverfront property ${n} FL`],
        intro: `Browse riverfront homes, condos, and land for sale in ${n}. ${t.town}`,
        aboutHeading: `About ${n} Riverfront Real Estate`,
        about: [t.riverfront, `${t.riverFlood} ${t.schools}`],
        agentNoun: 'riverfront real estate',
      } } : {}),
      listings: {
        title: fit(`${tn} Real Estate | Homes, Condos & Land for Sale`, `${tn} Real Estate | Homes, Condos & Land`),
        description: t.descriptions.listings,
        keywords: [`${n} real estate`, `${n} FL real estate`, `${n} FL homes for sale`, `${n} FL condos for sale`, `${n} FL land for sale`],
        h1: `${n}, FL Real Estate — Homes, Condos & Land for Sale`,
        intro: `Browse every ${n} home, condo, and lot for sale in one place. ${t.town}`,
        aboutHeading: `About ${n} Real Estate`,
        about: [t.overview, `${t.schools} ${t.flood}`],
        agentNoun: 'real estate',
      },
      'homes-for-sale': {
        title: fit(`${tn} Homes for Sale | ${tn === n ? `${n}, FL` : 'Brevard County Real Estate'}`, `${tn} Homes for Sale | Brevard County, FL`),
        description: t.descriptions.homes,
        keywords: [`${n} FL homes for sale`, `${n} homes for sale`, `${n} FL houses for sale`, `${n} real estate`],
        intro: `Browse ${n} homes for sale. ${t.town}`,
        aboutHeading: `About ${n} Homes for Sale`,
        about: [t.homes, `${t.schools} ${t.flood}`],
        agentNoun: 'homes',
      },
      'condos-for-sale': {
        title: fit(`${tn} Condos for Sale | ${tn === n ? `${n}, FL` : 'Brevard County Real Estate'}`, `${tn} Condos for Sale | Brevard County, FL`),
        description: t.descriptions.condos,
        keywords: [`${n} FL condos for sale`, `${n} condos for sale`, `${n} townhomes for sale`, `${n} condo HOA fees`],
        intro: `Browse ${n} condos and townhomes for sale. ${t.town}`,
        aboutHeading: `About ${n} Condos for Sale`,
        about: [
          t.condos,
          `Condo and townhome HOA fees typically cover exterior maintenance, building insurance, and shared amenities, so compare what’s included, not just the amount. ${t.flood}`,
        ],
        agentNoun: 'condos',
      },
      'land-for-sale': {
        title: fit(`${tn} Lots & Land for Sale | ${tn === n ? `${n}, FL` : 'Brevard County'}`, `${tn} Lots & Land for Sale | Brevard, FL`),
        description: t.descriptions.land,
        keywords: [`${n} FL land for sale`, `${n} lots for sale`, `${n} vacant land`, `${n} homesites`],
        h1: `${n}, FL Lots & Land For Sale`,
        intro: `Browse lots and land for sale in ${n}. ${t.town}`,
        aboutHeading: `About ${n} Lots & Land`,
        about: [
          t.land,
          `Before buying a ${n} lot, check its FEMA flood zone, zoning, and utilities — lots near the water can carry elevation requirements for new construction. We can pull the flood zone for any lot and help connect you with local builders.`,
        ],
        agentNoun: 'lots and land',
      },
    },
  };
}

const COCOA_BEACH_SEO = buildBeachTownSeo({
  slug: 'cocoa-beach',
  name: 'Cocoa Beach',
  placeDescription:
    'Cocoa Beach is a barrier island city in Brevard County, Florida, along about 6 miles of Atlantic oceanfront, separate from the mainland city of Cocoa across the Indian River.',
  town: 'Cocoa Beach is Brevard County’s best-known beach town — a barrier island city along about 6 miles of Atlantic oceanfront, separate from the mainland city of Cocoa across the Indian River, with the Cocoa Beach Pier and Kennedy Space Center launches visible from the beach.',
  overview:
    'Incorporated in 1925, Cocoa Beach runs along about 6 miles of Atlantic oceanfront, with canal neighborhoods and the Thousand Islands conservation area on the Banana River side. Known as Florida’s surfing capital — home to Ron Jon Surf Shop — it draws both full-time residents and second-home buyers, and its market has far more condos than single-family homes.',
  schools:
    'Cocoa Beach is zoned for Roosevelt Elementary, which Cape View Elementary merged into in 2026, with nearly every address zoned for Cocoa Beach Jr/Sr High School.',
  flood:
    'Most of Cocoa Beach is in FEMA’s lower-risk Zone X. By FEMA’s map, about 1 in 6 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), mainly along the oceanfront and some riverfront and canal streets. Lenders usually require flood insurance in a high-risk zone, so check the zone on any property you’re considering.',
  homes:
    'Cocoa Beach homes for sale range from oceanside homes near the beach to canal-front homes on the Banana River side, many with docks and water access. Most single-family homes here have no HOA.',
  condos:
    'Cocoa Beach’s market leans heavily toward condos, from oceanfront buildings to riverside complexes, so HOA fees are the norm — as of December 2026, most condos for sale here run roughly $560 to $1,100 a month.',
  land: 'Cocoa Beach is a built-out barrier island city, so lots and land for sale are limited and typically infill homesites, including canal-front lots on the Banana River side.',
  ocean:
    'Oceanfront property in Cocoa Beach lines about 6 miles of Atlantic shoreline, a short drive from the Cocoa Beach Pier, with Kennedy Space Center launches visible from the beach.',
  river: 'Banana River',
  riverfront:
    'Riverfront property in Cocoa Beach lines the Banana River on the island’s west side, including canal neighborhoods such as Cocoa Isles, where many homes have water access — with the Atlantic a short drive east.',
  descriptions: {
    oceanfrontListings:
      'Browse every oceanfront home and condo for sale in Cocoa Beach, FL — direct Atlantic beach access along about 6 miles of shoreline near the Cocoa Beach Pier.',
    riverfrontListings:
      'Browse Cocoa Beach riverfront homes, condos, and land for sale on the Banana River, including canal-front homes in neighborhoods such as Cocoa Isles.',
    listings:
      'Cocoa Beach real estate in one place — homes, condos, and land for sale along about 6 miles of barrier island oceanfront in Florida’s surfing capital.',
    homes:
      'Browse Cocoa Beach homes for sale — oceanside homes and canal-front homes on the Banana River side, in Florida’s surfing capital.',
    condos:
      'Browse Cocoa Beach condos for sale — oceanfront and riverside condos in Florida’s surfing capital, near the Cocoa Beach Pier, with HOA fee info.',
    land: 'Browse lots and land for sale in Cocoa Beach, FL — infill and canal-front homesites on the barrier island between the Banana River and the Atlantic.',
    oceanfrontHomes:
      'Browse oceanfront homes for sale in Cocoa Beach, FL — direct Atlantic beach access along about 6 miles of shoreline near the Cocoa Beach Pier.',
    oceanfrontCondos:
      'Browse oceanfront condos for sale in Cocoa Beach, FL — beachfront buildings along about 6 miles of Atlantic shoreline in Florida’s surfing capital.',
  },
});

const SATELLITE_BEACH_SEO = buildBeachTownSeo({
  slug: 'satellite-beach',
  name: 'Satellite Beach',
  placeDescription:
    'Satellite Beach is the largest beachside city in South Brevard County, Florida, on the barrier island between the Atlantic Ocean and the Banana River, just south of Patrick Space Force Base.',
  town: 'Satellite Beach is the largest beachside community in South Brevard — an established barrier island city between the Atlantic Ocean and the Banana River, just south of Patrick Space Force Base.',
  overview:
    'Incorporated in 1957, Satellite Beach has about 7.7 miles of beach and canal shoreline between the Atlantic and the Banana River. It’s known for its early commitment to solar power and beach restoration, sea turtle nesting beaches, and an established, affluent residential character, and guard-gated Tortoise Island nearby shares its Satellite Beach address.',
  schools:
    'Most Satellite Beach addresses are zoned for DeLaura Middle and Satellite High School, with elementary zoning split mainly between Sea Park, Surfside, and Holland Elementary.',
  flood:
    'Most of Satellite Beach is in FEMA’s lower-risk Zone X. By FEMA’s map, about 1 in 9 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), nearly all of them oceanfront condos. Lenders usually require flood insurance in a high-risk zone, so check the zone on any property you’re considering.',
  homes:
    'Satellite Beach homes for sale are mostly in established single-family neighborhoods, including canal-front homes with Banana River access and guard-gated waterfront homes on nearby Tortoise Island. Single-family homes are more likely to have no HOA or a smaller one than the city’s condo buildings.',
  condos:
    'Satellite Beach condos range from oceanfront buildings to riverside complexes, and HOA fees vary by building — as of December 2026, most run about $165 to $1,100 a month, with a median around $720.',
  land: 'Satellite Beach is a largely built-out barrier island city, so lots and land for sale are limited and typically infill homesites, including occasional canal-front lots.',
  ocean:
    'Oceanfront property in Satellite Beach sits along restored Atlantic beaches where sea turtles nest each season, just south of Patrick Space Force Base.',
  neighborhoods: [
    { href: '/neighborhoods/tortoise-island', label: 'Tortoise Island' },
    { href: '/neighborhoods/montecito', label: 'Montecito' },
  ],
  river: 'Banana River',
  riverfront:
    'Riverfront property in Satellite Beach sits along the Banana River and its canals on the west side of the island, with sunset views across the river and water access from many canal-front homes.',
  descriptions: {
    oceanfrontListings:
      'Browse every oceanfront home and condo for sale in Satellite Beach, FL — restored Atlantic beaches with sea turtle nesting, south of Patrick SFB.',
    riverfrontListings:
      'Browse Satellite Beach riverfront homes, condos, and land for sale on the Banana River and its canals, in South Brevard’s largest beachside city.',
    listings:
      'Satellite Beach real estate in one place — homes, condos, and land for sale in South Brevard’s largest beachside city, between the Atlantic and Banana River.',
    homes:
      'Browse Satellite Beach homes for sale — established neighborhoods, canal-front homes with Banana River access, and guard-gated Tortoise Island.',
    condos:
      'Browse Satellite Beach condos for sale — oceanfront and riverside condos in South Brevard’s largest beachside city, with HOA fee info.',
    land: 'Browse lots and land for sale in Satellite Beach, FL — infill and canal-front homesites on the barrier island between the Atlantic and the Banana River.',
    oceanfrontHomes:
      'Browse oceanfront homes for sale in Satellite Beach, FL — direct Atlantic beach access on restored sea turtle nesting beaches south of Patrick SFB.',
    oceanfrontCondos:
      'Browse oceanfront condos for sale in Satellite Beach, FL — beachfront buildings on restored Atlantic beaches in South Brevard’s largest beach city.',
  },
});

const INDIALANTIC_SEO = buildBeachTownSeo({
  slug: 'indialantic',
  name: 'Indialantic',
  placeDescription:
    'Indialantic is a small barrier island town in Brevard County, Florida, between the Indian River Lagoon and the Atlantic Ocean, across the Melbourne Causeway from mainland Melbourne.',
  town: 'Indialantic is a small, established barrier island town across the Melbourne Causeway from mainland Melbourne, between the Indian River Lagoon and the Atlantic Ocean, with a quieter, more residential feel than Cocoa Beach.',
  overview:
    'Incorporated in 1952 as Indialantic-By-The-Sea, the town covers just over a square mile between the Indian River Lagoon and the Atlantic, with its own police and fire departments and a stretch of A1A recognized as one of Florida’s best scenic drives. It’s a mature, established community — the median age is 52.',
  schools:
    'Indialantic listings are essentially unanimous on school zoning: Indialantic Elementary, Hoover Middle, and Melbourne High School.',
  flood:
    'Most of Indialantic is in FEMA’s lower-risk Zone X. By FEMA’s map, only about 2% of the homes and condos listed or sold here in the past year sit in a high-risk zone (AE or VE), along the river and at the ocean’s edge. Lenders usually require flood insurance in a high-risk zone, so check the zone on any property you’re considering.',
  homes:
    'Indialantic homes for sale are mostly established single-family homes on the narrow strip between the river and the ocean. Most carry no HOA or a modest fee — as of December 2026, about $25 to $320 a month where there is one.',
  condos:
    'Indialantic condos are mainly beachside buildings along A1A, with HOA fees mostly about $480 to $1,800 a month as of December 2026, depending on the building.',
  land: 'At just over a square mile and largely built out, Indialantic has few vacant lots, so land for sale here is typically an occasional infill homesite.',
  ocean:
    'Oceanfront property in Indialantic sits along the town’s stretch of Atlantic beach on scenic A1A, minutes across the Melbourne Causeway from the mainland.',
  river: 'Indian River Lagoon',
  riverfront:
    'Riverfront property in Indialantic faces the Indian River Lagoon on the west side of the narrow island, across from mainland Melbourne, with the ocean a short walk or bike ride away.',
  descriptions: {
    oceanfrontListings:
      'Browse every oceanfront home and condo for sale in Indialantic, FL — Atlantic beachfront on scenic A1A, across the causeway from Melbourne.',
    riverfrontListings:
      'Browse Indialantic riverfront homes, condos, and land for sale on the Indian River Lagoon, across the causeway from mainland Melbourne.',
    listings:
      'Indialantic real estate in one place — homes, condos, and land for sale in a small barrier island town across the causeway from Melbourne, FL.',
    homes:
      'Browse Indialantic homes for sale — established single-family homes between the Indian River and the Atlantic, across the causeway from Melbourne.',
    condos:
      'Browse Indialantic condos for sale — beachside condos along scenic A1A, across the Melbourne Causeway from the mainland, with HOA fee info.',
    land: 'Browse lots and land for sale in Indialantic, FL — infill homesites in a small barrier island town between the Indian River and the Atlantic.',
    oceanfrontHomes:
      'Browse oceanfront homes for sale in Indialantic, FL — direct Atlantic beach access on scenic A1A, across the causeway from Melbourne.',
    oceanfrontCondos:
      'Browse oceanfront condos for sale in Indialantic, FL — beachfront buildings on scenic A1A, across the Melbourne Causeway from the mainland.',
  },
});

// Cape Canaveral (2026-11-07, per Ryan: beachside and oceanfront condos,
// listed under Beachside and Search Oceanfront). Facts kept to well-known
// geography; schools and HOA figures to follow from MLS records once its
// listings have synced, as with the other cities.
const CAPE_CANAVERAL_SEO = buildBeachTownSeo({
  slug: 'cape-canaveral',
  name: 'Cape Canaveral',
  placeDescription:
    'Cape Canaveral is a small beachside city in Brevard County, Florida, at the north end of the barrier island between the Atlantic Ocean and the Banana River, just north of Cocoa Beach and next to Port Canaveral.',
  town: 'Cape Canaveral is a small beachside city at the north end of Brevard’s barrier island, just north of Cocoa Beach and next to Port Canaveral, between the Atlantic Ocean and the Banana River.',
  overview:
    'Cape Canaveral sits between the Atlantic Ocean and the Banana River, just north of Cocoa Beach. Port Canaveral, one of the world’s busiest cruise ports, is at its north end, along with Jetty Park, and rocket launches from Cape Canaveral Space Force Station and Kennedy Space Center can be seen from its beaches. Much of the city’s housing is condos and townhomes, many close to the beach, alongside single-family neighborhoods.',
  schools: 'Cape Canaveral is served by Brevard Public Schools; confirm the zoned schools for any address you’re considering.',
  flood:
    'Most of Cape Canaveral is in FEMA’s lower-risk Zone X. By FEMA’s map, about 1 in 6 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), mostly oceanfront condos. Lenders usually require flood insurance in a high-risk zone, so check the zone on any property you’re considering.',
  homes:
    'Cape Canaveral homes for sale include single-family homes in established neighborhoods between the beach and the Banana River. Some neighborhoods have homeowner associations and some don’t, so confirm any fees on each listing.',
  condos:
    'Cape Canaveral condos range from oceanfront buildings to townhomes a short walk from the beach. Each building has its own association and its own rental rules, which matter if you plan to rent your condo out, so check the rental minimum and HOA fee on every listing.',
  land: 'Cape Canaveral is largely built out, so lots and land for sale are limited and typically infill homesites.',
  ocean:
    'Oceanfront property in Cape Canaveral sits on the Atlantic just south of Port Canaveral, where cruise ships and rocket launches are part of the view.',
  river: 'Banana River',
  riverfront: 'Riverfront property in Cape Canaveral sits along the Banana River on the west side of the city.',
  descriptions: {
    listings: 'Cape Canaveral real estate in one place — homes, condos, and land for sale between the Atlantic and the Banana River, next to Port Canaveral.',
    homes: 'Browse Cape Canaveral homes for sale — single-family homes between the beach and the Banana River, just north of Cocoa Beach.',
    condos: 'Browse Cape Canaveral condos for sale — oceanfront and near-beach condos next to Port Canaveral, with HOA fees and rental minimums.',
    land: 'Browse lots and land for sale in Cape Canaveral, FL — infill homesites on the barrier island next to Port Canaveral.',
    oceanfrontHomes: 'Browse oceanfront homes for sale in Cape Canaveral, FL — Atlantic beachfront just south of Port Canaveral.',
    oceanfrontCondos: 'Browse oceanfront condos for sale in Cape Canaveral, FL — beachfront buildings near Port Canaveral, with rental minimums for each building.',
    oceanfrontListings: 'Browse every oceanfront home and condo for sale in Cape Canaveral, FL — Atlantic beachfront next to Port Canaveral.',
    riverfrontListings: 'Browse Cape Canaveral riverfront homes, condos, and land for sale on the Banana River.',
  },
});

const INDIAN_HARBOUR_BEACH_SEO = buildBeachTownSeo({
  slug: 'indian-harbour-beach',
  name: 'Indian Harbour Beach',
  // Commonly searched with the American spelling too.
  altNames: ['Indian Harbor Beach'],
  altKeywords: ['Indian Harbor Beach real estate', 'Indian Harbor Beach homes for sale'],
  placeDescription:
    'Indian Harbour Beach is a barrier island city in Brevard County, Florida, between the Atlantic Ocean and the Banana River, between Indialantic and Satellite Beach.',
  town: 'Indian Harbour Beach is a mid-size barrier island city between Indialantic and Satellite Beach, stretching from the Atlantic Ocean to the Banana River, with single-family neighborhoods and waterfront communities.',
  overview:
    'Incorporated in 1955, Indian Harbour Beach covers 2.67 square miles between the Atlantic Ocean and the Banana River. It was the first community on the East Coast certified NOAA Tsunami Ready, and its beaches and river shoreline support nesting sea turtles and manatee habitat. Guard-gated Lansing Island, with waterfront homes reached by a covered drawbridge, is one of its best-known communities.',
  schools:
    'Most Indian Harbour Beach addresses are zoned for Ocean Breeze Elementary, Hoover Middle, and Satellite High School, though some are zoned for DeLaura Middle instead.',
  flood:
    'Most of Indian Harbour Beach is in FEMA’s lower-risk Zone X. By FEMA’s map, about 4% of the homes and condos listed or sold here in the past year sit in a high-risk zone (AE or VE), mainly along the river and canals. Lenders usually require flood insurance in a high-risk zone, so check the zone on any property you’re considering.',
  homes:
    'Indian Harbour Beach homes for sale range from established single-family neighborhoods to waterfront homes along the Banana River and on guard-gated Lansing Island. Many have no HOA, while some communities, like Lansing Island, carry their own association fees.',
  condos:
    'Indian Harbour Beach condos include oceanfront and riverside communities, each with its own association, and fees vary widely by building — confirm what’s included on each listing.',
  land: 'Indian Harbour Beach is largely built out, so lots and land for sale are limited and typically infill homesites, some with Banana River access.',
  ocean:
    'Oceanfront property in Indian Harbour Beach sits along beaches where sea turtles nest each season, between Indialantic and Satellite Beach.',
  neighborhoods: [
    { href: '/neighborhoods/lansing-island', label: 'Lansing Island' },
    { href: '/neighborhoods/harbour-isles', label: 'Harbour Isles' },
    { href: '/neighborhoods/harbour-lights', label: 'Harbour Lights' },
  ],
  river: 'Banana River',
  riverfront:
    'Riverfront property in Indian Harbour Beach sits along the Banana River, including guard-gated Lansing Island, where nearly every homesite has direct water access.',
  descriptions: {
    oceanfrontListings:
      'Browse every oceanfront home and condo for sale in Indian Harbour Beach, FL — Atlantic beachfront between Indialantic and Satellite Beach.',
    riverfrontListings:
      'Browse Indian Harbour Beach riverfront homes, condos, and land for sale on the Banana River, including guard-gated Lansing Island.',
    listings:
      'Indian Harbour Beach real estate in one place — homes, condos, and land for sale on the barrier island between Indialantic and Satellite Beach.',
    homes:
      'Browse Indian Harbour Beach homes for sale — established neighborhoods and Banana River waterfront homes, including guard-gated Lansing Island.',
    condos:
      'Browse Indian Harbour Beach condos for sale — oceanfront and riverside condos between Indialantic and Satellite Beach, with HOA fee info.',
    land: 'Browse lots and land for sale in Indian Harbour Beach, FL — infill homesites on the barrier island between the Atlantic and the Banana River.',
    oceanfrontHomes:
      'Browse oceanfront homes for sale in Indian Harbour Beach, FL — direct Atlantic beach access on sea turtle nesting beaches in South Brevard.',
    oceanfrontCondos:
      'Browse oceanfront condos for sale in Indian Harbour Beach, FL — beachfront buildings between Indialantic and Satellite Beach.',
  },
});

const MELBOURNE_RIVER_SEO = buildRiverCitySeo({
  slug: 'melbourne',
  name: 'Melbourne',
  placeDescription:
    'Melbourne is Brevard County’s second-largest city, on the Florida mainland along the Indian River Lagoon, separate from the barrier island town of Melbourne Beach.',
  riverTitle: 'Melbourne, FL Riverfront Real Estate | Indian River Lagoon',
  description:
    'Browse Melbourne riverfront homes, condos, and land for sale on the Indian River Lagoon, from Downtown Melbourne to the Eau Gallie Arts District.',
  town: 'Melbourne is Brevard County’s second-largest city, after Palm Bay — a mainland hub along the Indian River Lagoon with two historic downtown districts, separate from the beach town of Melbourne Beach across the lagoon.',
  titleName: 'Melbourne, FL',
  altNames: ['Melbourne, Florida'],
  riverfront:
    'Riverfront property in Melbourne faces the Indian River Lagoon along the mainland shore, from homes near Historic Downtown Melbourne and the Eau Gallie Arts District to riverfront estates, with the beaches a causeway away.',
  riverFlood:
    'Waterfront and low-lying areas near the river can fall into FEMA’s AE flood zone, while most of the city sits in the lower-risk X zone, so check the exact zone for any riverfront property.',
  flood:
    'Most of Melbourne sits in FEMA’s lower-risk X flood zone, while waterfront and low-lying areas near the river can fall into the AE zone — check the zone on any property you’re considering.',
  schools:
    'School zoning varies significantly by neighborhood in Melbourne — listings are most commonly zoned for University Park, Quest, or Suntree Elementary; Johnson, DeLaura, or Stone Middle; and Viera, Melbourne, or Eau Gallie High School.',
  overview:
    'Incorporated in 1888 and merged with Eau Gallie in 1969, Melbourne is home to Melbourne Orlando International Airport, L3Harris Technologies’ headquarters, and two downtown districts — Historic Downtown Melbourne and the Eau Gallie Arts District. It has about 88,000 residents (2025 estimate), with a younger median age than the beach towns.',
  homes:
    'Melbourne homes for sale range from older, established neighborhoods with no HOA to newer subdivisions, riverfront homes, and golf communities like Suntree. Newer communities carry HOA fees — as of December 2026, most run about $20 to $400 a month.',
  condos:
    'Melbourne condos range from starter condos to units in newer buildings near the river and the two downtown districts, with association fees that vary by building — confirm what’s included on each listing.',
  land: 'As Brevard County’s second-largest city, Melbourne has far more vacant land than the barrier islands, from infill lots in established neighborhoods to larger parcels for new construction.',
  descriptions: {
    listings:
      'Melbourne, FL real estate in one place — homes, condos, and land for sale in Brevard’s second-largest city, from Downtown Melbourne to the Eau Gallie Arts District.',
    homes:
      'Browse Melbourne, FL homes for sale — established neighborhoods, newer subdivisions, and riverfront homes in Brevard County’s second-largest city.',
    condos:
      'Browse Melbourne, FL condos for sale — from starter condos to newer buildings near the Indian River and two historic downtowns, with HOA info.',
    land: 'Browse lots and land for sale in Melbourne, FL — infill lots and larger parcels in Brevard County’s second-largest city on the Indian River Lagoon.',
  },
  neighborhoods: [{ href: '/neighborhoods/suntree', label: 'Suntree' }],
});

const ROCKLEDGE_RIVER_SEO = buildRiverCitySeo({
  slug: 'rockledge',
  name: 'Rockledge',
  placeDescription:
    'Rockledge is Brevard County’s oldest incorporated city, on the Florida mainland along the Indian River Lagoon between Cocoa and Viera.',
  riverTitle: 'Rockledge Riverfront Real Estate | Indian River Lagoon',
  description:
    'Browse Rockledge riverfront homes, condos, and land for sale on the Indian River Lagoon, including historic riverfront homes in Brevard’s oldest city.',
  town: 'Rockledge is Brevard County’s oldest incorporated city — a mainland community along the Indian River Lagoon between Cocoa and Viera, with historic riverfront homes and newer subdivisions to the west.',
  riverfront:
    'Riverfront property in Rockledge faces the Indian River Lagoon, home to some of Brevard County’s oldest riverfront homes, dating back to the city’s 1880s citrus and river-tourism roots.',
  overview:
    'Founded in 1887, Rockledge is the oldest incorporated city in Brevard County, rooted in citrus groves and early Indian River tourism. Today it’s a mainland community of about 27,700 people between Cocoa to the north and Viera and Melbourne to the south, with 17 public parks and a mature, established character.',
  homes:
    'Rockledge homes for sale range from historic homes along the Indian River to newer subdivisions west toward Viera. Most older neighborhoods carry no HOA, while newer subdivisions do — as of December 2026, most run about $15 to $410 a month.',
  condos:
    'Rockledge condos and townhomes offer a lower-maintenance option in a mainland city between Cocoa and Viera, with association fees that vary by community — confirm what’s included on each listing.',
  land: 'Rockledge has more room for new construction than the built-out barrier islands, from infill lots in established neighborhoods to sites in its newer areas west toward Viera.',
  flood:
    'As a mainland city with no oceanfront, Rockledge generally carries lower flood risk than the barrier islands — most of the city sits in FEMA’s X zone, though low-lying areas along the river can fall into the AE zone.',
  descriptions: {
    listings:
      'Rockledge, FL real estate in one place — homes, condos, and land for sale in Brevard County’s oldest city, on the Indian River between Cocoa and Viera.',
    homes:
      'Browse Rockledge homes for sale — historic riverfront homes and newer subdivisions toward Viera in Brevard County’s oldest incorporated city.',
    condos:
      'Browse Rockledge condos and townhomes for sale in a mainland city on the Indian River Lagoon, between Cocoa and Viera, with HOA fee info.',
    land: 'Browse lots and land for sale in Rockledge, FL — infill lots and new-construction sites in Brevard County’s oldest city, between Cocoa and Viera.',
  },
  riverFlood:
    'As a mainland city with no oceanfront, Rockledge generally carries lower flood risk than the barrier islands, but low-lying areas along the river can fall into FEMA’s AE zone — check the exact zone for any riverfront property.',
  schools:
    'Rockledge listings are most commonly zoned for Golfview, Andersen, Williams, or Manatee Elementary; Kennedy or McNair Middle; and Rockledge or Viera High School.',
});

const MERRITT_ISLAND_RIVER_SEO = buildRiverCitySeo({
  slug: 'merritt-island',
  name: 'Merritt Island',
  placeDescription:
    'Merritt Island is an unincorporated river island community in Brevard County, Florida, between the Indian River and the Banana River, west of Cocoa Beach.',
  riverTitle: 'Merritt Island Riverfront Real Estate | Brevard County, FL',
  description:
    'Browse Merritt Island riverfront homes, condos, and land for sale on the Indian River and Banana River, between the mainland and Cocoa Beach.',
  town: 'Merritt Island is a large, unincorporated river island between the Indian River and the Banana River — not oceanfront itself, but bordered on the north by Kennedy Space Center and the Merritt Island National Wildlife Refuge.',
  riverfront:
    'Merritt Island fronts both the Indian River and the Banana River rather than the Atlantic, so riverfront property here includes homes facing either river, from established central neighborhoods to quieter areas on the south end of the island.',
  riverFlood:
    'Riverfront and low-lying areas commonly fall into FEMA’s AE flood zone, while inland parts of the island sit in the lower-risk X zone, so check the exact zone for any riverfront property.',
  flood:
    'Riverfront and low-lying areas commonly fall into FEMA’s AE flood zone, while inland parts of the island sit in the lower-risk X zone — check the zone on any property you’re considering.',
  schools:
    'Most Merritt Island addresses are zoned for Jefferson Middle and Merritt Island High School, with elementary zoning split mainly between Carroll, Tropical, and Audubon Elementary.',
  overview:
    'Merritt Island sits between the mainland and the barrier islands of Cocoa Beach and Cape Canaveral, fronting the Indian and Banana Rivers rather than the Atlantic. It’s unincorporated Brevard County, with a mature population, established central neighborhoods, quieter residential areas to the south, and the Merritt Island National Wildlife Refuge — home to roughly 356 bird species — on its north end.',
  homes:
    'Merritt Island homes for sale range from established central neighborhoods to riverfront homes and quieter residential areas on the south end, including South Merritt Island. Most single-family neighborhoods carry no HOA or a modest one — as of December 2026, most fees run about $25 to $145 a month — while some riverfront and newer communities carry higher fees.',
  condos:
    'Merritt Island condos and townhomes offer lower-maintenance living between the mainland and Cocoa Beach, with association fees that vary by community — confirm what’s included on each listing.',
  land: 'Merritt Island has more room than the built-out barrier islands, so lots and land for sale range from infill lots in established neighborhoods to homesites near the rivers.',
  descriptions: {
    listings:
      'Merritt Island real estate in one place — homes, condos, and land for sale between the Indian and Banana Rivers, west of Cocoa Beach.',
    homes:
      'Browse Merritt Island homes for sale — established neighborhoods and riverfront homes between the Indian and Banana Rivers, near Kennedy Space Center.',
    condos:
      'Browse Merritt Island condos and townhomes for sale between the Indian River and Banana River, minutes from Cocoa Beach, with HOA fee info.',
    land: 'Browse lots and land for sale on Merritt Island, FL — infill lots and homesites between the Indian and Banana Rivers, near Kennedy Space Center.',
  },
  neighborhoods: [{ href: '/neighborhoods/south-merritt-island', label: 'South Merritt Island' }],
});

const VIERA_SEO = buildRiverCitySeo({
  slug: 'viera',
  name: 'Viera',
  placeDescription:
    'Viera is the original, east-of-I-95 half of the Viera master-planned community in Brevard County, Florida, near the Brevard Zoo and The Avenue Viera, with more than 100 miles of trails.',
  town: 'Viera is the original half of the Viera master-planned community — inland, east of I-95 and separate from newer Viera West, with The Avenue Viera’s shops and restaurants just across the interstate and more than 100 miles of trails.',
  overview:
    'Developed by The Viera Company (A. Duda & Sons) starting in 1989, Viera spans about 14,500 acres split into Viera and Viera West, with roughly half the land set aside for conservation. Viera itself has around 11,700 residents across a mix of neighborhoods, including several active-adult communities, plus the Brevard Zoo, with The Avenue Viera’s shops and restaurants, Duran Golf Club and the USSSA Space Coast Complex just across I-95.',
  schools: 'Most Viera homes are zoned for Viera Elementary, Viera Middle, and Viera High School, though exact zoning can vary by neighborhood.',
  flood:
    'Viera sits inland, so most of the community falls in FEMA’s lower-risk X flood zone, though low-lying areas near ponds or preserved wetlands can carry a designation — check the zone on any property you’re considering.',
  homes:
    'Viera homes for sale span a mix of master-planned neighborhoods, from established single-family streets to several active-adult communities and custom homes in Aripeka and the gated Adelaide community on Lake Adelaide, close to Duran Golf Club and the Brevard Zoo. Nearly every home belongs to an HOA, and many neighborhoods also fall within a community development district (CDD), a separate fee that funds master-plan roads, parks, and infrastructure.',
  condos:
    'Viera condos and townhomes give a lower-maintenance option near The Avenue Viera’s 80-plus shops and restaurants. Like Viera’s homes, they typically carry an HOA and may fall within a community development district (CDD) — confirm both fees on each listing.',
  land: 'Lots and land for sale in Viera are mostly homesites within the master plan, including the custom-build community of Aripeka with its own recognized builders.',
  neighborhoods: [
    { href: '/neighborhoods/aripeka', label: 'Aripeka homes for sale' },
    // 2026-10-08, per Ryan: Adelaide's page is titled Viera, so link it here too.
    { href: '/neighborhoods/adelaide', label: 'Adelaide homes for sale' },
    { href: '/neighborhoods/modern-duran', label: 'Modern Duran homes for sale' },
    { href: '/neighborhoods/baytree', label: 'Baytree homes for sale' },
    { href: '/neighborhoods/indian-river-colony-club', label: 'Indian River Colony Club homes for sale' },
  ],
  descriptions: {
    listings:
      'Viera real estate in one place — homes, condos, and land for sale in Brevard’s master-planned community near The Avenue Viera and the Brevard Zoo.',
    homes:
      'Browse Viera homes for sale — master-planned neighborhoods, active-adult communities, and custom homes near The Avenue Viera and Duran Golf Club.',
    condos:
      'Browse Viera condos and townhomes for sale near The Avenue Viera’s shops and restaurants, with HOA and CDD fee info.',
    land: 'Browse lots and land for sale in Viera, FL — homesites in Brevard’s master-planned community, including the custom-build community of Aripeka.',
  },
});

// Viera West neighborhood links (2026-10-04, per Ryan) — every Viera West
// neighborhood page on the site, shown as a link row near the top of the
// Viera West listing pages (components/NeighborhoodLinkRow.js) and in their
// About section. 55+ communities are labeled.
export const VIERA_WEST_NEIGHBORHOOD_LINKS = [
  { href: '/neighborhoods/viera-builders-communities-viera-west', label: 'Viera Builders Communities' },
  { href: '/neighborhoods/adelaide', label: 'Adelaide' },
  { href: '/neighborhoods/aripeka', label: 'Aripeka' },
  { href: '/neighborhoods/summer-lakes', label: 'Summer Lakes' },
  { href: '/neighborhoods/pangea-park', label: 'Pangea Park' },
  { href: '/neighborhoods/reeling-park', label: 'Reeling Park' },
  { href: '/neighborhoods/laurasia', label: 'Laurasia' },
  ...Object.entries(VIERA_WEST_NEIGHBORHOOD_PAGES)
    .sort(([, a], [, b]) => Number(Boolean(a.senior)) - Number(Boolean(b.senior)))
    .map(([slug, page]) => ({
      href: `/neighborhoods/${slug}`,
      label: page.senior ? `${page.name} (55+)` : page.name,
    })),
];

// Neighborhood link rows by city slug (see components/NeighborhoodLinkRow.js).
export const CITY_NEIGHBORHOOD_LINKS = {
  'viera-west': VIERA_WEST_NEIGHBORHOOD_LINKS,
  'melbourne-beach': MELBOURNE_BEACH_NEIGHBORHOOD_LINKS,
  // 2026-10-16 (per Ryan): South Merritt Island near the top of the
  // Merritt Island pages.
  'merritt-island': [
    { href: '/neighborhoods/south-merritt-island', label: 'South Merritt Island' },
    { href: '/neighborhoods/diana-shores', label: 'Diana Shores' },
    { href: '/neighborhoods/villa-de-palmas', label: 'Villa de Palmas' },
    { href: '/neighborhoods/catalina-isle', label: 'Catalina Isle Estates' },
  ],
  'cocoa-beach': [{ href: '/neighborhoods/cocoa-isles', label: 'Cocoa Isles' }],
  indialantic: [{ href: '/neighborhoods/indialantic-by-the-sea', label: 'Indialantic by the Sea' }],
  // 2026-11-08 (per Ryan's ranking report: Satellite Beach and Indian
  // Harbour Beach homes searches rank on page 3+): the same in-page
  // neighborhood row Melbourne Beach has.
  'satellite-beach': [
    { href: '/neighborhoods/tortoise-island', label: 'Tortoise Island' },
    { href: '/neighborhoods/montecito', label: 'Montecito' },
    { href: '/neighborhoods/waterway-estates', label: 'Waterway Estates' },
  ],
  'indian-harbour-beach': [
    { href: '/neighborhoods/lansing-island', label: 'Lansing Island' },
    { href: '/neighborhoods/harbour-isles', label: 'Harbour Isles' },
    { href: '/neighborhoods/harbour-lights', label: 'Harbour Lights' },
  ],
};
const CITY_NEIGHBORHOOD_ROW_NAMES = {
  'viera-west': 'Viera West',
  'melbourne-beach': 'Melbourne Beach',
  'merritt-island': 'Merritt Island',
  'satellite-beach': 'Satellite Beach',
  'indian-harbour-beach': 'Indian Harbour Beach',
  'cocoa-beach': 'Cocoa Beach',
  indialantic: 'Indialantic',
};

// The link row a neighborhood page shows for its siblings ("Other Melbourne
// Beach neighborhoods: ..."), or null if it isn't in one of the rows above.
export function siblingNeighborhoodLinks(slug) {
  const href = `/neighborhoods/${slug}`;
  for (const [citySlug, links] of Object.entries(CITY_NEIGHBORHOOD_LINKS)) {
    if (links.some((l) => l.href === href)) {
      return {
        cityName: CITY_NEIGHBORHOOD_ROW_NAMES[citySlug],
        links: links.filter((l) => l.href !== href),
      };
    }
  }
  return null;
}

const VIERA_WEST_SEO = buildRiverCitySeo({
  slug: 'viera-west',
  name: 'Viera West',
  placeDescription:
    'Viera West is the newer, west-of-I-95 half of the Viera master-planned community in Brevard County, Florida.',
  town: 'Viera West is the newer, faster-growing half of the Viera master-planned community, west of I-95, with a family-oriented mix of established and newly built neighborhoods.',
  overview:
    'Viera West’s population nearly tripled between 2010 and 2020 (6,641 to 16,688 residents) as new phases of the master plan built out west of I-95. It’s a family-oriented community — about 64% married couples and nearly a third with kids under 18 — with a younger median age (45.2) than most Brevard cities, plus its share of the shops, schools, and recreation the broader Viera plan offers.',
  schools: 'Homes in Viera West are zoned for Viera High School; elementary (Quest, Viera, Christa McAuliffe or Manatee) and middle school (Kennedy, Viera, DeLaura or Johnson) vary by neighborhood.',
  flood:
    'Viera West sits inland, so most of the community falls in FEMA’s lower-risk X flood zone, though low-lying areas near ponds or preserved wetlands can carry a designation — check the zone on any property you’re considering.',
  homes:
    'Viera West homes for sale range from established neighborhoods to new construction by Viera Builders in communities like Laurasia, Pangea Park, and Reeling Park, plus custom homes in Adelaide and lakefront estates in Summer Lakes. Nearly every home belongs to an HOA, and many also fall within the Viera Stewardship District, a community development district (CDD) with a separate fee for master-plan infrastructure.',
  condos:
    'Viera West condos and townhomes include condos and villas in Heritage Isle, a gated 55+ community, and newer options like Pangea Park, where Viera Builders’ twinhomes (paired villas) are listed as townhouses on the MLS. Expect an HOA and often a community development district (CDD) fee — confirm both on each listing.',
  land: 'Lots and land for sale in Viera West are mostly homesites within the newer phases of the master plan, including custom-home communities like Adelaide.',
  neighborhoods: VIERA_WEST_NEIGHBORHOOD_LINKS,
  descriptions: {
    listings:
      'Viera West real estate in one place — homes, condos, and land for sale in the newer, west-of-I-95 half of Viera’s master-planned community.',
    homes:
      'Browse Viera West homes for sale — new construction by Viera Builders, custom homes in Adelaide, and established family neighborhoods west of I-95.',
    condos:
      'Browse Viera West condos and townhomes for sale, including newer Viera Builders options in Pangea Park, with HOA and CDD fee info.',
    land: 'Browse lots and land for sale in Viera West, FL — homesites in the newer phases of Viera’s master plan, including custom-home communities.',
  },
});

// City photos (2026-10-18, per Ryan), shown at the top of the About
// section on every page for that city (components/CityAboutSection.js)
// and listed in the image sitemap.
const VIERA_SIGN_PHOTO = {
  src: '/communities/viera-community-entrance-sign-viera-fl.webp',
  width: 1000,
  height: 742,
  alt: 'Viera community entrance sign in Viera, FL',
  caption: 'A Viera entrance sign in Viera, FL',
};
VIERA_SEO.photo = VIERA_SIGN_PHOTO;
VIERA_WEST_SEO.photo = VIERA_SIGN_PHOTO;

Object.assign(CITY_PAGE_SEO, {
  viera: VIERA_SEO,
  'viera-west': VIERA_WEST_SEO,
  melbourne: MELBOURNE_RIVER_SEO,
  rockledge: ROCKLEDGE_RIVER_SEO,
  'merritt-island': MERRITT_ISLAND_RIVER_SEO,
  'cocoa-beach': COCOA_BEACH_SEO,
  'satellite-beach': SATELLITE_BEACH_SEO,
  indialantic: INDIALANTIC_SEO,
  'indian-harbour-beach': INDIAN_HARBOUR_BEACH_SEO,
  'cape-canaveral': CAPE_CANAVERAL_SEO,
});

// Cocoa Beach condo pages, tuned from Search Console (2026-10-11, per
// Ryan): "cocoa beach condos for sale" averaged position ~25 and "cocoa
// beach oceanfront condos for sale" ~20, yet both already got clicks.
// Titles lead with the searched wording, descriptions start with the live
// count, and a where-to-find section links each area's building pages.
const cocoaBuilding = (slug, label) => ({ href: `/cocoa-beach/condos/${slug}`, label });
const COCOA_CONDO_AREAS = [
  {
    label: 'North Atlantic Avenue oceanfront towers',
    oceanfront: true,
    links: [
      cocoaBuilding('2100-towers', '2100 Towers'),
      cocoaBuilding('twin-towers', 'Twin Towers'),
      cocoaBuilding('royale-towers', 'Royale Towers'),
      cocoaBuilding('the-diplomat', 'The Diplomat'),
      cocoaBuilding('saturn', 'Saturn'),
      cocoaBuilding('windrush', 'Windrush'),
      cocoaBuilding('windward-east', 'Windward East'),
      cocoaBuilding('stonewood-towers', 'Stonewood Towers'),
      cocoaBuilding('xanadu', 'Xanadu'),
      cocoaBuilding('beach-winds', 'Beach Winds'),
      cocoaBuilding('sandcastles', 'Sandcastles'),
    ],
  },
  {
    label: 'Downtown oceanfront, by the Minutemen Causeway',
    oceanfront: true,
    links: [cocoaBuilding('the-surf-at-cocoa-beach', 'The Surf at Cocoa Beach'), cocoaBuilding('boardwalk', 'Boardwalk')],
  },
  {
    label: 'South Cocoa Beach oceanfront, on Ocean Beach Boulevard',
    oceanfront: true,
    links: [
      cocoaBuilding('emerald-seas', 'Emerald Seas'),
      cocoaBuilding('conquistador', 'Conquistador'),
      cocoaBuilding('kaia-residence', 'Kaia Residence'),
      cocoaBuilding('villa-vista', 'Villa Vista'),
      cocoaBuilding('atlantique', 'Atlantique'),
      cocoaBuilding('majestic-seas', 'Majestic Seas'),
      cocoaBuilding('the-sea-oats', 'The Sea Oats'),
    ],
  },
  {
    label: 'South Atlantic Avenue oceanfront',
    oceanfront: true,
    links: [cocoaBuilding('hacienda-del-mar', 'Hacienda Del Mar'), cocoaBuilding('waters-edge', 'Waters Edge')],
  },
  {
    label: 'Banana River side',
    links: [
      cocoaBuilding('harbor-isles', 'Harbor Isles'),
      cocoaBuilding('four-seasons', 'Four Seasons'),
      cocoaBuilding('fountain-cove', 'Fountain Cove'),
      cocoaBuilding('banana-bay', 'Banana Bay'),
      cocoaBuilding('magnolia-bay', 'Magnolia Bay'),
      cocoaBuilding('river-lakes', 'River Lakes'),
      cocoaBuilding('windward-apartments', 'Windward Apartments'),
    ],
  },
  {
    label: 'A short walk to the beach',
    links: [cocoaBuilding('oceana-of-cocoa-beach', 'Oceana of Cocoa Beach'), cocoaBuilding('avon-by-the-sea', 'Avon By The Sea')],
  },
];
Object.assign(COCOA_BEACH_SEO.pages['condos-for-sale'], {
  title: 'Cocoa Beach FL Condos for Sale | Oceanfront & Riverside',
  description: 'Oceanfront towers and riverside condos, with HOA fees and a page for each building. Updated hourly from the MLS.',
  liveCount: true,
  areasHeading: 'Where to find condos in Cocoa Beach',
  areas: COCOA_CONDO_AREAS.map(({ oceanfront, ...a }) => a),
});
// Homes page (2026-12-31, per Ryan): the title repeated the town name and the
// description had no live count.
Object.assign(COCOA_BEACH_SEO.pages['homes-for-sale'], {
  title: 'Cocoa Beach FL Homes for Sale | Canal & Oceanside Homes',
  description: 'Canal-front homes on the Banana River and oceanside homes near the beach, with prices by neighborhood. Updated hourly from the MLS.',
  liveCount: true,
});
Object.assign(COCOA_BEACH_SEO.pages['oceanfront-condos-for-sale'], {
  title: 'Cocoa Beach FL Oceanfront Condos for Sale | Beachfront',
  description: 'Beachfront buildings along about 6 miles of shoreline, with HOA fees and building pages. Updated hourly from the MLS.',
  liveCount: true,
  areasHeading: 'Cocoa Beach oceanfront condo buildings',
  areas: COCOA_CONDO_AREAS.filter((a) => a.oceanfront).map(({ oceanfront, ...a }) => a),
});

// Indialantic pages, tuned from the first weekly ranking email (2026-10-15,
// per Ryan: "Do Indialantic next"). Its searches sat around position 40
// ("indialantic homes for sale" 41, "indialantic real estate" 38), so it
// gets the same treatment that moved Melbourne Beach and Cocoa Beach:
// titles lead with the "Indialantic FL" wording people search, the homes
// and condo descriptions start with the live count, the homes page gets a
// where-to-find section, and the condo pages a building comparison table
// (COMPARISON_CITIES in lib/condoBuildings.js).
const indialanticBuilding = (slug, label) => ({ href: `/indialantic/condos/${slug}`, label });
Object.assign(INDIALANTIC_SEO.pages.listings, {
  title: 'Indialantic FL Real Estate | Homes, Condos & Land for Sale',
  keywords: ['Indialantic real estate', 'Indialantic FL real estate', 'Indialantic homes for sale', 'Indialantic condos for sale', 'Indialantic Florida real estate', 'Indialantic land for sale'],
});
Object.assign(INDIALANTIC_SEO.pages['homes-for-sale'], {
  title: 'Indialantic FL Homes for Sale | Oceanfront & Riverfront',
  description: 'Established beach homes between the Indian River and the Atlantic, from oceanfront to riverfront, across the causeway from Melbourne. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Indialantic homes for sale', 'Indialantic FL homes for sale', 'Indialantic houses for sale', 'houses for sale Indialantic', 'Indialantic real estate', 'Indialantic oceanfront homes', 'Indialantic riverfront homes'],
  areasHeading: 'Where to find homes in Indialantic',
  areas: [
    { label: 'Oceanfront homes', href: '/indialantic/oceanfront-homes-for-sale', text: 'Homes directly on the Atlantic along scenic A1A, with private beach access.' },
    { label: 'Riverfront homes', href: '/indialantic/riverfront-listings', text: 'Homes on the Indian River Lagoon side of the island, facing mainland Melbourne, with the beach a short walk or bike ride away.' },
    { label: 'In between', text: 'Most Indialantic homes sit on quiet, established streets between the river and the ocean, where most carry no HOA or only a modest fee and every address is a few minutes from the beach.' },
    { label: 'Nearby beach towns', links: [{ href: '/melbourne-beach/homes-for-sale', label: 'Melbourne Beach homes' }, { href: '/indian-harbour-beach/homes-for-sale', label: 'Indian Harbour Beach homes' }, { href: '/satellite-beach/homes-for-sale', label: 'Satellite Beach homes' }] },
  ],
});
Object.assign(INDIALANTIC_SEO.pages['condos-for-sale'], {
  title: 'Indialantic FL Condos for Sale | Oceanfront & Beachside',
  description: 'Oceanfront and beachside condos on scenic A1A, with HOA fees and a page for each building. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Indialantic condos for sale', 'Indialantic FL condos for sale', 'condos for sale Indialantic', 'Indialantic oceanfront condos', 'Indialantic townhomes for sale'],
  areasHeading: 'Indialantic condo buildings',
  areas: [
    {
      label: 'Oceanfront on A1A',
      links: [
        indialanticBuilding('the-villager', 'The Villager'),
        indialanticBuilding('vizcaya', 'Vizcaya'),
        indialanticBuilding('commodore-club', 'Commodore Club'),
        indialanticBuilding('the-duval', 'The Duval'),
        indialanticBuilding('magnolia-key', 'Magnolia Key'),
        indialanticBuilding('miramar', 'Miramar'),
        indialanticBuilding('2795-ocean', '2795 Ocean'),
        indialanticBuilding('1625-ocean', '1625 Ocean'),
        indialanticBuilding('abacos', 'Abacos'),
        indialanticBuilding('the-palm-beach', 'The Palm Beach'),
        indialanticBuilding('indialantic-1', 'Indialantic 1'),
        indialanticBuilding('royal-palm', 'Royal Palm'),
        indialanticBuilding('sandy-kaye', 'Sandy Kaye'),
        indialanticBuilding('ocean-sands', 'Ocean Sands'),
        indialanticBuilding('the-reef', 'The Reef'),
      ],
    },
    {
      label: 'Other beachside buildings',
      links: [
        indialanticBuilding('oceanview', 'Oceanview'),
        indialanticBuilding('palm-colony-club', 'Palm Colony Club'),
        indialanticBuilding('townhomes-of-paradise-beach', 'Townhomes of Paradise Beach'),
        indialanticBuilding('beach-club', 'Beach Club'),
        indialanticBuilding('indialantic-villas', 'Indialantic Villas'),
        indialanticBuilding('ocean-side-village', 'Ocean Side Village'),
      ],
    },
  ],
});
Object.assign(INDIALANTIC_SEO.pages['oceanfront-condos-for-sale'], {
  title: 'Indialantic FL Oceanfront Condos for Sale | Beachfront',
  description: 'Beachfront buildings on scenic A1A, from 1970s classics to new construction, with HOA fees and building pages. Updated hourly from the MLS.',
  liveCount: true,
});
Object.assign(INDIALANTIC_SEO.pages['oceanfront-homes-for-sale'], {
  title: 'Indialantic FL Oceanfront Homes for Sale | Beachfront',
});

// Satellite Beach pages (2026-10-15, per Ryan: "Do Satellite Beach next").
// The first weekly ranking email had "satellite beach condos for sale"
// jumping to ~10 (page 1), so that page's title and description stay as
// they are and it only gains the building comparison table
// (COMPARISON_CITIES). Homes ("satellite beach homes for sale" ~42) and
// the main/oceanfront pages get the Indialantic treatment: titles lead
// with "Satellite Beach FL", live counts, and a where-to-find section.
Object.assign(SATELLITE_BEACH_SEO.pages.listings, {
  title: 'Satellite Beach FL Real Estate | Homes, Condos & Land',
  keywords: ['Satellite Beach real estate', 'Satellite Beach FL real estate', 'Satellite Beach Florida real estate', 'Satellite Beach homes for sale', 'Satellite Beach condos for sale', 'real estate Satellite Beach'],
});
Object.assign(SATELLITE_BEACH_SEO.pages['homes-for-sale'], {
  title: 'Satellite Beach FL Homes for Sale | Canal & Oceanfront',
  description: 'Established neighborhoods, canal-front homes with Banana River access, oceanfront homes and guard-gated Tortoise Island. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Satellite Beach homes for sale', 'Satellite Beach FL homes for sale', 'Satellite Beach houses for sale', 'houses for sale Satellite Beach', 'Satellite Beach Florida houses for sale', 'Satellite Beach canal homes', 'Satellite Beach waterfront homes'],
  areasHeading: 'Where to find homes in Satellite Beach',
  areas: [
    { label: 'Oceanfront homes', href: '/satellite-beach/oceanfront-homes-for-sale', text: 'Homes directly on the Atlantic, on restored beaches where sea turtles nest each season.' },
    { label: 'Canal-front and riverfront homes', href: '/satellite-beach/riverfront-listings', text: 'Homes on the Banana River and its canals on the west side of the island, many with boat access and sunset views.' },
    { label: 'Tortoise Island', href: '/neighborhoods/tortoise-island', text: 'A guard-gated waterfront community on deep-water canals in South Patrick Shores.' },
    { label: 'Montecito', href: '/neighborhoods/montecito', text: 'A gated community of newer homes and townhomes with a beach path, clubhouse and pool.' },
    { label: 'Established neighborhoods', text: 'Most Satellite Beach homes sit in established single-family neighborhoods between the river and the ocean, and single-family homes are more likely to have no HOA or a smaller one than the city’s condos.' },
    { label: 'Nearby beach towns', links: [{ href: '/indian-harbour-beach/homes-for-sale', label: 'Indian Harbour Beach homes' }, { href: '/indialantic/homes-for-sale', label: 'Indialantic homes' }, { href: '/cocoa-beach/homes-for-sale', label: 'Cocoa Beach homes' }] },
  ],
});
Object.assign(SATELLITE_BEACH_SEO.pages['oceanfront-condos-for-sale'], {
  title: 'Satellite Beach FL Oceanfront Condos for Sale | Beachfront',
  description: 'Beachfront buildings on restored Atlantic beaches in South Brevard’s largest beach city, with HOA fees and building pages. Updated hourly from the MLS.',
  liveCount: true,
});
Object.assign(SATELLITE_BEACH_SEO.pages['oceanfront-homes-for-sale'], {
  title: 'Satellite Beach FL Oceanfront Homes for Sale | Beachfront',
});

// Indian Harbour Beach pages (2026-10-15, per Ryan: "Do Indian Harbour Beach
// next"). Same treatment as Indialantic: titles lead with "Indian Harbour
// Beach FL", live counts on the homes and condo descriptions, a
// where-to-find section on the homes page, the condo buildings by area,
// and the building comparison table (COMPARISON_CITIES). Ryan's keyword
// list mostly says "Indian Harbour" without "Beach", so keywords cover
// both.
const ihbBuilding = (slug, label) => ({ href: `/indian-harbour-beach/condos/${slug}`, label });
Object.assign(INDIAN_HARBOUR_BEACH_SEO.pages.listings, {
  title: 'Indian Harbour Beach FL Real Estate | Homes, Condos & Land',
  keywords: ['Indian Harbour Beach real estate', 'Indian Harbour Beach FL real estate', 'Indian Harbour real estate', 'Indian Harbour FL real estate', 'Indian Harbour Beach homes for sale', 'Indian Harbor Beach real estate'],
});
Object.assign(INDIAN_HARBOUR_BEACH_SEO.pages['homes-for-sale'], {
  title: 'Indian Harbour Beach FL Homes for Sale | Riverfront & Ocean',
  description: 'Established neighborhoods, Banana River waterfront homes, oceanfront homes and guard-gated Lansing Island. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Indian Harbour Beach homes for sale', 'Indian Harbour Beach FL homes for sale', 'Indian Harbour homes for sale', 'Indian Harbour houses for sale', 'houses for sale Indian Harbour', 'Indian Harbour FL homes for sale', 'Indian Harbor Beach homes for sale'],
  areasHeading: 'Where to find homes in Indian Harbour Beach',
  areas: [
    { label: 'Oceanfront homes', href: '/indian-harbour-beach/oceanfront-homes-for-sale', text: 'Homes directly on the Atlantic, on beaches where sea turtles nest each season.' },
    { label: 'Riverfront homes', href: '/indian-harbour-beach/riverfront-listings', text: 'Homes along the Banana River on the west side of the island, many with docks and water access.' },
    { label: 'Lansing Island', href: '/neighborhoods/lansing-island', text: 'A guard-gated island of waterfront homes, where nearly every homesite has direct water access.' },
    { label: 'Harbour Isles', href: '/neighborhoods/harbour-isles', text: 'Deep-water canal homes with docks and Banana River access, plus interior pool homes, minutes from the beach.' },
    { label: 'Harbour Lights', href: '/neighborhoods/harbour-lights', text: '1990s pool homes by the Grand Canal across from Lansing Island, with tennis, pickleball and a playground.' },
    { label: 'Established neighborhoods', text: 'Most Indian Harbour Beach homes sit in established single-family neighborhoods between the river and the ocean; HOA fees vary widely, from about $135 a quarter to around $1,250 a year, so confirm the fee on each listing.' },
    { label: 'Nearby beach towns', links: [{ href: '/satellite-beach/homes-for-sale', label: 'Satellite Beach homes' }, { href: '/indialantic/homes-for-sale', label: 'Indialantic homes' }, { href: '/melbourne-beach/homes-for-sale', label: 'Melbourne Beach homes' }] },
  ],
});
Object.assign(INDIAN_HARBOUR_BEACH_SEO.pages['condos-for-sale'], {
  title: 'Indian Harbour Beach FL Condos for Sale | Oceanfront',
  description: 'Oceanfront and riverside condo communities between Indialantic and Satellite Beach, with HOA fees and a page for each building. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Indian Harbour Beach condos for sale', 'Indian Harbour Beach FL condos for sale', 'Indian Harbour condos for sale', 'condos for sale Indian Harbour FL', 'Indian Harbour oceanfront condos for sale', 'Indian Harbor Beach condos for sale'],
  areasHeading: 'Indian Harbour Beach condo buildings',
  areas: [
    {
      label: 'Oceanfront on A1A',
      links: [
        ihbBuilding('gardenia-oceanfront', 'Gardenia Oceanfront'),
        ihbBuilding('indian-harbour-beach-club', 'Indian Harbour Beach Club'),
        ihbBuilding('lantana-oceanfront', 'Lantana Oceanfront'),
        ihbBuilding('ocean-walk', 'Ocean Walk'),
        ihbBuilding('somerset-oceanfront', 'Somerset Oceanfront'),
        ihbBuilding('the-cristal', 'The Cristal'),
      ],
    },
    {
      label: 'Riverside and other condo communities',
      links: [
        ihbBuilding('harbour-royale', 'Harbour Royale'),
        ihbBuilding('fortebello', 'Fortebello'),
        ihbBuilding('coquina-palms', 'Coquina Palms'),
        ihbBuilding('south-harbor-estates', 'South Harbor Estates'),
        ihbBuilding('condos-of-indian-harbour', 'The Condos of Indian Harbour'),
        ihbBuilding('marina-isles-club', 'Marina Isles Club'),
      ],
    },
  ],
});
Object.assign(INDIAN_HARBOUR_BEACH_SEO.pages['oceanfront-condos-for-sale'], {
  title: 'Indian Harbour Beach FL Oceanfront Condos for Sale',
  description: 'Beachfront buildings between Indialantic and Satellite Beach, with HOA fees and building pages. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Indian Harbour Beach oceanfront condos for sale', 'Indian Harbour oceanfront condos for sale', 'Indian Harbour Beach FL oceanfront condos', 'Indian Harbour Beach beachfront condos'],
});
Object.assign(INDIAN_HARBOUR_BEACH_SEO.pages['oceanfront-homes-for-sale'], {
  title: 'Indian Harbour Beach FL Oceanfront Homes for Sale',
});

// Merritt Island pages (2026-10-15, per Ryan: "Do Merritt Island next").
// Ryan's keyword list has the condo phrases (incl. "Merritt Island
// riverfront condos for sale"); the first weekly ranking email also showed
// "merritt island homes for sale" (~22) and "merritt island fl houses for
// sale" (~27) moving up. Titles lead with "Merritt Island FL", live counts
// on the homes and condo descriptions, and a where-to-find section on the
// homes page. No condo building pages here, so no comparison table.
Object.assign(MERRITT_ISLAND_RIVER_SEO.pages.listings, {
  title: 'Merritt Island FL Real Estate | Homes, Condos & Land',
  keywords: ['Merritt Island real estate', 'Merritt Island FL real estate', 'Merritt Island for sale', 'Merritt Island homes for sale', 'Merritt Island condos for sale', 'Merritt Island land for sale'],
});
Object.assign(MERRITT_ISLAND_RIVER_SEO.pages['homes-for-sale'], {
  title: 'Merritt Island FL Homes for Sale | Riverfront Homes',
  description: 'Established neighborhoods, Indian River and Banana River waterfront homes, and quieter South Merritt Island, minutes from Cocoa Beach. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Merritt Island homes for sale', 'Merritt Island FL homes for sale', 'Merritt Island houses for sale', 'Merritt Island FL houses for sale', 'houses for sale Merritt Island', 'Merritt Island riverfront homes', 'Merritt Island real estate'],
  areasHeading: 'Where to find homes on Merritt Island',
  areas: [
    { label: 'Riverfront homes', href: '/merritt-island/riverfront-listings', text: 'Homes facing the Indian River on the west side of the island or the Banana River on the east, many with docks.' },
    { label: 'South Merritt Island', href: '/neighborhoods/south-merritt-island', text: 'Quieter residential areas on the south end of the island, including riverfront homes.' },
    { label: 'Central Merritt Island', text: 'Established neighborhoods close to shopping, schools and the causeways to Cocoa Beach and the mainland, where most homes carry no HOA or a modest one.' },
    { label: 'Nearby', links: [{ href: '/cocoa-beach/homes-for-sale', label: 'Cocoa Beach homes' }, { href: '/viera/homes-for-sale', label: 'Viera homes' }, { href: '/satellite-beach/homes-for-sale', label: 'Satellite Beach homes' }] },
  ],
});
Object.assign(MERRITT_ISLAND_RIVER_SEO.pages['condos-for-sale'], {
  title: 'Merritt Island FL Condos for Sale | Condos & Townhomes',
  description: 'Condos and townhomes between the Indian River and Banana River, including riverfront condos, minutes from Cocoa Beach, with HOA fee info. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Merritt Island condos for sale', 'Merritt Island FL condos for sale', 'Merritt Island Florida condos for sale', 'condos for sale Merritt Island FL', 'condo for sale Merritt Island', 'Merritt Island riverfront condos for sale', 'Merritt Island townhomes for sale'],
});
// Riverfront lots (2026-11-08, per Ryan) — see WATER_LAND_PAGES.
MERRITT_ISLAND_RIVER_SEO.pages['riverfront-land-for-sale'] = {
  title: 'Merritt Island Riverfront Lots for Sale | Indian & Banana River',
  h1: 'Merritt Island Riverfront Lots for Sale',
  liveCount: true,
  description:
    'Riverfront lots and land for sale on Merritt Island, FL, on the Indian River, Banana River and their canals: build a waterfront home with a dock. Updated hourly from the MLS.',
  keywords: [
    'Merritt Island riverfront lots for sale',
    'Merritt Island waterfront lots for sale',
    'Merritt Island riverfront land for sale',
    'Merritt Island lots for sale',
    'waterfront lots Merritt Island FL',
  ],
  intro:
    'Browse riverfront lots for sale on Merritt Island, on the Indian River, the Banana River and the canals between them, where you can build a waterfront home with room for a dock.',
  aboutHeading: 'About Merritt Island Riverfront Lots',
  about: [
    'Merritt Island has more waterfront land for sale than anywhere else on the Space Coast: lots on the Indian River with sunset views toward the mainland, on the Banana River facing Cocoa Beach, and on deep-water canals with quick boating access to both rivers and Port Canaveral.',
    'Before you buy, check the flood zone (riverfront lots are often in FEMA’s AE zone, which sets the building elevation), any seawall or dock permits, and whether the lot has city sewer or needs septic. Ask Ryan for the survey and flood zone on any lot you’re considering.',
  ],
  agentNoun: 'riverfront lots',
};

Object.assign(MERRITT_ISLAND_RIVER_SEO.pages['riverfront-listings'], {
  title: 'Merritt Island Riverfront Homes & Condos for Sale | FL',
  // 2026-10-16 (per Ryan: "do the Merritt Island riverfront pages next"):
  // live count, dock/boating copy and a where-to-find section.
  description: 'Homes and condos on the Indian River and Banana River, many with docks and boat access to Port Canaveral and the Atlantic. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Merritt Island riverfront homes for sale', 'Merritt Island riverfront condos for sale', 'Merritt Island waterfront homes', 'Merritt Island waterfront homes for sale', 'Merritt Island homes with dock', 'Merritt Island riverfront real estate', 'Indian River homes Merritt Island', 'Banana River homes Merritt Island'],
  about: [
    'Merritt Island fronts two rivers rather than the Atlantic: the Indian River on its west shore, facing the mainland, and the Banana River on its east shore, facing Cocoa Beach. Merritt Island riverfront homes for sale face either river, and many waterfront homes sit on canals off the rivers instead, often with private docks.',
    'For boaters, the Canaveral Barge Canal crosses the island and links the Indian River and Banana River to Port Canaveral, where a lock opens to the Atlantic, so many Merritt Island waterfront homes have a route to the ocean. Fixed bridges and canal depths limit some boats, so check bridge clearances and water depth for any home you’re considering.',
    'Riverfront and low-lying areas commonly fall into FEMA’s AE flood zone, while inland parts of the island sit in the lower-risk X zone, so check the exact zone and flood insurance for any riverfront property. Most Merritt Island addresses are zoned for Jefferson Middle and Merritt Island High School, with elementary zoning split mainly between Carroll, Tropical, and Audubon Elementary.',
  ],
  areasHeading: 'Where to find riverfront homes on Merritt Island',
  areas: [
    { label: 'Indian River side', text: 'Homes on the west shore of the island, facing the mainland across the Indian River, with sunset views.' },
    { label: 'Banana River side', text: 'Homes on the east shore of the island, facing Cocoa Beach across the Banana River, with sunrise views.' },
    { label: 'South Merritt Island', href: '/neighborhoods/south-merritt-island', text: 'Quieter residential areas on the south end of the island, where the two rivers meet, including riverfront homes.' },
  ],
});

// Viera West (2026-10-15, per Ryan's Viera West keyword list). Titles lead
// with "Viera West FL", live counts on the homes and condo descriptions, and
// a where-to-find section on the homes and condo pages. Every fact below
// comes from the neighborhood entries above (COMMUNITY_SEO and
// VIERA_WEST_NEIGHBORHOOD_PAGES).
Object.assign(VIERA_WEST_SEO.pages.listings, {
  title: 'Viera West FL Real Estate | Homes, Condos & Land for Sale',
  keywords: ['Viera West real estate', 'Viera West FL real estate', 'Viera West Florida real estate', 'real estate Viera West', 'Viera West for sale', 'Viera West homes for sale', 'Viera West luxury real estate', 'Realtors Viera West'],
});
Object.assign(VIERA_WEST_SEO.pages['homes-for-sale'], {
  title: 'Viera West FL Homes for Sale | New Construction & Luxury',
  description: 'New construction by Viera Builders, gated custom and lakefront estate homes, and 55+ communities west of I-95. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Viera West homes for sale', 'Viera West FL homes for sale', 'Viera West houses for sale', 'houses for sale Viera West', 'Viera West Florida houses for sale', 'Viera West luxury real estate', 'Viera West new construction', 'Viera West real estate'],
  areasHeading: 'Where to find homes in Viera West',
  areas: [
    { label: 'Gated custom and luxury homes', links: [{ href: '/neighborhoods/adelaide', label: 'Adelaide' }, { href: '/neighborhoods/aripeka', label: 'Aripeka' }, { href: '/neighborhoods/summer-lakes', label: 'Summer Lakes' }], text: 'Custom homes on homesites up to an acre and more around Lake Adelaide, wooded homesites in Aripeka, and gated estate homes on an 80-acre lake in Summer Lakes.' },
    { label: 'New construction by Viera Builders', href: '/neighborhoods/viera-builders-communities-viera-west', links: [{ href: '/neighborhoods/laurasia', label: 'Laurasia' }, { href: '/neighborhoods/pangea-park', label: 'Pangea Park' }, { href: '/neighborhoods/reeling-park', label: 'Reeling Park' }, { href: '/neighborhoods/arrivas-village', label: 'Arrivas Village' }, { href: '/neighborhoods/avalonia', label: 'Avalonia' }, { href: '/neighborhoods/strom-park', label: 'Strom Park' }], text: 'Gated Mediterranean-style homes in Laurasia, villas and single-family homes in Pangea Park, Spanish Colonial courtyard homes in Reeling Park and Arrivas Village, homes and villas in Avalonia, and lake and preserve lots in Strom Park.' },
    { label: 'Sonoma at Viera', href: '/neighborhoods/sonoma-at-viera', text: 'A gated family community of 384 homesites near Summer Lakes, with many lakefront lots.' },
    { label: '55+ communities', links: [{ href: '/neighborhoods/del-webb-viera', label: 'Del Webb at Viera' }, { href: '/neighborhoods/heritage-isle', label: 'Heritage Isle' }, { href: '/neighborhoods/bridgewater-at-viera', label: 'Bridgewater at Viera' }], text: 'Three gated 55+ communities: Del Webb’s Catamaran Clubhouse, Heritage Isle next to Duran Golf Club, and Lennar’s Bridgewater.' },
  ],
});
Object.assign(VIERA_WEST_SEO.pages['condos-for-sale'], {
  title: 'Viera West FL Condos for Sale | Condos, Villas & Townhomes',
  description: 'Condos, villas and townhomes west of I-95, including Heritage Isle (55+) and Pangea Park villas, with HOA and CDD fee info. Updated hourly from the MLS.',
  liveCount: true,
  keywords: ['Viera West condos for sale', 'Viera West FL condos for sale', 'Viera West villas for sale', 'Viera West townhomes for sale', 'Heritage Isle condos', 'Pangea Park villas'],
  areasHeading: 'Where to find condos in Viera West',
  areas: [
    { label: 'Heritage Isle (55+)', href: '/neighborhoods/heritage-isle', text: 'Condos, villas and single-family homes in a gated 55+ community of about 1,600 homes next to Duran Golf Club.' },
    { label: 'Pangea Park', href: '/neighborhoods/pangea-park', text: 'New maintenance-free twinhomes (paired villas) by Viera Builders, about 1,480–1,920 square feet, listed as townhouses on the MLS; single-family lots are sold out.' },
    { label: 'Nearby', links: [{ href: '/viera/condos-for-sale', label: 'Viera condos' }, { href: '/viera-west/homes-for-sale', label: 'Viera West homes' }] },
  ],
});
Object.assign(VIERA_WEST_SEO.pages['land-for-sale'], {
  title: 'Viera West FL Lots & Land for Sale | Homesites',
});

