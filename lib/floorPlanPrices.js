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
  // Calvin, Halo, Asher and (gated) Randon collections; Randon is Raiford,
  // Ramee, Atlas, Renoir and Renwick.
  'farallon-fields': {
    name: 'Farallon Fields',
    garage: 'Every plan has at least a two-car garage.',
    plans: [
      P('Charlotte', 3, 2, 1, 1721, 517400),
      P('Chase', 3, 2.5, 1, 2031, 541400),
      P('Charlotte II', 3, 3, 2, 2122, 573400),
      P('Henry', 3, 2.5, 1, 2172, 577400),
      P('Claire', 3, 2.5, 2, 2259, 594400),
      P('Hayes', 4, 3, 1, 2316, 597400),
      P('Chase II', 3, 3.5, 2, 2436, 608400),
      P('Harley', 4, 3.5, 1, 2536, 624400),
      P('Hayes II', 4, 4, 2, 2722, 651400),
      P('Hailey', 4, 3.5, 2, 3021, 688400),
      P('Aria', 4, 3, 1, 2824, 708400),
      P('Holland', 4, 3.5, 2, 3243, 712400),
      P('Raiford', 3, 3, 1, 2701, 761400),
      P('Ramee', 4, 3, 1, 2848, 783400),
      P('Atlas', 4, 4.5, 2, 3469, 812400),
      P('Raiford II', 3, 4, 2, 3042, 824400),
      P('Ramee II', 4, 4, 2, 3351, 853400),
      P('Renoir', 4, 3.5, 2, 3391, 869400),
      P('Renwick', 5, 5.5, 2, 3825, 905400),
    ],
  },
  // Carrington, Princeton, Kingston (and II) and Ellington are Silverado; the
  // rest are Inglenook. Some have a third (or golf-cart) garage space.
  laurasia: {
    name: 'Laurasia',
    garage: 'Every plan has at least a two-car garage.',
    plans: [
      P('Carrington', 4, 3.5, 1, 2672, 790400),
      P('Merryvale', 3, 3, 1, 2708, 793400),
      P('Princeton', 3, 3.5, 1, 2679, 798400),
      P('Kingston', 4, 4.5, 1, 2817, 819400),
      P('Mendocino', 3, 3.5, 1, 2931, 830400),
      P('Tamber', 4, 3.5, 1, 3167, 883400),
      P('Altamura', 4, 3.5, 1, 3176, 885400),
      P('Carrington II', 5, 4.5, 2, 3253, 888400),
      P('Kingston II', 5, 4.5, 2, 3554, 916400),
      P('Merryvale II', 4, 4, 2, 3529, 921400),
      P('Mendocino II', 4, 4.5, 2, 3696, 942400),
      P('Ellington', 5, 4.5, 2, 3937, 966400),
      P('Tamber II', 4, 4.5, 2, 3692, 966400),
      P('Altamura II', 5, 4.5, 2, 3884, 971400),
    ],
  },
};

export function floorPlansFor(slug) {
  return FLOOR_PLANS[slug] || null;
}
