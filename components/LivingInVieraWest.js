import Link from "next/link";

/**
 * "Living in Viera West: Shopping, Dining, Parks and Hospitals" (2026-11-30,
 * per Ryan: buyers ask AI tools what is near Aripeka, Adelaide and the Viera
 * Builders communities). Distances are straight-line miles from each
 * community's center (the median map point of its MLS listings, checked
 * 2026-11-30) to each place, rounded to the nearest half mile. Points: the two
 * Publix stores and Viera Regional Park from their Google plus codes; the rest
 * placed from their street addresses (Wickham Rd and Viera Blvd addresses
 * against MLS listing points on the same roads), so treat them as "about".
 */
// [Publix Addison, Publix Stadium, The Avenue, Viera Blvd shops, Target/Walmart, Viera Hospital, Rockledge Hospital]
const MI = {
  aripeka: [1.2, 4.3, 3.5, 4.2, 2.3, 2.6, 8.4],
  adelaide: [4.1, 1.0, 1.9, 1.4, 3.9, 3.5, 3.8],
  "del-webb-viera": [2.1, 5.0, 4.4, 5.1, 4.1, 4.2, 9.3],
  "heritage-isle": [1.5, 2.2, 1.9, 2.5, 2.8, 2.6, 6.5],
  "bridgewater-at-viera": [1.6, 4.8, 4.1, 4.8, 3.2, 3.5, 9.1],
  "sonoma-at-viera": [3.5, 0.4, 1.1, 0.5, 3.0, 2.6, 4.0],
  "strom-park": [0.8, 3.8, 3.0, 3.7, 1.9, 2.1, 7.9],
  "arrivas-village": [0.9, 2.3, 1.6, 2.4, 1.7, 1.6, 6.6],
  avalonia: [0.6, 3.7, 3.0, 3.7, 2.6, 2.7, 7.9],
  laurasia: [2.1, 5.2, 4.6, 5.3, 3.8, 4.0, 9.5],
  "pangea-park": [2.5, 5.7, 5.0, 5.8, 4.1, 4.3, 10.0],
  "reeling-park": [0.3, 3.5, 2.8, 3.5, 2.2, 2.3, 7.7],
  "atlin-cove": [2.8, 6.0, 5.3, 6.0, 4.1, 4.4, 10.2],
  "summer-lakes": [4.1, 0.9, 1.7, 1.0, 3.6, 3.2, 3.4],
  "modern-duran": [1.8, 1.5, 1.1, 1.7, 2.4, 2.2, 5.9],
};
const NAMES = {
  aripeka: "Aripeka",
  adelaide: "Adelaide",
  "del-webb-viera": "Del Webb Viera",
  "heritage-isle": "Heritage Isle",
  "bridgewater-at-viera": "Bridgewater at Viera",
  "sonoma-at-viera": "Sonoma at Viera",
  "strom-park": "Strom Park",
  "arrivas-village": "Arrivas Village",
  avalonia: "Avalonia",
  laurasia: "Laurasia",
  "pangea-park": "Pangea Park",
  "reeling-park": "Reeling Park",
  "atlin-cove": "Atlin Cove",
  "summer-lakes": "Summer Lakes",
  "modern-duran": "Modern Duran",
};
export const VIERA_WEST_DISTANCE_SLUGS = Object.keys(MI);

const half = (m) => (m < 0.75 ? "under 1" : String(Math.round(m * 2) / 2));
const about = (m) => (m < 0.75 ? "under a mile" : `about ${half(m)} mi`);
const publix = ([add, stad]) =>
  add <= stad
    ? `${half(add)} (Addison Center)`
    : `${half(stad)} (Stadium Corners)`;

function communitySentence(slug) {
  const d = MI[slug];
  const name = NAMES[slug];
  const nearest =
    d[0] <= d[1]
      ? "Addison Center on Stadium Parkway"
      : "Stadium Corners on Stadium Parkway";
  return (
    <>
      From the middle of {name}, the nearest Publix ({nearest}) is{" "}
      {about(Math.min(d[0], d[1]))} away, The Avenue Viera {about(d[2])}, the
      Whole Foods, Home Depot and Texas Roadhouse on Viera Boulevard{" "}
      {about(d[3])}, Target and Walmart on North Wickham Road {about(d[4])}, and
      Health First&rsquo;s Viera Hospital {about(d[5])}. Distances are
      straight-line, so the drive is a little longer.
    </>
  );
}

