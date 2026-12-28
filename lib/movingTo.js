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
        a: 'For people who want a quiet beach town, yes. Melbourne Beach is a 1.4-square-mile town on the barrier island between the Atlantic Ocean and the Indian River Lagoon, incorporated in 1923, with no high-rises and a slower pace than Cocoa Beach or Satellite Beach. Its median age is 52, and it is popular with retirees, second-home buyers and families who want the beach and the river close by. Ocean Avenue has the town’s restaurants, Ryckman Park and the historic Melbourne Beach Pier on the river, and Val M. Steele Park (formerly Coconut Point Park), a sea turtle nesting beach, is a few miles south.',
      },
      {
        q: 'What are the pros and cons of living in Melbourne Beach?',
        a: 'Pros: uncrowded beaches, ocean and river on the same narrow island, a small-town feel with no high-rises, Sebastian Inlet State Park about 15 miles south for fishing and surfing, and good public schools (Gemini Elementary, Hoover Middle and Melbourne High for most addresses). Cons: few stores in town, so groceries and most errands mean a short drive to Indialantic or across the causeway; homes cost more than on the mainland and don’t come up often; and as a barrier island, parts of it sit in FEMA flood zones, so flood and windstorm insurance matter.',
      },
      {
        q: 'How much does it cost to buy a home in Melbourne Beach?',
        a: costAnswer(
          'Melbourne Beach',
          market,
          'Oceanfront and riverfront homes cost the most; homes in between, and condos, are the lower-priced way in. Most single-family homes have no HOA or only a small voluntary fee, while most condo fees run about $300 to $1,320 a month (as of December 2026). Budget for windstorm insurance too, and flood insurance where the lender requires it.'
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
        a: 'Parts of Melbourne Beach are in FEMA flood zones. AE is common along the river and VE along the oceanfront edge, while the higher ground in between is often lower-risk X. The zone decides whether a lender requires flood insurance. The zone is specific to each parcel, so check it, the elevation certificate and an insurance quote before you make an offer. Ryan can pull the flood zone for any listing you’re considering.',
      },
    ],
  },
  'cocoa-beach': {
    heading: 'Moving to Cocoa Beach, FL',
    items: (market) => [
      {
        q: 'Is Cocoa Beach, FL a good place to live?',
        a: 'For people who want a lively beach town, yes. Cocoa Beach is a barrier island city, incorporated in 1925, with about 6 miles of Atlantic beach on one side and the Banana River and its canal neighborhoods on the other. It is Florida’s surfing capital, home to Ron Jon Surf Shop and the Cocoa Beach Pier, and rocket launches from Cape Canaveral and Kennedy Space Center are visible from the beach. It draws full-time residents, retirees and second-home buyers, and most homes for sale here are condos.',
      },
      {
        q: 'What are the pros and cons of living in Cocoa Beach?',
        a: 'Pros: the beach and the river close to every home, surfing and launch views, Publix and restaurants right in town, Port Canaveral about 6 miles away and Orlando’s airport about 55 minutes away, and its own schools (Roosevelt Elementary, then Cocoa Beach Jr/Sr High for nearly every address). Cons: windstorm insurance, and flood insurance for homes in a high-risk zone, add to the cost of living on a barrier island; condo HOA fees are common; and visitors make it busier than quieter beach towns to the south, such as Satellite Beach, Indialantic or Melbourne Beach.',
      },
      {
        q: 'How much does it cost to buy a home in Cocoa Beach?',
        a: costAnswer(
          'Cocoa Beach',
          market,
          'Condos are the lower-priced way in; canal-front and oceanfront homes cost the most. Most condos have an HOA fee, about $560 to $1,100 a month for most of those for sale as of December 2026, while most single-family homes have no HOA. Budget for windstorm insurance too, and flood insurance where the lender requires it.'
        ),
      },
      {
        q: 'Where do Cocoa Beach residents shop and eat?',
        a: 'Cocoa Beach has two Publix stores on N Atlantic Ave (Banana River Square and Cornerstone Plaza). Restaurants residents know include Coconuts on the Beach, Pier 62 and Rikki Tiki Tavern on the Cocoa Beach Pier, Sandbar Sports Grill, The Fat Snook and the waterfront spots on the Cocoa Beach Causeway, plus the restaurants at Port Canaveral.',
      },
      {
        q: 'How far is Cocoa Beach from Port Canaveral, Kennedy Space Center and Orlando?',
        a: 'Typical drives (no traffic): Port Canaveral cruise terminals about 6 miles (10–15 minutes), Kennedy Space Center Visitor Complex about 20 miles (30 minutes), Melbourne Orlando International Airport about 25 miles (35–40 minutes), Orlando International Airport about 50 miles (55 minutes), and Walt Disney World about 65–70 miles (1 hour 15 minutes).',
      },
      {
        q: 'What should I know about flood zones before moving to Cocoa Beach?',
        a: 'Most of Cocoa Beach is in FEMA’s lower-risk Zone X. By FEMA’s map, about 1 in 6 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), mainly along the oceanfront and some riverfront and canal streets. In a high-risk zone, a lender will usually require flood insurance; in Zone X it’s optional but still worth a quote. The zone is specific to each parcel, so check it, the elevation certificate and an insurance quote before you make an offer. Ryan can pull the flood zone for any listing you’re considering.',
      },
    ],
  },
  'satellite-beach': {
    heading: 'Moving to Satellite Beach, FL',
    items: (market) => [
      {
        q: 'Is Satellite Beach, FL a good place to live?',
        a: 'For people who want an established, residential beach town, yes. Satellite Beach is the largest beachside city in South Brevard, incorporated in 1957 on the barrier island between the Atlantic Ocean and the Banana River, just south of Patrick Space Force Base. It has about 7.7 miles of beach and canal shoreline, sea turtle nesting beaches, beach parks like Hightower Beach Park and Pelican Beach Park, and an established, residential feel. Neighborhoods range from 1950s homes in South Patrick Shores to canal-front Tortoise Island and gated Montecito.',
      },
      {
        q: 'What are the pros and cons of living in Satellite Beach?',
        a: 'Pros: a quiet, residential feel, the beach and the river close to most homes, canal neighborhoods with boat access, a Publix and local restaurants on A1A, Patrick Space Force Base next door, and its own public schools (DeLaura Middle and Satellite High, with Sea Park, Surfside or Holland Elementary). Cons: windstorm insurance, and flood insurance for homes in a high-risk zone, add to the cost of living on a barrier island; homes cost more than on the mainland; and many homes date from the 1950s to the 1970s, so check the roof, windows and age of the systems.',
      },
      {
        q: 'How much does it cost to buy a home in Satellite Beach?',
        a: costAnswer(
          'Satellite Beach',
          market,
          'South Patrick Shores at the north end has the lowest prices; canal-front and oceanfront homes cost the most. Most condos for sale have HOA fees of about $165 to $1,100 a month (as of December 2026), while most single-family homes have no HOA or a small one. Budget for windstorm insurance too, and flood insurance where the lender requires it.'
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
        a: 'Satellite Beach residents park free at every city beach lot with a virtual pass tied to their license plates, from the city’s parking site, Park Satellite Beach (parksatellitebeach.org), with proof of residency. Everyone else pays $3.50 an hour or $15 a day from 7 AM to 7 PM, every day of the year (rates as of October 2026).',
      },
      {
        q: 'How far is Satellite Beach from the airport, Port Canaveral and Orlando?',
        a: 'Typical drives (no traffic): Melbourne Orlando International Airport about 12 miles (20 minutes), Port Canaveral cruise terminals about 18 miles (25 minutes), Kennedy Space Center Visitor Complex about 30 miles (40 minutes), Orlando International Airport about 55 miles (55 minutes), and Walt Disney World about 70 miles (1 hour 15 minutes). Patrick Space Force Base is just north of the city.',
      },
      {
        q: 'What should I know about flood zones before moving to Satellite Beach?',
        a: 'Most of Satellite Beach is in FEMA’s lower-risk Zone X. By FEMA’s map, about 1 in 9 homes and condos listed or sold here in the past year sit in a high-risk zone (AE, AO or VE), nearly all of them oceanfront condos. In a high-risk zone, a lender will usually require flood insurance; in Zone X it’s optional but still worth a quote. The zone is specific to each parcel, so check it, the elevation certificate and an insurance quote before you make an offer. Ryan can pull the flood zone for any listing you’re considering.',
      },
    ],
  },
  // Viera (2026-12-28, per Ryan): Google's AI answers showed this guide 223
  // times Dec 1-11 for "viera florida" and 9 times Dec 15-25. Covers both
  // halves (Viera and Viera West), since searchers mean the whole community.
  // CDD amounts: 2026 tax bills and the Heritage Isle CDD budget Ryan and the
  // site already use; population: 2020 census. Re-check CDDs each November.
  viera: {
    heading: 'Living in Viera, FL: Common Questions',
    title: 'Viera, Florida (2026): Area Guide, Neighborhoods & CDD Fees',
    h1: 'Viera, Florida: Area Guide',
    description:
      'What Viera, Florida is like: neighborhoods with live prices, HOA and CDD fees, 55+ and gated communities, schools, shopping, and drive times to the beach and Orlando.',
    intro:
      'Viera, Florida is a master-planned community in central Brevard County, on the Space Coast between Rockledge and Melbourne. The Viera Company began it in 1989, and it had about 28,000 residents in the 2020 census. Interstate 95 divides it: Viera, to the east, is the original half, and Viera West is newer, with The Avenue Viera, most of the new construction and the big 55+ communities. It is inland, about 20 to 25 minutes from the beach.',
    lifestyle:
      'Viera spans about 14,500 acres, with roughly half set aside for conservation, and has more than 100 miles of trails. The Avenue Viera, an open-air shopping center at I-95 and Wickham Road, is the center of town. Duran Golf Club, Viera Hospital, the USSSA Space Coast Complex (formerly Space Coast Stadium) and the Brevard Zoo are all close by. Viera is not a city: it is an unincorporated part of Brevard County, and most mailing addresses say Melbourne or Rockledge.',
    schools:
      'Homes on the east side are commonly zoned for Viera Elementary and Viera Middle, while Viera West elementary schools (Quest, Viera, Christa McAuliffe or Manatee) and middle schools (Kennedy, Viera, DeLaura or Johnson) vary by neighborhood. Both sides feed Viera High School (Brevard Public Schools). Zoning can vary by neighborhood, so confirm the exact address with the district before you buy.',
    hoa:
      'Nearly every home has an HOA, and many also pay a yearly Community Development District (CDD) fee for roads, parks and drainage. In most neighborhoods HOA dues run from about $80 a month (houses in Pangea Park) to about $505 (Bridgewater); Indian River Colony Club is about $1,360 because it includes the country club and home maintenance. CDD fees vary even more, from nothing to over $1,500 a year; see the question below for the amounts we have checked.',
    items: (market) => [
      {
        q: 'Is Viera, FL a good place to live?',
        a: 'For people who want newer homes, parks and shopping close together, yes. Viera has more than 100 miles of trails, golf, a hospital, the Brevard Zoo and The Avenue Viera’s shops and restaurants, and about half its land is set aside for conservation. The trade-offs are that it is inland rather than on the water, most homes have HOA rules and dues, and some neighborhoods add a yearly CDD fee.',
      },
      {
        q: 'What is the difference between Viera and Viera West?',
        a: 'Interstate 95 divides them. Viera, east of I-95, is the original half, with established neighborhoods such as Baytree, Grand Haven and Indian River Colony Club (55+). Viera West, west of I-95, is newer and has The Avenue Viera, most of the new construction, the custom-home communities Adelaide and Aripeka, and the 55+ communities Del Webb, Heritage Isle and Bridgewater.',
      },
      {
        q: 'How much do homes cost in Viera?',
        a:
          (market?.homes?.count && market?.west?.homes?.count
            ? `Right now there are ${market.homes.count} single-family homes for sale in Viera, east of I-95, at a median asking price of ${formatPrice(market.homes.median)}, and ${market.west.homes.count} in Viera West at a median of ${formatPrice(market.west.homes.median)}, live from the Space Coast MLS. `
            : '') +
          'Condos, townhomes and villas cost the least, and estate homes in Summer Lakes, Adelaide and Aripeka cost the most.',
      },
      {
        q: 'Are there HOA or CDD fees in Viera?',
        a: 'Usually, yes. Recent listings show HOA dues of about $80 a month for houses in Pangea Park, $135 in Laurasia, $150 in Aripeka, $190 in Summer Lakes, $365 in Del Webb, $380 in Heritage Isle, $410 in Adelaide and $505 in Bridgewater. CDD fees are separate, charged once a year on the property tax bill. On the 2026 tax bills and district budget we checked: $1,141 to $1,565 in Heritage Isle, about $1,135 for a house or $885 for a villa in Pangea Park, about $135 in Bridgewater, and none in Modern Duran. Ask Ryan to check the tax bill for any home you’re considering.',
      },
      {
        q: 'What are the 55+ communities in Viera?',
        a: 'Viera West has three gated ones: Del Webb at Viera, which is still building and has a 30,000-square-foot clubhouse; Heritage Isle, about 1,600 homes built from 2004 to 2017 next to Duran Golf Club; and Bridgewater at Viera, about 870 homes built from 2017 to 2023. Indian River Colony Club, east of I-95, is a gated country club community where dues also cover a home maintenance program.',
      },
      {
        q: 'How far is Viera from the beach, Orlando and Kennedy Space Center?',
        a: 'Approximate drives from The Avenue Viera (no traffic): the nearest beaches, across the Pineda Causeway, about 12 miles (20–25 minutes); Melbourne Orlando International Airport about 13 miles (20 minutes); Cocoa Beach about 18 miles (25–30 minutes); Port Canaveral cruise terminals about 20 miles (30 minutes); Kennedy Space Center Visitor Complex about 25 miles (30–35 minutes); Orlando International Airport about 48 miles (50–55 minutes); and Walt Disney World about 65–70 miles (1 hour 15 minutes).',
      },
      {
        q: 'Where do Viera residents shop and eat?',
        a: 'The Avenue Viera has restaurants, an AMC theater, Belk, Kohl’s and World Market, and added stores such as Trader Joe’s and Nordstrom Rack in 2025. Sirocco Station (Lebanese and Mediterranean food), Zen Dumpling and the Escapology escape rooms are planned for 2027. Costco and Publix are nearby, and Health First’s Viera Hospital is on N Wickham Road, close to The Avenue.',
      },
    ],
  },
};
