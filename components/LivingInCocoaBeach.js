import Link from "next/link";

/**
 * Cocoa Beach: "Living in Cocoa Beach" Q&A and each building's distance to
 * Ron Jon Surf Shop and the Cocoa Beach Pier for the Condo Buildings Compared
 * table (2026-11-30, per Ryan: tie local landmarks to the home-buying
 * questions people ask AI tools). Distances are straight-line miles from each
 * building's center (the median map point of its MLS listings, checked
 * 2026-11-30) to the landmark points in lib/nearby.js.
 */
const RONJON_PIER_MI = {
  "2100-towers": [0.9, 1.7],
  atlantique: [0.5, 0.4],
  "avon-by-the-sea": [1.1, 0.3],
  "beach-winds": [2.0, 2.8],
  conquistador: [0.2, 0.9],
  "the-diplomat": [0.7, 1.5],
  "emerald-seas": [0.4, 1.2],
  "four-seasons": [0.3, 1.1],
  "kaia-residence": [0.4, 0.5],
  "oceana-of-cocoa-beach": [3.5, 4.3],
  "royale-towers": [1.1, 1.9],
  saturn: [0.6, 1.4],
  "stonewood-towers": [1.8, 2.6],
  "the-surf-at-cocoa-beach": [2.6, 3.4],
  "twin-towers": [1.0, 1.8],
  "villa-vista": [0.4, 0.4],
  windrush: [0.7, 1.5],
  "windward-east": [0.8, 1.6],
  "banana-bay": [0.9, 1.7],
  boardwalk: [2.6, 3.4],
  "fountain-cove": [0.7, 1.5],
  "hacienda-del-mar": [4.3, 5.1],
  "harbor-isles": [3.4, 4.2],
  "magnolia-bay": [4.9, 5.7],
  "majestic-seas": [0.3, 1.0],
  "river-lakes": [3.6, 4.4],
  sandcastles: [1.7, 2.5],
  "the-sea-oats": [0.3, 0.6],
  "waters-edge": [5.4, 6.1],
  xanadu: [1.9, 2.7],
};
// Column values for CondoBuildingComparison: "Ron Jon 0.4 · Pier 0.5 mi".
export const COCOA_LANDMARK_DISTANCES = Object.fromEntries(
  Object.entries(RONJON_PIER_MI).map(([slug, [rj, pier]]) => [
    slug,
    `Ron Jon ${rj} · Pier ${pier} mi`,
  ]),
);

const QA = [
  {
    q: "Which Cocoa Beach condos are closest to Ron Jon Surf Shop and the Cocoa Beach Pier?",
    a: (
      <>
        The buildings on Ocean Beach Boulevard and North Atlantic Avenue near
        the Cocoa Beach Causeway (SR 520) are closest to Ron Jon: Conquistador,
        The Sea Oats, Majestic Seas, Emerald Seas, Villa Vista and Kaia
        Residence are all within about half a mile. Atlantique, Villa Vista and
        Avon by the Sea are within about half a mile of the Pier. The Condo
        Buildings Compared table below shows each building&rsquo;s distance to
        both, next to its prices, HOA fees and rental rules.
      </>
    ),
  },
  {
    q: "What is Cocoa Beach known for?",
    a: (
      <>
        Surfing and space. Cocoa Beach is often called the East Coast surfing
        capital and is the hometown of world champion surfer Kelly Slater; Ron
        Jon Surf Shop&rsquo;s flagship store and the Westgate Cocoa Beach Pier
        are its best-known landmarks. Rocket launches from Cape Canaveral and
        Kennedy Space Center light up the sky to the north, and you can watch
        many of them from the beach or an oceanfront balcony.
      </>
    ),
  },
  {
    q: "Where are the public beaches and beach parks in Cocoa Beach?",
    a: (
      <>
        From north to south: the Westgate Cocoa Beach Pier (401 Meade Ave), the
        restored 800-foot pier built in 1962, with restaurants, bars, shops,
        fishing and surfing on both sides; Alan Shepard Park (299 E Cocoa Beach
        Causeway), a 5-acre city oceanfront park with more than 300 parking
        spaces, picnic areas, showers and launch views, steps from the shops
        near Ron Jon; Sidney Fischer Park (2200 N Atlantic Ave), a 10-acre city
        park with about 200 spaces, picnic pavilions, showers and a playground;
        Lori Wilson Park (1500 N Atlantic Ave), a 20-acre Brevard County park
        with a boardwalk, pavilions, grills and a dog park. Robert P. Murkshe
        Memorial Park is a smaller county park with restrooms, showers and
        picnic areas. The city also has about 40 street-end beach accesses east
        of A1A, each with a dune crossover and metered parking, so most Cocoa
        Beach condos are a short walk from the sand. City parks charge for
        parking, and the pier has a small walk-on fee.
      </>
    ),
  },
  {
    q: "Can I rent out a Cocoa Beach condo short-term?",
    a: (
      <>
        It depends on the building and its location. Each condo association sets
        its own minimum rental period, from a few nights at a handful of
        oceanfront buildings (such as The Diplomat&rsquo;s oceanfront units) to
        a month, three months or a year at most, and the City of Cocoa Beach
        limits short-term rentals in many residential areas. The Condo Buildings
        Compared table below shows the minimum most often listed for each
        building; confirm the current rules with the association and the city
        before you buy an investment condo.
      </>
    ),
  },
  {
    q: "What hospitals are near Cocoa Beach?",
    a: (
      <>
        Health First&rsquo;s Cape Canaveral Hospital (701 W Cocoa Beach
        Causeway) is right in Cocoa Beach: a full-service hospital with a
        24-hour emergency department, intensive care, surgery and imaging, about
        1 to 5.5 miles from Cocoa Beach condos and under 2 miles from most.
        Health First is building a replacement Cape Canaveral Hospital at 255
        Borman Drive on Merritt Island, across SR 520 from Merritt Square Mall,
        scheduled to open in early 2027: a $410 million, seven-story hospital
        with 120 private rooms and a 25-room emergency department, built to
        withstand Category 4 winds and raised 13 feet for storm surge. The
        current hospital stays open until the new one does. It will be about 5.5
        to 8 miles from Cocoa Beach condos. Orlando Health Rockledge Hospital is
        about 7 to 8 miles west. Distances are straight-line from each condo
        building.
      </>
    ),
  },
  {
    q: "What is everyday life like in Cocoa Beach?",
    a: (
      <>
        Cocoa Beach is a barrier-island town of about 5.6 miles of Atlantic
        beach, with the Banana River and the Thousand Islands, popular for
        kayaking and paddleboarding, on its west side. Downtown, along Minutemen
        Causeway, has restaurants and shops a short walk from the beach, and
        Lori Wilson Park has beach access, a boardwalk nature trail and a dog
        park. Publix has stores at Banana River Square and Cornerstone Plaza.
        Port Canaveral&rsquo;s cruise terminals are about 10 to 15 minutes
        north, and Orlando International Airport about an hour west. Before you
        buy, see{" "}
        <Link href="/florida-condo-laws">Florida condo laws for buyers</Link>{" "}
        and <Link href="/florida-closing-costs">Florida closing costs</Link>.
      </>
    ),
  },
];

export default function LivingInCocoaBeach() {
  return (
    <section
      className="hibc-prices"
      aria-labelledby="living-cocoa-heading"
      style={{ maxWidth: 820 }}
    >
      <h2 id="living-cocoa-heading" className="hibc-prices__title">
        Living in Cocoa Beach: Ron Jon, the Pier, Surfing and What to Know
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
  );
}
