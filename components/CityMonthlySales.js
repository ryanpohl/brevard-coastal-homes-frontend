import { formatPrice } from '@/lib/siteConstants';
import { periodLabel } from '@/lib/citySalesMonth';

// Monthly sales update on town pages; see lib/citySalesMonth.js.
function TypeSales({ cityName, type }) {
  const { period: now, noun, single, plural } = type;
  const before = now.lastYear;
  const label = periodLabel(now);
  const rows = [
    [`${plural} sold`, now.count.toLocaleString('en-US'), before.count.toLocaleString('en-US')],
    ['Median sold price', formatPrice(now.medianPrice), formatPrice(before.medianPrice)],
    now.medianDaysOnMarket != null && before.medianDaysOnMarket != null
      ? ['Median days, listing to closing', now.medianDaysOnMarket, before.medianDaysOnMarket]
      : null,
    now.medianSaleToListPct && before.medianSaleToListPct
      ? ['Sold price vs. asking', `${now.medianSaleToListPct}%`, `${before.medianSaleToListPct}%`]
      : null,
  ].filter(Boolean);
  return (
    <div className="sales-month-type">
      <p className="market-report-note" style={{ margin: '0 0 10px' }}>
        <strong style={{ color: 'var(--color-ink)' }}>{plural}:</strong> {label.includes(' to ') ? 'From' : 'In'} {label.replace(' to ', ' through ')},{' '}
        {now.count.toLocaleString('en-US')} {noun} sold in {cityName} for a median of {formatPrice(now.medianPrice)}, compared with {formatPrice(before.medianPrice)} a year earlier.
        {now.medianDaysOnMarket != null && now.medianSaleToListPct
          ? ` The typical ${single} took ${now.medianDaysOnMarket} days from listing to closing and sold for ${now.medianSaleToListPct}% of its final asking price.`
          : ''}
      </p>
      <table className="market-table">
        <thead>
          <tr>
            <th scope="col">{plural}</th>
            <th scope="col">{periodLabel(now, 'short')}</th>
            <th scope="col">A year earlier</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, current, prior]) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{current}</td>
              <td>{prior}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CityMonthlySales({ cityName, sales }) {
  if (!sales) return null;
  return (
    <section className="container market-report" style={{ padding: '0 clamp(16px, 4vw, 56px) 40px', maxWidth: 900 }}>
      <h2 className="market-report-title">
        {cityName} Housing Market: {sales.monthLabel}
      </h2>
      <p className="market-report-sub">Closed sales from the Space Coast MLS, updated every month</p>
      <div className="sales-month">
        {sales.types.map((t) => (
          <TypeSales key={t.key} cityName={cityName} type={t} />
        ))}
      </div>
      <p style={{ fontSize: 13, color: 'var(--color-muted)', margin: '12px 0 0' }}>
        Counts every closed sale agents reported, at any price. Mobile and manufactured homes are left out.
      </p>
    </section>
  );
}
