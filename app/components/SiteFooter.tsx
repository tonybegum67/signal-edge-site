import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { site } from "@/lib/site";

const products: { name: string; href?: string }[] = [
  { name: "Agent Edge", href: "/agent-edge" },
  { name: "TitleEdge" },
  { name: "TourCoach" },
];

export function SiteFooter() {
  return (
    <footer>
      <div className="in">
        <div className="foot-top">
          <div>
            <Wordmark />
            <p className="tagline">{site.description}</p>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link href="/#how">How we work</Link></li>
              <li><Link href="/#industries">Industries</Link></li>
              <li><Link href="/#results">Results</Link></li>
              <li><Link href="/#prep">Talk to us</Link></li>
            </ul>
          </div>
          <div>
            <h4>Learn</h4>
            <ul>
              <li><Link href="/#steps">Signal-Edge Steps</Link></li>
              <li><Link href="/#newsletter">{site.newsletterName}</Link></li>
              <li><Link href="/sign-in">Member sign-in</Link></li>
            </ul>
          </div>
          <div>
            <h4>Products</h4>
            <ul>
              {products.map((p) => (
                <li className="prod" key={p.name}>
                  {p.href ? <Link href={p.href}>{p.name}</Link> : p.name}
                  <small>by Signal-Edge AI</small>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="foot-bot">
          <span>© {new Date().getFullYear()} Signal-Edge AI</span>
          <span>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
