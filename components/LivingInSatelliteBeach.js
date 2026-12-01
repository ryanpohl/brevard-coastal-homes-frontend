import Link from 'next/link';
import QAAccordion from './QAAccordion';
import { qaText } from '@/lib/jsxText';

/**
 * "Living in Satellite Beach" Q&A (2026-12-01, per Ryan): ChatGPT answered
 * "satellite beach homes for sale" from Movoto and Momentum; Cape Canaveral,
 * where we have the deepest local Q&A, is our best result. Beaches from
 * Ryan's screenshots and the city's beach-access list; restaurants and
 * Publix from lib/nearby.js; schools from the zoning on the past year's MLS
 * sales; Viera Hospital about 20 minutes (per Ryan).
 */
const QA = [
  {
    q: 'Where are the public beaches in Satellite Beach?',
    a: (
      <>
        Satellite Beach has 17 public beach crossovers along A1A (Jimmy Buffett Memorial Highway), from beach parks
        with full amenities to small street-end accesses. From north to south: Pineda Beach Park (123 Hwy A1A); Seagull
        Park (285 Hwy A1A), with an accessible crossover; Hightower Beach Park (815 Hwy A1A), with restrooms, showers,
        a boardwalk and about 2,800 feet of protected dunes; Shell Street Beach Access (775 Shell St); and Pelican Beach
        Park (1525 Hwy A1A), the largest, with about 135 parking spaces, restrooms, outdoor showers, picnic pavilions
        with grills, two sand volleyball courts, playgrounds and an EV charger. Crotty Park on Sunrise Avenue is a
        neighborhood access with parking but no restrooms. Beach parking is paid by the hour or day through the
        city&rsquo;s Park Satellite Beach program.
      </>
    ),
  },
  {
    q: 'What schools serve Satellite Beach?',
    a: (
      <>
        Satellite Beach is known for its schools, and it&rsquo;s a big reason families buy here. Homes are zoned for
        one of four elementary schools &mdash; Sea Park, Surfside, Holland or Ocean Breeze &mdash; then DeLaura Middle
        and Satellite High (a few homes at the north end go to Hoover Middle). Zoning is set by address, so confirm it
        with Brevard Public Schools for a specific home; every listing on this site shows its zoned schools.
      </>
    ),
  },
  {
    q: 'Where do Satellite Beach residents shop and eat?',
    a: (
      <>
        The Publix at Atlantic Plaza (1024 Hwy A1A) is in town, and more shopping is across the Pineda or Eau Gallie
        causeways. Local favorites along A1A include Morning Glory Eatery for breakfast, Doubles Beachside, Cadillac
        Cove, Sandbar Sports Grill and The Breezeway Bar &amp; Grill on Tradewinds Drive.
      </>
    ),
  },
  {
    q: 'What hospitals are near Satellite Beach?',
    a: (
      <>
        Health First&rsquo;s Holmes Regional Medical Center (1350 S Hickory St, Melbourne), Brevard&rsquo;s largest
        hospital and the area&rsquo;s Level II trauma center, is about 20 minutes away across the Eau Gallie Causeway.
        Health First&rsquo;s Viera Hospital (8745 N Wickham Rd) is also about 20 minutes, across the Pineda Causeway,
        and Orlando Health Melbourne Hospital is a similar drive.
      </>
    ),
  },
  {
    q: 'How far is Satellite Beach from the airports and the cruise port?',
    a: (
      <>
        Melbourne Orlando International Airport (MLB) is about 12 miles, or roughly 20 minutes. Port Canaveral&rsquo;s
        cruise terminals are about 25 minutes north, Kennedy Space Center about 40 minutes, and Orlando International
        Airport (MCO), with the most airlines and nonstop flights, about 55 minutes without traffic. Before you buy, see{' '}
        <Link href="/flood-insurance">flood insurance in Brevard County</Link> and{' '}
        <Link href="/property-taxes">Brevard County property taxes</Link>.
      </>
    ),
  },
];

export function livingSatelliteBeachQa() {
  return qaText(QA);
}

export default function LivingInSatelliteBeach() {
  return (
    <section className="hibc-prices" aria-labelledby="living-sb-heading" style={{ maxWidth: 820 }}>
      <h2 id="living-sb-heading" className="hibc-prices__title">
        Living in Satellite Beach: Beaches, Schools and What to Know
      </h2>
      <QAAccordion items={QA} />
      <p className="hibc-prices__note" style={{ marginTop: 12 }}>
        Questions about a specific home? Call or text Ryan Pohl at 321-350-7661.
      </p>
    </section>
  );
}
