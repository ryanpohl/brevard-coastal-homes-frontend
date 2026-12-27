import { FLOOR_PLANS_AS_OF, floorPlansFor } from '@/lib/floorPlanPrices';

/** A neighborhood's floor plans and starting prices (2026-12-27, per Ryan). */
export default function FloorPlanPrices({ slug }) {
  const community = floorPlansFor(slug);
  if (!community) return null;
  return (
    <section className="aripeka-builders" aria-labelledby="floor-plans-title">
      <h2 id="floor-plans-title" className="aripeka-builders__title">
        {`${community.name} floor plans and starting prices`}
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
          {community.plans.map((p) => (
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
        {`From Viera Builders, ${FLOOR_PLANS_AS_OF}. ${community.garage || 'All plans have a two-car garage.'} Lot premiums, options and other exterior styles add to the price. Prices change, so ask Ryan for current numbers.`}
      </p>
    </section>
  );
}
