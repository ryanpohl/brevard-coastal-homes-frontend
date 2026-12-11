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


// Contact/signup form tracking (2026-12-11, per Ryan). GA4's own form_start
// also fires on search boxes, so it can't show which lead forms people open
// but don't send. These fire only for forms with an email or phone box:
// lead_form_start the first time a form is clicked into (once per form per
// page), lead_form_submit when its button is pressed. form_name is the
// form's data-track-name, else its button label. Not key events — the
// existing lead events (sent after the server accepts a form) stay the
// leads. Login, password, share and search forms are skipped.
const SKIP_FORM = /sign in|log in|login|password|reset|share|send to a friend|search/i;
const startedForms = new WeakSet();

function leadFormInfo(el) {
  const form = el.closest?.('form');
  if (!form) return null;
  if (!form.querySelector('input[type="email"], input[type="tel"], input[name*="email" i], input[name*="phone" i]')) return null;
  const button = form.querySelector('button[type="submit"], input[type="submit"], button:not([type="button"])');
  const name = (form.getAttribute('data-track-name') || button?.textContent || button?.value || form.getAttribute('aria-label') || 'form')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  if (SKIP_FORM.test(name)) return null;
  return { form, name };
}

function sendFormEvent(event, info) {
  try {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', event, {
      event_category: 'form',
      form_name: info.name,
      form_place: info.form.closest('.modal-overlay') ? 'popup' : 'page',
      page_path: window.location.pathname,
    });
  } catch {
    // Never let tracking get in the way of a form.
  }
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

  useEffect(() => {
    function onFocusIn(e) {
      const info = leadFormInfo(e.target);
      if (!info || startedForms.has(info.form)) return;
      startedForms.add(info.form);
      sendFormEvent('lead_form_start', info);
    }
    function onSubmit(e) {
      const info = leadFormInfo(e.target);
      if (info) sendFormEvent('lead_form_submit', info);
    }
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('submit', onSubmit, true);
    return () => {
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('submit', onSubmit, true);
    };
  }, []);
  return null;
}
