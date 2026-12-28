import Image from 'next/image';
import Link from 'next/link';
import { AGENT_INFO } from '@/lib/siteConstants';
import { RYANS_TAKE } from '@/lib/ryansTake';

// Ryan's own words on a neighborhood (lib/ryansTake.js). Renders nothing for
// neighborhoods he hasn't written about.
export default function RyansTake({ slug }) {
  const take = RYANS_TAKE[slug];
  if (!take) return null;
  const id = `ryans-take-${slug}`;
  return (
    <section className="hibc-prices" aria-labelledby={id}>
      <h2 id={id} className="hibc-prices__title">
        Ryan&rsquo;s Take on {take.name}
      </h2>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <Image src="/team/ryan-headshot.jpg" alt="" width={56} height={56} style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
        <div style={{ minWidth: 0 }}>
          <blockquote style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: 'var(--color-ink)' }}>
            {take.quote.map((p) => (
              <p key={p} style={{ margin: '0 0 8px' }}>&ldquo;{p}&rdquo;</p>
            ))}
          </blockquote>
          <p style={{ fontSize: 14, lineHeight: 1.45, margin: '0 0 8px', color: 'var(--color-muted-dark)' }}>
            <Link href="/about" style={{ color: '#000', fontWeight: 600, textDecoration: 'underline' }}>{AGENT_INFO.licensedName}</Link>, Realtor
          </p>
          {take.note && <p style={{ fontSize: 15, lineHeight: 1.55, margin: 0, color: 'var(--color-muted-dark)' }}>{take.note}</p>}
        </div>
      </div>
    </section>
  );
}
