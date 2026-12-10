import Link from 'next/link';
import ContactUsTrigger from '@/components/ContactUsTrigger';
import { withSocialPreview } from '@/lib/socialPreview';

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

const GOOGLE_REVIEWS_URL = 'https://www.google.com/maps?cid=4331176909618130834';

const REVIEWS = [
  // Added 2026-12-10 from Ryan's Google screenshots (verbatim; the reviewers'
  // own spelling kept). Newest reviews lead the page.
  {
    name: 'Vanessa',
    quote:
      "I cannot say enough wonderful things about Ryan Pohl! He went above and beyond to help my sons and I find and purchase our first home. From the very beginning, he was incredibly knowledgeable, patient, kind, and genuinely cared about finding the right home for my family. As a first-time homebuyer, the process could have easily felt overwhelming, but Ryan made sure my sons and I always felt safe, heard, understood, and supported. He took the time to answer our questions, explain things clearly, and truly listened to what was important to us. Ryan wasn't just our realtor — he was someone we knew we could trust throughout the entire process. His knowledge, professionalism, and kindness made such an important milestone in our lives an amazing experience. I am beyond grateful for everything he did for my sons and I. If you are looking for a realtor who genuinely cares about his clients and will go the extra mile for you, Ryan is the one! I would recommend him without hesitation. ❤️ 🏡",
  },
  {
    name: 'Barbara Porchenick',
    quote:
      "Had a great experience with Ryan Pohl. Very professional and knowledgeable. Listened to what we were looking for and made great choices for us to consider without waisting our time showing us things that wouldn't be considered. Would recommend him to anyone! Will use him in the future.",
  },
  {
    name: 'Tristan Rainone',
    quote: 'Ryan has been fantastic with our search for our forever home in Melbourne, FL! Highly recommended!',
  },
  {
    name: 'Chris Harwood',
    quote:
      'Ryan knows real estate. Not just a guy to open doors, he is data driven, a skilled negotiator and will go above and beyond to achieve his clients goals. Always super friendly and knowledgeable. As a bonus, his website is best in class.',
  },
  {
    name: 'Angelica Leach',
    quote:
      "Ryan makes everyone around him feel welcome and at ease. He's incredibly knowledgeable, hardworking, attentive, and genuinely cares about the people he works with. He goes above and beyond for his clients, and his dedication to making sure they're taken care of really shows. I truly can't recommend him enough!",
  },
  {
    name: 'Kate Mitchell',
    quote:
      'I have worked with Ryan on several transactions over the past 2 years, and have found him to be honest, knowledgeable, and dedicated to his clients. He is quick to answer questions and return phone calls. Highly recommend.',
  },
  {
    name: 'Daniel Bajer',
    quote:
      "Ryan went above and beyond to help us find a 2nd home in Melbourne FL. We were not from the area, Ryan spent plenty of time helping us to decide on a beautiful home that would be best for our Family. Ryan was also easy to get in touch with and if he didn't know the answer to a question he was always able to get back to us quickly with an answer. I can't say enough good things about Ryan, he did an amazing job for us and I would completely recommend him!!",
  },
  {
    name: 'Tariq Abou-Bakr',
    quote: 'Ryan does amazing work he truly makes the whole process so easy and care free.',
  },
  {
    name: 'Duncan Mitchell',
    quote: 'Ryan is extremely knowledgeable and is always willing to go above and beyond for his clients.',
  },
];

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

      {/* Columns instead of a grid (2026-12-10): each card is as tall as its
          own review, so a long one doesn't leave empty space beside it. */}
      <div style={{ columns: '2 260px', columnGap: 20, marginBottom: 48 }}>
        {REVIEWS.map((review) => (
          <div key={review.name} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12, breakInside: 'avoid', marginBottom: 20 }}>
            <div aria-hidden="true" style={{ color: 'var(--color-gold, #c9a15a)', fontSize: 16, letterSpacing: 2 }}>
              ★★★★★
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.65, color: 'var(--color-muted-dark)', flexGrow: 1 }}>
              &ldquo;{review.quote}&rdquo;
            </p>
            <p style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-inter-tight)' }}>{review.name}</p>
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
