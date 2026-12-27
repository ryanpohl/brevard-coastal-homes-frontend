// Builder tag on Aripeka listing cards (2026-12-27, per Ryan: "Lets do the
// builder tag in aripeka"). Aripeka has four builders, each assigned to
// specific lots. Only builder lots and homes get a tag; private-seller lots
// show nothing ("some lots could be private sellers so we don't have to do
// anything with those").
//
// Besides the backend's own `builder` (from the MLS listing agent and
// office), two sources: (1) the public description, when it names the builder by its
// full name ("lifestyle" alone is an ordinary word, so it doesn't count);
// (2) LOT_BUILDERS below, for builder listings whose description doesn't
// name the builder (from Ryan's MLS sheets). Add an address here when Ryan
// says which builder a new listing belongs to.
const LOT_BUILDERS = {
  '1526 gracewood': 'Stanley Homes', // MLS sheet: Stanley Homes LLC, 2026-12-27
  '8030 waxwing': 'LifeStyle Homes', // MLS sheet: Lifestyle Homes R.E. LLC
  '1532 lavender': 'CDS Builders', // MLS sheet: buyer must build with CDS
  '1471 lavender': 'CDS Builders', // private seller, but MLS sheet: "Exclusive builder in Phase 2 is CDS Builders" (Ryan, 2026-12-27)
  '1482 lavender': 'CDS Builders', // MLS sheet: buyer must build with CDS (Ryan, 2026-12-27)
  '1552 lavender': 'CDS Builders', // MLS sheet: buyer must build with CDS (Ryan, 2026-12-27)
  '1722 lavender': 'CDS Builders', // MLS sheet: buyer must build with CDS (Ryan, 2026-12-27)
  '1591 lavender': 'CDS Builders', // MLS sheet: buyer must build with CDS (Ryan, 2026-12-27)
};

const NAME_PATTERNS = [
  [/\blife ?style homes\b/i, 'LifeStyle Homes'],
  [/\bstanley homes\b/i, 'Stanley Homes'],
  [/\bjoyal homes\b/i, 'Joyal Homes'],
  [/\bCDS builders\b/i, 'CDS Builders'],
];

function isAripeka(listing) {
  return listing?.neighborhood?.slug === 'aripeka' || /^aripeka\b/i.test(listing?.subdivision || '');
}

// Resales get no tag (2026-12-27, per Ryan on 1772 Lavender: "this is a
// private resale. not sold by one of the builders"): a finished home's
// description often says who built it, so the description only counts for
// lots and homes still being built. LOT_BUILDERS always counts.
export function listingBuilderTag(listing) {
  if (!isAripeka(listing)) return null;
  const key = (listing.address || '').toLowerCase().split(/\s+/).slice(0, 2).join(' ');
  // listing.builder: worked out by the backend on each MLS sync
  // (listingBuilder.service.js); it already skips resales.
  let builder = LOT_BUILDERS[key] || listing.builder;
  const finished =
    listing.propertyType !== 'Land' && listing.yearBuilt && listing.yearBuilt < new Date().getFullYear();
  if (!builder && !finished) {
    const desc = listing.description || '';
    builder = NAME_PATTERNS.find(([re]) => re.test(desc))?.[1];
  }
  return builder ? `Builder: ${builder}` : null;
}
