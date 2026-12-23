import Link from 'next/link';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import TextQrButton from '@/components/TextQrButton';
import RelocationGuidePromo from '@/components/RelocationGuidePromo';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * Buying a Home in Brevard County from Out of State (2026-12-23, per Ryan:
 * "something like this that you did on my other webpage"). Same layout as
 * the out-of-state guide on his Summit County site (process table, eight
 * steps, wire-fraud section, FAQ, related guides), written fresh with
 * Florida and Brevard facts. Taxes, closing costs, insurance and condo law
 * details link to the site's own guides rather than repeating them, so the
 * numbers stay in one place.
 */
export const metadata = withSocialPreview({
  title: 'Buying a Home in Brevard County, FL from Out of State: Step by Step | Brevard Coastal Homes',
  description:
    'How to buy a Brevard County, Florida home from out of state: video tours, offers signed online, inspections from afar, remote closings, avoiding wire fraud, and what to do after you close.',
  alternates: { canonical: '/buying-a-home-in-brevard-from-out-of-state' },
});

const STEPS = [
  ['1. Get ready', 'Set a budget, talk to a lender or gather proof of funds, and pick a local agent.', 'No'],
  ['2. Choose the area', 'Narrow down towns, beachside or mainland, and home or condo.', 'One visit helps, but not required'],
  ['3. Tour by video', 'Live video walk-throughs of the homes you like, plus sold prices nearby.', 'No'],
  ['4. Make an offer', 'Contract and deposit signed and sent online.', 'No'],
  ['5. Inspections', 'Inspector, insurance inspections, HOA and condo documents, insurance quotes.', 'No (you can join by video)'],
  ['6. Financing', 'Appraisal and loan approval; paperwork signed electronically.', 'No'],
  ['7. Closing', 'Sign by mail, with a traveling notary, or online with a remote notary.', 'No'],
  ['8. After closing', 'Utilities, insurance, homestead filing if it becomes your main home.', 'Only when you move in'],
];

const FAQ_ITEMS = [
  {
    q: 'Can I buy a home in Brevard County without seeing it in person?',
    a: 'Yes. Many out-of-state buyers buy after live video tours with their agent, followed by a professional inspection during the inspection period. If you can make one trip before you buy, use it to see a few towns; the rest can be done from home.',
  },
  {
    q: 'Do I have to be in Florida to close?',
    a: 'No. Florida title companies and closing attorneys regularly close by mail, with a mobile notary who comes to you, or online with a remote online notary, which Florida law allows. The title company tells you which options it offers.',
  },
  {
    q: 'How long does it take to buy a home in Brevard County from out of state?',
    a: 'About 30 to 45 days from accepted offer to closing with a loan, and often two to three weeks for a cash purchase. Add the time it takes to find the right home, which for most out-of-state buyers is a few weeks to a few months.',
  },
  {
    q: 'How do I know what a Brevard County home is worth from far away?',
    a: 'Florida sale prices are public. Your agent can pull recent MLS sales of similar homes nearby, and you can check any home’s sale history and assessed value on the Brevard County Property Appraiser’s website (bcpao.us). The lender’s appraisal is a second check if you finance.',
  },
  {
    q: 'Can I get a mortgage on a Brevard County home if I live in another state?',
    a: 'Yes. Most national and Florida lenders lend on homes here no matter where you live now. Tell the lender whether the home will be your main home, a second home or a rental, since each is a different loan type.',
  },
  {
    q: 'How do I avoid wire fraud when buying remotely?',
    a: 'Never wire money based on emailed instructions alone. Call the title company at a phone number you looked up yourself, not one in the email, and confirm the account details before you send anything. Instructions that change by email at the last minute are a red flag.',
  },
];

