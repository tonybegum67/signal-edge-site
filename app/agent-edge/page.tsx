import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "../components/Nav";
import { Wave } from "../components/Wave";
import { SiteFooter } from "../components/SiteFooter";
import { startAgentEdgeCheckout } from "./checkout-actions";

export const metadata: Metadata = {
  title: "Agent Edge",
  description: "Agent Edge gets your brokerage's data ready for AI, then puts AI where your agents need it most.",
};

const heroWave = { base: 0.62, calm: 0.62, amp: 0.3, peak: 0.5, layers: 3, speed: 0.9 };

const NOTES: Record<string, string> = {
  cancelled: "No charge was made. Pick a package whenever you're ready, or book a working session first.",
  unavailable:
    "Paying online isn't open yet. Book a working session and we'll set everything up with you directly.",
};

const runRows: [string, string, string][] = [
  ["AI systems we look after", "1", "Up to 3"],
  ["Updates when tools or rules change", "Yes", "Yes"],
  ["New agents onboarded through Signal-Edge Steps", "Yes", "Yes"],
  ["Monthly results report on your target number", "Yes", "Yes"],
  ["Improvements each month", "Up to 4 hours", "Up to 10 hours, enough for one new workflow each quarter"],
  ["Check-in with you", "30 minutes a month", "60-minute strategy session a month with leadership"],
  ["Team refresher training", "No", "Quarterly"],
  ["AI search check (do buyers find you when they ask AI?)", "No", "Quarterly"],
  ["Response when something breaks", "Within 2 business days", "Same business day"],
];

const faq: [string, string][] = [
  [
    "Is our client data safe?",
    "Your data stays in your own accounts. We set rules for what AI can and can't see, and client details stay out of anything shared.",
  ],
  [
    "Do we have to start with Assess?",
    "It's the best place to start, and it's credited toward Build if you go ahead. If you already know the problem you want fixed, we can fold Assess into your Build.",
  ],
  [
    "Will this work with the tools we already use?",
    "We build inside your current CRM, inbox and files. Assess tells you up front if anything needs to change.",
  ],
  ["Can we stop Run later?", "Yes. After the first 3 months it's month to month, and you keep everything we built."],
];

function BuyButton({ offer, label, primary = false }: { offer: string; label: string; primary?: boolean }) {
  return (
    <form action={startAgentEdgeCheckout}>
      <input type="hidden" name="offer" value={offer} />
      <button className={primary ? "btn p" : "btn"} type="submit">
        {label} <span className="arr">→</span>
      </button>
    </form>
  );
}

