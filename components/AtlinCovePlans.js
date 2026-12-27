import { ATLIN_COVE_PLANS, ATLIN_COVE_PLANS_AS_OF } from '@/lib/atlinCovePlans';

/** Atlin Cove floor plans and starting prices (2026-12-27, per Ryan). */
export default function AtlinCovePlans() {
  return (
    <section className="aripeka-builders" aria-labelledby="atlin-plans-title">
      <h2 id="atlin-plans-title" className="aripeka-builders__title">
        Atlin Cove floor plans and starting prices
      </h2>
      <table className="plan-prices">
        <thead>
          <tr>
            <th scope="col">Floor plan</th>
            <th scope="col">Size</th>
            <th scope="col">Starts at</th>
          </tr>
        </thead>
        <tbody>
          {ATLIN_COVE_PLANS.map((p) => (
            <tr key={p.name}>
              <th scope="row">
                {p.name}
                <div className="aripeka-builders__specs">
                  {`${p.beds} bed, ${p.baths} bath, ${p.stories === 1 ? '1 story' : `${p.stories} stories`}`}
                </div>
              </th>
              <td>{`${p.sqft.toLocaleString('en-US')} sq ft`}</td>
              <td>
                <strong>{`$${p.from.toLocaleString('en-US')}`}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="aripeka-builders__note">
        {`From Viera Builders, ${ATLIN_COVE_PLANS_AS_OF}. All plans have a two-car garage. Lot premiums, options and other exterior styles add to the price. Prices change, so ask Ryan for current numbers.`}
      </p>
    </section>
  );
}
