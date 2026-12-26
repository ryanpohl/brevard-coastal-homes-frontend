import Link from 'next/link';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * The Westin Cocoa Beach Resort & Spa, from the real estate side
 * (2026-12-26, per Ryan: "Would it be beneficial to build a page about this
 * resort being built in cocoa beach? ... people who stay here might look at
 * real estate also"). Facts are from public sources as of December 2026:
 * Marriott's listing (summer 2027 opening, 502 rooms, The Lineup surf pool
 * with FlowSurf, Heavenly Spa), developer and trade press (Driftwood Capital,
 * $420M, Gensler, Driftwood Hospitality Management, 15.7 acres, about 800-car
 * garage, up to 11 restaurants and bars; venue names Terra Fina, The Drift,
 * The Observatory, Breakwater and Locals Only, added 2026-12-26) and local news (October 2026: plans
 * for local access, no details yet). Kept out on purpose: room rates, the
 * hotel's phone, menus or other details from the resort's internal F&B
 * playbook, and event-space figures (sources disagree),
 * and any prediction about property values. Recheck the opening date and the
 * local-access details in spring 2027.
 */
export const metadata = withSocialPreview({
  title: 'The Westin Cocoa Beach Resort (Opening 2027): Nearby Condos & What to Know | Brevard Coastal Homes',
  description:
    'The Westin Cocoa Beach Resort & Spa at 1300 N Atlantic Ave: planned summer 2027 opening, the surf pool and local access, drive times to Orlando airport and Port Canaveral, and condos nearby.',
  alternates: { canonical: '/westin-cocoa-beach' },
});

// Oceanfront buildings on N Atlantic Ave on either side of the resort, from
// lib/condoBuildings.js (each page has live listings). Distances are rough,
// worked out from each building's straight-line distance to Ron Jon in
// components/LivingInCocoaBeach.js (Westin about 1.5 mi from Ron Jon).
const NEARBY = [
  ['Stonewood Towers', '830 N Atlantic Ave', 'Under ½ mile south', 'stonewood-towers'],
  ['Xanadu', '750 N Atlantic Ave', 'Under ½ mile south', 'xanadu'],
  ['Beach Winds', '650 N Atlantic Ave', 'About ½ mile south', 'beach-winds'],
  ['Royale Towers', '1830 & 1860 N Atlantic Ave', 'Under ½ mile north', 'royale-towers'],
  ['Twin Towers', '2020 N Atlantic Ave', 'About ½ mile north', 'twin-towers'],
  ['2100 Towers', '2100 N Atlantic Ave', 'About ½ mile north', '2100-towers'],
];

const FAQ_ITEMS = [
  {
    q: 'When does the Westin Cocoa Beach open?',
    a: 'Marriott lists The Westin Cocoa Beach Resort & Spa as opening in summer 2027. Earlier reports gave spring or the third quarter of 2027, so check Marriott for the latest date.',
  },
  {
    q: 'Where is the new Westin in Cocoa Beach?',
    a: 'At 1300 N Atlantic Ave (A1A) in Cocoa Beach, on the 15.7-acre oceanfront site of the former International Palms Resort. It is just south of Lori Wilson Park and about a mile and a half south of Ron Jon Surf Shop.',
  },
  {
    q: 'How far is the Westin Cocoa Beach from Orlando airport and Port Canaveral?',
    a: 'Orlando International Airport (MCO) is about 51 miles away, about an hour’s drive via SR 520 and SR 528. The Port Canaveral cruise terminals are about 8 miles away, about 15 minutes. Melbourne Orlando International Airport is about 22 miles, about 35 minutes. Marriott says the resort will not offer an airport shuttle.',
  },
  {
    q: 'Will locals be able to use the Westin Cocoa Beach surf pool?',
    a: 'The resort has said it plans to offer some access to local residents, not just hotel guests. As of December 2026, it has not announced how it will work or what it will cost.',
  },
  {
    q: 'What restaurants will the Westin Cocoa Beach have?',
    a: 'Planned restaurants and bars include Terra Fina, the signature restaurant; The Drift, for all-day dining including breakfast; The Observatory, the lobby bar; Breakwater, the pool bar; and Locals Only at The Lineup surf pool. The resort also plans beach service, in-room dining and private dining for events.',
  },
  {
    q: 'Who is building the Westin Cocoa Beach?',
    a: 'Driftwood Capital is developing the roughly $420 million resort, designed by the architecture firm Gensler. It will be a Marriott Westin, run by Driftwood Hospitality Management.',
  },
  {
    q: 'Which condos are close to the Westin Cocoa Beach?',
    a: 'Oceanfront buildings within about half a mile include Stonewood Towers, Xanadu and Beach Winds to the south, and Royale Towers, Twin Towers and 2100 Towers to the north, all on N Atlantic Ave.',
  },
  {
    q: 'Will the Westin raise property values in Cocoa Beach?',
    a: 'No one can say for sure. The resort will add restaurants, a spa and a surf pool close to home, and it will also bring more visitors and traffic. If you are buying nearby, weigh both, and look at recent sales in the building you like.',
  },
];

