import Link from 'next/link';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * Florida Closing Costs guide (2026-11-30, per Ryan: Bing's AI Performance
 * report showed the money-question guides earn the most AI citations; the
 * Property Taxes page alone had 65 of 300). Same pattern as that page:
 * plain sections, a worked example, an FAQ with FAQPage markup.
 *
 * Rates are Florida statute: documentary stamp tax on deeds $0.70 per $100
 * (s. 201.02), on notes and mortgages $0.35 per $100 (s. 201.08),
 * nonrecurring intangible tax 2 mills (s. 199.133); title insurance premiums
 * are promulgated by the state (F.A.C. 69O-186.003), so they don't vary by
 * company; recording fees s. 28.24. Who customarily pays what follows the
 * standard Florida contracts as used in Brevard County; everything is
 * negotiable in the contract.
 */
export const metadata = withSocialPreview({
  title: 'Florida Closing Costs for Buyers & Sellers (Brevard County, 2026)',
  description:
    'What buyers and sellers pay at closing in Brevard County, FL: documentary stamp taxes, intangible tax, title insurance, prorated property taxes, HOA fees and a worked example.',
  alternates: { canonical: '/florida-closing-costs' },
});

const FAQ_ITEMS = [
  {
    q: 'How much are closing costs for a buyer in Florida?',
    a: 'With a mortgage, buyers in Brevard County typically pay about 2% to 5% of the purchase price, including loan fees, the state taxes on the mortgage, the lender’s title policy, prepaid insurance and property tax escrow. Cash buyers usually pay much less, often around 1% or under, because there are no loan costs or mortgage taxes.',
  },
  {
    q: 'Who pays the documentary stamp tax in Brevard County?',
    a: 'The doc stamp tax on the deed ($0.70 per $100 of the sale price) is customarily paid by the seller. The doc stamp tax on the new mortgage note ($0.35 per $100 of the loan) and the intangible tax on the mortgage (0.2% of the loan) are paid by the buyer, since they come with the buyer’s loan.',
  },
  {
    q: 'Who pays for title insurance in Brevard County?',
    a: 'In Brevard County the seller customarily pays for the owner’s title insurance policy and chooses the title company or closing attorney, while the buyer pays for the lender’s policy if there is a loan. It is negotiable and set in the purchase contract. Florida sets title insurance premiums by law, so the premium is the same at every title company; closing and search fees can differ.',
  },
  {
    q: 'How are property taxes handled at closing in Florida?',
    a: 'Florida property taxes are paid in arrears: the bill for the whole year comes out in November. At closing, the seller credits the buyer for the seller’s share of the year so far, and the buyer pays the full bill that November. Lenders also collect a few months of taxes up front for the escrow account.',
  },
  {
    q: 'What does a seller pay at closing in Florida?',
    a: 'Sellers usually pay the doc stamp tax on the deed, the owner’s title insurance policy, real estate commissions as agreed in their listing agreement, their share of the year’s property taxes, any payoff of their own mortgage and, for condos and HOA homes, the association’s estoppel certificate fee. Together these often come to around 6% to 9% of the price, depending mostly on the commission.',
  },
];

