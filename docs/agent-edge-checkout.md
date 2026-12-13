# Agent Edge checkout

The Agent Edge page (`/agent-edge`) sells two packages online through Stripe Checkout. Build stays a quote and its
button goes to the prep form.

| Package | Lookup key | Amount | Checkout |
| --- | --- | --- | --- |
| Assess | `agent_edge_assess` | $2,500.00 USD, one time | one payment |
| Run Core | `agent_edge_run_core_monthly` | $1,500.00 USD a month | subscription |
| Run Plus | `agent_edge_run_plus_monthly` | $3,000.00 USD a month | subscription |

Buyers don't sign in. Checkout collects their email, billing address and phone, and Stripe emails the receipt.
After paying they land on `/agent-edge/thanks`, which sends them to the prep form to set up the first session.

## How it stays apart from Second Brain Pro

Every Agent Edge checkout, payment and subscription carries `offer: agent_edge` in its metadata. The billing
webhook skips any subscription with that tag or an `agent_edge_` price, so Run never turns on Second Brain Pro.
Assess is a one-time payment, which the webhook ignores.

## Switching it on (test mode first)

Billing must already be switched on as in `docs/stripe-billing.md` (webhook, restricted key, `STRIPE_BILLING=on`).
The restricted key's existing permissions cover this checkout. Then:

1. In Stripe (test mode), create a product **Agent Edge Assess** with a one-time price of $2,500.00 USD and lookup
   key `agent_edge_assess`.
2. Create **Agent Edge Run Core** with a monthly recurring price of $1,500.00 USD and lookup key
   `agent_edge_run_core_monthly`.
3. Create **Agent Edge Run Plus** with a monthly recurring price of $3,000.00 USD and lookup key
   `agent_edge_run_plus_monthly`.

Checkout checks each amount and billing period before using a price, so a wrong price shows "Paying online isn't
open yet" instead of charging anyone. Until the prices exist, the buttons show that same note.

The Run 3-month minimum is a term, not something Stripe enforces. If someone cancels early, handle it by hand.

## Testing

Pay with Stripe's test card `4242 4242 4242 4242`, any future date, any CVC. The payment or subscription shows in
Stripe with `offer: agent_edge`, and no Second Brain account changes.

## Going live

Repeat the three prices in live mode after a lawyer has looked at the terms, at the same time as Second Brain Pro.
