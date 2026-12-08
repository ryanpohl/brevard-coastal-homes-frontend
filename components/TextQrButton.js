'use client';

import { useContext, useEffect, useRef, useState } from 'react';
import { CONTACT_PHONE, MessageContext } from '@/components/MobileContactBar';
import { trackLead } from '@/lib/track';

/**
 * "Text" for computer visitors (2026-12-07, per Ryan: make it as easy as
 * possible to reach out). A computer can't send a text, so clicking "Text"
 * shows a QR code: scanning it with a phone's camera opens the messages app
 * with Ryan's number and the page's starter text (the same message the
 * phone bar uses, set by <ContactBarMessage>). On a phone it's a plain
 * sms: link. Opens only on click, never by itself. GA: text_qr_open with
 * where it was clicked; the text itself can't be tracked from a computer.
 */
export default function TextQrButton({ place = 'header', children = 'Text', className = '', message: own = '' }) {
  // `message` (2026-12-08): a box's own starter text, e.g. the condo documents box.
  const ctx = useContext(MessageContext);
  const message = own || ctx.message;
  const [open, setOpen] = useState(false);
  const [svg, setSvg] = useState('');
  const boxRef = useRef(null);
  const smsHref = `sms:${CONTACT_PHONE}?&body=${encodeURIComponent(message)}`;

  useEffect(() => {
    if (!open) return undefined;
    let alive = true;
    import('qrcode').then((QR) =>
      QR.toString(`SMSTO:${CONTACT_PHONE}:${message}`, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1b2a33', light: '#ffffff' } }).then((s) => {
        if (alive) setSvg(s);
      })
    );
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onDown = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      alive = false;
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, message]);

  function onClick(e) {
    // Phones and tablets text directly (LeadClickTracker counts it as text_click).
    if (window.matchMedia('(max-width: 720px), (pointer: coarse)').matches) return;
    e.preventDefault();
    if (!open) trackLead('text_qr_open', { event_label: place });
    setOpen((o) => !o);
  }

  return (
    <span className="text-qr" ref={boxRef}>
      <a href={smsHref} onClick={onClick} className={`text-qr__btn ${className}`} aria-expanded={open} data-text-label={`${place}_text`}>
        {children}
      </a>
      {open && (
        <span className="text-qr__pop" role="dialog" aria-label="Text Ryan from your phone">
          <button type="button" className="text-qr__close" aria-label="Close" onClick={() => setOpen(false)}>
            ×
          </button>
          <strong className="text-qr__title">Text Ryan from your phone</strong>
          <span className="text-qr__code" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
          <span className="text-qr__how">Point your phone&rsquo;s camera at the code, then tap to open the text. It starts with:</span>
          <span className="text-qr__msg">&ldquo;{message}&rdquo;</span>
          <span className="text-qr__or">Or text 321-350-7661</span>
        </span>
      )}
    </span>
  );
}
