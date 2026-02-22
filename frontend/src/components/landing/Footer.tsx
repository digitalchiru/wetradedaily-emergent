import { Link } from "react-router-dom";

const columns = [
  {
    title: "Platform",
    links: [
      { label: "Trade Room", to: "/trade-room" },
      { label: "Broker X-Ray", to: "/broker-xray" },
      { label: "Strategy Vault", to: "/strategy-wall" },
      { label: "Performance Lab", to: "/performance-lab" },
      { label: "Learning Hub", to: "/learning-hub" },
    ],
  },
  {
    title: "Pricing",
    links: [
      { label: "1-Month Access", to: "#pricing" },
      { label: "3-Month Access", to: "#pricing" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", to: "#" },
      { label: "Privacy Policy", to: "#" },
      { label: "Risk Disclosure", to: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", to: "#" },
      { label: "FAQ", to: "#faq" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold text-sm text-foreground mb-4">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.to.startsWith("#") ? (
                      <a href={link.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-border/50">
          <p className="text-xs text-muted-foreground text-center max-w-3xl mx-auto">
            Trading involves risk. Past performance is not indicative of future results. WeTradeDaily provides tools and analytics — we do not provide financial advice, trading signals, or manage funds.
          </p>
        </div>
      </div>
    </footer>
  );
}
