import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "../../components/Nav";
import { SiteFooter } from "../../components/SiteFooter";
import { agentEdgeOffers, isAgentEdgeOffer } from "@/lib/agent-edge";

export const metadata: Metadata = { title: "Thanks", robots: { index: false, follow: false } };

export default async function AgentEdgeThanks({
  searchParams,
}: {
  searchParams: Promise<{ package?: string }>;
}) {
  const { package: pkg } = await searchParams;
  const name = isAgentEdgeOffer(pkg) ? agentEdgeOffers[pkg].label : "Agent Edge";

  return (
    <>
      <Nav />
      <main className="band">
        <div className="in legal">
          <p className="eb">Agent Edge · by Signal-Edge AI</p>
          <h1 className="h2" style={{ marginTop: 16 }}>
            You&apos;re in.
          </h1>
          <p className="lede">
            Thanks for choosing {name}. Stripe emails your receipt. Next, tell us a little about your brokerage so we
            can set up your first session.
          </p>
          <div className="ctas">
            <Link className="btn p" href="/#prep">
              Fill in the prep form <span className="arr">→</span>
            </Link>
            <Link className="btn" href="/agent-edge">
              Back to Agent Edge
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
