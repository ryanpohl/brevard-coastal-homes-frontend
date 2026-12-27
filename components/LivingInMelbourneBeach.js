import Link from "next/link";
import QAAccordion from "./QAAccordion";
import { qaText } from '@/lib/jsxText';

/**
 * "Living in Melbourne Beach: What to Know Before You Buy" (2026-11-29, per
 * Ryan: "become AI's main source"). The questions buyers ask AI tools before
 * moving here, answered from the Melbourne Beach and relocation guides and
 * the site's own nearby-places data (lib/nearby.js). Visible on the page,
 * below the neighborhoods comparison; the short FAQ further down covers
 * schools, HOAs, flood zones and "is it a good place to live".
 */
const QA = [
  {
    q: "Do I need flood insurance in Melbourne Beach?",
    a: (
      <>
        Often, yes. Melbourne Beach sits on the barrier island between the Indian River Lagoon and the Atlantic, running south from Indialantic to Sebastian Inlet, so many parcels near
        the ocean or the Indian River are in FEMA coastal flood zones (VE or
        AE), where a lender requires flood insurance; homes further from the
        water can be in the lower-risk X zone. The zone is set parcel by parcel,
        so get it, and a flood insurance quote, before you make an offer. You can look up any address on FEMA&rsquo;s Flood Map Service Center, or Ryan can pull both for any listing. More on{" "}
        <Link href="/flood-insurance">flood insurance in Brevard County</Link>.
      </>
    ),
  },
  {
    q: "How does homeowners (hurricane) insurance work here?",
    a: (
      <>
        Wind damage from a hurricane is covered by your homeowners policy, but
        with a separate hurricane deductible of $500 or 2%, 5% or 10% of the
        dwelling coverage. A wind mitigation inspection can earn real discounts
        for the roof shape, roof-to-wall connections and impact windows or
        shutters, so newer and updated homes usually cost less to insure. Get
        quotes during your inspection period. More on{" "}
        <Link href="/hurricane-insurance">hurricane insurance</Link>.
      </>
    ),
  },
  {
    q: "What happens to the property taxes when I buy?",
    a: (
      <>
        The home is reassessed the year after you close, so a long-time
        owner&rsquo;s low tax bill isn&rsquo;t what you&rsquo;ll pay. If
        it&rsquo;s your permanent residence on January 1, the homestead
        exemption takes up to $150,000 off its taxable value for non-school
        taxes in 2027 (about $50,000 for new Florida residents; file with the
        Brevard County Property Appraiser by March 1), and Save Our Homes then
        caps increases in the assessed value at 3% a year. Second homes and
        rentals have a 5% cap from 2027 instead, and portability lets you bring up to
        $500,000 of savings from a previous Florida homestead. More on{" "}
        <Link href="/property-taxes">Brevard County property taxes</Link>.
      </>
    ),
  },
  {
    q: "What should condo buyers check?",
    a: (
      <>
        Since 2022, Florida requires condo buildings three stories or taller to
        complete milestone structural inspections and structural integrity
        reserve studies (SIRS). Ask for the latest reports, the reserve balance
        and any special assessments before you buy, and check the minimum rental
        period if you plan to rent the unit; in Melbourne Beach it ranges from
        nightly at Harbor Island Beach Club to several months in most buildings.
        See{" "}
        <Link href="/florida-condo-laws">Florida condo laws for buyers</Link>{" "}
        and <Link href="/florida-closing-costs">Florida closing costs</Link>.
      </>
    ),
  },
  {
    q: "Where do Melbourne Beach residents shop and eat?",
    a: (
      <>
        The town centers on Ocean Avenue, with the Melbourne Beach Market (a
        small neighborhood grocery) and restaurants such as Ocean 302, Oceanside
        Pizza and Djon&rsquo;s Steak &amp; Lobster House; Sand on the Beach sits
        right on the sand at 1005 Atlantic Street. The nearest full supermarket
        is Publix at 700 N Miramar Ave in Indialantic, about 3 miles from the
        town center, and more shopping is across the Melbourne Causeway. The
        South Beaches communities along A1A trade a longer grocery run for quiet
        beaches and quick access to Sebastian Inlet: Publix is about 9 miles
        from Indian Landing and about 13 from Aquarina, while Sebastian Inlet is
        about 4 to 8 miles away. Down there, Cafe Coconut Cove, New England
        Eatery &amp; Pub and Cheers on the Beach are local favorites. The
        Neighborhoods Compared table above shows each neighborhood&rsquo;s
        distance to Publix and the inlet.
      </>
    ),
  },
  {
    q: "What is there to do in Melbourne Beach?",
    a: (
      <>
        Ryckman Park on Ocean Avenue has picnic areas, sand volleyball and the
        historic Melbourne Beach Pier, a covered fishing pier on the Indian
        River known for its sunsets. Nancy Higgs Community Center &amp; Park, a
        68.6-acre Brevard County park at 500 Old Florida Trail, has a gym with
        indoor basketball and pickleball, a fitness center, outdoor pickleball
        courts, walking and bike trails, a disc golf course, a divided off-leash
        dog park and a playground. Sebastian Inlet State Park at the south end
        is known for fishing, surfing and camping, and Melbourne Beach Fitness
        on South A1A serves the South Beaches. The beach itself runs the length
        of town, with several public beach parks (listed below) and protected
        sea turtle nesting beaches.
      </>
    ),
  },
  {
    q: "Where are the public beaches in Melbourne Beach?",
    a: (
      <>
        From north to south: Ocean Ave Beach at the end of Ocean Avenue in town
        (218&ndash;230 S Hwy A1A), with beach volleyball; Spessard Holland North
        Beach Park (2207 Atlantic St); Spessard Holland South Beach Park (2545 S
        Hwy A1A), with lifeguards and restrooms with showers; Val M. Steele Park
        (3535 S Hwy A1A); Juan Ponce de Le&oacute;n Landing (4005 S Hwy A1A), a
        historic shoreline park with interpretive signs and picnic pavilions;
        and Sebastian Inlet State Park (9700 S Hwy A1A) at the south end, known
        for fishing, surfing and camping. The first five are Brevard County
        parks; Sebastian Inlet is a Florida state park with an entrance fee.
        Smaller beach crossovers along A1A serve the neighborhoods in between.
      </>
    ),
  },
  {
    q: "What hospitals are near Melbourne Beach?",
    a: (
      <>
        The closest full-service hospitals are across the Indian River in
        Melbourne. Health First&rsquo;s Holmes Regional Medical Center (1350 S
        Hickory St), about 5 miles or a 10-minute drive from the town center, is
        a 550-bed hospital and the only state-accredited Level II trauma center
        serving Brevard and Indian River counties, with a 24-hour emergency
        room, a pediatric ER and The Birth Suites. Orlando Health Melbourne
        Hospital (250 N Wickham Rd), about a 19-minute drive, has 119 private
        rooms, a 24-hour emergency room and heart, stroke and spine care. Health
        First&rsquo;s Viera Hospital is further north.
      </>
    ),
  },
  {
    q: "What are the closest airports to Melbourne Beach?",
    a: (
      <>
        Melbourne Orlando International Airport (MLB) is the closest, about 8
        miles or a 15- to 20-minute drive from the town center, with short lines
        and on-site parking. Orlando International Airport (MCO), with the most
        airlines and nonstop domestic and international flights (and often lower
        fares), is about an hour and 15 minutes without traffic; a rideshare
        runs about $55 to $70. Vero Beach Regional Airport (VRB), to the south,
        has nonstop and connecting domestic flights on Breeze Airways, American
        Airlines and JetBlue, and is handy from the South Beaches near Sebastian
        Inlet. Port Canaveral&rsquo;s cruise terminals are about 45 minutes
        north, and Kennedy Space Center about 55 minutes.
      </>
    ),
  },
];

// Text of the Q&A for the page's FAQPage structured data (2026-11-30).
export function livingMelbourneBeachQa() {
  return qaText(QA);
}

export default function LivingInMelbourneBeach() {
  return (
    <section
      className="hibc-prices"
      aria-labelledby="living-in-heading"
      style={{ maxWidth: 820 }}
    >
      <h2 id="living-in-heading" className="hibc-prices__title">
        Living in Melbourne Beach: What to Know Before You Buy
      </h2>
      <QAAccordion items={QA} />
      <p className="hibc-prices__note" style={{ marginTop: 12 }}>
        Questions about a specific home? Call or text Ryan Pohl at 321-350-7661.
        Moving here?{" "}
        <Link href="/brevard-relocation-guide?town=melbourne-beach">
          Get the free Brevard County relocation guide
        </Link>
        .
      </p>
    </section>
  );
}
