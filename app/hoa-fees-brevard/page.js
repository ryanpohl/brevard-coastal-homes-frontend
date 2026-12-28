import Link from 'next/link';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * HOA and Condo Fees in Brevard County (2026-12-23, per Ryan: "anything you
 * see on our SummitCountylifestyle.com page that you see as valuable that we
 * dont have on the Brevard page just do the same"; modeled on its HOA fees
 * guide). Every figure is from the live MLS feed on 2026-12-23: about 7,300
 * active listings and sales since late 2024 (3,457 condos, 3,818 homes),
 * association fees converted to a monthly amount. "Typical range" is the
 * middle half (25th to 75th percentile); medians are rounded to $5. Update
 * the numbers yearly.
 */
export const metadata = withSocialPreview({
  title: 'HOA and Condo Fees in Brevard County, FL (2026): Typical Costs by Town | Brevard Coastal Homes',
  description:
    'Typical HOA and condo fees in Brevard County, FL, from 2026 MLS data: condo fees by town, oceanfront vs. riverfront, HOA fees for homes, 55+ and gated communities, what fees cover, and what to ask.',
  alternates: { canonical: '/hoa-fees-brevard' },
});

const CONDO_TOWNS = [
  ['Cocoa (Cocoa Village)', 950, '$795–$1,100', '/neighborhoods/cocoa-village'],
  ['Cocoa Beach', 805, '$665–$960', '/cocoa-beach/condos-for-sale'],
  ['Indialantic', 750, '$545–$960', '/indialantic/condos-for-sale'],
  ['Cape Canaveral', 690, '$550–$830', '/cape-canaveral/condos-for-sale'],
  ['Merritt Island', 670, '$515–$850', '/merritt-island/condos-for-sale'],
  ['Melbourne Beach', 610, '$325–$900', '/melbourne-beach/condos-for-sale'],
  ['Satellite Beach', 585, '$165–$850', '/satellite-beach/condos-for-sale'],
  ['Indian Harbour Beach', 560, '$420–$715', '/indian-harbour-beach/condos-for-sale'],
  ['Melbourne (incl. Viera and Suntree)', 435, '$370–$500', '/melbourne/condos-for-sale'],
  ['Rockledge', 395, '$325–$555', '/rockledge/condos-for-sale'],
];

const COMMUNITIES = [
  ['Indian River Colony Club (55+)', 'about $1,360', 'Club, dining, golf and a home maintenance program', '/neighborhoods/indian-river-colony-club'],
  ['Bridgewater at Viera (55+)', 'about $505', 'Gated, 23,000 sq ft clubhouse', '/neighborhoods/bridgewater-at-viera'],
  ['Adelaide', 'about $410', 'Guard-gated, 120-acre lake and pavilion', '/neighborhoods/adelaide'],
  ['Heritage Isle (55+)', 'about $380', 'Gated, 21,000 sq ft clubhouse', '/neighborhoods/heritage-isle'],
  ['Tortoise Island', 'about $355–$380', 'Gated island community', '/neighborhoods/tortoise-island'],
  ['Harbor Island Beach Club', 'about $370 (condos $575+)', 'Gated, between the river and the ocean', '/neighborhoods/harbor-island-beach-club'],
  ['Del Webb at Viera (55+)', 'about $365', 'Gated, 30,000 sq ft clubhouse', '/neighborhoods/del-webb-viera'],
  ['Reeling Park', 'about $200', 'Viera Builders community', '/neighborhoods/reeling-park'],
  ['Summer Lakes', 'about $190', 'Gated Viera community', '/neighborhoods/summer-lakes'],
  ['Aripeka', 'about $150', 'Gated custom-home community', '/neighborhoods/aripeka'],
  ['Laurasia', 'about $135', 'Viera Builders community', '/neighborhoods/laurasia'],
  ['Pangea Park', 'about $80 for most houses; villas about $490', 'Viera Builders community', '/neighborhoods/pangea-park'],
  ['Suntree', 'about $60, varies by section', 'Master association plus some sub-associations', '/neighborhoods/suntree'],
  ['Baytree', 'about $8 master fee; some sections about $90–$270', 'Guard-gated golf community', '/neighborhoods/baytree'],
];