export default function OutOfStatePage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
      <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 8 }}>
        <Link href="/buyer-resources" style={{ color: 'inherit' }}>Buyer Resources</Link> · By Ryan Pohl, updated December 2026
      </p>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Buying a Home in Brevard County, FL from Out of State
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 28 }}>
        Many Brevard County buyers live somewhere else when they buy: people relocating for jobs at the Space Coast,
        retirees heading south, and families buying a beach home for later. Almost every step can be done from home,
        from the first video tour to signing at closing. Here is how it works, step by step.
      </p>

      <GuideSection title="The out-of-state buying process at a glance">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--color-border-light)' }}>
                <th style={{ padding: '8px 10px 8px 0' }}>Step</th>
                <th style={{ padding: '8px 10px' }}>What happens</th>
                <th style={{ padding: '8px 0 8px 10px' }}>Do you need to be here?</th>
              </tr>
            </thead>
            <tbody>
              {STEPS.map(([step, what, here]) => (
                <tr key={step} style={{ borderBottom: '1px solid var(--color-border-light)', verticalAlign: 'top' }}>
                  <td style={{ padding: '8px 10px 8px 0', fontWeight: 600, whiteSpace: 'nowrap' }}>{step}</td>
                  <td style={{ padding: '8px 10px' }}>{what}</td>
                  <td style={{ padding: '8px 0 8px 10px' }}>{here}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GuideSection>

      <div className="card" style={{ padding: 20, marginBottom: 36 }}>
        <p style={{ fontSize: 16, marginBottom: 12 }}>
          <strong>Ready to start your search?</strong> Ryan can set up a search for the homes you want and walk you
          through any of them on a live video tour.
        </p>
        <TextQrButton place="out_of_state_guide" message="Hi Ryan, I'm buying from out of state. Can we set up a video tour?" className="btn btn-gold">
          Text Ryan for a Video Tour
        </TextQrButton>
      </div>

      <GuideSection title="Step 1: Get ready before you shop">
        <p>
          Settle on a budget that includes the full monthly cost, not just the price: property taxes, wind and flood
          insurance and any HOA or condo fee. Our{' '}
          <Link href="/mortgage-calculator" style={{ color: 'inherit' }}>mortgage calculator</Link> adds them up. If
          you are financing, get pre-approved; if you are paying cash, have a recent bank or brokerage statement ready
          as proof of funds.
        </p>
        <p>
          Pick a local agent early. An agent who works the area can tell you what a listing photo leaves out, like road
          noise, flood zone or a condo building&rsquo;s upcoming repairs.
        </p>
      </GuideSection>

      <GuideSection title="Step 2: Choose the area and the kind of home">
        <p>
          The biggest choice is beachside or mainland. The barrier island towns (Cocoa Beach, Satellite Beach,
          Indialantic, Melbourne Beach) put you near the ocean, with higher insurance and flood costs. The mainland
          (Viera, Melbourne, Merritt Island, Suntree) offers newer homes, more space and shorter drives to work. Our{' '}
          <Link href="/moving-to-brevard" style={{ color: 'inherit' }}>Moving to Brevard</Link> guide compares the
          towns, and the best neighborhoods guides for{' '}
          <Link href="/best-neighborhoods-viera" style={{ color: 'inherit' }}>Viera</Link>,{' '}
          <Link href="/best-neighborhoods-melbourne" style={{ color: 'inherit' }}>Melbourne</Link> and{' '}
          <Link href="/best-neighborhoods-cocoa-beach" style={{ color: 'inherit' }}>Cocoa Beach</Link> go street by
          street.
        </p>
        <p>
          Condos are popular with buyers who won&rsquo;t be here full time, since the association handles the outside
          of the building. If you can, make one short trip to drive the towns on your list; it rules out more homes than
          any amount of online research.
        </p>
      </GuideSection>

      <GuideSection title="Step 3: Tour homes by video">
        <p>
          On a live video tour, ask your agent to show what photos skip: the view from each window, the condition of the
          roof, windows and air conditioner, the garage, the street and the neighbors&rsquo; homes. Ask about the
          roof&rsquo;s age and the flood zone before you fall in love; both drive insurance cost in Florida.
        </p>
        <p>
          Florida sale prices are public, so you can check what similar homes actually sold for. Your agent can pull
          the recent sales, and the{' '}
          <a href="https://www.bcpao.us" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
            Brevard County Property Appraiser
          </a>{' '}
          shows any home&rsquo;s sale history and taxes.
        </p>
      </GuideSection>

      <GuideSection title="Step 4: Make an offer and sign online">
        <p>
          Most Brevard County purchases use the standard Florida Realtors/Florida Bar contract, often the &ldquo;as
          is&rdquo; version, which gives you an inspection period to look the home over and cancel if you don&rsquo;t
          like what you find. Offers, counteroffers and the contract are signed electronically.
        </p>
        <p>
          Your escrow deposit goes to the title company or the listing broker within a few days of acceptance. Before
          you wire it, read the wire fraud section below.
        </p>
      </GuideSection>

      <GuideSection title="Step 5: Inspections and due diligence from afar">
        <p>
          Hire a licensed home inspector and ask for a live video walk-through or a call to go over the report. In
          Florida, also order a <strong>wind mitigation inspection</strong>, which can lower your insurance premium, and,
          for older homes, a <strong>four-point inspection</strong> (roof, electrical, plumbing and air conditioning),
          which many insurers require. Our{' '}
          <Link href="/hurricane-insurance" style={{ color: 'inherit' }}>hurricane insurance guide</Link> explains both.
        </p>
        <p>
          Get insurance quotes during the inspection period, not after; wind and flood coverage can change the math on a
          home. Check the flood zone with our{' '}
          <Link href="/flood-insurance" style={{ color: 'inherit' }}>flood insurance guide</Link>. For a condo, read
          the association&rsquo;s budget, reserves, rules and recent minutes, and ask about Florida&rsquo;s required
          structural inspections and reserve studies; see{' '}
          <Link href="/florida-condo-laws" style={{ color: 'inherit' }}>Florida condo laws</Link>.
        </p>
      </GuideSection>

      <GuideSection title="Step 6: Financing and the appraisal">
        <p>
          If you are financing, the lender orders an appraisal and handles the rest by email and e-signature. Keep your
          finances steady until closing: no new credit cards, car loans or job changes without asking the lender first.
        </p>
      </GuideSection>

      <GuideSection title="Step 7: Closing without flying in">
        <p>
          In Brevard County the seller usually chooses the title company or closing attorney. Out-of-state buyers can
          close three ways: sign the documents by mail, meet a mobile notary wherever you are, or sign online with a
          remote online notary, which Florida allows. The title company records the deed and sends you the keys or tells
          you where to pick them up. Our{' '}
          <Link href="/florida-closing-costs" style={{ color: 'inherit' }}>Florida closing costs guide</Link> shows who
          pays what.
        </p>
      </GuideSection>

      <GuideSection title="Wiring money safely">
        <p>
          Real estate wire fraud usually starts with a fake email that looks like it comes from the title company or
          your agent, with &ldquo;updated&rdquo; wiring instructions. Before you send any money, call the title company
          at a number you found yourself and confirm the account. Never trust wiring instructions that arrive or change
          by email, and call your agent right away if anything looks off.
        </p>
      </GuideSection>

      <GuideSection title="Step 8: After closing">
        <p>
          Set up electricity (Florida Power &amp; Light serves most of the county), water, trash and internet, and
          make sure your insurance starts on the closing date. If the home will sit empty for a while, a home watch
          service can check on it. If it becomes your main home, file for the homestead exemption with the Brevard
          County Property Appraiser by March 1 of the following year; our{' '}
          <Link href="/property-taxes" style={{ color: 'inherit' }}>property taxes guide</Link> explains the savings.
          Buying it as a second home instead? See{' '}
          <Link href="/buying-a-second-home-in-brevard" style={{ color: 'inherit' }}>buying a second home in Brevard</Link>.
        </p>
      </GuideSection>

      <RelocationGuidePromo compact />

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Frequently Asked Questions" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Questions about buying in Brevard County from out of state?</p>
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
