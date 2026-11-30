/**
 * Tap-to-open questions for the "Living in …" sections (2026-11-30, per Ryan:
 * less scrolling on phones). Built on <details>/<summary>, so every answer is
 * in the page's HTML, open or closed, and search engines and AI tools read it
 * all. The first question starts open so it's clear the rest can be tapped.
 *
 * items: [{ q, a }] — a is text or JSX.
 */
export default function QAAccordion({ items, firstOpen = true }) {
  return (
    <div className="qa-acc">
      {items.map((item, i) => (
        <details key={item.q} className="qa-acc__item" open={firstOpen && i === 0}>
          <summary className="qa-acc__q">
            <h3 className="qa-acc__h">{item.q}</h3>
          </summary>
          <p className="glance-lead qa-acc__a">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