export default function WestinCocoaBeachPage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 820 }}>
      <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 8 }}>
        <Link href="/buyer-resources" style={{ color: 'inherit' }}>Buyer Resources</Link> · By Ryan Pohl, updated December 2026
      </p>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        The Westin Cocoa Beach Resort &amp; Spa: Opening 2027
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
        The Westin Cocoa Beach Resort &amp; Spa is a <strong>502-room oceanfront resort</strong> being built at{' '}
        <strong>1300 N Atlantic Ave</strong>, on the site of the old International Palms Resort. Marriott lists it as
        opening in <strong>summer 2027</strong>.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-muted)', marginBottom: 32 }}>
        From public announcements as of December 2026. Plans can change before opening, so confirm details with Marriott.
      </p>

      <GuideSection title="The resort at a glance">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li><strong>Size:</strong> 502 rooms and suites on 15.7 oceanfront acres</li>
          <li><strong>Developer:</strong> Driftwood Capital, about a $420 million project; construction began in September 2024</li>
          <li><strong>Design:</strong> Gensler, inspired by the space program and local surf culture</li>
          <li><strong>Brand and operator:</strong> Marriott&rsquo;s Westin brand, run by Driftwood Hospitality Management</li>
          <li><strong>Parking:</strong> a garage for about 800 cars</li>
        </ul>
      </GuideSection>

      <GuideSection title="What it will have">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>
            <strong>The Lineup:</strong> a surf pool with FlowSurf, which makes a steady standing wave you can ride over
            and over
          </li>
          <li><strong>Pools</strong> by the beach, and a Heavenly Spa by Westin</li>
          {/* Venue names (2026-12-26, per Ryan): already reported publicly;
              nothing else is taken from the resort's internal F&B playbook. */}
          <li>
            <strong>Restaurants and bars</strong>, including <strong>Terra Fina</strong> (the signature
            restaurant), <strong>The Drift</strong> (all-day dining, including breakfast), <strong>The
            Observatory</strong> (the lobby bar), <strong>Breakwater</strong> (the pool bar) and{' '}
            <strong>Locals Only</strong> at The Lineup, plus beach service and in-room dining
          </li>
          <li><strong>Conference and event space</strong>, indoors and out, for meetings and weddings</li>
        </ul>
        <p>
          <strong>For locals:</strong> the resort has said it plans to offer some access to local residents, not only hotel
          guests. How that will work and what it will cost haven&rsquo;t been announced yet.
        </p>
      </GuideSection>

      {/* Drive times (2026-12-26, per Ryan: "distance to orlando international
          airport & port canaveral for cruises?"): the Cocoa Beach figures in
          lib/nearby.js, adjusted for the resort being about 1.5 miles south
          of the SR 520 causeway; airport miles and "no shuttle" from
          Marriott's listing (screenshots from Ryan, 2026-12-26). */}
      <GuideSection title="Getting there">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li><strong>Orlando International Airport (MCO):</strong> about 51 miles, about an hour, via SR 520 and SR 528</li>
          <li><strong>Port Canaveral cruise terminals:</strong> about 8 miles, about 15 minutes</li>
          <li><strong>Melbourne Orlando International Airport (MLB):</strong> about 22 miles, about 35 minutes</li>
          <li><strong>Kennedy Space Center Visitor Complex:</strong> about 22 miles, about 30–35 minutes</li>
        </ul>
        <p style={{ fontSize: 14, color: 'var(--color-muted)' }}>
          Airport miles are from Marriott, which says the resort will not run an airport shuttle. Drive times are typical
          without traffic.
        </p>
      </GuideSection>

      <GuideSection title="Condos near the Westin">
        <p>
          These oceanfront buildings are within about half a mile of the resort on N Atlantic Ave. Lori Wilson Park, a
          20-acre county beach park, is right next door. Each building page has live listings.
        </p>
        <Table
          head={['Building', 'Address', 'From the Westin']}
          rows={NEARBY.map(([name, address, side, slug]) => [
            <Link key={slug} href={`/cocoa-beach/condos/${slug}`} style={{ color: 'inherit' }}>{name}</Link>,
            address,
            side,
          ])}
        />
        <p>
          Compare buildings, HOA fees and rental rules in our{' '}
          <Link href="/best-condos-cocoa-beach" style={{ color: 'inherit' }}>best Cocoa Beach condos guide</Link>, or see
          all <Link href="/cocoa-beach/oceanfront-condos-for-sale" style={{ color: 'inherit' }}>Cocoa Beach oceanfront condos</Link>{' '}
          and <Link href="/cocoa-beach/homes-for-sale" style={{ color: 'inherit' }}>Cocoa Beach homes for sale</Link>.
        </p>
      </GuideSection>

      <GuideSection title="If you’re buying nearby">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li><strong>Walkability:</strong> restaurants, a spa and the surf pool could be a short walk away.</li>
          <li><strong>Traffic:</strong> expect more cars on A1A, especially on weekends, holidays and event days.</li>
          <li><strong>Construction:</strong> work is planned to continue until the 2027 opening.</li>
          <li>
            <strong>Rental rules:</strong> each condo building sets its own, so check them before you buy if you plan to
            rent.
          </li>
        </ul>
        <p>
          New to the area? Start with our <Link href="/cocoa-beach/area-guide" style={{ color: 'inherit' }}>Cocoa Beach area guide</Link>.
        </p>
      </GuideSection>

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Frequently Asked Questions" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Thinking about a condo or home near the new Westin?</p>
        <p style={{ fontSize: 15 }}>
          <strong>
            <ContactUsTrigger>Contact Ryan Pohl</ContactUsTrigger>
          </strong>{' '}
          or{' '}
          <Link href="/cocoa-beach/condos-for-sale" style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
            see Cocoa Beach condos →
          </Link>
        </p>
      </div>
    </div>
  );
}

function Table({ head, rows }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--color-border-light)' }}>
            {head.map((h) => (
              <th key={h} style={{ padding: '8px 10px 8px 0' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--color-border-light)', verticalAlign: 'top' }}>
              {row.map((cell, j) => (
                <td key={j} style={{ padding: '8px 10px 8px 0', fontWeight: j === 0 ? 600 : 400 }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GuideSection({ title, children }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <h2 style={{ fontSize: 22, marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>{title}</h2>
      <div style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--color-muted-dark)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {children}
      </div>
    </section>
  );
}
