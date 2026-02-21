import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">W</span>
            </div>
            <span className="font-bold text-lg text-foreground">WeTradeDaily</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">Features</a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">Pricing</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link to="/auth" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">Login</Link>
            <Link to="/trade-room">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 glow-green text-sm font-semibold px-5">
                Live Terminal
              </Button>
            </Link>
          </div>

          <button className="md:hidden text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-card border-t border-border/50 px-4 py-4 space-y-3">
          <a href="#features" className="block text-muted-foreground hover:text-foreground text-sm" onClick={() => setMobileOpen(false)}>Features</a>
          <a href="#pricing" className="block text-muted-foreground hover:text-foreground text-sm" onClick={() => setMobileOpen(false)}>Pricing</a>
          <Link to="/auth" className="block text-muted-foreground hover:text-foreground text-sm" onClick={() => setMobileOpen(false)}>Login</Link>
          <Link to="/trade-room" onClick={() => setMobileOpen(false)}>
            <Button className="w-full bg-primary text-primary-foreground text-sm font-semibold mt-2">Live Terminal</Button>
          </Link>
        </div>
      )}
    </nav>
  );
}
