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

function costAnswer(name, market, tail) {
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
    tail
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
        a: costAnswer(
          'Melbourne Beach',
          market,
          'Oceanfront and riverfront homes cost the most; homes in between, and condos, are the lower-priced way in. Most single-family homes have no HOA or only a small voluntary fee, while condo fees run from about $50 to over $1,300 a month. Budget for flood and windstorm insurance too.'
        ),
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
  'cocoa-beach': {
    heading: 'Moving to Cocoa Beach, FL',
    items: (market) => [
      {
        q: 'Is Cocoa Beach, FL a good place to live?',
        a: 'For people who want a lively beach town, yes. Cocoa Beach is a barrier island city, incorporated in 1925, with 5.6 miles of Atlantic beach on one side and the Banana River and its canal neighborhoods (the Thousand Islands) on the other. It is Florida’s surfing capital, home to Ron Jon Surf Shop, the Cocoa Beach Pier and the Easter Surfing Festival, and rocket launches from Cape Canaveral and Kennedy Space Center are visible from the beach. It draws full-time residents, retirees and second-home buyers, and it has as many condos as single-family homes.',
      },
      {
        q: 'What are the pros and cons of living in Cocoa Beach?',
        a: 'Pros: the beach and the river close to every home, surfing and launch views, Publix and restaurants right in town, Port Canaveral about 6 miles away and Orlando’s airport about 55 minutes away, and its own schools (Cape View or Roosevelt Elementary, then Cocoa Beach Jr/Sr High for nearly every address). Cons: as a barrier island, most of it is in FEMA coastal flood zones, so flood and windstorm insurance add to the cost; condo HOA fees are common; and visitors make it busier than quieter beach towns to the south, such as Satellite Beach, Indialantic or Melbourne Beach.',
      },
      {
        q: 'How much does it cost to buy a home in Cocoa Beach?',
        a: costAnswer(
          'Cocoa Beach',
          market,
          'Condos are the lower-priced way in; canal-front and oceanfront homes cost the most. Most condos have an HOA fee, from roughly $125 a month on smaller buildings to $900 or more a quarter on larger ones, while single-family homes, especially in the canal neighborhoods, often have a modest fee or none. Budget for flood and windstorm insurance too.'
        ),
      },
      {
        q: 'Where do Cocoa Beach residents shop and eat?',
        a: 'Cocoa Beach has two Publix stores on N Atlantic Ave (Banana River Square and Cornerstone Plaza). Restaurants residents know include Coconuts on the Beach, Pier 62 and Rikki Tiki Tavern on the Cocoa Beach Pier, Sandbar Sports Grill, Squid Lips, The Fat Snook and the waterfront spots on the Cocoa Beach Causeway, plus the restaurants at Port Canaveral.',
      },
      {
        q: 'How far is Cocoa Beach from Port Canaveral, Kennedy Space Center and Orlando?',
        a: 'Typical drives (no traffic): Port Canaveral cruise terminals about 6 miles (10–15 minutes), Kennedy Space Center Visitor Complex about 20 miles (30 minutes), Melbourne Orlando International Airport about 25 miles (35–40 minutes), Orlando International Airport about 50 miles (55 minutes), and Walt Disney World about 65–70 miles (1 hour 15 minutes).',
      },
      {
        q: 'What should I know about flood zones before moving to Cocoa Beach?',
        a: 'Most of Cocoa Beach is in FEMA coastal flood zones (AE and VE), partly because much of the city was built on fill dredged from the Banana River, so a lender will usually require flood insurance. The zone is specific to each parcel, so check it, the elevation certificate and an insurance quote before you make an offer. Ryan can pull the flood zone for any listing you’re considering.',
      },
    ],
  },
  'satellite-beach': {
    heading: 'Moving to Satellite Beach, FL',
    items: (market) => [
      {
        q: 'Is Satellite Beach, FL a good place to live?',
        a: 'For people who want an established, residential beach town, yes. Satellite Beach is the largest beachside city in South Brevard, incorporated in 1957 on the barrier island between the Atlantic Ocean and the Banana River, just south of Patrick Space Force Base. It has about 7.7 miles of beach and canal shoreline, sea turtle nesting beaches, beach parks like Hightower Beach Park and Pelican Beach Park, and a mature, affluent population (median household income was $92,750 in the 2020 census). Neighborhoods range from 1950s homes in South Patrick Shores to canal-front Tortoise Island and gated Montecito.',
      },
      {
        q: 'What are the pros and cons of living in Satellite Beach?',
        a: 'Pros: a quiet, residential feel, the beach and the river close to most homes, canal neighborhoods with boat access, a Publix and local restaurants on A1A, Patrick Space Force Base next door, and its own public schools (DeLaura Middle and Satellite High, with Sea Park, Surfside or Holland Elementary). Cons: as a barrier island, most of it is in FEMA coastal flood zones, so flood and windstorm insurance add to the cost; homes cost more than on the mainland; and many homes date from the 1950s to the 1970s, so check the roof, windows and age of the systems.',
      },
      {
        q: 'How much does it cost to buy a home in Satellite Beach?',
        a: costAnswer(
          'Satellite Beach',
          market,
          'South Patrick Shores at the north end has the lowest prices; canal-front and oceanfront homes cost the most. Condo buildings commonly charge around $380 a month in HOA fees, while most single-family homes have no HOA or a small one. Budget for flood and windstorm insurance too.'
        ),
      },
      {
        q: 'Where do Satellite Beach residents shop and eat?',
        a: 'Publix is in Atlantic Plaza on A1A, in town. Restaurants residents know include Morning Glory Eatery, Doubles Beachside, Cadillac Cove, Sandbar Sports Grill and The Breezeway Bar & Grill. Downtown Melbourne is about 7 miles away and Holmes Regional Medical Center about 6 miles (straight-line distances).',
      },
      {
        // Beach parking (2026-12-11, per Ryan: from the city's parking site,
        // www.parksatellitebeach.org, home and Parking Passes pages, read
        // 2026-12-11). Rates took effect 10/01/2026; re-check each year.
        q: 'How does beach parking work for Satellite Beach residents?',
        a: 'Satellite Beach’s city beach lots have paid parking from 7 AM to 7 PM, 365 days a year including holidays ($3.50 an hour or $15 a day as of October 2026). Residents of the city get a free parking pass that covers every beach lot: it is virtual, tied to your license plates (up to five per household), and you apply through the city’s parking site, Park Satellite Beach (parksatellitebeach.org), with proof of residency in the city limits and each vehicle’s current registration. Approval takes at least 72 hours, so pay the daily rate until it comes through, and resident passes renew every two years. Golf carts registered with the City of Satellite Beach don’t need a pass, and ADA placards and Disabled Veteran plates are exempt. Non-residents can buy a $75 yearly pass for all lots or get a free pass for Pelican Beach Park and Hightower East.',
      },
      {
        q: 'How far is Satellite Beach from the airport, Port Canaveral and Orlando?',
        a: 'Typical drives (no traffic): Melbourne Orlando International Airport about 12 miles (20 minutes), Port Canaveral cruise terminals about 18 miles (25 minutes), Kennedy Space Center Visitor Complex about 30 miles (40 minutes), Orlando International Airport about 55 miles (55 minutes), and Walt Disney World about 70 miles (1 hour 15 minutes). Patrick Space Force Base is just north of the city.',
      },
      {
        q: 'What should I know about flood zones before moving to Satellite Beach?',
        a: 'Most of Satellite Beach is in FEMA coastal flood zones (AE and VE), so a lender will usually require flood insurance. The zone is specific to each parcel, so check it, the elevation certificate and an insurance quote before you make an offer. Ryan can pull the flood zone for any listing you’re considering.',
      },
    ],
  },
};
