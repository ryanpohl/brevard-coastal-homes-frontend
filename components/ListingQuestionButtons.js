'use client';

import { askIfAvailable, askAboutOffers, askForVideoTour, scheduleTour } from '@/lib/listingAsk';
import { CONTACT_PHONE } from '@/components/MobileContactBar';

/**
 * Ready-made questions under the address on active listings (2026-10-18,
 * per Ryan: as many easy ways to reach out as possible without a forced
 * signup) — "Is this home still available?" and "Have there been any other
 * offers?". On computers each opens the Ask a Question popup with the
 * question filled in; see lib/listingAsk.js.
 *
 * On phones (2026-12-07, per Ryan: make texting easier) each one is a text
 * instead: it opens the messages app with the whole question already
 * written, address and MLS# included, so the visitor only taps Send. Plus a
 * third question, "Can I get a video tour?", for out-of-state buyers (Ryan
 * gives FaceTime tours). Both versions are in the HTML; CSS shows one
 * (.ask-phone / .ask-desktop, same 720px breakpoint as the Call / Text bar).
 * Taps count as text_click, labeled with the question (LeadClickTracker.js).
 */
const QUESTIONS = [
  {
    key: 'available',
    label: 'Is this home still available?',
    onClick: askIfAvailable,
    text: (home) => `Hi Ryan, is ${home} still available?`,
  },
  {
    key: 'offers',
    label: 'Have there been any other offers?',
    onClick: askAboutOffers,
    text: (home) => `Hi Ryan, have there been any other offers on ${home}?`,
  },
  {
    key: 'video',
    label: 'Can I get a video tour?',
    onClick: askForVideoTour,
    text: (home) => `Hi Ryan, could you do a FaceTime or video tour of ${home}?`,
  },
  // "Can I schedule a tour?" (2026-12-07, per Ryan): an in-person tour. On
  // computers it opens the Request Showing popup, like "Schedule a Tour" on
  // the photos.
  {
    key: 'tour',
    label: 'Can I schedule a tour?',
    onClick: () => scheduleTour(),
    text: (home) => `Hi Ryan, I'd like to schedule an in-person tour of ${home}. When are you available?`,
  },
];

export default function ListingQuestionButtons({ address = '', mlsNumber = '' }) {
  const home = `${address || 'this home'}${mlsNumber ? ` (MLS# ${mlsNumber})` : ''}`;
  return (
    <div className="listing-questions">
      {QUESTIONS.map((q) => (
        <span key={q.key} style={{ display: 'contents' }}>
          <button type="button" className="availability-btn ask-desktop" onClick={q.onClick}>
            {q.label}
          </button>
          <a
            className="availability-btn ask-phone"
            href={`sms:${CONTACT_PHONE}?&body=${encodeURIComponent(q.text(home))}`}
            data-text-label={`question_${q.key}`}
          >
            {q.label}
          </a>
        </span>
      ))}
    </div>
  );
}
