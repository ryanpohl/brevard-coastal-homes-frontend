import Link from "next/link";

/**
 * Cape Canaveral: "Condos Closest to Port Canaveral" and "Living in Cape
 * Canaveral" (2026-11-30, per Ryan: tie the cruise port, the Cove and launch
 * views to the home-buying questions people ask AI tools). Distances are
 * straight-line miles from each building's center (the median map point of
 * its MLS listings, checked 2026-11-30) to the Cove restaurants on Glen Cheek
 * Drive (the same Census-geocoded point lib/nearby.js uses); the cruise
 * terminals sit a little further west along the same harbor. Prices, HOA and
 * rental minimums are live from the building comparison (MLS).
 */
export const TO_COVE_MI = {
  "puerto-del-rio": 0.7,
  "portside-villas": 0.8,
  bayside: 0.9,
  bayport: 1.1,
  "solana-lake": 1.2,
  "treasure-island-club": 1.2,
  "villages-of-seaport": 1.2,
  "ocean-woods": 1.3,
  shorewood: 1.4,
  "canaveral-bay": 1.5,
  "ocean-oaks": 1.5,
  "royal-mansion": 1.5,
  "seaport-ocean-front": 1.5,
  "solana-shores": 1.5,
  "canaveral-sands": 1.6,
  "flores-del-mar": 1.6,
  "the-oaks": 1.6,
  "canaveral-towers": 1.9,
  "solana-on-the-river": 1.9,
  "cape-winds": 2.0,
  "sand-dunes-oceanfront": 2.1,
  "cape-shores": 2.2,
  "costa-del-sol": 2.6,
};

const QA = [
  {
    q: "How close is Cape Canaveral to the cruise port?",
    a: (
      <>
        Very close: Port Canaveral, one of the busiest cruise ports in the
        world, sits at the north end of town, so most Cape Canaveral condos are
        a 5- to 10-minute drive from the cruise terminals, and the closest
        buildings are about a mile from the Cove. Many owners and visitors watch
        the ships sail out of the channel from Jetty Park or their balconies.
        The Condo Buildings Compared table below lists each building&rsquo;s
        distance to the Cove.
      </>
    ),
  },
  {
    q: "What is the Cove at Port Canaveral?",
    a: (
      <>
        The waterfront dining area on Glen Cheek Drive, on the south side of the
        port, with restaurants such as Rusty&rsquo;s, Fishlips, Grills, Seafood
        Atlantic and Gator&rsquo;s Portside, plus fishing charters and boat
        tours. Jetty Park next door has a beach, a fishing pier, a campground
        and front-row views of ships entering the port.
      </>
    ),
  },
  {
    q: "Can you see rocket launches from Cape Canaveral?",
    a: (
      <>
        Yes. Cape Canaveral Space Force Station and Kennedy Space Center are
        just north of the port, so launches are visible from the beach, Jetty
        Park and many oceanfront and upper-floor balconies, and you can often
        hear them. The Kennedy Space Center Visitor Complex is about a 25-minute
        drive.
      </>
    ),
  },
  {
    q: "Where are the best beaches and parks in Cape Canaveral?",
    a: (
      <>
        The two most popular beaches are Jetty Park Beach (100 Jetty Park Rd,
        Port Canaveral), at the mouth of the port, with a wide beach, a fishing
        pier, a campground and close-up views of cruise ships and launches (Port
        Canaveral charges a daily parking fee), and Cherie Down Park (8330
        Ridgewood Ave), a 7-acre Brevard County beach park with a 200-foot
        boardwalk over the dunes and picnic shelters. The rest of the
        town&rsquo;s beach is reached through public beach crossovers off
        Ridgewood Avenue, and many oceanfront condos have their own private
        access. On the Banana River side, Manatee Sanctuary Park (701 Thurm
        Blvd), a city park, has a waterfront boardwalk, exercise stations,
        picnic areas and horseshoe pits, allows dogs and is a favorite for an
        evening walk. The Westgate Cocoa Beach Pier (401 Meade Ave), with its
        restaurants, bars and fishing, is just a few minutes south in Cocoa
        Beach.
      </>
    ),
  },
  {
    q: "Can I rent out a Cape Canaveral condo to cruise passengers or vacationers?",
    a: (
      <>
        It depends on the building. Each condo association sets its own minimum
        rental period, from a few days in a handful of buildings to a month,
        three months or a year in most; the Condo Buildings Compared table below
        shows the minimum most often listed for each building. Short-term
        rentals also have to follow the City of Cape Canaveral&rsquo;s vacation
        rental rules and Florida&rsquo;s tourist tax registration. Confirm the
        current rules with the association and the city before you buy an
        investment condo.
      </>
    ),
  },
  {
    q: "What hospitals are near Cape Canaveral?",
    a: (
      <>
        The closest is Health First&rsquo;s Cape Canaveral Hospital (701 W Cocoa
        Beach Causeway), just south in Cocoa Beach: a full-service hospital with
        a 24-hour emergency department, intensive care, surgery and imaging,
        about 1.5 to 3.5 miles from Cape Canaveral condos. Health First is
        building a replacement Cape Canaveral Hospital at 255 Borman Drive on
        Merritt Island, across SR 520 from Merritt Square Mall, scheduled to
        open in early 2027: a $410 million, seven-story hospital with 120
        private rooms and a 25-room emergency department, built to withstand
        Category 4 winds and raised 13 feet for storm surge. The current
        hospital stays open until the new one does. It will be about 5.5 to 7
        miles from Cape Canaveral condos. Orlando Health Rockledge Hospital is
        about 8 to 9.5 miles west. Distances are straight-line from each condo
        building.
      </>
    ),
  },
  {
    q: "What is everyday life like in Cape Canaveral?",
    a: (
      <>
        It&rsquo;s a small beach town of about 2 square miles between the
        Atlantic and the Banana River, quieter than Cocoa Beach next door. The
        beach runs the length of town, with access at Cherie Down Park and the
        city&rsquo;s beach crossovers, and Manatee Sanctuary Park sits on the
        river. The nearest Publix is just south at Cornerstone Plaza in Cocoa
        Beach, and the Cocoa Beach Pier and Ron Jon Surf Shop are a few
        minutes&rsquo; drive. Before you buy, see{" "}
        <Link href="/florida-condo-laws">Florida condo laws for buyers</Link>{" "}
        and <Link href="/florida-closing-costs">Florida closing costs</Link>.
      </>
    ),
  },
];

export default function LivingInCapeCanaveral() {
  return (
    <>
      <section
        className="hibc-prices"
        aria-labelledby="living-cape-heading"
        style={{ maxWidth: 820 }}
      >
        <h2 id="living-cape-heading" className="hibc-prices__title">
          Living in Cape Canaveral: Cruise Port, Launches and What to Know
        </h2>
        {QA.map((item) => (
          <div key={item.q} style={{ marginTop: 12 }}>
            <h3
              style={{
                fontSize: 16.5,
                margin: "0 0 4px",
                color: "var(--color-ink)",
              }}
            >
              {item.q}
            </h3>
            <p className="glance-lead" style={{ margin: 0 }}>
              {item.a}
            </p>
          </div>
        ))}
        <p className="hibc-prices__note" style={{ marginTop: 12 }}>
          Questions about a specific building? Call or text Ryan Pohl at
          321-350-7661.
        </p>
      </section>
    </>
  );
}