const FAQ_ITEMS = [
  {
    q: 'What are typical condo fees in Brevard County?',
    a: 'Across about 3,400 condo listings and sales since late 2024, the median condo fee is about $605 a month, and the middle half pay about $425 to $845. Oceanfront buildings run higher, about $900 a month at the median, while condos away from the water are closer to $455.',
  },
  {
    q: 'Why are Cocoa Beach condo fees so high?',
    a: 'Most Cocoa Beach condos are in oceanfront high-rises, which carry high wind insurance, elevators, seawalls and pools. Florida’s post-2022 condo laws also require structural inspections and fully funded structural reserves, which pushed many older buildings’ fees up. The median Cocoa Beach condo fee is about $805 a month.',
  },
  {
    q: 'Do most Brevard County homes have an HOA?',
    a: 'It depends on the area. About three quarters of homes in Melbourne, which includes Viera and Suntree, have an HOA, usually modest at about $60 a month. On the beaches and Merritt Island, most older neighborhoods have no mandatory HOA: only about a quarter to a third of homes there list one, and just 8% in Cocoa Beach.',
  },
  {
    q: 'What is a CDD fee in Viera?',
    a: 'A Community Development District (CDD) fee pays for roads, utilities and parks built as part of a master-planned community like Viera. It shows up on the property tax bill, separate from HOA dues, so check both on any Viera listing.',
  },
  {
    q: 'What do 55+ communities in Brevard charge in HOA fees?',
    a: 'Viera’s gated 55+ communities run about $365 to $505 a month on recent listings: Del Webb at Viera about $365, Heritage Isle about $380 and Bridgewater about $505. Indian River Colony Club is about $1,360 a month, but that includes the country club and a home maintenance program.',
  },
  {
    q: 'Can HOA or condo fees go up after I buy?',
    a: 'Yes. Associations set a new budget each year, and condo associations can also levy special assessments for big repairs. Before you buy, read the budget, the reserve study and recent board minutes, and ask whether any assessments are planned.',
  },
];

