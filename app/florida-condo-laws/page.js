import Link from 'next/link';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * Florida condo laws for buyers (2026-11-30, per Ryan: the money and process
 * guides earn the most AI citations in Bing's AI Performance report). Covers
 * the post-Surfside rules (SB 4-D 2022, SB 154 2023, HB 1021 2024, HB 913
 * 2025): milestone inspections, structural integrity reserve studies (SIRS),
 * the end of waived reserves for structural items, what resale buyers get and
 * what to ask. Kept general and dated: the rules have changed every year
 * since 2022, so the page sends readers to the association and an attorney
 * for specifics.
 */
export const metadata = withSocialPreview({
  title: 'Florida Condo Laws for Buyers: SIRS, Milestone Inspections & Assessments',
  description:
    'What Florida’s post-Surfside condo laws mean for buyers in Brevard County: milestone inspections, structural integrity reserve studies (SIRS), reserves, special assessments and what to ask before you buy.',
  alternates: { canonical: '/florida-condo-laws' },
});

const FAQ_ITEMS = [
  {
    q: 'What is a SIRS in Florida?',
    a: 'A structural integrity reserve study (SIRS) is a study, done by a licensed engineer or architect, of a condo building’s major structural components: the roof, structure and load-bearing walls, fireproofing and fire protection, plumbing, electrical, waterproofing and exterior painting, and windows and exterior doors. It estimates their remaining life and how much the association must set aside in reserves to repair or replace them. Buildings three stories or taller need one, updated every 10 years.',
  },
  {
    q: 'What is a milestone inspection?',
    a: 'A structural inspection required for Florida condo and co-op buildings three stories or taller once they reach 30 years old, and every 10 years after. Phase 1 is a visual inspection by a licensed engineer or architect; if it finds substantial structural deterioration, a more detailed Phase 2 follows, along with required repairs. Local building officials can require the first inspection earlier based on local conditions.',
  },
  {
    q: 'Can a Florida condo association still waive reserves?',
    a: 'Not for the structural items covered by the SIRS. Under the 2022 law, associations can no longer waive or reduce reserve funding for those components; reserves for other items can still be waived by a vote of the owners. That is why many older buildings raised their dues or levied special assessments in 2024 and 2025.',
  },
  {
    q: 'What documents should I get before buying a Florida condo?',
    a: 'The declaration, bylaws, rules, budget and financial statements, plus the most recent milestone inspection summary and the SIRS, which Florida now requires to be provided to resale buyers. Also ask for the current reserve balance, any special assessments passed or proposed, the estoppel certificate, the master insurance policy and the rental rules. Resale buyers have a short window after receiving the documents to cancel the contract.',
  },
  {
    q: 'Do the new condo laws affect getting a mortgage?',
    a: 'They can. Fannie Mae and Freddie Mac review a building’s condition and reserves, and buildings with critical unfinished repairs or very low reserves can be ineligible for conventional loans until the work is done. Ask your lender to check the building early, before your inspection period ends.',
  },
];

export default function FloridaCondoLawsPage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Florida Condo Laws for Buyers: SIRS, Milestone Inspections and Special Assessments
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
        After the 2021 Surfside collapse, Florida rewrote its condo safety rules. Older buildings now need structural
        inspections and fully funded structural reserves, which has raised dues and brought special assessments to
        many coastal condos, including along the Space Coast. Here&rsquo;s what the rules require and what to check
        before you buy.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-muted)', marginBottom: 36 }}>
        Current as of 2026. Florida amended these rules every year from 2022 through 2025, so details and deadlines can change.
        This is general information, not legal advice: review the building&rsquo;s documents with the association and,
        for anything significant, a Florida real estate attorney.
      </p>

      <GuideSection title="The short version">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>
            <strong>Milestone inspections:</strong> condo buildings three stories or taller get a structural inspection
            at 30 years old, then every 10 years.
          </li>
          <li>
            <strong>Structural integrity reserve study (SIRS):</strong> the same buildings must study their major
            structural components and fund reserves for them, updated every 10 years.
          </li>
          <li>
            <strong>No more waived structural reserves:</strong> owners can no longer vote to skip reserve funding for
            those components.
          </li>
          <li>
            <strong>Disclosure to buyers:</strong> resale buyers must receive the milestone inspection summary and the
            SIRS with the condo documents.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Milestone inspections">
        <p>
          Every condo or co-op building three stories or taller needs a milestone inspection by a licensed engineer or
          architect once it turns 30, and every 10 years after that; local building officials can require it sooner
          based on local conditions, such as salt air near the ocean. Phase 1 is a visual inspection. If it finds
          substantial structural deterioration, a Phase 2 inspection follows, with a plan and deadline for repairs.
        </p>
        <p>
          Many Space Coast oceanfront condos were built in the 1960s through the 1980s, so most are now past their first
          milestone. Ask whether the inspection is done, what it found and whether any repairs are still open.
        </p>
      </GuideSection>

      <GuideSection title="Structural integrity reserve studies (SIRS)">
        <p>
          A SIRS looks at the components that keep the building standing and dry: the roof, structure and load-bearing
          walls, fireproofing and fire protection, plumbing, electrical, waterproofing and exterior painting, windows
          and exterior doors, and any other item over $10,000 whose failure would affect those. It estimates each
          component&rsquo;s remaining life and replacement cost, and sets the reserve funding the association must
          collect. Most owner-run associations had to finish their first study by December 31, 2025; one paired with a
          milestone inspection due by December 31, 2026 has until that date.
        </p>
        <p>
          Before 2022, owners could vote to waive reserves and keep dues low. For SIRS components that&rsquo;s no longer
          allowed, so buildings that had underfunded reserves have had to catch up, through higher monthly dues, special
          assessments or association loans. The 2025 law gave associations a little more flexibility, such as using a
          loan or line of credit and pausing some reserve contributions while they pay for required repairs.
        </p>
      </GuideSection>

      <GuideSection title="What this means for prices, dues and loans">
        <p>
          Expect higher dues in older buildings than a few years ago (see typical{' '}
          <Link href="/hoa-fees-brevard">condo fees by town</Link>), and check for special assessments: an assessment
          already passed is usually the seller&rsquo;s to pay unless the contract says otherwise, while one that&rsquo;s
          only proposed can land on you after closing. Buildings that have finished their inspections and repairs and
          have healthy reserves are generally easier to finance and insure, while buildings with critical open repairs
          can be ineligible for Fannie Mae and Freddie Mac loans until the work is done.
        </p>
        <p>
          Our condo building pages show each building&rsquo;s year built, HOA fees and recent sales from the MLS, a
          useful starting point; for example the{' '}
          <Link href="/cocoa-beach/condos-for-sale">Cocoa Beach</Link>,{' '}
          <Link href="/melbourne-beach/condos-for-sale">Melbourne Beach</Link>,{' '}
          <Link href="/satellite-beach/condos-for-sale">Satellite Beach</Link> and{' '}
          <Link href="/cape-canaveral/condos-for-sale">Cape Canaveral</Link> condo pages list every building.
        </p>
      </GuideSection>

      <GuideSection title="Your condo checklist before you buy">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>The latest milestone inspection report (or summary) and whether any repairs are still open</li>
          <li>The SIRS, and whether the budget funds the reserves it calls for</li>
          <li>The current reserve balance and the most recent financial statements</li>
          <li>Any special assessments passed or proposed, and who pays them under your contract</li>
          <li>Board meeting minutes from the past year (they often show upcoming projects first)</li>
          <li>The master insurance policy and what owners must insure themselves</li>
          <li>The rental rules (minimum lease period, number of rentals a year, approval)</li>
          <li>The estoppel certificate showing what the seller owes the association</li>
          <li>Your lender&rsquo;s review of the building, early in the inspection period</li>
        </ul>
        <p>
          Resale buyers have a short window after receiving the condo documents to cancel the contract, so read them as
          soon as they arrive. Closing costs for condos are covered in our{' '}
          <Link href="/florida-closing-costs">Florida closing costs guide</Link>.
        </p>
      </GuideSection>

      <RelocationGuidePromo compact />

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Florida Condo Laws FAQ" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Looking at a specific condo building?</p>
        <p style={{ fontSize: 15 }}>
          Ryan can request the inspection reports, SIRS and reserve figures for any building and go through them with
          you.{' '}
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
