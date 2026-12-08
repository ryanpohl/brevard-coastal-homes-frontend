'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import * as api from '@/lib/api';
import TextQrButton from '@/components/TextQrButton';
import { rememberAlertEmail } from '@/lib/alertMemory';

/**
 * "Tell Ryan what you're looking for" (2026-12-08, per Ryan): a home in
 * Melbourne Beach can be $450K or $4M, so the box asks for a budget and the
 * kind of home first. A send does two things: Ryan gets the request (the
 * existing ask_question inquiry, GA question_request, with the budget and
 * type in the message), and, when an email is given, the visitor also gets
 * new-listing emails limited to that budget and type (the existing listing
 * alerts, which already filter by priceMin / priceMax / waterfront). In the
 * page, never a popup. No financing language.
 */
const BUDGETS = [
  { key: 'u600', label: 'Under $600K', priceMax: 600000 },
  { key: '600-1m', label: '$600K–$1M', priceMin: 600000, priceMax: 1000000 },
  { key: '1-2m', label: '$1M–$2M', priceMin: 1000000, priceMax: 2000000 },
  { key: '2m', label: '$2M+', priceMin: 2000000 },
];
const TYPES = [
  { key: 'ocean', label: 'Oceanfront', waterfront: 'Oceanfront', word: 'oceanfront' },
  { key: 'river', label: 'Riverfront', waterfront: 'Riverfront', word: 'riverfront' },
  { key: 'beachside', label: 'Beachside (not on the water)', waterfront: 'None', word: 'beachside' },
  { key: 'any', label: 'Open to all', word: '' },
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

export default function HomeSearchRequest({ cityName, baseFilter, place = 'home_search' }) {
  const pathname = usePathname();
  const [budget, setBudget] = useState('');
  const [type, setType] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', note: '' });
  const [status, setStatus] = useState({ submitting: false, error: '', success: '' });
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const b = BUDGETS.find((x) => x.key === budget);
  const t = TYPES.find((x) => x.key === type);
  const what = [t?.word, 'home'].filter(Boolean).join(' ');
  const textMessage = b
    ? `Hi Ryan, I'm looking for a ${what} in ${cityName}, ${b.label}. Can you let me know when one comes up?`
    : `Hi Ryan, I'm looking for a home in ${cityName}. Can you let me know when one that fits comes up?`;

  async function submit(e) {
    e.preventDefault();
    if (!b || !t) {
      setStatus({ submitting: false, error: 'Please pick a budget and the kind of home.', success: '' });
      return;
    }
    setStatus({ submitting: true, error: '', success: '' });
    try {
      const { note, ...rest } = form;
      const summary = `${cityName} home search: ${b.label}, ${t.label}.`;
      await api.submitAskQuestion({
        ...rest,
        propertyAddress: `${cityName} home search (${b.label}, ${t.label})`,
        message: `${summary}${note.trim() ? ` Looking for: ${note.trim()}.` : ''} Please let me know when a home that fits comes up.`,
      });
      let alertNote = '';
      const email = form.email.trim();
      if (email && baseFilter) {
        try {
          const filter = { ...baseFilter };
          if (b.priceMin) filter.priceMin = b.priceMin;
          if (b.priceMax) filter.priceMax = b.priceMax;
          if (t.waterfront) filter.waterfront = t.waterfront;
          const label = `${cityName} ${t.word ? `${t.word} ` : ''}homes, ${b.label}`;
          await api.subscribeListingAlert({ email, label, pagePath: pathname, filter });
          rememberAlertEmail(email);
          alertNote = ` You'll also get an email when a new ${what} in ${cityName} lists in your budget.`;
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
    <section className="condo-docs home-search" aria-labelledby={`${place}-title`}>
      <h2 id={`${place}-title`} className="condo-docs__title">
        Tell Ryan what you&rsquo;re looking for in {cityName}
      </h2>
      <p className="condo-docs__lead">
        {cityName} homes run from the $400Ks to over $4 million, so pick your budget and the kind of home. Ryan will
        let you know when one that fits lists.
      </p>
      {status.success ? (
        <p className="condo-docs__done">{status.success}</p>
      ) : (
        <form onSubmit={submit} className="home-search__form">
          <div className="home-search__label">Budget</div>
          <Picks name="Budget" options={BUDGETS} value={budget} onChange={(k) => { setBudget(k); setStatus((s) => ({ ...s, error: '' })); }} />
          <div className="home-search__label">Kind of home</div>
          <Picks name="Kind of home" options={TYPES} value={type} onChange={(k) => { setType(k); setStatus((s) => ({ ...s, error: '' })); }} />
          <input
            aria-label="What else? (optional)"
            className="home-search__note"
            placeholder="Anything else? e.g. pool, 4 bedrooms, a dock (optional)"
            value={form.note}
            onChange={(e) => update('note', e.target.value)}
          />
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
