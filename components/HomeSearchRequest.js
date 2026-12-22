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
 * Price (2026-12-22, per Ryan: "make this so people could enter in their
 * own budget like on the homepage"): a Min/Max slider with Min and Max
 * selects, like the homepage search, in place of four fixed ranges. Steps
 * are $50K up to $1M (so a $350K condo budget fits), then the homepage's
 * $500K and $1M steps. No min and no max means any price.
 */
const PRICE_STEPS = (() => {
  const values = [];
  for (let v = 100000; v <= 1000000; v += 50000) values.push(v);
  for (let v = 1500000; v <= 4000000; v += 500000) values.push(v);
  for (let v = 5000000; v <= 8000000; v += 1000000) values.push(v);
  return values.map((v) => ({
    value: v,
    label: v >= 1000000 ? `$${(v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 1)}M` : `$${v / 1000}K`,
  }));
})();
const TOP = PRICE_STEPS.length; // min index 0 = no min; max index TOP = no max

function priceFor(minIdx, maxIdx) {
  const priceMin = minIdx > 0 ? PRICE_STEPS[minIdx - 1].value : undefined;
  const priceMax = maxIdx < TOP ? PRICE_STEPS[maxIdx].value : undefined;
  const lo = minIdx > 0 ? PRICE_STEPS[minIdx - 1].label : '';
  const hi = maxIdx < TOP ? PRICE_STEPS[maxIdx].label : '';
  const label = lo && hi ? `${lo}–${hi}` : lo ? `${lo}+` : hi ? `Up to ${hi}` : 'Any price';
  return { priceMin, priceMax, label };
}

function PriceRange({ minIdx, maxIdx, onChange }) {
  // Slider positions: min handle sits at minIdx, max handle at maxIdx + 1,
  // on a 0..TOP+1 scale so "No min" and "No max" are the two ends.
  const end = TOP + 1;
  const minPos = minIdx;
  const maxPos = maxIdx + 1;
  const pct = (v) => `${(v / end) * 100}%`;
  return (
    <div className="home-search__price">
      <div className="home-search__range">
        <div className="home-search__track" />
        <div className="home-search__fill" style={{ left: pct(minPos), right: `calc(100% - ${pct(maxPos)})` }} />
        <input
          type="range" min={0} max={end} step={1} value={minPos} aria-label="Minimum price"
          onChange={(e) => onChange(Math.min(Number(e.target.value), maxIdx), maxIdx)}
        />
        <input
          type="range" min={0} max={end} step={1} value={maxPos} aria-label="Maximum price"
          onChange={(e) => onChange(minIdx, Math.max(Number(e.target.value) - 1, minIdx))}
        />
      </div>
      <div className="home-search__ends"><span>{minIdx > 0 ? PRICE_STEPS[minIdx - 1].label : 'No Min'}</span><span>{maxIdx < TOP ? PRICE_STEPS[maxIdx].label : 'No Max'}</span></div>
      <div className="home-search__minmax">
        <label>
          <span>Min</span>
          <select value={minIdx} onChange={(e) => onChange(Math.min(Number(e.target.value), maxIdx), maxIdx)}>
            <option value={0}>No min</option>
            {PRICE_STEPS.map((p, i) => <option key={p.value} value={i + 1}>{p.label}</option>)}
          </select>
        </label>
        <label>
          <span>Max</span>
          <select value={maxIdx} onChange={(e) => onChange(minIdx, Math.max(Number(e.target.value), minIdx))}>
            {PRICE_STEPS.map((p, i) => <option key={p.value} value={i}>{p.label}</option>)}
            <option value={TOP}>No max</option>
          </select>
        </label>
      </div>
    </div>
  );
}
const BEDS = {
  home: [2, 3, 4, 5].map((n) => ({ key: String(n), label: `${n}+`, beds: n })),
  condo: [1, 2, 3].map((n) => ({ key: String(n), label: `${n}+`, beds: n })),
  any: [1, 2, 3, 4, 5].map((n) => ({ key: String(n), label: `${n}+`, beds: n })),
};
// Pages that list both homes and condos (2026-12-22, per Ryan: neighborhood,
// oceanfront and riverfront pages too) ask which first.
const TYPES = [
  { key: 'home', label: 'Homes', propertyType: 'Home', noun: 'home', nouns: 'homes' },
  { key: 'condo', label: 'Condos', propertyType: 'Condo', noun: 'condo', nouns: 'condos' },
  { key: 'either', label: 'Either', propertyType: 'Home,Condo', noun: 'home or condo', nouns: 'homes and condos' },
];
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

/**
 * cityName: the place ("Cocoa Beach", "Aquarina"). kind: 'home', 'condo' or
 * 'any' (asks homes or condos). oceanfront: ask oceanfront or not (beach
 * towns). water: 'oceanfront' or 'riverfront' on those pages, where the page
 * already fixes it (baseFilter carries the waterfront value).
 */
export default function HomeSearchRequest({ cityName, kind = 'home', oceanfront = false, water = '', baseFilter, place = 'home_search' }) {
  const pathname = usePathname();
  const [minIdx, setMinIdx] = useState(0);
  const [maxIdx, setMaxIdx] = useState(TOP);
  const [beds, setBeds] = useState('');
  const [type, setType] = useState('');
  const [ocean, setOcean] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [status, setStatus] = useState({ submitting: false, error: '', success: '' });
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const clearError = () => setStatus((s) => ({ ...s, error: '' }));

  const p = priceFor(minIdx, maxIdx);
  const b = BEDS[kind].find((x) => x.key === beds);
  const o = oceanfront ? OCEAN.find((x) => x.key === ocean) : OCEAN[2];
  const t = kind === 'any' ? TYPES.find((x) => x.key === type) : TYPES.find((x) => x.key === kind);
  const noun = t ? t.noun : 'home or condo';
  const nouns = t ? t.nouns : 'homes and condos';
  const what = [water || o?.word, noun].filter(Boolean).join(' ');
  const picks = [kind === 'any' && t?.label, p.label, b && `${b.label} bedrooms`, oceanfront && o?.label].filter(Boolean).join(', ');
  const an = (w) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
  const textMessage = b && o && t
    ? `Hi Ryan, I'm looking for ${an(what)} in ${cityName}: ${picks}. Can you let me know when one comes up?`
    : `Hi Ryan, I'm looking for ${an(water ? `${water} ${noun}` : noun)} in ${cityName}. Can you let me know when one that fits comes up?`;

  async function submit(e) {
    e.preventDefault();
    if (!b || !o || !t) {
      const need = [kind === 'any' && !t && 'homes or condos', !b && 'bedrooms', oceanfront && !o && 'oceanfront or not'].filter(Boolean);
      setStatus({ submitting: false, error: `Please pick ${need.join(' and ')}.`, success: '' });
      return;
    }
    setStatus({ submitting: true, error: '', success: '' });
    try {
      await api.submitAskQuestion({
        ...form,
        propertyAddress: `${cityName} ${what} search (${picks})`,
        message: `${cityName} ${what} search: ${picks}. Please let me know when ${an(what)} that fits comes up.`,
      });
      let alertNote = '';
      const email = form.email.trim();
      if (email && baseFilter) {
        try {
          const filter = { ...baseFilter, beds: b.beds };
          if (kind === 'any' || !filter.propertyType) filter.propertyType = t.propertyType;
          if (p.priceMin) filter.priceMin = p.priceMin;
          if (p.priceMax) filter.priceMax = p.priceMax;
          if (o.waterfront) filter.waterfront = o.waterfront;
          const label = `${cityName} ${water || o.word ? `${water || o.word} ` : ''}${nouns}, ${b.label} bd, ${p.label}`;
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
        {/* Wording per Ryan (2026-12-08). */}
        Tell us what you&rsquo;re looking for in {/^[AEIOU]/i.test(cityName) ? 'an' : 'a'} {cityName} {water ? `${water} ` : ''}{kind === 'any' ? 'home or condo' : noun}
      </h2>
      <p className="condo-docs__lead">
        We&rsquo;ll email you every new listing that matches, the day it hits the market.
      </p>
      {status.success ? (
        <p className="condo-docs__done">{status.success}</p>
      ) : (
        <form onSubmit={submit} className="home-search__form">
          {kind === 'any' && (
            <>
              <div className="home-search__label">Homes or condos?</div>
              <Picks name="Homes or condos?" options={TYPES} value={type} onChange={(k) => { setType(k); clearError(); }} />
            </>
          )}
          <div className="home-search__label">Price</div>
          <PriceRange minIdx={minIdx} maxIdx={maxIdx} onChange={(lo, hi) => { setMinIdx(lo); setMaxIdx(hi); clearError(); }} />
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
              {status.submitting ? 'Sending…' : 'Send Me New Listings'}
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