export default function HoaFeesPage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 820 }}>
      <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 8 }}>
        <Link href="/buyer-resources" style={{ color: 'inherit' }}>Buyer Resources</Link> · By Ryan Pohl, updated December 2026
      </p>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        HOA and Condo Fees in Brevard County, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
        In Brevard County, the median condo fee is about <strong>$605 a month</strong>, and oceanfront condos run about{' '}
        <strong>$900</strong>. Most mainland homes in planned communities pay a modest HOA, often under $100 a month,
        while many older beachside and Merritt Island neighborhoods have no HOA at all.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-muted)', marginBottom: 32 }}>
        Figures are from about 7,300 MLS listings and sales since late 2024, with every fee converted to a monthly
        amount. &ldquo;Typical range&rdquo; is the middle half of fees. Each building and community sets its own fee, so
        always confirm the current fee on the listing.
      </p>

      <GuideSection title="Condo fees by town">
        <Table
          head={['Town', 'Median per month', 'Typical range']}
          rows={CONDO_TOWNS.map(([town, med, range, href]) => [
            href ? <Link key={town} href={href} style={{ color: 'inherit' }}>{town}</Link> : town,
            `$${med.toLocaleString()}`,
            range,
          ])}
        />
        <p>
          The beachside towns run highest because most of their condos are in oceanfront buildings. Cocoa&rsquo;s figure
          reflects the riverfront condos in Cocoa Village. Satellite Beach and Melbourne Beach have wide ranges: small
          older complexes with low fees sit next to full-service oceanfront buildings.
        </p>
      </GuideSection>

      <GuideSection title="Oceanfront vs. riverfront vs. off the water">
        <Table
          head={['Condo location', 'Median per month', 'Typical range']}
          rows={[
            ['Oceanfront', '$900', '$750–$1,030'],
            ['Riverfront', '$795', '$660–$935'],
            ['Not on the water', '$455', '$300–$595'],
          ]}
        />
        <p>
          Oceanfront fees cover more: wind insurance on a coastal high-rise, elevators, pools, beach access, seawalls and
          often on-site staff. Compare specific buildings in our{' '}
          <Link href="/best-condos-cocoa-beach" style={{ color: 'inherit' }}>Cocoa Beach</Link> and{' '}
          <Link href="/best-condos-cape-canaveral" style={{ color: 'inherit' }}>Cape Canaveral</Link> condo guides.
        </p>
      </GuideSection>

      <GuideSection title="HOA fees for single-family homes">
        <Table
          head={['Area', 'Homes with an HOA', 'Median HOA per month']}
          rows={[
            ['Melbourne (incl. Viera and Suntree)', 'About 76%', '$60'],
            ['Rockledge', 'About 65%', '$50'],
            ['Melbourne Beach', 'About 44%', '$45'],
            ['Merritt Island', 'About 35%', '$45'],
            ['Indialantic', 'About 30%', '$125'],
            ['Satellite Beach', 'About 24%', '$95'],
            ['Cocoa Beach', 'About 8%', 'Varies (few homes)'],
          ]}
        />
        <p>
          Gated and amenity-rich communities cost more. Here is what recent listings show in some of Brevard&rsquo;s best
          known communities:
        </p>
        <Table
          head={['Community', 'HOA per month', 'What stands out']}
          rows={COMMUNITIES.map(([name, fee, note, href]) => [
            <Link key={name} href={href} style={{ color: 'inherit' }}>{name}</Link>,
            fee,
            note,
          ])}
        />
        <p>
          Many Viera listings also show a second, smaller association fee of about $250 to $280 a year, and many Viera
          neighborhoods are in a CDD, which appears on the property tax bill.
        </p>
      </GuideSection>

      <GuideSection title="What the fees usually cover">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>
            <strong>Condos:</strong> building insurance (often including wind), roof and exterior upkeep, reserves for
            future repairs, grounds, pool and amenities, water, sewer and trash, and often cable and internet.
          </li>
          <li>
            <strong>HOA communities:</strong> common areas, entry gates and guards, clubhouses, pools and sometimes lawn
            care. Your own home&rsquo;s insurance and upkeep are on you.
          </li>
          <li>
            <strong>Club communities:</strong> some, like Indian River Colony Club, include dining, golf and exterior
            home maintenance, which is why their fees look high.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Why Florida condo fees have risen">
        <p>
          After the 2021 Surfside collapse, Florida began requiring milestone structural inspections and structural
          integrity reserve studies for condo buildings three stories and taller, and associations can no longer waive
          funding those reserves. Together with higher insurance costs, that raised fees and brought special assessments
          at many older buildings. Read our{' '}
          <Link href="/florida-condo-laws" style={{ color: 'inherit' }}>Florida condo laws guide</Link> before buying a
          condo.
        </p>
      </GuideSection>

      <GuideSection title="What to ask before you buy">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>What is the current fee, and when did it last go up?</li>
          <li>Are any special assessments approved or being discussed?</li>
          <li>For a condo: has the building finished its milestone inspection and reserve study, and are reserves funded?</li>
          <li>Is there a CDD or a second association fee?</li>
          <li>What are the rental, pet and parking rules?</li>
        </ul>
        <p>
          Add the fee to your monthly budget with our{' '}
          <Link href="/mortgage-calculator" style={{ color: 'inherit' }}>mortgage calculator</Link>, and see who pays the
          association&rsquo;s estoppel fee in our{' '}
          <Link href="/florida-closing-costs" style={{ color: 'inherit' }}>Florida closing costs guide</Link>.
        </p>
      </GuideSection>

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Frequently Asked Questions" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Want the fees, rules and reserves for a specific building or neighborhood?</p>
        <p style={{ fontSize: 15 }}>
          <strong>
            <ContactUsTrigger>Contact Ryan Pohl</ContactUsTrigger>
          </strong>{' '}
          or{' '}
          <Link href="/" style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
            search all listings →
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
