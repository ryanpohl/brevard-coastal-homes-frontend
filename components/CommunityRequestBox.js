'use client';

import { useState } from 'react';
import * as api from '@/lib/api';
import TextQrButton from '@/components/TextQrButton';

/**
 * Community request boxes (2026-12-08, per Ryan): Adelaide buyers mostly want
 * resales ("text me when one lists"); Aripeka buyers mostly want to build
 * (homesites, price lists, build times). Same look and plumbing as the condo
 * documents box (components/CondoDocsRequest.js): "Text Ryan" with a starter
 * text (QR code on a computer), or a short form through the existing
 * ask_question inquiry (GA: question_request). Email OR phone. In the page,
 * never a popup. No financing language: many of these buyers pay cash.
 */
const VARIANTS = {
  adelaide: {
    title: 'Looking for an Adelaide resale? Get a text from Ryan when one lists',
    lead: 'Adelaide resales don’t come up often, and the good ones go fast. Tell Ryan what you’re looking for and he’ll text you:',
    items: [
      'New Adelaide resales the day they hit the MLS',
      'What similar Adelaide homes recently sold for, so you know a fair price',
      'Builder price lists too, if you’re open to building new',
    ],
    text: "Hi Ryan, I'm looking for a resale in Adelaide. Can you let me know when one comes up?",
    tag: 'Adelaide resale watch: please text me when an Adelaide resale that fits comes up.',
    button: 'Text Me When One Lists',
    place: 'adelaide_resale',
  },
  aripeka: {
    title: 'Building in Aripeka? Get the available homesites and builder price lists',
    lead: 'Most Aripeka buyers build. Ryan can get you:',
    items: [
      'Homesites still available, including builder lots that aren’t on the MLS',
      'Each builder’s current price list, plans and build time',
      'Move-in-ready and nearly finished homes, if you’d rather not wait',
    ],
    text: "Hi Ryan, I'm thinking about building in Aripeka. Can you send me the available homesites and builder price lists?",
    tag: 'Aripeka build request: please send the available homesites, builder price lists and build times.',
    button: 'Get the Homesites & Price Lists',
    place: 'aripeka_build',
  },
};

export default function CommunityRequestBox({ community }) {
  const v = VARIANTS[community];
  const [form, setForm] = useState({ name: '', email: '', phone: '', note: '' });
  const [status, setStatus] = useState({ submitting: false, error: '', success: '' });
  if (!v) return null;
  const update = (k, val) => setForm((f) => ({ ...f, [k]: val }));

  async function submit(e) {
    e.preventDefault();
    setStatus({ submitting: true, error: '', success: '' });
    try {
      const { note, ...rest } = form;
      const result = await api.submitAskQuestion({
        ...rest,
        propertyAddress: community === 'adelaide' ? 'Adelaide (Viera) resale watch' : 'Aripeka (Viera) homesites and builder price lists',
        message: note.trim() ? `${v.tag} Looking for: ${note.trim()}` : v.tag,
      });
      setStatus({ submitting: false, error: '', success: result.message || 'Thanks — Ryan will be in touch shortly.' });
    } catch (err) {
      setStatus({ submitting: false, error: err.message || 'Something went wrong. Please try again.', success: '' });
    }
  }

  return (
    <section className="condo-docs community-request" aria-labelledby={`${v.place}-title`}>
      <h2 id={`${v.place}-title`} className="condo-docs__title">
        {v.title}
      </h2>
      <p className="condo-docs__lead">{v.lead}</p>
      <ul className="condo-docs__list">
        {v.items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      {status.success ? (
        <p className="condo-docs__done">{status.success}</p>
      ) : (
        <div className="condo-docs__actions">
          <TextQrButton place={v.place} message={v.text} className="btn btn-gold condo-docs__text">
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
            <input
              aria-label="What are you looking for? (optional)"
              className="community-request__note"
              placeholder={community === 'adelaide' ? 'What are you looking for? e.g. 4 bedrooms, pool (optional)' : 'What are you looking for? e.g. lake lot, 4 bedrooms (optional)'}
              value={form.note}
              onChange={(e) => update('note', e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={status.submitting}>
              {status.submitting ? 'Sending…' : v.button}
            </button>
          </form>
          {status.error && <p className="error-text">{status.error}</p>}
        </div>
      )}
    </section>
  );
}
