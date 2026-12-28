import Link from 'next/link';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * Cost of Living in Brevard County (2026-12-23, per Ryan: build the valuable
 * Summit County guides Brevard lacks; modeled on its cost of living guide).
 * Sources, so the numbers can be refreshed:
 * - Home and condo medians: Space Coast REALTORS® November 2026 snapshot
 *   (lib/marketReports.js).
 * - Property tax and insurance: the same conservative estimates the mortgage
 *   calculator uses (lib/mortgage.js: tax 1.5% of price, house insurance 1%).
 * - HOA and condo fees: 2026 MLS data, as in /hoa-fees-brevard.
 * - Electricity: FPL's typical 1,000 kWh residential bill, about $141.87 from January 2027 (about $137 in 2026)
 *   (FPL / PSC-approved 2026–2029 settlement).
 * - Rent: Zillow Observed Rent Index for Brevard County, about $1,914 (June 2026).
 * - Sales tax: 7% (Florida 6% + Brevard 1% surtaxes, Florida DOR).
 */
export const metadata = withSocialPreview({
  title: 'Cost of Living in Brevard County, FL (2026): Housing, Taxes, Insurance & Utilities | Brevard Coastal Homes',
  description:
    'What it costs to live in Brevard County, FL in 2026: median home and condo prices, property taxes, homeowners insurance, HOA fees, electricity, rent, sales tax and no state income tax, with a sample monthly budget.',
  alternates: { canonical: '/cost-of-living-brevard' },
});

const FAQ_ITEMS = [
  {
    q: 'Is Brevard County expensive to live in?',
    a: 'Brevard is moderately priced for coastal Florida. The median single-family home sold for about $375,000 in November 2026, well below Florida’s large South Florida metros, and Florida has no state income tax. The costs that surprise newcomers are homeowners insurance and, for condos, association fees.',
  },
  {
    q: 'Does Florida have a state income tax?',
    a: 'No. Florida has no state income tax on wages, pensions or retirement income, which is a major reason retirees and remote workers move here.',
  },
  {
    q: 'How much is homeowners insurance in Brevard County?',
    a: 'A rough planning figure is about 1% of a house’s price per year, more for older homes with older roofs and less for newer, wind-rated construction. Condo owners pay much less for their own policy because the building is insured through the association. Flood insurance is separate.',
  },
  {
    q: 'What is the average electric bill in Brevard County?',
    a: 'Florida Power & Light serves most of Brevard, and its typical bill for 1,000 kWh is about $142 a month from January 2027, up from about $137 in 2026. Summer bills run higher with air conditioning, so many homeowners budget $150 to $250 a month.',
  },
  {
    q: 'What is the sales tax in Brevard County?',
    a: 'The sales tax in Brevard County is 7%: Florida’s 6% state rate plus 1% in county surtaxes.',
  },
  {
    q: 'How much is rent in Brevard County?',
    a: 'Zillow’s rent index put typical Brevard County rent at about $1,914 a month in mid-2026, with one-bedroom apartments closer to $1,500.',
  },
];

