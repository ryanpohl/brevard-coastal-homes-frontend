'use client';

import { useState } from 'react';
import * as api from '@/lib/api';
import TextQrButton from '@/components/TextQrButton';
import { usePathname } from 'next/navigation';
import { rememberAlertEmail } from '@/lib/alertMemory';

/**
 * Basic "Get new listings first" box (2026-12-08, per Ryan: new listings in
 * these communities are rare, so one very basic box, no price points). It
 * replaces the plain email alert box under the listings on these pages.
 * "Text Ryan" with a starter text (QR code on a computer), or name plus
 * phone or email through the existing ask_question inquiry (GA:
 * question_request). With an email, the visitor also gets the same listing
 * alert emails. In the page, never a popup. No financing language.
 *
 * Harbor Island Beach Club: buyers usually want either a home or a condo
 * (per Ryan), so its Homes and Condos pages each get their own box, and the
 * main page asks "Homes or condos?" first.
 */
const COMMUNITIES = {
  adelaide: { name: 'Adelaide', things: 'homes', thing: 'home', place: 'adelaide' },
  aripeka: { name: 'Aripeka', things: 'homes and homesites', thing: 'home or homesite', place: 'aripeka' },
  'summer-lakes': { name: 'Summer Lakes', things: 'homes', thing: 'home', place: 'summer_lakes' },
  'harbor-island-beach-club': { name: 'Harbor Island Beach Club', split: true, place: 'hibc' },
};

const KINDS = {
  home: { things: 'homes', thing: 'home', propertyType: 'Home', label: 'Homes' },
  condo: { things: 'condos', thing: 'condo', propertyType: 'Condo', label: 'Condos' },
};

export default function CommunityRequestBox({ community, kind = null, alertFilter = null }) {
  const c = COMMUNITIES[community];
  const pathname = usePathname();
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [picked, setPicked] = useState(null);
  const [status, setStatus] = useState({ submitting: false, error: '', success: '' });
  if (!c) return null;
  const update = (k, val) => setForm((f) => ({ ...f, [k]: val }));

  // HIBC: the page's own Homes/Condos view decides; on the main page, the visitor picks.
  const askKind = c.split && !KINDS[kind];
  const k = c.split ? KINDS[kind] || KINDS[picked] || null : null;
  const things = k ? k.things : c.things || 'listings';
  const thing = k ? k.thing : c.thing || 'home or condo';
  const title = c.split && k ? `Get new ${c.name} ${k.thing} listings first` : `Get new ${c.name} listings first`;
  const lead = `New ${c.name} ${c.split && !k ? 'homes and condos' : things} don’t come up often. Leave your email or number and you’ll hear the day one lists.`;
  const text = `Hi Ryan, please let me know when a new ${thing} lists in ${c.name}.`;
  const place = `${c.place}${c.split && KINDS[kind] ? `_${kind}` : ''}_listings`;

  async function submit(e) {
    e.preventDefault();
    if (askKind && !k) {
      setStatus({ submitting: false, error: 'Please pick homes or condos.', success: '' });
      return;
    }
    setStatus({ submitting: true, error: '', success: '' });
    try {
      const result = await api.submitAskQuestion({
        ...form,
        propertyAddress: `${c.name}: new listings (${things})`,
        message: `${c.name} new listings: please let me know when a new ${c.name} ${thing} lists.`,
      });
      let extra = '';
      const email = form.email.trim();
      if (alertFilter && email) {
        try {
          const filter = k ? { ...alertFilter, propertyType: k.propertyType } : alertFilter;
          const label = k ? `${c.name} ${k.things}` : c.name;
          await api.subscribeListingAlert({ email, label, pagePath: pathname, filter });
          rememberAlertEmail(email);
          extra = ` You'll get an email the day a new ${c.name} ${thing} lists.`;
        } catch {
          // The request reached Ryan; the alert is a bonus.
        }
      }
      setStatus({ submitting: false, error: '', success: `${result.message || 'Thanks — Ryan will be in touch shortly.'}${extra}` });
    } catch (err) {
      setStatus({ submitting: false, error: err.message || 'Something went wrong. Please try again.', success: '' });
    }
  }

  return (
    <section id="listing-alerts" className="condo-docs community-request" aria-labelledby={`${place}-title`}>
      <h2 id={`${place}-title`} className="condo-docs__title">
        {title}
      </h2>
      <p className="condo-docs__lead">{lead}</p>
      {status.success ? (
        <p className="condo-docs__done">{status.success}</p>
      ) : (
        <div className="condo-docs__actions">
          {askKind && (
            <div className="home-search__picks community-request__picks" role="radiogroup" aria-label="Homes or condos?">
              {['home', 'condo'].map((key) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={picked === key}
                  className={`home-search__pick${picked === key ? ' is-on' : ''}`}
                  onClick={() => {
                    setPicked(key);
                    setStatus((s) => ({ ...s, error: '' }));
                  }}
                >
                  {KINDS[key].label}
                </button>
              ))}
            </div>
          )}
          <TextQrButton place={place} message={text} className="btn btn-gold condo-docs__text">
            Text Ryan
          </TextQrButton>
          <span className="condo-docs__or">or leave your number or email:</span>
          <form onSubmit={submit} className="condo-docs__form">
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
              {status.submitting ? 'Sending…' : 'Get New Listings'}
            </button>
          </form>
          {status.error && <p className="error-text">{status.error}</p>}
        </div>
      )}
    </section>
  );
}
