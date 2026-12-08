'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import * as api from '@/lib/api';
import TextQrButton from '@/components/TextQrButton';
import { rememberAlertEmail } from '@/lib/alertMemory';

/**
 * "Tell Ryan what you're looking for" on the town Homes and Condos pages
 * (Melbourne Beach homes first, 2026-12-08; all 11 towns the same day, per
 * Ryan). Prices in a town run wide, so the visitor picks a price range,
 * bedrooms and, in the beach towns, oceanfront or not. A send does two
 * things: Ryan gets the request (the existing ask_question inquiry, GA
 * question_request, with the picks in the message), and, with an email, the
 * visitor also gets new-listing emails for those picks (the existing listing
 * alerts filter by priceMin / priceMax / beds / waterfront). Replaces the
 * plain email alert box under the listings. In the page, never a popup. No
 * financing language.
 *
 * Price ranges come from the active listings in each kind of town
 * (December 2026): beach towns run higher than the mainland.
 */
const PRICES = {
  beach: {
    home: [
      { key: 'a', label: 'Under $600K', priceMax: 600000 },
      { key: 'b', label: '$600K–$1M', priceMin: 600000, priceMax: 1000000 },
      { key: 'c', label: '$1M–$2M', priceMin: 1000000, priceMax: 2000000 },
      { key: 'd', label: '$2M+', priceMin: 2000000 },
    ],
    condo: [
      { key: 'a', label: 'Under $400K', priceMax: 400000 },
      { key: 'b', label: '$400K–$700K', priceMin: 400000, priceMax: 700000 },
      { key: 'c', label: '$700K–$1M', priceMin: 700000, priceMax: 1000000 },
      { key: 'd', label: '$1M+', priceMin: 1000000 },
    ],
  },
  mainland: {
    home: [
      { key: 'a', label: 'Under $400K', priceMax: 400000 },
      { key: 'b', label: '$400K–$600K', priceMin: 400000, priceMax: 600000 },
      { key: 'c', label: '$600K–$1M', priceMin: 600000, priceMax: 1000000 },
      { key: 'd', label: '$1M+', priceMin: 1000000 },
    ],
    condo: [
      { key: 'a', label: 'Under $250K', priceMax: 250000 },
      { key: 'b', label: '$250K–$350K', priceMin: 250000, priceMax: 350000 },
      { key: 'c', label: '$350K–$500K', priceMin: 350000, priceMax: 500000 },
      { key: 'd', label: '$500K+', priceMin: 500000 },
    ],
  },
};
const BEDS = {
  home: [2, 3, 4, 5].map((n) => ({ key: String(n), label: `${n}+`, beds: n })),
  condo: [1, 2, 3].map((n) => ({ key: String(n), label: `${n}+`, beds: n })),
};
const OCEAN = [
  { key: 'ocean', label: 'Oceanfront', waterfront: 'Oceanfront', word: 'oceanfront' },
  { key: 'not', label: 'Not oceanfront', waterfront: 'None,Riverfront', word: 'non-oceanfront' },
  { key: 'either', label: 'Either', word: '' },
];

