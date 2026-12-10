import Link from 'next/link';
import TextQrButton from '@/components/TextQrButton';

/**
 * "For sale now" cell when nothing is for sale (2026-12-10, per Ryan): instead
 * of a bare "—", offer to hear when one lists. With `href` it links to that
 * building's page and its Get Alerts box; without one (neighborhoods that
 * have no page) it is a ready-made text to Ryan (QR code on computers).
 */
export default function NoneForSale({ href, message, place = 'none_for_sale' }) {
  return (
    <span className="none-for-sale">
      None right now ·{' '}
      {href ? (
        <Link href={href} className="none-for-sale__link">Get notified</Link>
      ) : (
        <TextQrButton place={place} message={message} className="none-for-sale__link">Get notified</TextQrButton>
      )}
    </span>
  );
}
