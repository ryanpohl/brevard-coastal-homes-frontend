// "Moving to {Town}" Q&A on the city Area Guide pages (2026-12-11, per Ryan:
// Bing's AI answer for "moving to melbourne beach?" quoted only other sites'
// "Moving to Melbourne Beach 2026 guide" blog posts, and our Area Guide had
// no page answering a mover's questions). Shown open (not collapsed) and
// added to the page's single FAQPage schema.
//
// Facts come only from what the site already documents: the town guide in
// lib/constants.js (1.4 sq mi, incorporated 1923, median age 52, schools,
// flood zones, HOA), lib/nearby.js (restaurants, landmarks with coordinates,
// typical drive times from Ocean Ave at A1A; nearby distances are
// straight-line), plus the page's live MLS numbers passed in as `market`.
import { formatPrice } from '@/lib/constants';

function costAnswer(name, market) {
  const parts = [];
  if (market?.homes?.count) parts.push(`${market.homes.count} single-family homes for sale with a median asking price of ${formatPrice(market.homes.median)}`);
  if (market?.condos?.count) parts.push(`${market.condos.count} condos and townhomes at a median of ${formatPrice(market.condos.median)}`);
  if (market?.land?.count) parts.push(`${market.land.count} lots at a median of ${formatPrice(market.land.median)}`);
  const sold = market?.soldHomes;
  return (
    (parts.length ? `Right now there are ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]}, live from the Space Coast MLS. ` : '') +
    (sold?.count >= 5
      ? `In the last 12 months, ${sold.count} single-family homes sold in ${name} at a median of ${formatPrice(sold.median)}. `
      : '') +
    'Oceanfront and riverfront homes cost the most; homes in between, and condos, are the lower-priced way in. Most single-family homes have no HOA or only a small voluntary fee, while condo fees run from about $50 to over $1,300 a month. Budget for flood and windstorm insurance too.'
  );
}

export const MOVING_TO = {
  'melbourne-beach': {
    heading: 'Moving to Melbourne Beach, FL',
    items: (market) => [
      {
        q: 'Is Melbourne Beach, FL a good place to live?',
        a: 'For people who want a quiet beach town, yes. Melbourne Beach is a 1.4-square-mile town on the barrier island between the Atlantic Ocean and the Indian River Lagoon, incorporated in 1923, with no high-rises and a slower pace than Cocoa Beach or Satellite Beach. Its median age is 52, and it is popular with retirees, second-home buyers and families who want the beach and the river close by. Ocean Avenue has the town’s restaurants, Ryckman Park and the historic Melbourne Beach Pier on the river, and Coconut Point Park is a sea turtle nesting beach.',
      },
      {
        q: 'What are the pros and cons of living in Melbourne Beach?',
        a: 'Pros: uncrowded beaches, ocean and river on the same narrow island, a small-town feel with no high-rises, Sebastian Inlet State Park about 15 miles south for fishing and surfing, and good public schools (Gemini Elementary, Hoover Middle and Melbourne High for most addresses). Cons: few stores in town, so groceries and most errands mean a short drive to Indialantic or across the causeway; homes cost more than on the mainland and don’t come up often; and as a barrier island, much of it sits in FEMA coastal flood zones, so flood and windstorm insurance matter.',
      },
      {
        q: 'How much does it cost to buy a home in Melbourne Beach?',
        a: costAnswer('Melbourne Beach', market),
      },
      {
        q: 'Where do Melbourne Beach residents shop and eat?',
        a: 'In town, Ocean Avenue has Melbourne Beach Market, Oceanside Pizza, Ocean 302 Bar and Grill and Djon’s Steak & Lobster House, and Sand on the Beach is on Atlantic Street. The nearest Publix is about 2 miles north in Indialantic, downtown Melbourne is about 3 miles away across the causeway, and Holmes Regional Medical Center is about 3.5 miles away (straight-line distances). Farther south on A1A are Cheers on the Beach, Cafe Coconut Cove and New England Eatery & Pub.',
      },
      {
        q: 'How far is Melbourne Beach from the airport, Port Canaveral and Orlando?',
        a: 'Typical drives from the town (no traffic): Melbourne Orlando International Airport about 8 miles (18 minutes), Port Canaveral cruise terminals about 33 miles (45 minutes), Kennedy Space Center Visitor Complex about 43 miles (55 minutes), Orlando International Airport about 68 miles (65 minutes), and Walt Disney World about 83 miles (85 minutes).',
      },
      {
        q: 'What should I know about flood zones before moving to Melbourne Beach?',
        a: 'Much of Melbourne Beach is in FEMA coastal flood zones, with AE and VE common near the water and X zones farther toward the river, and the zone decides whether a lender requires flood insurance. The zone is specific to each parcel, so check it, the elevation certificate and an insurance quote before you make an offer. Ryan can pull the flood zone for any listing you’re considering.',
      },
    ],
  },
};
