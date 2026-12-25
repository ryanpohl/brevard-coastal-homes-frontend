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
  // Added with the slim line above the listings (2026-12-22, per Ryan).
  'tortoise-island': { name: 'Tortoise Island', things: 'homes', thing: 'home', place: 'tortoise_island' },
  'lansing-island': { name: 'Lansing Island', things: 'homes', thing: 'home', place: 'lansing_island' },
  laurasia: { name: 'Laurasia', things: 'homes', thing: 'home', place: 'laurasia' },
};

const KINDS = {
  home: { things: 'homes', thing: 'home', propertyType: 'Home', label: 'Homes' },
  condo: { things: 'condos', thing: 'condo', propertyType: 'Condo', label: 'Condos' },
};

/**
 * slim (2026-12-22, per Ryan: "put this above the listings & make it
 * smaller"): one short line above the listings (lead, email, button) in
 * place of the full box below them. No Text Ryan button (it's in the
 * Call/Text bar) and, on HIBC's main page, no homes-or-condos question: the
 * alert covers both.
 */
export default function CommunityRequestBox({ community, kind = null, alertFilter = null, slim = false, inline = false }) {
  const c = COMMUNITIES[community];
  const pathname = usePathname();
  const [form, setForm] = useState({ email: '' });
  const [picked, setPicked] = useState(null);
  const [status, setStatus] = useState({ submitting: false, error: '', success: '' });
  if (!c) return null;
  const update = (k, val) => setForm((f) => ({ ...f, [k]: val }));

  // HIBC: the page's own Homes/Condos view decides; on the main page, the visitor picks.
  const askKind = c.split && !KINDS[kind] && !slim;
  const k = c.split ? KINDS[kind] || KINDS[picked] || null : null;
  const things = k ? k.things : c.things || 'listings';
  const thing = k ? k.thing : c.thing || 'home or condo';
  const title = c.split && k ? `Get new ${c.name} ${k.thing} listings first` : `Get new ${c.name} listings first`;
  const lead = `New ${c.name} ${c.split && !k ? 'homes and condos' : things} don’t come up often. Leave your email and you’ll hear the day one lists.`;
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
        // Email only (2026-12-22, per Ryan: "only one box is needed & thats
        // for email"); the inquiry API needs a name, so it gets a stand-in.
        name: 'Website visitor',
        email: form.email,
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
          extra = slim
            ? ` You'll get an email when a new ${c.name} ${thing} lists or drops in price.`
            : ` You'll get an email the day a new ${c.name} ${thing} lists.`;
        } catch {
          // The request reached Ryan; the alert is a bonus.
        }
      }
      setStatus({ submitting: false, error: '', success: `${result.message || 'Thanks — Ryan will be in touch shortly.'}${extra}` });
    } catch (err) {
      setStatus({ submitting: false, error: err.message || 'Something went wrong. Please try again.', success: '' });
    }
  }

  if (slim) {
    return (
      // inline (2026-12-25, per Ryan: "make the signup smaller & put it next to
      // 1-13 of 13 homes"): no card, smaller text, sits in the results row.
      <section id="listing-alerts" className={inline ? 'community-slim community-slim--inline' : 'community-slim'} aria-label={title}>
        {status.success ? (
          <p className="community-slim__done">{status.success}</p>
        ) : (
          <form onSubmit={submit} className="community-slim__row">
            <span className="community-slim__lead">
              {/* Wording per Ryan (2026-12-23): the alerts cover new listings and price drops. */}
              {inline ? 'Get new listings & price drops by email' : `Get new ${c.name} listings and price drops by email, the day they happen.`}
            </span>
            <input
              aria-label="Email"
              type="email"
              placeholder="Email"
              required
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={status.submitting}>
              {status.submitting ? 'Sending…' : 'Get Alerts'}
            </button>
            {status.error && <p className="error-text">{status.error}</p>}
          </form>
        )}
      </section>
    );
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
          <span className="condo-docs__or">or leave your email:</span>
          <form onSubmit={submit} className="condo-docs__form">
            {/* Email only, no phone (2026-12-22, per Ryan: "Get rid of the
                phone number box completely. Just have email"). */}
            <input
              aria-label="Email"
              type="email"
              placeholder="Email"
              required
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
