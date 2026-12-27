// Floor plans and starting prices for Viera Builders neighborhoods
// (2026-12-27, per Ryan: "Build price table", then "Build Reeling Park
// table"). Google's AI Overviews for these neighborhoods quote a starting
// price per plan, which our pages didn't have. From each neighborhood's page
// on vierabuilders.com (/communities/<slug>), read on FLOOR_PLANS_AS_OF.
// Prices are for each plan's lowest-priced exterior (elevation A). Listed
// by price. Update the date with new prices.
export const FLOOR_PLANS_AS_OF = 'December 27, 2026';

const P = (name, beds, baths, stories, sqft, from) => ({ name, beds, baths, stories, sqft, from });

const FLOOR_PLANS = {
  'atlin-cove': {
    name: 'Atlin Cove',
    plans: [
      P('Brisa', 3, 2, 1, 1692, 457000),
      P('Brisa II', 3, 2.5, 2, 2035, 507000),
      P('Crestview', 3, 2, 1, 2067, 512000),
      P('Biloxi', 3, 2.5, 2, 2260, 522000),
      P('Coral', 4, 3, 1, 2404, 537000),
      P('Beacon', 4, 2.5, 2, 2559, 547000),
      P('Caspian', 4, 2.5, 2, 2670, 567000),
      P('Crystal', 4, 3.5, 2, 3037, 597000),
    ],
  },
  // The first four are the San Marco collection, the rest Castillo.
  'reeling-park': {
    name: 'Reeling Park',
    plans: [
      P('Alora II', 3, 2.5, 2, 1850, 497900),
      P('Soria II', 3, 3.5, 2, 1962, 518900),
      P('Cabrera II', 3, 2.5, 2, 2106, 541900),
      P('Merida II', 4, 3.5, 2, 2303, 543900),
      P('Almeria II', 4, 3, 2, 2601, 617900),
      P('Avila', 4, 3.5, 2, 2542, 632900),
      P('Granada II', 4, 3.5, 2, 2781, 643900),
      P('Mecina II', 4, 3.5, 2, 2852, 678900),
    ],
  },
};

export function floorPlansFor(slug) {
  return FLOOR_PLANS[slug] || null;
}
