import Image from 'next/image';
import Link from 'next/link';
import { AGENT_INFO, BROKERAGE_INFO } from '@/lib/siteConstants';
import { GUIDE_REVIEWED } from '@/lib/guideReviews';

const SITE_URL = 'https://brevardcoastalhomes.com';

// "Reviewed by Ryan Pohl" line under a guide's title, with the matching
// WebPage markup. Renders nothing until lib/guideReviews.js has a date.
export default function ReviewedBy({ path, name }) {
  const date = GUIDE_REVIEWED[path];
  if (!date) return null;
  const shown = new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}${path}`,
    url: `${SITE_URL}${path}`,
    name,
    lastReviewed: date,
    reviewedBy: {
      '@type': 'Person',
      '@id': `${SITE_URL}/about#ryan`,
      name: AGENT_INFO.licensedName,
      jobTitle: 'Realtor',
      url: `${SITE_URL}/about`,
      worksFor: { '@type': 'RealEstateAgent', name: BROKERAGE_INFO.name },
    },
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Image src="/team/ryan-headshot.jpg" alt="" width={44} height={44} style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
      <p style={{ fontSize: 14, lineHeight: 1.45, margin: 0, color: 'var(--color-muted-dark)' }}>
        Reviewed by{' '}
        <Link href="/about" style={{ color: '#000', fontWeight: 600, textDecoration: 'underline' }}>{AGENT_INFO.licensedName}</Link>
        , Realtor, {BROKERAGE_INFO.name}
        <br />
        <time dateTime={date}>{shown}</time>
      </p>
    </div>
  );
}
