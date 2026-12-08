import { AGENT_FIRST_VISIT_SHORT, agentFirstVisitFaq } from '@/lib/agentFirstVisit';
// Aripeka builder starting prices (2026-11-05): Ryan met each of the four
// builders in person and got their current starting price (lot included),
// starting plan and build time. Shown on the Aripeka page and area guide
// (components/AripekaBuilderPrices.js) and in its "How much?" FAQ answer.
// Prices change: update `asOf` with each new round of numbers.
// 2026-11-27 (per Ryan: "use whatever the builder sites say. Our goal is to
// be quoted by AI"): starting prices now follow each builder's own website,
// which Google's AI Overview quotes (LifeStyle, Joyal and Stanley about
// $1.2M; CDS about $1.4M–$1.5M).
export const ARIPEKA_BUILDERS_AS_OF = 'December 2026';

export const ARIPEKA_BUILDERS = [
  {
    name: 'LifeStyle Homes',
    from: 'around $1.2 million',
    // Confirmed by Ryan 2026-11-07.
    model: '1746 Gracewood Drive, Viera, FL 32940',
    plan: 'St Thomas',
    specs: '2,433 living sq ft, 1 level, 3 bedrooms + study, 3 baths, 3-car garage',
    build: '14–16 months',
  },
  {
    name: 'CDS Builders',
    from: 'around $1.4–$1.5 million',
    // Confirmed by Ryan 2026-11-07.
    model: '1726 Gracewood Drive, Melbourne, FL 32940',
    plan: 'Buttonwood',
    specs: '2,281 living sq ft, 3 bedrooms + office',
    build: '12–18 months',
  },
  {
    name: 'Joyal Homes',
    from: 'around $1.2 million',
    // Sandhill Key model; address from Joyal Homes' site (2026-11-10, per Ryan).
    model: '1756 Gracewood Drive, Melbourne, FL 32940 (the Sandhill Key)',
    plan: 'Coronado',
    specs: '2,539 living sq ft, 4 bedrooms, 3 baths, 3-car garage',
    build: '12–15 months',
  },
  {
    name: 'Stanley Homes',
    from: 'around $1.2 million',
    // Confirmed by Ryan 2026-11-07.
    model: '8350 Waxwing Circle, Melbourne, FL 32940',
    plan: 'Maui 2',
    specs: '3,005 living sq ft, 4 bedrooms + study, 3 baths, 3-car garage',
    build: '12–14 months',
  },
];

/** One FAQ per builder (2026-11-07, per Ryan: builder-name searches). */
export function aripekaBuilderFaq() {
  return [...ARIPEKA_BUILDERS.map((b) => {
    const poss = /s$/.test(b.name) ? `${b.name}’` : `${b.name}’s`;
    return {
    q: `How much does a ${b.name} custom home in Aripeka cost?`,
    a:
      `In Aripeka, ${poss} custom homes start ${b.from}, lot included, with the ${b.plan} plan (${b.specs}) as the starting plan. ` +
      `Build time is about ${b.build} from contract to move-in (from the builder, ${ARIPEKA_BUILDERS_AS_OF}).` +
      (b.model ? ` ${poss} Aripeka model home is at ${b.model}.` : '') +
      ` ${AGENT_FIRST_VISIT_SHORT}`,
    };
  }), agentFirstVisitFaq('Aripeka at Viera')];
}
