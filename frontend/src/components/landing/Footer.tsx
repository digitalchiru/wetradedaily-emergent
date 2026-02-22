import { Link } from "react-router-dom";
import { AlertTriangle, Mail, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card/50 border-t border-border/50">
      {/* Risk Disclaimer Banner */}
      <div className="bg-yellow-500/10 border-b border-yellow-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-200/80">
              <strong className="text-yellow-500">Risk Disclosure:</strong> Trading in financial markets involves substantial risk of loss and is not suitable for all investors. Past performance does not guarantee future results. You should carefully consider whether trading is suitable for you in light of your circumstances, knowledge, and financial resources. Only trade with capital you can afford to lose. WeTradeDaily does not provide financial advice or execute trades on your behalf.
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">W</span>
              </div>
              <span className="font-bold text-lg text-foreground">WeTradeDaily</span>
            </Link>
            <p className="text-sm text-muted-foreground mb-4">
              Institutional-grade trading tools for serious traders.
            </p>
            <a 
              href="mailto:support@wetradedaily.com" 
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="w-4 h-4" />
              support@wetradedaily.com
            </a>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Product</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/trade-room" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Trade Room
                </Link>
              </li>
              <li>
                <Link to="/broker-xray" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Broker X-Ray
                </Link>
              </li>
              <li>
                <Link to="/strategy-wall" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Strategy Vault
                </Link>
              </li>
              <li>
                <Link to="/performance-lab" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Performance Lab
                </Link>
              </li>
              <li>
                <Link to="/learning-hub" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Learning Hub
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Risk Disclosure
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Refund Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  User License Agreement
                </a>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Connect</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <ExternalLink className="w-3 h-3" />
                  Discord Community
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <ExternalLink className="w-3 h-3" />
                  Twitter
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <ExternalLink className="w-3 h-3" />
                  YouTube
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <ExternalLink className="w-3 h-3" />
                  Telegram
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border/50">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground text-center md:text-left">
              © {new Date().getFullYear()} WeTradeDaily. All rights reserved. 
              WeTradeDaily is not a SEBI registered investment advisor. 
              All content is for educational purposes only.
            </p>
            <p className="text-xs text-muted-foreground">
              Made with ❤️ in India
            </p>
          </div>
          
          {/* Additional Disclaimer */}
          <p className="text-[10px] text-muted-foreground/60 text-center mt-6 max-w-4xl mx-auto">
            <strong>Disclaimer:</strong> This platform does not guarantee any profits or returns. All trading decisions are your own responsibility. 
            We do not provide buy/sell signals, investment advice, or manage funds. The algorithmic strategies provided are tools—
            past performance is not indicative of future results. Trading involves significant risk of financial loss.
          </p>
        </div>
      </div>
    </footer>
  );
}
