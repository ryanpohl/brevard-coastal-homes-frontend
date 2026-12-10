import Link from 'next/link';

/**
 * "What clients say" strip (2026-12-10, per Ryan): two short review excerpts
 * where visitors decide whether to reach out — listing pages, the home page
 * and the seller pages. Excerpts are verbatim pieces of the Google reviews in
 * lib/reviews.js. No count in the link so it never goes stale, and no
 * Review/AggregateRating schema (see app/reviews/page.js).
 */
const EXCERPTS = {
  vanessa: {
    name: 'Vanessa, first-time buyer',
    text: 'As a first-time homebuyer, the process could have easily felt overwhelming, but Ryan made sure my sons and I always felt safe, heard, understood, and supported.',
  },
  chris: {
    name: 'Chris Harwood',
    text: 'Ryan knows real estate. Not just a guy to open doors, he is data driven, a skilled negotiator and will go above and beyond to achieve his clients goals.',
  },
  daniel: {
    name: 'Daniel Bajer',
    text: 'Ryan went above and beyond to help us find a 2nd home in Melbourne FL. We were not from the area…',
  },
  kate: {
    name: 'Kate Mitchell',
    text: 'I have worked with Ryan on several transactions over the past 2 years, and have found him to be honest, knowledgeable, and dedicated to his clients. He is quick to answer questions and return phone calls.',
  },
  jeffrey: {
    name: 'Jeffrey Igneri',
    text: 'Ryan has been great to work with. Always available and very knowledgeable.',
  },
  barbara: {
    name: 'Barbara Porchenick',
    text: 'Listened to what we were looking for and made great choices for us to consider…',
  },
};

export default function ReviewStrip({ picks = ['vanessa', 'chris'], stacked = false, className = '' }) {
  const items = picks.map((k) => EXCERPTS[k]).filter(Boolean);
  return (
    <section className={`review-strip ${stacked ? 'review-strip--stacked' : ''} ${className}`} aria-label="What clients say">
      <div className="review-strip__head">
        <h2 className="review-strip__title">What clients say</h2>
        <span className="review-strip__rating">
          <span aria-hidden="true">★★★★★</span> 5.0 on Google
        </span>
      </div>
      <div className="review-strip__items">
        {items.map((r) => (
          <figure key={r.name} className="review-strip__item">
            <blockquote>&ldquo;{r.text}&rdquo;</blockquote>
            <figcaption>{r.name}</figcaption>
          </figure>
        ))}
      </div>
      <Link href="/reviews" className="review-strip__more">
        Read all reviews &rarr;
      </Link>
    </section>
  );
}