function Picks({ name, options, value, onChange }) {
  return (
    <div className="home-search__picks" role="radiogroup" aria-label={name}>
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          className={`home-search__pick${value === o.key ? ' is-on' : ''}`}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function HomeSearchRequest({ cityName, kind = 'home', oceanfront = false, baseFilter, place = 'home_search' }) {
  const pathname = usePathname();
  const [price, setPrice] = useState('');
  const [beds, setBeds] = useState('');
  const [ocean, setOcean] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [status, setStatus] = useState({ submitting: false, error: '', success: '' });
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const clearError = () => setStatus((s) => ({ ...s, error: '' }));

  const prices = PRICES[oceanfront ? 'beach' : 'mainland'][kind];
  const p = prices.find((x) => x.key === price);
  const b = BEDS[kind].find((x) => x.key === beds);
  const o = oceanfront ? OCEAN.find((x) => x.key === ocean) : OCEAN[2];
  const noun = kind === 'condo' ? 'condo' : 'home';
  const nouns = kind === 'condo' ? 'condos' : 'homes';
  const what = [o?.word, noun].filter(Boolean).join(' ');
  const picks = [p?.label, b && `${b.label} bedrooms`, oceanfront && o?.label].filter(Boolean).join(', ');
  const textMessage = p && b && o
    ? `Hi Ryan, I'm looking for a ${what} in ${cityName}: ${picks}. Can you let me know when one comes up?`
    : `Hi Ryan, I'm looking for a ${noun} in ${cityName}. Can you let me know when one that fits comes up?`;

  async function submit(e) {
    e.preventDefault();
    if (!p || !b || !o) {
      setStatus({ submitting: false, error: oceanfront ? 'Please pick a price, bedrooms and oceanfront or not.' : 'Please pick a price and bedrooms.', success: '' });
      return;
    }
    setStatus({ submitting: true, error: '', success: '' });
    try {
      await api.submitAskQuestion({
        ...form,
        propertyAddress: `${cityName} ${noun} search (${picks})`,
        message: `${cityName} ${noun} search: ${picks}. Please let me know when a ${noun} that fits comes up.`,
      });
      let alertNote = '';
      const email = form.email.trim();
      if (email && baseFilter) {
        try {
          const filter = { ...baseFilter, beds: b.beds };
          if (p.priceMin) filter.priceMin = p.priceMin;
          if (p.priceMax) filter.priceMax = p.priceMax;
          if (o.waterfront) filter.waterfront = o.waterfront;
          const label = `${cityName} ${o.word ? `${o.word} ` : ''}${nouns}, ${b.label} bd, ${p.label}`;
          await api.subscribeListingAlert({ email, label, pagePath: pathname, filter });
          rememberAlertEmail(email);
          alertNote = ` You'll also get an email when a ${what} that fits lists in ${cityName}.`;
        } catch {
          // The request reached Ryan; the alert is a bonus.
        }
      }
      setStatus({ submitting: false, error: '', success: `Thanks! Ryan will be in touch shortly.${alertNote}` });
    } catch (err) {
      setStatus({ submitting: false, error: err.message || 'Something went wrong. Please try again.', success: '' });
    }
  }

  return (
    <section id="listing-alerts" className="condo-docs home-search" aria-labelledby={`${place}-title`}>
      <h2 id={`${place}-title`} className="condo-docs__title">
        Tell Ryan what {kind === 'condo' ? 'condo' : 'home'} you&rsquo;re looking for in {cityName}
      </h2>
      <p className="condo-docs__lead">
        Pick your price{oceanfront ? ', bedrooms and oceanfront or not' : ' and bedrooms'}, and Ryan will let you know when a {noun} that
        fits lists.
      </p>
      {status.success ? (
        <p className="condo-docs__done">{status.success}</p>
      ) : (
        <form onSubmit={submit} className="home-search__form">
          <div className="home-search__label">Price</div>
          <Picks name="Price" options={prices} value={price} onChange={(k) => { setPrice(k); clearError(); }} />
          <div className="home-search__label">Bedrooms</div>
          <Picks name="Bedrooms" options={BEDS[kind]} value={beds} onChange={(k) => { setBeds(k); clearError(); }} />
          {oceanfront && (
            <>
              <div className="home-search__label">Oceanfront?</div>
              <Picks name="Oceanfront?" options={OCEAN} value={ocean} onChange={(k) => { setOcean(k); clearError(); }} />
            </>
          )}
          <div className="condo-docs__form">
            <input aria-label="Your name" placeholder="Your name" required value={form.name} onChange={(e) => update('name', e.target.value)} />
            <input
              aria-label="Phone"
              type="tel"
              placeholder="Phone (or just email)"
              required={!(form.email || '').trim()}
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
            />
            <input
              aria-label="Email"
              type="email"
              placeholder="Email (or just phone)"
              required={!(form.phone || '').trim()}
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={status.submitting}>
              {status.submitting ? 'Sending…' : 'Let Me Know When One Lists'}
            </button>
          </div>
          {status.error && <p className="error-text">{status.error}</p>}
          <div className="home-search__text">
            <span className="condo-docs__or">Rather text?</span>
            <TextQrButton place={place} message={textMessage} className="btn btn-gold condo-docs__text">
              Text Ryan
            </TextQrButton>
          </div>
        </form>
      )}
    </section>
  );
}
