import Link from 'next/link';
import QAAccordion from './QAAccordion';
import { qaText } from '@/lib/jsxText';

/**
 * "Living on Merritt Island" Q&A (2026-12-01, per Ryan): ChatGPT answered
 * "merritt island homes for sale" from other sites; these are the questions
 * buyers ask before moving to the island.
 */
const QA = [
  {
    q: 'Is Merritt Island good for boaters?',
    a: (
      <>
        Yes. Merritt Island sits between the Indian River to the west and the Banana River to the east, and many
        neighborhoods, such as Diana Shores, Catalina Isle Estates and Villa de Palmas, have canal-front homes with
        river access. The Canaveral Barge Canal crosses the island, and the Canaveral Locks connect the Banana River to
        Port Canaveral and the Atlantic. Check each canal&rsquo;s depth and bridge clearances for your boat before you
        buy. The Neighborhoods Compared table above shows how many homes in each neighborhood are on the water.
      </>
    ),
  },
  {
    q: 'Do I need flood insurance on Merritt Island?',
    a: (
      <>
        Often, near the water. Riverfront and canal-front parcels are frequently in FEMA&rsquo;s AE flood zone, where a
        lender requires flood insurance, while higher ground in the middle of the island is often in the lower-risk X
        zone. The zone is set parcel by parcel, so get it and a flood insurance quote before you make an offer; Ryan can
        pull both for any listing. More on <Link href="/flood-insurance">flood insurance in Brevard County</Link>.
      </>
    ),
  },
  {
    q: 'What hospitals are on or near Merritt Island?',
    a: (
      <>
        Health First is building its replacement Cape Canaveral Hospital at 255 Borman Drive on Merritt Island, across
        SR 520 from Merritt Square Mall, scheduled to open in early 2027, with 120 private rooms and a 25-room emergency
        department. Until then, the current Cape Canaveral Hospital is a short drive east on the Cocoa Beach Causeway,
        and Orlando Health Rockledge Hospital is just across the Indian River in Rockledge.
      </>
    ),
  },
  {
    q: 'Can you see rocket launches from Merritt Island?',
    a: (
      <>
        Yes. Kennedy Space Center is at the north end of Merritt Island, so launches from Kennedy and Cape Canaveral
        Space Force Station are visible from much of the island, especially from riverfront yards and docks. North of
        the homes, the Merritt Island National Wildlife Refuge has Black Point Wildlife Drive, trails and some of the
        best birding in Florida.
      </>
    ),
  },
  {
    q: 'What is everyday life like on Merritt Island?',
    a: (
      <>
        It&rsquo;s a mostly residential island with established neighborhoods, larger lots than the beach towns, and
        shopping along SR 520 and Courtenay Parkway, including Merritt Square Mall. Cocoa Beach is about 15 minutes east
        across the Banana River, Port Canaveral&rsquo;s cruise terminals about 15 to 20 minutes, and Orlando International
        Airport about 50 minutes west. See also <Link href="/property-taxes">Brevard County property taxes</Link> and{' '}
        <Link href="/florida-closing-costs">Florida closing costs</Link>.
      </>
    ),
  },
];

export function livingMerrittIslandQa() {
  return qaText(QA);
}

export default function LivingOnMerrittIsland() {
  return (
    <section className="hibc-prices" aria-labelledby="living-mi-heading" style={{ maxWidth: 820 }}>
      <h2 id="living-mi-heading" className="hibc-prices__title">
        Living on Merritt Island: Boating, Launches and What to Know
      </h2>
      <QAAccordion items={QA} />
      <p className="hibc-prices__note" style={{ marginTop: 12 }}>
        Questions about a specific home? Call or text Ryan Pohl at 321-350-7661.
      </p>
    </section>
  );
}