export default async function AgentEdgePage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { checkout } = await searchParams;
  const note = typeof checkout === "string" ? NOTES[checkout] : undefined;

  return (
    <>
      <Nav />

      <header className="hero" id="top">
        <div className="grid-bg" />
        <Wave options={heroWave} />
        <div className="in">
          <p className="eb">Agent Edge · by Signal-Edge AI</p>
          <h1>
            Every agent using AI. <span>Built on your brokerage&apos;s data.</span>
          </h1>
          <p className="lede">
            Agent Edge gets your brokerage&apos;s data ready for AI, then puts AI where your agents need it most.
          </p>
          <div className="ctas">
            <a className="btn p" href="#packages">
              See the packages <span className="arr">→</span>
            </a>
            <Link className="btn" href="/#prep">
              Book a working session
            </Link>
          </div>
          <div className="proof">
            <span className="live">
              <i />
              <b>Live</b> in a working brokerage
            </span>
            <span>Assess · Build · Run</span>
            <span>Your data stays yours</span>
          </div>
        </div>
      </header>

      <main>
        <section className="band" id="packages">
          <div className="in">
            <div className="sec-head">
              <p className="eb">Packages</p>
              <h2 className="h2">One path. Three ways in.</h2>
              <p className="lede">
                AI is noisy. We find the signal in your own data and turn it into your edge. Assess finds where AI pays
                off and how ready your data is. Build gets the data in shape and puts one AI system to work. Run keeps it
                working and growing every month.
              </p>
            </div>

            {note && (
              <p className="ae-note" role="status">
                {note}
              </p>
            )}

            <div className="ae-pkgs">
              <article className="card ae-pkg">
                <p className="tag">Step 1 · About 2 weeks</p>
                <h3>Assess</h3>
                <p className="ae-price">
                  $2,500 <small>credited toward Build within 60 days</small>
                </p>
                <p className="ae-lead">Find out where AI pays off, and whether your data is ready for it.</p>
                <p>
                  A working session with your leadership, a look at your data, and a clear plan for where AI moves the
                  needle first.
                </p>
                <ul>
                  <li>A one-page data readiness scorecard</li>
                  <li>An opportunity map, ranked by payoff and effort</li>
                  <li>One target number to build toward, with where it stands today</li>
                  <li>A recommended first build with a fixed quote</li>
                </ul>
                <div className="ae-buy">
                  <BuyButton offer="assess" label="Start with Assess" />
                </div>
              </article>

              <article className="card feat ae-pkg">
                <p className="tag">Step 2 · 4 to 6 weeks · Most teams start here</p>
                <h3>Build</h3>
                <p className="ae-price">
                  From $9,500 <small>one system, one CRM, up to 25 agents</small>
                </p>
                <p className="ae-lead">Get your data in shape and put one AI system to work, live with your agents.</p>
                <p>
                  We organize the data that matters, then design and build one AI system inside the tools your agents
                  already use, and get it live.
                </p>
                <ul>
                  <li>One AI system live with your team</li>
                  <li>Cleaner, connected data you can build the next thing on</li>
                  <li>Your target number, measured before and after</li>
                  <li>Agents trained and using it</li>
                </ul>
                <p className="ae-small">
                  Common first builds: lead re-engagement, transaction tracking, listing and marketing copy, or a daily
                  agent briefing. A bigger build gets a fixed quote after Assess, so there are no surprises.
                </p>
                <div className="ae-buy">
                  <Link className="btn p" href="/#prep">
                    Get a quote <span className="arr">→</span>
                  </Link>
                </div>
              </article>

              <article className="card ae-pkg">
                <p className="tag">Step 3 · Monthly</p>
                <h3>Run</h3>
                <p className="ae-price">
                  $1,500 or $3,000 <small>a month, 3-month minimum</small>
                </p>
                <p className="ae-lead">Keep your AI working, and keep it getting better.</p>
                <p>
                  We keep your AI current as tools change, train new agents and report your number every month. Core
                  keeps one system running. Plus covers up to three, adds a new improvement every quarter and a monthly
                  strategy session.
                </p>
                <ul>
                  <li>Updates as tools change</li>
                  <li>Training for new agents</li>
                  <li>A monthly results report</li>
                </ul>
                <div className="ae-buy">
                  <BuyButton offer="run_core" label="Run Core · $1,500" />
                  <BuyButton offer="run_plus" label="Run Plus · $3,000" />
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="band ae-run" id="run">
          <div className="in">
            <div className="sec-head">
              <p className="eb">Run · Core or Plus</p>
              <h2 className="h2">Pick how much we carry.</h2>
              <p className="lede">
                Core and Plus differ by scope and support. 3-month minimum, then month to month with 30 days&apos;
                notice. Move between Core and Plus any month.
              </p>
            </div>
            <div className="ae-table" role="region" aria-label="Run Core and Plus compared" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">What&apos;s included</th>
                    <th scope="col">Core · $1,500 a month</th>
                    <th scope="col">Plus · $3,000 a month</th>
                  </tr>
                </thead>
                <tbody>
                  {runRows.map(([what, core, plus]) => (
                    <tr key={what}>
                      <th scope="row">{what}</th>
                      <td>{core}</td>
                      <td>{plus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="band" id="workshop">
          <div className="in">
            <div className="card ae-addon">
              <div>
                <p className="tag">Add-on · From $3,500</p>
                <h3>Team AI Workshop</h3>
                <p className="ae-lead">Get your whole team using AI next week.</p>
                <p>
                  A hands-on half day where every agent builds their own AI second brain and leaves with it working, plus
                  90 days of follow-up. For up to 25 people, with Signal-Edge Steps for each attendee.
                </p>
              </div>
              <Link className="btn" href="/#prep">
                Ask about a workshop <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="band ae-faq" id="faq">
          <div className="in">
            <div className="sec-head">
              <p className="eb">Questions</p>
              <h2 className="h2">The short answers.</h2>
            </div>
            <dl>
              {faq.map(([q, a]) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="band ae-close">
          <div className="in">
            <h2 className="h2">Not sure where to start?</h2>
            <p className="lede">Tell us a little about your brokerage and we&apos;ll come to the first session ready.</p>
            <div className="ctas">
              <Link className="btn p" href="/#prep">
                Book a working session <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