export default function FloridaClosingCostsPage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Florida Closing Costs in Brevard County: What Buyers and Sellers Pay
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
        Closing costs in Florida include a few state taxes that surprise buyers from other states, plus title
        insurance, prorated property taxes and, for condos and HOA homes, association fees. Here is what each one is,
        what it costs and who customarily pays it in Brevard County.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-muted)', marginBottom: 36 }}>
        Rates are set by Florida law and current as of 2026; who pays what is customary in Brevard County but
        negotiable in your contract. This is general information, not legal or tax advice. Your lender&rsquo;s Loan
        Estimate and the title company&rsquo;s closing statement show your exact numbers.
      </p>

      <GuideSection title="At a glance: who customarily pays what">
        <div className="glance-table-wrap">
          <table className="hibc-prices__table glance-table">
            <thead>
              <tr>
                <th scope="col">Cost</th>
                <th scope="col">Rate or typical amount</th>
                <th scope="col">Usually paid by</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Doc stamp tax on the deed</th><td>$0.70 per $100 of price</td><td>Seller</td></tr>
              <tr><th scope="row">Owner&rsquo;s title insurance</th><td>State-set premium (about $2,575 on $500,000)</td><td>Seller</td></tr>
              <tr><th scope="row">Doc stamp tax on the mortgage note</th><td>$0.35 per $100 of the loan</td><td>Buyer (with a loan)</td></tr>
              <tr><th scope="row">Intangible tax on the mortgage</th><td>0.2% of the loan</td><td>Buyer (with a loan)</td></tr>
              <tr><th scope="row">Lender&rsquo;s title policy and endorsements</th><td>Small add-on when issued with the owner&rsquo;s policy</td><td>Buyer (with a loan)</td></tr>
              <tr><th scope="row">Loan fees, appraisal, credit report</th><td>Set by the lender</td><td>Buyer</td></tr>
              <tr><th scope="row">Inspections and survey</th><td>A few hundred dollars each</td><td>Buyer</td></tr>
              <tr><th scope="row">Recording fees</th><td>$10 for the first page, $8.50 each additional</td><td>Buyer (deed, mortgage)</td></tr>
              <tr><th scope="row">Prorated property taxes</th><td>Seller&rsquo;s share of the year to date</td><td>Seller credits the buyer</td></tr>
              <tr><th scope="row">HOA or condo estoppel certificate</th><td>Capped by Florida law (a few hundred dollars)</td><td>Seller, under the standard contract</td></tr>
              <tr><th scope="row">First-year homeowners and flood insurance</th><td>Depends on the home</td><td>Buyer (prepaid at closing)</td></tr>
            </tbody>
          </table>
        </div>
      </GuideSection>

      <GuideSection title="The Florida taxes at closing">
        <p>
          <strong>Documentary stamp tax on the deed: $0.70 per $100 of the sale price.</strong> It&rsquo;s charged when
          the deed is recorded and is customarily the seller&rsquo;s cost in Brevard County. On a $500,000 sale
          that&rsquo;s $3,500.
        </p>
        <p>
          <strong>Documentary stamp tax on the mortgage note: $0.35 per $100 of the loan</strong>, and the{' '}
          <strong>intangible tax on the mortgage: 0.2% of the loan</strong>. Both come with the buyer&rsquo;s loan, so
          the buyer pays them; cash buyers pay neither. On a $400,000 loan they&rsquo;re $1,400 and $800.
        </p>
      </GuideSection>

      <GuideSection title="Title insurance">
        <p>
          Title insurance protects against problems with ownership from before you bought, like an old lien or a
          recording error. Florida sets the premium by law, so it&rsquo;s the same at every title company: about $5.75
          per $1,000 of price for the first $100,000 and $5.00 per $1,000 from $100,000 to $1 million. On a $500,000
          home the owner&rsquo;s policy is about $2,575. Title companies&rsquo; settlement, search and closing fees are
          separate and can vary.
        </p>
        <p>
          In Brevard County the seller customarily pays for the owner&rsquo;s policy and picks the title company. If you
          have a loan, the lender requires its own policy, which the buyer pays; issued together with the owner&rsquo;s
          policy it costs much less, plus a few required endorsements.
        </p>
      </GuideSection>

      <GuideSection title="Property taxes and insurance at closing">
        <p>
          Florida property taxes are paid in arrears: the bill for the whole calendar year comes out in November, with
          a 4% discount for paying that month. At closing, the seller credits the buyer for the days the seller owned
          the home that year, and the buyer pays the full bill in November. Keep in mind the home is reassessed the year
          after you buy, so the seller&rsquo;s bill isn&rsquo;t what you&rsquo;ll pay; see our{' '}
          <Link href="/property-taxes">property taxes and homestead exemption guide</Link>.
        </p>
        <p>
          With a loan, you&rsquo;ll prepay the first year of homeowners insurance (and flood insurance if the home is in a
          flood zone or your lender requires it), and the lender collects a few months of taxes and insurance to start
          the escrow account. Get insurance quotes during your inspection period; see{' '}
          <Link href="/hurricane-insurance">hurricane insurance</Link> and{' '}
          <Link href="/flood-insurance">flood insurance</Link>.
        </p>
      </GuideSection>

      <GuideSection title="Condos and HOA homes">
        <p>
          The association issues an estoppel certificate showing what the owner owes, and Florida law caps its fee; under
          the standard Florida contract the seller pays it. Some associations also charge the buyer a one-time capital
          contribution or transfer fee, often equal to a few months of dues, so check the association documents. Condo
          buyers should also review the building&rsquo;s inspection reports and reserves before closing; see{' '}
          <Link href="/florida-condo-laws">what condo buyers should check under Florida&rsquo;s new condo laws</Link>.
        </p>
      </GuideSection>

      <GuideSection title="A worked example: a $500,000 home with a $400,000 loan">
        <div className="glance-table-wrap">
          <table className="hibc-prices__table glance-table">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Buyer</th>
                <th scope="col">Seller</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Doc stamps on the deed</th><td>—</td><td>$3,500</td></tr>
              <tr><th scope="row">Owner&rsquo;s title policy</th><td>—</td><td>about $2,575</td></tr>
              <tr><th scope="row">Doc stamps on the note</th><td>$1,400</td><td>—</td></tr>
              <tr><th scope="row">Intangible tax</th><td>$800</td><td>—</td></tr>
              <tr><th scope="row">Lender&rsquo;s title policy, endorsements, recording</th><td>a few hundred dollars</td><td>—</td></tr>
              <tr><th scope="row">Loan fees, appraisal, inspections, survey</th><td>varies by lender and home</td><td>—</td></tr>
              <tr><th scope="row">Prepaid insurance and escrow</th><td>varies by home</td><td>—</td></tr>
              <tr><th scope="row">Commissions</th><td colSpan={2}>as agreed in written agreements</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          In this example the buyer&rsquo;s state taxes alone are $2,200, and a typical total, with loan costs and
          prepaids, lands around 2% to 5% of the price. A cash buyer would skip the $2,200 and the loan costs.
        </p>
      </GuideSection>

      <RelocationGuidePromo compact />

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Florida Closing Costs FAQ" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Want an estimate of your closing costs on a specific home?</p>
        <p style={{ fontSize: 15 }}>
          <Link href="/mortgage-calculator" style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
            Try the mortgage calculator →
          </Link>
        </p>
        <p style={{ fontSize: 15, marginTop: 10 }}>
          Questions about a listing?{' '}
          <strong>
            <ContactUsTrigger>Contact Ryan</ContactUsTrigger>
          </strong>{' '}
          or call or text 321-350-7661.
        </p>
      </div>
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
