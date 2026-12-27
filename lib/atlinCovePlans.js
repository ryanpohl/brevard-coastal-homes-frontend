// Atlin Cove floor plans and starting prices (2026-12-27, per Ryan: "Build
// price table"). Google's AI Overview for "atlin cove homes for sale" quotes
// a starting price per plan, which our page didn't have. From Viera Builders'
// Atlin Cove page (vierabuilders.com/communities/atlin-cove), read 2026-12-27.
// Prices are for each plan's lowest-priced exterior (elevation A); B adds
// $3,490 and C adds $9,900. Update ATLIN_COVE_PLANS_AS_OF with new prices.
export const ATLIN_COVE_PLANS_AS_OF = 'December 27, 2026';

export const ATLIN_COVE_PLANS = [
  { name: 'Brisa', collection: 'Baltic', beds: 3, baths: 2, sqft: 1692, stories: 1, from: 457000 },
  { name: 'Brisa II', collection: 'Baltic', beds: 3, baths: 2.5, sqft: 2035, stories: 2, from: 507000 },
  { name: 'Crestview', collection: 'Chesapeake', beds: 3, baths: 2, sqft: 2067, stories: 1, from: 512000 },
  { name: 'Biloxi', collection: 'Baltic', beds: 3, baths: 2.5, sqft: 2260, stories: 2, from: 522000 },
  { name: 'Coral', collection: 'Chesapeake', beds: 4, baths: 3, sqft: 2404, stories: 1, from: 537000 },
  { name: 'Beacon', collection: 'Baltic', beds: 4, baths: 2.5, sqft: 2559, stories: 2, from: 547000 },
  { name: 'Caspian', collection: 'Chesapeake', beds: 4, baths: 2.5, sqft: 2670, stories: 2, from: 567000 },
  { name: 'Crystal', collection: 'Chesapeake', beds: 4, baths: 3.5, sqft: 3037, stories: 2, from: 597000 },
];
