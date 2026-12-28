import Image from 'next/image';
import Link from 'next/link';
import { AGENT_INFO } from '@/lib/siteConstants';
import { RYANS_TAKE } from '@/lib/ryansTake';

// Ryan's local tips on a neighborhood (lib/ryansTake.js). Renders nothing for
// neighborhoods he hasn't given tips for.
export default function RyansTake({ slug }) {
  const take = RYANS_TAKE[slug];
  if (!take) return null;
  const id = `ryans-take-${slug}`;
  return (
    <section className="hibc-prices" aria-labelledby={id}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <Image src="/team/ryan-headshot.jpg" alt="" width={52} height={52} style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
        <div style={{ minWidth: 0 }}>
          <h2 id={id} className="hibc-prices__title" style={{ margin: 0 }}>
            Ryan&rsquo;s Take on {take.name}
          </h2>
          <p style={{ fontSize: 14, lineHeight: 1.4, margin: '2px 0 0', color: 'var(--color-muted-dark)' }}>
            Local tips from{' '}
            <Link href="/about" style={{ color: '#000', fontWeight: 600, textDecoration: 'underline' }}>{AGENT_INFO.licensedName}</Link>, Realtor
          </p>
        </div>
      </div>
      <ul className="glance-facts">
        {take.tips.map(([label, text]) => (
          <li key={label}>
            <strong>{/[?]$/.test(label) ? label : `${label}:`}</strong> {text}
          </li>
        ))}
      </ul>
    </section>
  );
}
