'use client';

import { useRouter } from 'next/navigation';

// "Jump to a building" dropdown (2026-12-20, per Ryan) near the top of a
// city condo page, so a visitor who knows the building name gets there in
// one tap instead of scrolling to the Condo Buildings directory (which
// stays below, unchanged). A plain <select> opens the phone's own picker,
// so 30+ names stay easy to scroll. `buildings` is [{ name, href }] from
// the server page.
export default function CondoBuildingJump({ cityName, buildings }) {
  const router = useRouter();
  if (!buildings?.length) return null;
  return (
    <div className="condo-building-jump">
      <label htmlFor="condo-building-jump">Looking for a specific building?</label>
      <select
        id="condo-building-jump"
        defaultValue=""
        onChange={(e) => {
          if (e.target.value) router.push(e.target.value);
        }}
      >
        <option value="" disabled>
          Jump to a {cityName} building…
        </option>
        {buildings.map((b) => (
          <option key={b.href} value={b.href}>
            {b.name}
          </option>
        ))}
      </select>
    </div>
  );
}
