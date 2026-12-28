import Link from 'next/link';
import Faq from '@/components/Faq';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';

/**
 * Brevard County Schools by Town and Neighborhood (2026-12-23, per Ryan:
 * build the valuable Summit County guides Brevard lacks; modeled on its
 * school districts guide). Zoning comes from the school fields on about
 * 3,800 MLS home listings and sales since late 2024: the schools listed
 * most often for each town and neighborhood. School grades and rankings
 * are deliberately left out (they change yearly); the page points to
 * Brevard Public Schools' own lookup for any address.
 */
export const metadata = withSocialPreview({
  title: 'Brevard County Schools by Town and Neighborhood (2026) | Brevard Coastal Homes',
  description:
    'Which Brevard Public Schools serve each Brevard County town and neighborhood — Viera, Suntree, Melbourne, Merritt Island, Satellite Beach, Melbourne Beach, Cocoa Beach and more — from 2026 MLS listings, plus choice schools and how to check an address.',
  alternates: { canonical: '/brevard-schools-by-town' },
});

const TOWNS = [
  ['Viera and Suntree', 'Viera High', 'DeLaura, Kennedy, Johnson or Viera Middle', 'Varies by neighborhood; see the table below', '/viera/homes-for-sale'],
  ['Melbourne (west and central)', 'Melbourne High or Eau Gallie High', 'Johnson or Central Middle', 'Varies by street', '/melbourne/homes-for-sale'],
  ['Merritt Island', 'Merritt Island High', 'Jefferson Middle', 'Carroll, Tropical, Audubon or Mila', '/merritt-island/homes-for-sale'],
  ['Rockledge', 'Rockledge High (some areas Viera High)', 'Kennedy or McNair Middle', 'Andersen, Manatee, Williams or Golfview', '/rockledge/homes-for-sale'],
  ['Satellite Beach', 'Satellite High', 'DeLaura Middle', 'Sea Park, Surfside, Holland or Ocean Breeze', '/satellite-beach/homes-for-sale'],
  ['Indian Harbour Beach', 'Satellite High', 'Hoover Middle (some DeLaura)', 'Ocean Breeze', '/indian-harbour-beach/homes-for-sale'],
  ['Indialantic', 'Melbourne High', 'Hoover Middle', 'Indialantic Elementary', '/indialantic/homes-for-sale'],
  ['Melbourne Beach and the south beaches', 'Melbourne High', 'Hoover Middle', 'Gemini Elementary', '/melbourne-beach/homes-for-sale'],
  ['Cocoa Beach and Cape Canaveral', 'Cocoa Beach Jr./Sr. High', 'Cocoa Beach Jr./Sr. High', 'Roosevelt (Cape View merged into it in 2026)', '/cocoa-beach/homes-for-sale'],
];

const NEIGHBORHOODS = [
  ['Suntree', 'Suntree Elementary', 'DeLaura', 'Viera', '/neighborhoods/suntree'],
  ['Baytree', 'Quest Elementary', 'DeLaura', 'Viera', '/neighborhoods/baytree'],
  ['Reeling Park', 'Quest or Viera Elementary', 'Viera Middle or DeLaura', 'Viera', '/neighborhoods/reeling-park'],
  ['Arrivas Village', 'Quest Elementary', 'Kennedy or Viera Middle', 'Viera', '/neighborhoods/arrivas-village'],
  ['Heritage Isle (55+)', 'Quest Elementary', 'Kennedy', 'Viera', '/neighborhoods/heritage-isle'],
  ['Adelaide', 'Manatee Elementary', 'Kennedy or Viera Middle', 'Viera', '/neighborhoods/adelaide'],
  ['Summer Lakes', 'Manatee Elementary', 'Kennedy or Viera Middle', 'Viera', '/neighborhoods/summer-lakes'],
  ['Sonoma at Viera', 'Manatee Elementary', 'Kennedy or Viera Middle', 'Viera', '/neighborhoods/sonoma-at-viera'],
  ['Laurasia', 'Viera Elementary', 'Viera Middle or Johnson', 'Viera', '/neighborhoods/laurasia'],
  ['Pangea Park', 'Viera Elementary', 'Viera Middle or Johnson', 'Viera', '/neighborhoods/pangea-park'],
  ['Tortoise Island', 'Sea Park Elementary', 'DeLaura', 'Satellite', '/neighborhoods/tortoise-island'],
  ['Harbor Island Beach Club', 'Gemini Elementary', 'Hoover', 'Melbourne', '/neighborhoods/harbor-island-beach-club'],
  ['Aquarina', 'Gemini Elementary', 'Hoover', 'Melbourne', '/neighborhoods/aquarina'],
];

