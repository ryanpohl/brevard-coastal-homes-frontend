'use client';

import { useEffect } from 'react';
import { trackLead } from '@/lib/track';
import { recordVisitSource } from '@/lib/leadSource';

/**
 * Tracks taps on any phone, text or email link on the site (2026-10-13,
 * per Ryan) — the header strip, the phone Call / Text bar, the footer,
 * forms and listing pages — as phone_click / text_click / email_click,
 * with where on the page it was tapped. See lib/track.js.
 *
 * Also records where this visit came from (2026-11-02), for the source
 * line on lead notification emails — see lib/leadSource.js.
 */
function placeOf(el) {
  // The ready-made question texts on listings (2026-12-07): which question.
  const labeled = el.closest('[data-text-label]');
  if (labeled) return labeled.getAttribute('data-text-label');
  if (el.closest('.mobile-contact-bar')) return 'mobile_bar';
  if (el.closest('.sticky-contact-bar')) return 'top_bar';
  if (el.closest('.nav-phone-strip')) return 'header';
  if (el.closest('footer')) return 'footer';
  if (el.closest('.modal-overlay')) return 'popup';
  return 'page';
}

export default function LeadClickTracker() {
  useEffect(() => {
    recordVisitSource();
  }, []);

  useEffect(() => {
    function onClick(e) {
      // Links inside the "at a Glance" / compared / Key Facts boxes (2026-11-30,
      // per Ryan: measure whether visitors use them). One glance_click event
      // with which box and where the link goes. Not a lead, so not a key event.
      const boxLink = e.target.closest?.('.hibc-prices a[href]');
      if (boxLink) {
        try {
          const box = boxLink.closest('.hibc-prices');
          if (typeof window.gtag === 'function') {
            window.gtag('event', 'glance_click', {
              event_category: 'engagement',
              box: (box.getAttribute('aria-labelledby') || 'box').replace(/-heading$/, ''),
              link_url: boxLink.getAttribute('href'),
              page_path: window.location.pathname,
            });
          }
        } catch {
          // Never let tracking get in the way of a click.
        }
      }
      const link = e.target.closest?.('a[href^="tel:"], a[href^="sms:"], a[href^="mailto:"]');
      if (!link) return;
      const href = link.getAttribute('href');
      const event = href.startsWith('tel:') ? 'phone_click' : href.startsWith('sms:') ? 'text_click' : 'email_click';
      trackLead(event, { event_label: placeOf(link) });
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
