import Link from 'next/link';
import QAAccordion from './QAAccordion';
import { qaText } from '@/lib/jsxText';

/**
 * "Living in Indialantic" Q&A (2026-12-01, per Ryan): ChatGPT answered
 * "indialantic homes for sale" from 7 Waves. Beaches from Ryan's screenshots
 * and notes; restaurants and Publix from lib/nearby.js; schools from the
 * zoning on the past year's MLS sales.
 */
const QA = [
  {
    q: 'Where are the beaches in Indialantic?',
    a: (
      <>
        Indialantic&rsquo;s best-known beach is the Indialantic Boardwalk (Ocean Beach Park), at the east end of 5th
        Avenue (SR 192) where the Melbourne Causeway meets the ocean. The boardwalk runs about five blocks along the
        beach, with public parking at the north end and some meters, and it&rsquo;s a well-known surf spot: a beach break
        that can hold swells of up to about 8 feet, breaking well outside. Just north, James H. Nance Park (201 N
        Miramar Ave) has restrooms, picnic tables and a play area and allows dogs, and Sunrise Park (701 N Hwy A1A) is a
        small beach park with picnic tables that also allows dogs. Paradise Beach Park is a little farther north on A1A.
      </>
    ),
  },
  {
    q: 'What schools serve Indialantic?',
    a: (
      <>
        Indialantic homes are zoned for Indialantic Elementary, Hoover Middle and Melbourne High. Zoning is set by
        address, so confirm it with Brevard Public Schools for a specific home; every listing on this site shows its
        zoned schools.
      </>
    ),
  },
  {
    q: 'Where do Indialantic residents shop and eat?',
    a: (
      <>
        The Publix at 700 N Miramar Ave is in town, and Djon&rsquo;s Village Market on 5th Avenue is a local grocery.
        Restaurants cluster on 5th Avenue and Miramar Avenue, steps from the boardwalk. Local favorites include the
        Boardwalk Bar &amp; Grill (205 S Miramar Ave), with outdoor seating looking toward the ocean; Skewers
        Mediterranean Grille (144 5th Ave); and The Original Bizzarro Famous New York Pizza (4 Wavecrest Ave), with
        outdoor seating where dogs are welcome (cash only). Islands Fish Grill, the Rooftop Bar at Djon&rsquo;s, Oceanside Pizza
        and Villa Palma Ristorante are nearby. Downtown Melbourne&rsquo;s shops and restaurants are just across the Melbourne Causeway.
      </>
    ),
  },
  {
    q: 'What hospitals are near Indialantic?',
    a: (
      <>
        Health First&rsquo;s Holmes Regional Medical Center (1350 S Hickory St, Melbourne), Brevard&rsquo;s largest
        hospital and the area&rsquo;s Level II trauma center, is about 10 minutes away across the Melbourne Causeway.
        Orlando Health Melbourne Hospital is about 15 to 20 minutes, and Health First&rsquo;s Viera Hospital about 25
        minutes.
      </>
    ),
  },
  {
    q: 'How far is Indialantic from the airports and the cruise port?',
    a: (
      <>
        Melbourne Orlando International Airport (MLB) is about 7 miles, or roughly 15 minutes. Port Canaveral&rsquo;s
        cruise terminals are about 35 to 40 minutes north, Kennedy Space Center about 50 minutes, and Orlando
        International Airport (MCO) about an hour without traffic. Before you buy, see{' '}
        <Link href="/flood-insurance">flood insurance in Brevard County</Link> and{' '}
        <Link href="/property-taxes">Brevard County property taxes</Link>.
      </>
    ),
  },
];

export function livingIndialanticQa() {
  return qaText(QA);
}

export default function LivingInIndialantic() {
  return (
    <section className="hibc-prices" aria-labelledby="living-ind-heading" style={{ maxWidth: 820 }}>
      <h2 id="living-ind-heading" className="hibc-prices__title">
        Living in Indialantic: The Boardwalk, Beaches and What to Know
      </h2>
      <QAAccordion items={QA} />
      <p className="hibc-prices__note" style={{ marginTop: 12 }}>
        Questions about a specific home? Call or text Ryan Pohl at 321-350-7661.
      </p>
    </section>
  );
}
