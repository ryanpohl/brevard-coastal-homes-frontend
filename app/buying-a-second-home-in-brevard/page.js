import Link from 'next/link';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import TextQrButton from '@/components/TextQrButton';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * Buying a Second Home in Brevard County (2026-12-23, per Ryan: "something
 * like this that you did on my other webpage"). Same layout as the
 * second-home guide on his Summit County site (comparison table, taxes,
 * renting it out, insurance for an empty home, upkeep from afar, getting
 * here, where buyers look, closing, FAQ), written fresh for Florida.
 *
 * Sources: Florida Constitution / s. 193.155 and 193.1555 (3% Save Our
 * Homes cap for homesteads, 5% non-school cap for non-homestead (from 2027; was 10%)
 * residential); s. 509.242 (vacation rental license: rented more than three
 * times a year for less than 30 days); s. 212.03 (transient rental tax on
 * stays of six months or less); s. 509.032(7) (local rules on rental
 * duration only if adopted by June 1, 2011). Condo rental minimums come
 * from the site's own building pages (MLS). Brevard's tourist and surtax
 * rates are stated as "about" with a pointer to the Clerk of Court (the
 * tourist tax collector since Oct 1, 2025, per brevardtaxcollector.com).
 */
export const metadata = withSocialPreview({
  title: 'Buying a Second Home in Brevard County, FL: Taxes, Rentals & What to Know (2026) | Brevard Coastal Homes',
  description:
    'What to know before buying a second home in Brevard County, Florida: property taxes without the homestead exemption, short-term rental rules and taxes, insurance for an empty home, upkeep from afar, and where second-home buyers look.',
  alternates: { canonical: '/buying-a-second-home-in-brevard' },
});

const ROWS = [
  ['Homestead exemption', 'Yes: up to $150,000 off non-school taxable value in 2027, $250,000 in 2028 (less for new Florida residents)', 'No', 'No'],
  ['Yearly cap on assessed value', '3% or inflation, whichever is lower', '5% from 2027 (non-school taxes)', '5% from 2027 (non-school taxes)'],
  ['Rental license', 'None', 'None (long-term rentals only)', 'Florida vacation rental license, plus any city rules'],
  ['Tax on rent collected', 'None', 'None on rentals over 6 months', 'About 12% on stays of 6 months or less'],
  ['Insurance', 'Standard homeowners policy', 'Seasonal or secondary-home policy', 'Short-term rental or landlord policy'],
];

const FAQ_ITEMS = [
  {
    q: 'Do second homes pay more property tax in Florida?',
    a: 'Usually, yes. A second home can’t get the homestead exemption, which for 2027 takes up to $150,000 off a main home’s value for non-school taxes, and its assessed value can rise up to 5% a year for non-school taxes (10% before 2027) instead of the 3% cap on homesteads. The tax rate itself is the same; the difference is the value it’s applied to.',
  },
  {
    q: 'Can I rent my Brevard County second home when I’m not using it?',
    a: 'Often, but check three layers of rules: the city or county, the condo or HOA, and the state. Many condo buildings set a minimum rental of one, three or six months or a year, some HOAs forbid short-term rentals, and the City of Cocoa Beach requires every vacation rental to be registered and inspected each year. Renting for less than 30 days more than three times a year needs a Florida vacation rental license.',
  },
  {
    q: 'What taxes apply to short-term rentals in Brevard County?',
    a: 'Rentals of six months or less owe Florida’s 6% sales tax, Brevard County’s local surtax and the county’s tourist development tax, about 12% in all, collected from guests. Rental platforms collect some of these for you; confirm what you owe with the Brevard County Clerk of Court, which has collected the county tourist tax since October 2025.',
  },
  {
    q: 'Do I need special insurance for a second home in Florida?',
    a: 'Tell your insurer the home isn’t your main residence. Many policies limit coverage if a home sits empty for a stretch, often 30 to 60 days, and a home you rent out needs a landlord or short-term rental policy. Wind and flood coverage work the same as for any Florida home.',
  },
  {
    q: 'Is a condo or a house better as a Brevard County second home?',
    a: 'A condo is easier to leave: the association maintains the building and grounds, and many oceanfront buildings have staff on site. A house gives you more space and fewer rental rules, but you’ll want someone to check on it, mow and keep the pool running while you’re away.',
  },
  {
    q: 'How far is Brevard County from the airport?',
    a: 'Melbourne Orlando International Airport (MLB) is in the county, and Orlando International Airport (MCO), with the most flights, is about 50 to 75 minutes away depending on where you stay.',
  },
  {
    q: 'Can I buy a second home in Brevard County without flying in?',
    a: 'Yes. Video tours, online offers, inspections you join by video and remote closings are routine here. See our guide to buying a Brevard County home from out of state.',
  },
];

export default function SecondHomePage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 760 }}>
      <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 8 }}>
        <Link href="/buyer-resources" style={{ color: 'inherit' }}>Buyer Resources</Link> · By Ryan Pohl, updated December 2026
      </p>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Buying a Second Home in Brevard County: Taxes, Rentals, Insurance and Upkeep
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 28 }}>
        Brevard County&rsquo;s 72 miles of beaches, rocket launches and an hour&rsquo;s drive to Orlando make it a
        popular place for a winter home or a beach condo. A second home is taxed, insured and regulated differently
        from a main home in Florida. Here is what changes, and what to check before you buy.
      </p>

      <GuideSection title="Primary home vs. second home vs. short-term rental">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--color-border-light)' }}>
                <th style={{ padding: '8px 10px 8px 0' }} aria-label="Topic" />
                <th style={{ padding: '8px 10px' }}>Primary residence</th>
                <th style={{ padding: '8px 10px' }}>Second home</th>
                <th style={{ padding: '8px 0 8px 10px' }}>Short-term rental (under 30 days)</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([topic, a, b, c]) => (
                <tr key={topic} style={{ borderBottom: '1px solid var(--color-border-light)', verticalAlign: 'top' }}>
                  <th scope="row" style={{ padding: '8px 10px 8px 0', textAlign: 'left' }}>{topic}</th>
                  <td style={{ padding: '8px 10px' }}>{a}</td>
                  <td style={{ padding: '8px 10px' }}>{b}</td>
                  <td style={{ padding: '8px 0 8px 10px' }}>{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GuideSection>

      <GuideSection title="How Florida taxes a second home">
        <p>
          Florida&rsquo;s homestead exemption (up to $150,000 off for non-school taxes in 2027) and the 3% Save Our Homes cap only
          apply to your permanent residence. A second home pays the same tax rate, but on its full assessed value, and
          that value can rise up to 5% a year for non-school taxes, down from 10% before 2027. The rate depends on the city and taxing districts;
          the Brevard County Property Appraiser shows the exact rate for any address. Bills come out in November, with a 4% discount for paying that month,
          and are due by March 31. Our{' '}
          <Link href="/property-taxes" style={{ color: 'inherit' }}>property taxes guide</Link> has the details.
        </p>
        <p>
          Florida has no state income tax, which is why many second-home owners eventually make the move and claim the
          homestead exemption here. New residents start at about $50,000 and qualify for the larger amount after four
          years.
        </p>
      </GuideSection>

      <GuideSection title="Can you rent it when you’re not using it?">
        <p>Three layers of rules decide whether, and how often, you can rent:</p>
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>
            <strong>The city or county.</strong> State law limits new local bans, but towns that had rules before
            June&nbsp;2011 kept them. The City of Cocoa Beach requires every vacation rental to be registered and
            inspected each year, so check the address with the city.
          </li>
          <li>
            <strong>The condo or HOA.</strong> This is usually the strictest layer. Most Brevard oceanfront buildings
            set a minimum rental, commonly one, two, three or six months or a year, and some require tenant approval or
            no leasing in the first year. A few allow stays of a few nights. Our{' '}
            <Link href="/best-condos-cocoa-beach" style={{ color: 'inherit' }}>Cocoa Beach</Link> and{' '}
            <Link href="/best-condos-cape-canaveral" style={{ color: 'inherit' }}>Cape Canaveral</Link> condo
            comparisons show each building&rsquo;s minimum from recent listings.
          </li>
          <li>
            <strong>The state.</strong> Renting for less than 30 days more than three times a year requires a Florida
            vacation rental license, and stays of six months or less owe sales and tourist taxes of about 12%.
          </li>
        </ul>
        <p>Always confirm the current rules with the association and the city before you buy for rental income.</p>
      </GuideSection>

      <GuideSection title="Insurance for a home that sits empty">
        <p>
          Tell your insurer the home is a second home. Many policies reduce or exclude coverage when a home is vacant
          for a stretch, often 30 to 60 days, so ask how the policy defines it and what it requires, like someone
          checking the home. Wind and flood work as they do for any Florida home: a separate hurricane deductible, and
          flood insurance as its own policy. See our{' '}
          <Link href="/hurricane-insurance" style={{ color: 'inherit' }}>hurricane insurance</Link> and{' '}
          <Link href="/flood-insurance" style={{ color: 'inherit' }}>flood insurance</Link> guides. If you rent it out,
          you&rsquo;ll need a landlord or short-term rental policy.
        </p>
      </GuideSection>

      <GuideSection title="Looking after the home from afar">
        <p>
          Hurricane season runs June 1 to November 30, and heat and humidity are hard on an empty house. Before you
          leave, set the air conditioner to control humidity, not off, and plan for storms: shutters or impact windows,
          and someone who can secure the home if a storm heads this way.
        </p>
        <p>
          A home watch service visits on a schedule to check for leaks, mold, pests and storm damage; a property manager
          also handles renters. Condo associations take care of the building and grounds; in a house you&rsquo;ll need
          lawn, pool and pest service. HOA and condo fees vary widely, from a modest yearly fee in some neighborhoods to
          $700 to $1,200 a month in many oceanfront buildings.
        </p>
      </GuideSection>

      <GuideSection title="Getting here">
        <p>
          Melbourne Orlando International Airport (MLB) is in the county, close to the Melbourne-area beaches. Orlando
          International Airport (MCO), with the most airlines and nonstop flights, is about 50 to 75 minutes away
          depending on where you stay. Port Canaveral&rsquo;s cruise terminals are next to Cape Canaveral and Cocoa
          Beach.
        </p>
      </GuideSection>

      <GuideSection title="Where second-home buyers look">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>
            <strong>Oceanfront condos</strong> in{' '}
            <Link href="/cocoa-beach/condos-for-sale" style={{ color: 'inherit' }}>Cocoa Beach</Link>,{' '}
            <Link href="/cape-canaveral/condos-for-sale" style={{ color: 'inherit' }}>Cape Canaveral</Link> and{' '}
            <Link href="/indialantic/condos-for-sale" style={{ color: 'inherit' }}>Indialantic</Link>, for lock-and-leave
            living and launch views.
          </li>
          <li>
            <strong>Quieter beach towns</strong> like{' '}
            <Link href="/melbourne-beach/homes-for-sale" style={{ color: 'inherit' }}>Melbourne Beach</Link> and{' '}
            <Link href="/satellite-beach/homes-for-sale" style={{ color: 'inherit' }}>Satellite Beach</Link>, with
            gated communities like{' '}
            <Link href="/neighborhoods/aquarina" style={{ color: 'inherit' }}>Aquarina</Link> and{' '}
            <Link href="/neighborhoods/harbor-island-beach-club" style={{ color: 'inherit' }}>Harbor Island Beach Club</Link>.
          </li>
          <li>
            <strong>55+ and golf communities</strong> on the mainland, like{' '}
            <Link href="/neighborhoods/heritage-isle" style={{ color: 'inherit' }}>Heritage Isle</Link>,{' '}
            <Link href="/neighborhoods/del-webb-viera" style={{ color: 'inherit' }}>Del Webb at Viera</Link>,{' '}
            <Link href="/neighborhoods/indian-river-colony-club" style={{ color: 'inherit' }}>Indian River Colony Club</Link>{' '}
            and <Link href="/neighborhoods/baytree" style={{ color: 'inherit' }}>Baytree</Link>, for winter residents.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Closing on a second home in Florida">
        <p>
          You don&rsquo;t need to be here to close: Florida title companies close by mail, with a mobile notary or
          online with a remote notary. Florida charges documentary stamp taxes on the deed and on any new mortgage; our{' '}
          <Link href="/florida-closing-costs" style={{ color: 'inherit' }}>Florida closing costs guide</Link> shows who
          pays what. Tell your lender it&rsquo;s a second home, not a rental, since those are different loan types. For
          the step-by-step, see{' '}
          <Link href="/buying-a-home-in-brevard-from-out-of-state" style={{ color: 'inherit' }}>
            buying a home in Brevard from out of state
          </Link>
          . Buying a condo? Read{' '}
          <Link href="/florida-condo-laws" style={{ color: 'inherit' }}>Florida condo laws</Link> first.
        </p>
      </GuideSection>

      <div className="card" style={{ padding: 20, marginBottom: 36 }}>
        <p style={{ fontSize: 16, marginBottom: 12 }}>
          <strong>Looking for a second home on the Space Coast?</strong> Ryan can show you the buildings and
          neighborhoods that fit how you&rsquo;ll use it, including which ones allow rentals.
        </p>
        <TextQrButton place="second_home_guide" message="Hi Ryan, I'm looking for a second home in Brevard County. Can you help?" className="btn btn-gold">
          Text Ryan
        </TextQrButton>
      </div>

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Frequently Asked Questions" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Questions about buying a second home in Brevard County?</p>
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
