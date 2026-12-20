'use client';

import { useRouter } from 'next/navigation';

// "Jump to a building" dropdown (2026-12-20, per Ryan) near the top of a
// city condo page, so a visitor who knows the building name gets there in
// one tap instead of scrolling to the Condo Buildings directory (which
// stays below, unchanged). A plain <select> opens the phone's own picker,
// so 30+ names stay easy to scroll. `buildings` is [{ name, href }] from
// the server page. The VA-approved condos pages reuse it with `selected`
// (the current option's href) and `allHref`/`allLabel` for a reset option,
// their hrefs filtering that page by building.
export default function CondoBuildingJump({ cityName, buildings, selected, allHref, allLabel, label }) {
  const router = useRouter();
  if (!buildings?.length) return null;
  return (
    <div className="condo-building-jump">
      <label htmlFor="condo-building-jump">{label || 'Looking for a specific building?'}</label>
      <select
        id="condo-building-jump"
        key={selected || ''}
        defaultValue={selected || ''}
        onChange={(e) => {
          if (e.target.value) router.push(e.target.value);
        }}
      >
        <option value="" disabled>
          Jump to a {cityName} building…
        </option>
        {allHref && selected && <option value={allHref}>{allLabel}</option>}
        {buildings.map((b) => (
          <option key={b.href} value={b.href}>
            {b.name}
          </option>
        ))}
      </select>
    </div>
  );
}
