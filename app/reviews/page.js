import Link from 'next/link';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';
import { REVIEWS, GOOGLE_REVIEWS_URL } from '@/lib/reviews';

/**
 * Client Reviews / Testimonials page (2026-09-25, per Ryan — Task #67 from
 * the SEO suggestions list; previously deferred because it needed real
 * review content from Ryan, which was blocked on him having enough
 * reviews).
 *
 * When Ryan asked whether he should wait for more than his current 6
 * Google reviews before building this page, the answer given was no:
 * Google stopped allowing star-rating rich snippets from a business's OWN
 * on-site review markup back in 2019 (only third-party sites like Google,
 * Zillow, Realtor.com can trigger those), so this page's job is trust/
 * conversion for a visitor already on the site, not a ranking lever by
 * itself — six specific, clearly-real testimonials do that job fine, and
 * more can be added later the same way the other guide pages get updated.
 * That's also why this file deliberately does NOT add Review/
 * AggregateRating JSON-LD schema: marking up a business's own reviews of
 * itself on its own site is explicitly against Google's structured data
 * guidelines (self-serving review snippets), so adding it would be, at
 * best, ignored, and at worst read as a spam signal — not worth the risk
 * for a page whose real job is human trust, not schema.
 *
 * The 6 reviews below are transcribed verbatim from screenshots Ryan sent
 * of his Google Business Profile (5.0 stars, 6 reviews, confirmed live via
 * the actual Google listing — see the CID link below). Two reviews (Chris
 * Harwood, Daniel Bajer) were initially truncated by Google's own "... More"
 * UI in Ryan's first round of screenshots; Ryan later sent fuller
 * screenshots of both (2026-09-25). Chris Harwood's full text matched what
 * was already here verbatim, so no change was needed. Daniel Bajer's was
 * genuinely longer and has been updated below to the complete quote. Each
 * screenshot also showed a Google-provided "Ease of reaching staff" sub-tag
 * beneath the review text — that's a separate structured attribute, not
 * part of the reviewer's own words, so it's deliberately not included in
 * any quote. Relative timestamps ("a week ago", "20 hours ago") and each
 * reviewer's own review/photo counts were deliberately left out of the
 * quotes themselves — both go stale immediately on a static page, unlike
 * the quotes.
 *
 * GOOGLE_REVIEWS_URL is Brevard Coastal Homes' actual Google Business
 * Profile, resolved from Ryan's share.google link to a stable
 * maps?cid=... permalink (CID decoded from the Google-native
 * 0x...:0x... feature id): https://www.google.com/maps?cid=4331176909618130834
 * — confirmed live 2026-09-25 (name, 5.0★, 6 reviews all matched).
 */
export const metadata = withSocialPreview({
  title: 'Client Reviews | Brevard Coastal Homes',
  description:
    'Real client reviews for Ryan Pohl and Brevard Coastal Homes — see what buyers and sellers across Brevard County say about working with us.',
  alternates: { canonical: '/reviews' },
});

// Each review goes in whichever column is shorter so far (by length of text,
// plus a card's fixed parts), so the first reviews all stay near the top even
// next to a long one.
function reviewColumns() {
  const cols = [[], []];
  const heights = [0, 0];
  REVIEWS.forEach((review, i) => {
    const c = heights[0] <= heights[1] ? 0 : 1;
    cols[c].push({ review, i });
    heights[c] += review.quote.length + 160;
  });
  return cols;
}

export default function ReviewsPage() {
  return (
    <div className="container" style={{ padding: '32px clamp(16px, 4vw, 56px) 64px', maxWidth: 860 }}>
      <h1 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 12, fontFamily: 'var(--font-inter-tight)' }}>
        What Our Clients Say
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-muted-dark)', marginBottom: 12 }}>
        Ryan Pohl has a 5.0-star rating on Google from buyers and sellers across Brevard County. Here are a few of
        their reviews, in their own words.
      </p>
      <p style={{ fontSize: 15, marginBottom: 36 }}>
        <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
          Read all reviews on Google, or leave your own →
        </a>
      </p>

      {/* Two columns (2026-12-10, per Ryan: the first reviews in lib/reviews.js
          always on top; see reviewColumns). Each card is as
          tall as its own review. Phones: one column in the same order. */}
      <div className="reviews-cols">
        {reviewColumns().map((colItems, col) => (
          <div key={col} className="reviews-col">
            {colItems.map(({ review, i }) =>
              review ? (
                <div key={review.name} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12, order: i }}>
                  <div aria-hidden="true" style={{ color: 'var(--color-gold, #c9a15a)', fontSize: 16, letterSpacing: 2 }}>
                    ★★★★★
                  </div>
                  <p style={{ fontSize: 15, lineHeight: 1.65, color: 'var(--color-muted-dark)', flexGrow: 1 }}>
                    &ldquo;{review.quote}&rdquo;
                  </p>
                  <p style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-inter-tight)' }}>{review.name}</p>
                </div>
              ) : null
            )}
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ fontSize: 16, marginBottom: 14 }}>Ready to work with a top-rated Brevard County agent?</p>
        <p style={{ fontSize: 15 }}>
          <Link href="/" style={{ color: '#000', textDecoration: 'underline', fontWeight: 600 }}>
            Browse Brevard County Listings →
          </Link>
        </p>
        <p style={{ fontSize: 15, marginTop: 10 }}>
          <strong>
            <ContactUsTrigger>Contact Us</ContactUsTrigger>
          </strong>
        </p>
      </div>
    </div>
  );
}
