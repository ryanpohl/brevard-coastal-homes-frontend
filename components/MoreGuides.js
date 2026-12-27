import Link from 'next/link';

/**
 * "More Brevard guides" row at the bottom of each guide page (2026-12-08,
 * per Ryan): links the guides to each other so Google, Bing and AI tools
 * find them, and visitors keep reading.
 */
export const GUIDES = [
  ['/moving-to-brevard', 'Moving to Brevard County: which town fits you'],
  ['/best-neighborhoods-brevard-county', 'Best neighborhoods in Brevard County'],
  ['/brevard-county-waterfront-homes', 'Waterfront homes in Brevard County by town'],
  ['/best-neighborhoods-melbourne-beach', 'Best neighborhoods in Melbourne Beach'],
  ['/best-neighborhoods-viera', 'Best neighborhoods in Viera'],
  ['/best-neighborhoods-melbourne', 'Best neighborhoods in Melbourne'],
  ['/best-neighborhoods-merritt-island', 'Best neighborhoods in Merritt Island'],
  ['/best-neighborhoods-satellite-beach', 'Best neighborhoods in Satellite Beach'],
  ['/best-neighborhoods-cocoa-beach', 'Best neighborhoods in Cocoa Beach'],
  ['/best-neighborhoods-indialantic', 'Best neighborhoods in Indialantic'],
  ['/best-neighborhoods-indian-harbour-beach', 'Best neighborhoods in Indian Harbour Beach'],
  ['/best-condos-cocoa-beach', 'Best condo buildings in Cocoa Beach'],
  ['/best-condos-cape-canaveral', 'Best condo buildings in Cape Canaveral'],
];

export default function MoreGuides({ current }) {
  return (
    <nav className="more-guides" aria-label="More Brevard guides">
      <h2 className="more-guides__title">More Brevard County guides</h2>
      <ul className="more-guides__list">
        {GUIDES.filter(([href]) => href !== current).map(([href, label]) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