export default function CostOfLivingPage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 820 }}>
      <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 8 }}>
        <Link href="/buyer-resources" style={{ color: 'inherit' }}>Buyer Resources</Link> · By Ryan Pohl, updated December 2026
      </p>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Cost of Living in Brevard County, FL (2026)
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 32 }}>
        Brevard County&rsquo;s median single-family home sold for about <strong>$375,000</strong> in November 2026, and
        Florida has <strong>no state income tax</strong>. The biggest costs to plan for beyond the home itself are
        property taxes, homeowners insurance and, for condos, association fees.
      </p>

      <GuideSection title="The main costs at a glance">
        <Table
          head={['Cost', 'Typical in Brevard (2026)', 'More detail']}
          rows={[
            ['Median single-family home', 'About $375,000', <Link key="m" href="/market-report" style={{ color: 'inherit' }}>Market report</Link>],
            ['Median condo or townhome', 'About $294,000', <Link key="c" href="/market-report" style={{ color: 'inherit' }}>Market report</Link>],
            ['Property taxes (homesteaded)', 'Plan on about 1.5% of the price per year', <Link key="t" href="/property-taxes" style={{ color: 'inherit' }}>Property taxes</Link>],
            ['Homeowners insurance (house)', 'Plan on about 1% of the price per year', <Link key="i" href="/hurricane-insurance" style={{ color: 'inherit' }}>Insurance guide</Link>],
            ['Condo fee', 'Median about $605 a month', <Link key="h" href="/hoa-fees-brevard" style={{ color: 'inherit' }}>HOA and condo fees</Link>],
            ['HOA (homes that have one)', 'Often $30–$160 a month', <Link key="h2" href="/hoa-fees-brevard" style={{ color: 'inherit' }}>HOA and condo fees</Link>],
            ['Electricity (FPL, 1,000 kWh)', 'About $142 a month (January 2027)', 'Higher in summer'],
            ['Typical rent', 'About $1,900 a month', 'Zillow, mid-2026'],
            ['Sales tax', '7%', 'Florida 6% + county 1%'],
            ['State income tax', 'None', 'Wages and retirement income'],
          ]}
        />
      </GuideSection>

      <GuideSection title="A sample monthly budget for a $375,000 house">
        <p>Not counting the mortgage payment, here is roughly what owning a median-priced house costs each month:</p>
        <Table
          head={['Item', 'About per month']}
          rows={[
            ['Property taxes (1.5% a year, homesteaded)', '$470'],
            ['Homeowners insurance (1% a year)', '$310'],
            ['Electricity', '$150–$250'],
            ['Water, sewer and trash', '$80–$150, varies by city'],
            ['HOA, if any', '$0–$160'],
            ['Total before the mortgage', 'About $1,000–$1,350'],
          ]}
        />
        <p>
          These are planning figures; every home is different. Add your own numbers in our{' '}
          <Link href="/mortgage-calculator" style={{ color: 'inherit' }}>mortgage calculator</Link>, which uses the same
          estimates and lets you change each one.
        </p>
      </GuideSection>

      <GuideSection title="Where Florida saves you money">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>
            <strong>No state income tax</strong> on wages, pensions, Social Security or investment income.
          </li>
          <li>
            <strong>The homestead exemption</strong> takes up to $150,000 off a primary home&rsquo;s taxable value for
            non-school taxes in 2027 and $250,000 in 2028 (about $50,000 for the first four years if you&rsquo;re new to Florida), and
            Save Our Homes caps yearly increases in its assessed value at 3%.
          </li>
          <li>
            <strong>Mild winters</strong> mean low heating costs; air conditioning is the main utility expense.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Costs that surprise newcomers">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>
            <strong>Property taxes reset when you buy.</strong> The seller&rsquo;s tax bill is no guide; the assessment
            resets to about the sale price the year after closing. That is why the county-wide average is only about
            0.7% of value (long-time owners&rsquo; assessments are capped) while a new buyer should plan on more.
          </li>
          <li>
            <strong>Insurance depends on the roof.</strong> Older roofs and older homes cost more to insure, and some
            insurers require a 4-point inspection.
          </li>
          <li>
            <strong>Flood insurance</strong> is separate and required by lenders in high-risk zones. See our{' '}
            <Link href="/flood-insurance" style={{ color: 'inherit' }}>flood insurance guide</Link>.
          </li>
          <li>
            <strong>Condo fees have risen</strong> under Florida&rsquo;s post-2022 condo safety laws. See{' '}
            <Link href="/florida-condo-laws" style={{ color: 'inherit' }}>Florida condo laws</Link>.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Lower and higher cost areas">
        <p>
          Prices vary widely within the county. Palm Bay, Cocoa and parts of Titusville and Melbourne offer the lowest
          prices, while oceanfront homes in Indialantic, Melbourne Beach, Satellite Beach and Cocoa Beach, and riverfront
          estates on Merritt Island, sit at the top. Compare towns side by side on our{' '}
          <Link href="/moving-to-brevard" style={{ color: 'inherit' }}>Moving to Brevard</Link> guide.
        </p>
      </GuideSection>

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Frequently Asked Questions" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Want real numbers for a home you&rsquo;re considering?</p>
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
