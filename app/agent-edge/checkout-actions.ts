"use server";

import { redirect } from "next/navigation";
import { site } from "@/lib/site";
import { getStripe } from "@/lib/stripe";
import { AGENT_EDGE_TAG, agentEdgeOffers, findAgentEdgePrice, isAgentEdgeOffer } from "@/lib/agent-edge";

// Sends a buyer to Stripe Checkout for Agent Edge Assess (one payment) or Run (monthly).
// No sign-in: these are for brokerages, not Second Brain members. Build stays a quote.
export async function startAgentEdgeCheckout(formData: FormData) {
  const offer = formData.get("offer");
  if (!isAgentEdgeOffer(offer)) redirect("/agent-edge?checkout=unavailable#packages");

  const stripe = getStripe();
  if (!stripe) redirect("/agent-edge?checkout=unavailable#packages");

  let url: string | null = null;
  try {
    const found = await findAgentEdgePrice(stripe, offer);
    if (!found.ok) {
      console.error("agent edge checkout: price check failed", found.why);
      redirect("/agent-edge?checkout=unavailable#packages");
    }

    const metadata = { offer: AGENT_EDGE_TAG, package: offer };
    const common = {
      line_items: [{ price: found.price.id, quantity: 1 }],
      metadata,
      billing_address_collection: "required" as const,
      phone_number_collection: { enabled: true },
      allow_promotion_codes: true,
      success_url: `${site.url}/agent-edge/thanks?package=${offer}`,
      cancel_url: `${site.url}/agent-edge?checkout=cancelled#packages`,
    };

    const session =
      agentEdgeOffers[offer].interval === null
        ? await stripe.checkout.sessions.create({
            ...common,
            mode: "payment",
            customer_creation: "always",
            payment_intent_data: { metadata },
          })
        : await stripe.checkout.sessions.create({
            ...common,
            mode: "subscription",
            subscription_data: { metadata },
          });
    url = session.url;
  } catch (err) {
    // redirect() throws on purpose; let it through.
    if (err && typeof err === "object" && "digest" in err) throw err;
    console.error("agent edge checkout failed", err instanceof Error ? err.message : err);
  }
  redirect(url ?? "/agent-edge?checkout=unavailable#packages");
}
