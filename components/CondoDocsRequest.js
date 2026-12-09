'use client';

import { useState } from 'react';
import * as api from '@/lib/api';
import TextQrButton from '@/components/TextQrButton';

/**
 * "Get the rental rules, HOA budget and inspection reports" box on every condo
 * building page (2026-12-08, per Ryan: AI visitors land mostly on condo pages
 * and weren't reaching out). Sits in the page, never pops up. "Text Ryan"
 * starts a text naming the building (QR code on a computer); the form goes
 * through the existing ask_question inquiry (GA: question_request), with the
 * building as the Property line on Ryan's email. Email OR phone, like the
 * other forms.
 */
export default function CondoDocsRequest({ name, cityName }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [status, setStatus] = useState({ submitting: false, error: '', success: '' });
  const textMessage = `Hi Ryan, can you send me the rental rules, HOA budget and inspection reports for ${name} in ${cityName}?`;
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    setStatus({ submitting: true, error: '', success: '' });
    try {
      const result = await api.submitAskQuestion({
        ...form,
        propertyAddress: `${name} (condo building, ${cityName})`,
        message: `Condo documents request: please send the rental rules, HOA budget and reserves, and the milestone inspection and reserve study (SIRS) for ${name} in ${cityName}.`,
      });
      setStatus({ submitting: false, error: '', success: result.message || "Thanks — Ryan will be in touch shortly." });
    } catch (err) {
      setStatus({ submitting: false, error: err.message || 'Something went wrong. Please try again.', success: '' });
    }
  }

  return (
    <section id="condo-docs" className="condo-docs" aria-labelledby="condo-docs-title">
      <h2 id="condo-docs-title" className="condo-docs__title">
        Get the rental rules, HOA budget and inspection reports for {name}
      </h2>
      <p className="condo-docs__lead">
        Before you buy a Florida condo, read the association&rsquo;s documents. Ryan can get you {name}&rsquo;s:
      </p>
      <ul className="condo-docs__list">
        <li>Rental rules and minimum rental period</li>
        <li>HOA budget, reserves and any special assessments</li>
        <li>Milestone inspection and reserve study (SIRS), if the building has them</li>
      </ul>
      {status.success ? (
        <p className="condo-docs__done">{status.success}</p>
      ) : (
        <div className="condo-docs__actions">
          <TextQrButton place="condo_docs" message={textMessage} className="btn btn-gold condo-docs__text">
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
              {status.submitting ? 'Sending…' : 'Get the Documents'}
            </button>
          </form>
          {status.error && <p className="error-text">{status.error}</p>}
        </div>
      )}
    </section>
  );
}