const QA = [
  {
    q: "Where do Viera West residents buy groceries?",
    a: (
      <>
        Two Publix stores sit on Stadium Parkway, right in Viera West: Publix at
        Addison Center (7655 Stadium Pkwy) on the south end and Publix at
        Stadium Corners (5380 Stadium Pkwy) on the north end. Whole Foods Market
        is at 2035 Viera Blvd, and Costco (4305 Pineda Causeway), Target (8455 N
        Wickham Rd) and a Walmart Supercenter (8500 N Wickham Rd) are just east
        of I-95.
      </>
    ),
  },
  {
    q: "What is The Avenue Viera?",
    a: (
      <>
        The Avenue Viera (2261 Town Center Ave) is Viera&rsquo;s open-air town
        center and the area&rsquo;s main place to shop, eat and get together,
        with shops, restaurants, its signature fountain and community events,
        just west of I-95 between Viera and Viera West. Trader Joe&rsquo;s and
        Urban Air Trampoline &amp; Adventure Park are next to it, and
        Ford&rsquo;s Garage (5480 Lake Andrew Dr) is just north.
      </>
    ),
  },
  {
    q: "What are the popular restaurants near Viera West?",
    a: (
      <>
        Urban Prime Marketplace &amp; Restaurant (2435 Metfield Dr),
        Ford&rsquo;s Garage (5480 Lake Andrew Dr) and Texas Roadhouse (1975
        Viera Blvd) are local favorites, and The Avenue Viera has many more
        restaurants within a short drive of every Viera West neighborhood.
      </>
    ),
  },
  {
    q: "What is there to do in Viera West?",
    a: (
      <>
        Viera Regional Park (2300 Judge Fran Jamieson Way) has ball fields,
        picnic areas and walking paths. Brevard Zoo (8225 N Wickham Rd) has
        Treetop Trek, its zip line and ropes course. The Ritch Grissom Memorial
        Wetlands (3658 Charlie Corbeil Way), a Brevard County wildlife area, is
        one of the best places in the county to see alligators and go bird
        watching. Most Viera West communities also have their own pools,
        clubhouses and trails.
      </>
    ),
  },
  {
    q: "What hospitals are near Viera West?",
    a: (
      <>
        Health First&rsquo;s Viera Hospital (8745 N Wickham Rd), with a 24-hour
        emergency room, is about 1.5 to 4.5 miles from most Viera West
        communities. Rockledge Hospital is about 3.5 to 10 miles north, and
        Health First Holmes Regional Medical Center, Brevard&rsquo;s largest
        hospital and trauma center, is in Melbourne, about 9 to 15.5 miles
        south. The distance table below shows each community&rsquo;s distance to
        Viera Hospital and Rockledge Hospital.
      </>
    ),
  },
];

export default function LivingInVieraWest({ slug }) {
  const here = slug && MI[slug] ? slug : null;
  const rows = Object.keys(MI).sort((a, b) => MI[a][5] - MI[b][5]);
  return (
    <section
      className="hibc-prices"
      aria-labelledby="living-vw-heading"
      style={{ maxWidth: 820 }}
    >
      <h2 id="living-vw-heading" className="hibc-prices__title">
        Living in Viera West: Shopping, Dining, Parks and Hospitals
      </h2>
      {here && (
        <div style={{ marginTop: 12 }}>
          <h3
            style={{
              fontSize: 16.5,
              margin: "0 0 4px",
              color: "var(--color-ink)",
            }}
          >
            How far is {NAMES[here]} from groceries, shopping and the hospital?
          </h3>
          <p className="glance-lead" style={{ margin: 0 }}>
            {communitySentence(here)}
          </p>
        </div>
      )}
      {QA.map((item) => (
        <div key={item.q} style={{ marginTop: 12 }}>
          <h3
            style={{
              fontSize: 16.5,
              margin: "0 0 4px",
              color: "var(--color-ink)",
            }}
          >
            {item.q}
          </h3>
          <p className="glance-lead" style={{ margin: 0 }}>
            {item.a}
          </p>
        </div>
      ))}
      {/* Folded on 2026-11-30 (per Ryan: shorter on phones); the table stays
          in the page's HTML, so search engines and AI tools still read it. */}
      <details style={{ marginTop: 16 }}>
        <summary
          style={{
            cursor: "pointer",
            fontWeight: 600,
            color: "var(--color-ink)",
            fontSize: 16,
          }}
        >
          Show distances for all Viera West communities
        </summary>
        <h3
          style={{
            fontSize: 16.5,
            margin: "12px 0 4px",
            color: "var(--color-ink)",
          }}
        >
          Viera West Communities: Distance to Groceries, Shopping and Hospitals
        </h3>
        <div className="glance-table-wrap">
          <table className="hibc-prices__table glance-table">
            <thead>
              <tr>
                <th scope="col">Community</th>
                <th scope="col">Nearest Publix</th>
                <th scope="col">The Avenue Viera</th>
                <th scope="col">Target &amp; Walmart</th>
                <th scope="col">Viera Hospital</th>
                <th scope="col">Rockledge Hospital</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr
                  key={s}
                  style={
                    s === here
                      ? { background: "var(--color-sand, #f6f1e7)" }
                      : undefined
                  }
                >
                  <th scope="row">
                    <Link href={`/neighborhoods/${s}`}>{NAMES[s]}</Link>
                  </th>
                  <td>{publix(MI[s])}</td>
                  <td>{half(MI[s][2])}</td>
                  <td>{half(MI[s][4])}</td>
                  <td>{half(MI[s][5])}</td>
                  <td>{half(MI[s][6])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hibc-prices__note" style={{ marginTop: 8 }}>
          About, in straight-line miles from the middle of each community (from
          its MLS listings), sorted by distance to Viera Hospital. Driving
          distances are a little longer.
        </p>
      </details>
      <p className="hibc-prices__note" style={{ marginTop: 12 }}>
        Questions about a community? Call or text Ryan Pohl at 321-350-7661, or
        see <Link href="/viera-west/area-guide">the Viera West Area Guide</Link>
        .
      </p>
    </section>
  );
}