const FAQ_ITEMS = [
  {
    q: 'How many school districts are in Brevard County?',
    a: 'One. Every public school in the county is run by Brevard Public Schools, so moving between towns changes your zoned schools but not your district. The county also has charter schools, private schools and choice programs.',
  },
  {
    q: 'What high school serves Viera?',
    a: 'Viera High School serves Viera and Suntree, based on MLS listings since late 2024. Middle and elementary schools vary by neighborhood: Suntree homes are usually zoned for Suntree Elementary and DeLaura Middle, Baytree for Quest Elementary and DeLaura Middle, most Reeling Park homes for Quest Elementary and Viera or DeLaura Middle, and Adelaide, Summer Lakes and Sonoma for Manatee Elementary.',
  },
  {
    q: 'What schools serve Melbourne Beach and Indialantic?',
    a: 'Homes in Indialantic, Melbourne Beach and the south beaches are zoned for Melbourne High School and Hoover Middle School. Elementary schools are Indialantic Elementary in Indialantic and Gemini Elementary in Melbourne Beach and communities like Aquarina and Harbor Island Beach Club.',
  },
  {
    q: 'What schools serve Satellite Beach?',
    a: 'Satellite Beach homes are zoned for Satellite High School and, in most cases, DeLaura Middle School. Indian Harbour Beach also feeds Satellite High, with most homes zoned for Hoover Middle.',
  },
  {
    q: 'What school serves Cocoa Beach?',
    a: 'Cocoa Beach and Cape Canaveral are zoned for Cocoa Beach Junior/Senior High School, which covers grades 7 through 12, so there is no separate middle school.',
  },
  {
    q: 'How do I confirm the schools for a specific address?',
    a: 'Use Brevard Public Schools’ school zone lookup on brevardschools.org, or ask your agent to pull the zoning for a listing. Zones change as new schools open, and a single neighborhood can be split between schools, so always check the exact address.',
  },
];

export default function SchoolsPage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 860 }}>
      <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 8 }}>
        <Link href="/buyer-resources" style={{ color: 'inherit' }}>Buyer Resources</Link> · By Ryan Pohl, updated December 2026
      </p>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        Brevard County Schools by Town and Neighborhood
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
        All of Brevard County is one school district, Brevard Public Schools. Which schools a home is zoned for depends
        on its town and often its street. Here is where homes in each part of the county are zoned, based on the schools
        listed on MLS listings and sales since late 2024.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-muted)', marginBottom: 32 }}>
        These are the schools listed most often for each area. Zones change and some neighborhoods are split, so confirm
        any address with{' '}
        <a href="https://www.brevardschools.org" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
          Brevard Public Schools
        </a>
        .
      </p>

      <GuideSection title="Schools by town">
        <Table
          head={['Town', 'High school', 'Middle school', 'Elementary']}
          rows={TOWNS.map(([town, hs, ms, el, href]) => [
            <Link key={town} href={href} style={{ color: 'inherit' }}>{town}</Link>,
            hs,
            ms,
            el,
          ])}
        />
      </GuideSection>

      <GuideSection title="Schools by neighborhood">
        <Table
          head={['Neighborhood', 'Elementary', 'Middle', 'High']}
          rows={NEIGHBORHOODS.map(([name, el, ms, hs, href]) => [
            <Link key={name} href={href} style={{ color: 'inherit' }}>{name}</Link>,
            el,
            ms,
            hs,
          ])}
        />
        <p>
          Viera&rsquo;s zones have shifted as new schools opened, including Viera Middle School, so two homes in the same
          neighborhood can show different middle schools. Many neighborhood pages on this site list their schools in
          the Q&amp;A.
        </p>
      </GuideSection>

      <GuideSection title="Choice schools and other options">
        <p>
          Brevard Public Schools also runs choice programs that students can apply to from anywhere in the county,
          including West Shore Jr./Sr. High in Melbourne and Edgewood Jr./Sr. High on Merritt Island, plus magnet and
          career programs at several high schools. Check brevardschools.org for each program&rsquo;s application dates. The county also has charter and private schools.
        </p>
      </GuideSection>

      <GuideSection title="Tips for buying by school zone">
        <ul style={{ paddingLeft: 20, lineHeight: 1.8, margin: 0 }}>
          <li>Check the exact address, not just the neighborhood, before you make an offer.</li>
          <li>Ask whether a zone change is being discussed, especially in fast-growing Viera.</li>
          <li>
            If a school matters, you can set an alert for one neighborhood on any neighborhood page so you hear about new
            listings first.
          </li>
        </ul>
        <p>
          Moving here? See our <Link href="/moving-to-brevard" style={{ color: 'inherit' }}>Moving to Brevard</Link>{' '}
          guide and the best neighborhoods in{' '}
          <Link href="/best-neighborhoods-viera" style={{ color: 'inherit' }}>Viera</Link>,{' '}
          <Link href="/best-neighborhoods-melbourne" style={{ color: 'inherit' }}>Melbourne</Link> and{' '}
          <Link href="/best-neighborhoods-satellite-beach" style={{ color: 'inherit' }}>Satellite Beach</Link>.
        </p>
      </GuideSection>

      <section style={{ marginBottom: 36 }}>
        <Faq items={FAQ_ITEMS} heading="Frequently Asked Questions" />
      </section>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Want homes zoned for a specific school?</p>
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
