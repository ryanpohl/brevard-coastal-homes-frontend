import Link from 'next/link';
import QAAccordion from './QAAccordion';
import { qaText } from '@/lib/jsxText';

/**
 * "Living in Indian Harbour Beach" Q&A (2026-12-01, per Ryan): ChatGPT
 * answered "indian harbour beach homes for sale" from 7 Waves. Beaches from
 * Ryan's screenshots; restaurants, Publix and drive times from lib/nearby.js;
 * schools from the zoning on the past year's MLS sales.
 */
const QA = [
  {
    q: 'Where are the beaches in Indian Harbour Beach?',
    a: (
      <>
        Indian Harbour Beach has three main beach parks along A1A. Canova Beach Park (3299 N Hwy A1A), a Brevard County
        park, is the busiest, with restrooms, showers and a picnic pavilion, and leashed dogs are allowed. Millennium
        Beach Park (2155 Hwy A1A) is a quieter city park with a boardwalk to the beach, restrooms, picnic tables and a
        playground. Bicentennial Park (2 Ocean Dunes Dr) has beach access, restrooms and picnic tables, and allows dogs.
      </>
    ),
  },
  {
    q: 'What schools serve Indian Harbour Beach?',
    a: (
      <>
        Most Indian Harbour Beach homes are zoned for Ocean Breeze Elementary, Hoover Middle and Satellite High; some
        go to DeLaura Middle or Surfside Elementary. Zoning is set by address, so confirm it with Brevard Public Schools
        for a specific home; every listing on this site shows its zoned schools.
      </>
    ),
  },
  {
    q: 'Where do Indian Harbour Beach residents shop and eat?',
    a: (
      <>
        Shopping centers on East Eau Gallie Boulevard have a Publix (Indian Harbour Place, 270 E Eau Gallie Blvd), an
        ALDI and a Walmart, plus restaurants such as Texas Roadhouse, Cazadores Mexican Restaurant, Charlie &amp;
        Jake&rsquo;s Barbecue and Margarita Island. Drifters Surf Restro and the Keywest Bar are nearby on the beachside,
        and Gleason Park on Yacht Club Boulevard has a recreation center, sports courts and walking paths.
      </>
    ),
  },
  {
    q: 'What hospitals are near Indian Harbour Beach?',
    a: (
      <>
        Health First&rsquo;s Holmes Regional Medical Center (1350 S Hickory St, Melbourne), Brevard&rsquo;s largest
        hospital and the area&rsquo;s Level II trauma center, is about 15 minutes away across the Eau Gallie Causeway.
        Health First&rsquo;s Viera Hospital and Orlando Health Melbourne Hospital are each about 20 minutes.
      </>
    ),
  },
  {
    q: 'How far is Indian Harbour Beach from the airports and the cruise port?',
    a: (
      <>
        Melbourne Orlando International Airport (MLB) is about 10 miles, or roughly 18 minutes. Port Canaveral&rsquo;s
        cruise terminals are about 30 minutes north, and Orlando International Airport (MCO) about an hour without
        traffic. Before you buy, see <Link href="/flood-insurance">flood insurance in Brevard County</Link> and{' '}
        <Link href="/property-taxes">Brevard County property taxes</Link>.
      </>
    ),
  },
];

export function livingIndianHarbourBeachQa() {
  return qaText(QA);
}

export default function LivingInIndianHarbourBeach() {
  return (
    <section className="hibc-prices" aria-labelledby="living-ihb-heading" style={{ maxWidth: 820 }}>
      <h2 id="living-ihb-heading" className="hibc-prices__title">
        Living in Indian Harbour Beach: Beaches, Schools and What to Know
      </h2>
      <QAAccordion items={QA} />
      <p className="hibc-prices__note" style={{ marginTop: 12 }}>
        Questions about a specific home? Call or text Ryan Pohl at 321-350-7661.
      </p>
    </section>
  );
}
