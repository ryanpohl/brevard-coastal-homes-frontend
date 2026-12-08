'use client';

// Price history (2026-12-08, per Ryan: "on the mls it shows all the price
// reductions with a date to match... Now it just shows the total price
// reduction instead of each price reduction"). A small list under the price,
// closed by default so it adds no clutter. Loads after the page from the
// backend's /api/listings/:id/price-history (the MLS's own history when the
// feed shares it, otherwise each change the site has recorded). Hidden when
// there is only the "Listed" line to show.
import { useEffect, useState } from 'react';
import { getPriceHistory } from '@/lib/api';
import { formatPrice } from '@/lib/siteConstants';

function shortDate(d) {
  if (!d) return '';
  const [y, m, day] = String(d).slice(0, 10).split('-').map(Number);
  if (!y || !m || !day) return '';
  return `${m}/${day}/${String(y).slice(2)}`;
}

export default function PriceHistory({ listingId }) {
  const [events, setEvents] = useState(null);

  useEffect(() => {
    let alive = true;
    getPriceHistory(listingId)
      .then((data) => { if (alive) setEvents(Array.isArray(data?.events) ? data.events : []); })
      .catch(() => { if (alive) setEvents([]); });
    return () => { alive = false; };
  }, [listingId]);

  if (!events || events.length < 2) return null;
  const cuts = events.filter((e) => e.label === 'Price cut').length;

  return (
    <details className="price-history">
      <summary>
        Price history{cuts > 1 ? ` (${cuts} price cuts)` : ''}
      </summary>
      <PriceHistoryTable events={events} />
    </details>
  );
}

export function PriceHistoryTable({ events }) {
  return (
    <table>
      <tbody>
        {events.map((e, i) => (
          <tr key={i}>
            <td className="price-history__date">{e.sinceListed ? (e.date ? `Latest ${shortDate(e.date)}` : '') : shortDate(e.date)}</td>
            <td className="price-history__label">
              {e.sinceListed ? (e.label === 'Price cut' ? 'Price cut since listed' : 'Price change since listed') : e.label}
            </td>
            <td className="price-history__price">
              {formatPrice(e.price)}
              {e.changePct != null && (
                <span className={e.changePct < 0 ? 'price-history__down' : 'price-history__up'}>
                  {' '}{e.changePct > 0 ? '+' : ''}{e.changePct}%
                </span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Listing cards (2026-12-08, per Ryan: "add the price history to the listing
// cards too"). Cards with a price cut get a small "Price history" link that
// loads the list only when tapped, so search pages make no extra requests.
// The card is one big link, so the tap must not open the listing.
export function CardPriceHistory({ listingId }) {
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState(null);
  const toggle = (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    if (!open && events == null) {
      getPriceHistory(listingId)
        .then((data) => setEvents(Array.isArray(data?.events) ? data.events : []))
        .catch(() => setEvents([]));
    }
    setOpen(!open);
  };
  return (
    <div className="card-price-history" onClick={(ev) => { if (open) { ev.preventDefault(); ev.stopPropagation(); } }}>
      <button type="button" onClick={toggle} aria-expanded={open}>
        Price history {open ? '▴' : '▾'}
      </button>
      {open && (
        events == null ? <p className="card-price-history__note">Loading…</p>
        : events.length < 2 ? <p className="card-price-history__note">No price history yet.</p>
        : <div className="price-history"><PriceHistoryTable events={events} /></div>
      )}
    </div>
  );
}
