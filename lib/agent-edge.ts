import type Stripe from "stripe";

// Agent Edge packages people can pay for online. Build is quoted after Assess, so it has no checkout.
// Prices are found in Stripe by lookup key and checked against these amounts before anyone is charged,
// the same way Second Brain Pro works (lib/stripe.ts).
export const agentEdgeOffers = {
  assess: { lookupKey: "agent_edge_assess", amount: 250000, interval: null, label: "Agent Edge Assess" },
  run_core: { lookupKey: "agent_edge_run_core_monthly", amount: 150000, interval: "month", label: "Agent Edge Run Core" },
  run_plus: { lookupKey: "agent_edge_run_plus_monthly", amount: 300000, interval: "month", label: "Agent Edge Run Plus" },
} as const;

export type AgentEdgeOffer = keyof typeof agentEdgeOffers;

// Marks Agent Edge checkouts and subscriptions so the billing webhook never treats them as Second Brain Pro.
export const AGENT_EDGE_TAG = "agent_edge";

export function isAgentEdgeOffer(value: unknown): value is AgentEdgeOffer {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(agentEdgeOffers, value);
}

// True for a subscription that belongs to an Agent Edge package, not to Second Brain Pro.
export function isAgentEdgeSubscription(sub: Stripe.Subscription) {
  if (sub.metadata?.offer === AGENT_EDGE_TAG) return true;
  return sub.items.data.some((item) => item.price.lookup_key?.startsWith("agent_edge_"));
}

// The live Stripe price for a package, checked against the approved amount and billing period.
export async function findAgentEdgePrice(stripe: Stripe, offer: AgentEdgeOffer) {
  const want = agentEdgeOffers[offer];
  const { data } = await stripe.prices.list({ lookup_keys: [want.lookupKey], active: true, limit: 1 });
  const price = data[0];
  if (!price) return { ok: false as const, why: `no active price with lookup key ${want.lookupKey}` };
  const interval = price.recurring?.interval ?? null;
  if (price.unit_amount !== want.amount || price.currency !== "usd" || interval !== want.interval) {
    return {
      ok: false as const,
      why: `price ${price.id} is ${price.unit_amount} ${price.currency}/${interval}, expected ${want.amount} usd/${want.interval}`,
    };
  }
  return { ok: true as const, price };
}
