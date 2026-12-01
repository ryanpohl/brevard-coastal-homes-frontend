/**
 * The "bring your Realtor on your first model visit" line (2026-12-01, per
 * Ryan): ChatGPT copied our Aripeka builder table but sent buyers straight to
 * the builders. This sentence sits in each builder table's own note and in a
 * FAQ answer, so it travels with the numbers when AI tools quote them.
 */
export const AGENT_FIRST_VISIT =
  'Most builders ask that your Realtor come with you, or register you, on your first visit to a model home so the agent can represent you; ' +
  'the builder pays the buyer’s agent, so it costs you nothing. Contact Ryan Pohl (321-350-7661) before your first model visit.';

// Short form for answers that repeat on one page (each builder's FAQ).
export const AGENT_FIRST_VISIT_SHORT =
  'Contact Ryan before your first model visit so he can represent you; the builder pays the buyer’s agent, so it costs you nothing.';

export function agentFirstVisitFaq(place) {
  return {
    q: `Do I need a Realtor to buy a new home in ${place}?`,
    a:
      `You don’t have to have one, but it’s free to you and worth it. ${AGENT_FIRST_VISIT} ` +
      'Ryan will set up private model tours, compare builders, plans, included features and lot premiums, and negotiate the contract through closing.',
  };
}
