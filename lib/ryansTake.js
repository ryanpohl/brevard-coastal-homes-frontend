// "Ryan's take": a few short tips from Ryan's own experience on a neighborhood
// page (2026-12-28). The ideas and facts come only from Ryan; the wording is
// ours (per Ryan, not exact quotes), so never show these in quotation marks.
// He sees the wording before it goes live. Each tip is [label, text].
export const RYANS_TAKE = {
  adelaide: {
    name: 'Adelaide',
    tips: [
      ['Power lines', 'They run down the western side of Adelaide, along Power Line Lane. That surprises some buyers, so check how close a homesite is before you choose it.'],
      ['Alligators', 'They’re in all the ponds and lakes here. Keep that in mind before you paddleboard or kayak.'],
      ['Builders', 'You can build a custom home here, but only with one of Adelaide’s builders, not your own.'],
      ['Compared with Aripeka', 'Adelaide has a higher median home price, larger lots and a person in the guard gate. Most of its trees and bushes were planted recently, while Aripeka has oaks that have been there for years. The two feel completely different, so visit both before you decide.'],
      ['See existing homes too', 'Tour a few along with the model homes. Most were built in the last few years, and one may suit you better than waiting 14 to 18 months for a new build. Summer Lakes, across the street, is a mature neighborhood where every home is finished.'],
    ],
  },
  aripeka: {
    name: 'Aripeka',
    tips: [
      ['Traffic noise', 'Some buyers worry about hearing I-95, while many aren’t bothered by it. Check how close a lot is to the interstate, then stand on it and listen before you decide.'],
      ['Gate', 'The gates close during certain hours at night, and there’s no guard. Adelaide has a person in its guard gate.'],
      ['Builders', 'You can build a custom home here, but only with one of Aripeka’s four builders, not your own.'],
      ['See existing homes too', 'Tour a few along with the model homes. Most were built in the last few years, and one may suit you better than waiting 12 to 18 months for a new build.'],
      ['Compared with Adelaide', 'Aripeka has a lower median home price, smaller lots and mature oaks that have been there for years, while most of Adelaide’s trees and bushes were planted recently. The two feel completely different, so visit both before you decide.'],
      ['Drive times', 'In light traffic, it’s about 2 to 3 minutes to Costco, 6 minutes to Viera Hospital, 20 to 25 minutes to Satellite Beach, 45 to 50 minutes to Orlando International Airport and 15 minutes to Adelaide.'],
    ],
  },
  'summer-lakes': {
    name: 'Summer Lakes',
    tips: [
      ['Already built', 'Summer Lakes is a mature neighborhood where all the homes are already finished.'],
      ['Want to build instead?', 'Adelaide is across the street, but you’ll need to use one of its builders, not your own.'],
    ],
  },
  'harbor-island-beach-club': {
    name: 'Harbor Island Beach Club',
    tips: [
      ['Mostly part-time owners', 'A high percentage of the homes and condos here are investment properties or rentals, and most owners don’t live here full time.'],
      // Three owners' year-long rental reports (2025 to mid-2026) sent by Ryan.
      // Never add the addresses, owners or managers.
      ['Rental income', 'Houses usually bring better rental returns than condos here, but it varies a lot. Over a recent year, three houses with 4 to 8 bedrooms each brought in about $61,000 to $117,000 before expenses and were booked roughly 40% to 50% of the year. Spring tends to be the busiest and fall the slowest.'],
      ['Costs to plan for', 'Property management companies here take around 20% of the rent. Property taxes on two of those houses were about $11,000 to $12,000 a year. Add HOA fees, insurance, utilities, repairs and any mortgage.'],
      ['HOA fees by side', 'They tend to be higher on the river side than the ocean side, not counting the few oceanfront units. With community fees included, river-side condos mostly run about $950 to $1,300 a month, ocean-side condos about $700 to $900, and houses about $370 to $750.'],
      ['Ask for actual numbers', 'A rental projection is only an estimate. Before you buy, ask for the last 12 months of bookings, income and expenses.'],
    ],
  },
  aquarina: {
    name: 'Aquarina',
    tips: [
      ['Two HOAs', 'There is a master HOA for all of Aquarina, plus a separate HOA or condo association for each neighborhood, so you pay both.'],
      ['HOA fees', 'The total surprises most buyers at first, but it covers quite a bit. The master fee, about $512 a month for 2026, goes toward management, common areas and shared amenities such as the clubhouses, beach and river access and fitness center. Ask what your neighborhood’s dues cover too.'],
      // Golf: Aquarina Golf, Inc. 2027 membership letter and rate sheet, sent by Ryan 2026-12-28.
      ['What can cost extra', 'Tennis is a separate membership or court fee. Boat storage is arranged separately too, so ask about the cost. Golf is extra as well: the club’s 30-play resident cards expire in December 2026 and won’t be renewed, so plan on a membership or paying per round in 2027. Residents get 25% off annual memberships, which brings a single walking membership to about $2,087 with tax.'],
      // From the association's Rules & Regulations v.2024 (Declaration section 10.11).
      ['Rentals', 'Aquarina isn’t set up for vacation rentals. The master HOA’s general rule is a 90-day minimum lease, with only limited exceptions, and some neighborhoods require longer. If you plan to rent, check both sets of rules before you buy.'],
    ],
  },
  // Condo building page: /cocoa-beach/condos/royale-towers. Ryan used to live here.
  'royale-towers': {
    name: 'Royale Towers',
    tips: [
      ['Ryan used to live here', 'He found the neighbors very friendly, with groups that got together every week for poker, bingo and pickleball. Ask what’s on the calendar now.'],
      ['Air show and boat races', 'Ryan thinks this is probably the best condo complex in Cocoa Beach for watching the yearly Cocoa Beach Air Show and the Thunder on Cocoa Beach powerboat races. Residents also have private, gated access to the beach.'],
      ['Walk to dinner', 'Azteca Two, a Mexican restaurant at the neighboring resort (1600 N Atlantic Ave), is close enough to walk to.'],
    ],
  },
  // Restaurant picks, shown on the town area guides (key: eat-<citySlug>).
  // Ryan's own picks; all had current listings when checked 2026-12-28.
  'eat-cocoa-beach': {
    name: 'Where to Eat in Cocoa Beach',
    tips: [
      ['For the sunset', 'Sunset Cafe Waterfront Grill & Bar, on the river at 500 W Cocoa Beach Causeway, is his pick for the best sunsets in Cocoa Beach, and it has a nice outside bar.'],
      ['On the ocean', 'Coconuts on the Beach, at 2 Minutemen Causeway, is one of the better oceanfront restaurants in the area.'],
      ['At Port Canaveral', 'Grills Seafood Deck & Tiki Bar is his favorite restaurant at the port, with views of the port and passing cruise ships.'],
    ],
  },
  'eat-melbourne-beach': {
    name: 'Where to Eat in Melbourne Beach',
    tips: [
      ['For steak and seafood', 'Djon’s Steak & Lobster House, on Ocean Avenue in town, has some of the best steaks and seafood in Brevard County. It costs more than most restaurants here, but a lot of people think it’s worth it.'],
      ['For a burger', 'New England Eatery & Pub is known for seafood, but Ryan thinks it has the best hamburgers in Brevard County. It’s at 5670 S Highway A1A, about 7 miles south of town.'],
    ],
  },
  'eat-indialantic': {
    name: 'Where to Eat in Indialantic',
    tips: [
      ['For pizza and calzones', 'Ryan recommends The Original Bizzarro Famous New York Pizza at 4 Wavecrest Ave, by the beach. Bring cash, because it doesn’t take cards.'],
    ],
  },
  'eat-viera': {
    name: 'Where to Eat in Viera',
    tips: [
      ['For dinner outside', 'Ryan recommends Urban Prime, at 2435 Metfield Dr, for its evening atmosphere, with fire pits on the patio and live music on weekends. The food is on the pricier side, but he says it’s worth trying.'],
    ],
  },
  'eat-merritt-island': {
    name: 'Where to Eat in Merritt Island',
    tips: [
      ['His favorite restaurant location in Brevard County', 'Marker 24 Riverfront Grille, at Marker 24 Marina (1360 S Banana River Dr), has outdoor tables and a bar right on the Banana River. It’s very reasonably priced, you can pull up by boat, and it sometimes has live music.'],
    ],
  },
  // Buying tips, shown after the HOA section on the town area guides (key: buy-<citySlug>).
  'buy-cocoa-beach': {
    name: 'Buying a Condo in Cocoa Beach',
    tips: [
      ['Special assessments are the big one', 'These are extra charges owners pay on top of monthly dues, usually for major repairs. Ryan checks for them for his buyers. One that’s only been proposed matters too, because it can become your bill after closing.'],
      ['Read the meeting minutes', 'They’re very important, because big repairs and possible assessments often come up there before anything is voted on. Ryan goes through them for his buyers.'],
      ['Look at the budget and financials', 'Just as important, and Ryan goes through these for his buyers too. They show how much the association has in reserves, and whether it could cover a big repair without charging owners extra.'],
      ['Get the unit inspected', 'Ryan always recommends this. The association’s reports cover the building, not the inside of the condo you’re buying.'],
    ],
  },
  'buy-merritt-island': {
    name: 'Buying a Canal Home in Merritt Island',
    tips: [
      ['Seawall condition is the big one', 'Replacing a seawall can cost tens of thousands of dollars, and a standard home inspection usually doesn’t fully check it. Have a marine contractor or engineer look at it before you commit.'],
    ],
  },
  // Oceanfront tips by town (2026-12-28, per Ryan), shown on each town's
  // oceanfront condos page (Melbourne Beach: oceanfront homes). Numbers are
  // Space Coast MLS oceanfront listings plus two years of sales as of December
  // 2026. The Indialantic sand tip is from the county's beach engineers
  // (olsen-associates.com/brevardbeach): remove it after April 2027.
  'ocean-melbourne-beach': {
    name: 'Buying an Oceanfront Home in Melbourne Beach',
    tips: [
      ['This is the place for an oceanfront house', 'In most of our beach towns, oceanfront means a condo. In the past two years, 33 oceanfront houses sold in Melbourne Beach, compared with 10 in the other five beach towns combined.'],
      ['Most have no HOA', 'That’s about 4 in 5 of them. It means more freedom, but the dune, the beach stairs and the salt-air upkeep are all yours, so check their condition before you buy.'],
      ['Ask about the outdoor lights', 'Beachfront lighting is restricted during sea turtle season, May through October, so find out whether the home’s lights already meet the rules.'],
    ],
  },
  'ocean-indialantic': {
    name: 'Buying an Oceanfront Condo in Indialantic',
    tips: [
      ['Sand is being added to the beach', 'Crews are scheduled to work between Tampa Avenue and Flug Avenue from January to April 2027. If you visit then, expect equipment and some closed sections of beach.'],
      ['Rental rules are stricter here', 'Three months is the most common minimum, some buildings require a full year, and a few don’t allow leasing in your first year of ownership.'],
      ['Old and new are side by side', 'About half of the oceanfront condos were built before 1990, and about 3 in 10 since 2000. Compare the building’s age and reserves, not just the price.'],
    ],
  },
  'ocean-satellite-beach': {
    name: 'Buying an Oceanfront Condo in Satellite Beach',
    tips: [
      ['Most buildings are older', 'About 3 in 4 oceanfront condos here were built before 1990. Ask for the building’s milestone inspection and reserve study, and what repairs are still ahead.'],
      ['Look at the beach and the dune', 'New sand was last added along this stretch in early 2025. Storms move it, so walk the beach in front of the building before you make an offer.'],
    ],
  },
  'ocean-indian-harbour-beach': {
    name: 'Buying an Oceanfront Condo in Indian Harbour Beach',
    tips: [
      ['Newer and roomier', 'About 6 in 10 oceanfront condos here were built since 2000, and around 1,900 square feet is typical.'],
      ['There aren’t many', 'Only about 45 oceanfront condos have sold here in the past two years. If you like a certain building, it helps to be ready when one comes up.'],
      ['Better for longer rentals', 'About two-thirds have a three- to six-month rental minimum, so check first if you’re counting on short stays.'],
    ],
  },
  'ocean-cocoa-beach': {
    name: 'Buying an Oceanfront Condo in Cocoa Beach',
    tips: [
      ['You’ll have the most choices', 'More than 280 oceanfront condos sold here in the past two years, the most of any of our beach towns, so you can compare several buildings before deciding.'],
      ['Rental rules change from building to building', 'Some have no minimum stay and others require a full year. Never assume the building next door has the same rules.'],
      ['Check for special assessments', 'Ryan does this for his buyers, and goes through the meeting minutes and financials too.'],
    ],
  },
  'ocean-cape-canaveral': {
    name: 'Buying an Oceanfront Condo in Cape Canaveral',
    tips: [
      ['Easier to rent out', 'About 7 in 10 oceanfront condos here allow rentals of a month or less, more than in any of our other beach towns. Confirm the current rule with the association.'],
      ['Budget for the HOA fee', 'Most run about $775 to $1,030 a month. Ask what’s included, because two buildings with the same fee can cover different things.'],
    ],
  },
};
