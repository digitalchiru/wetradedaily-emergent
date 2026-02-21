import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Home, BarChart3, Search, Layers, FlaskConical, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { tickerData } from "@/data/tradeRoomData";

const navItems = [
  { label: "Trade Room", path: "/trade-room", icon: BarChart3 },
  { label: "Broker X-Ray", path: "/broker-xray", icon: Search },
  { label: "Strategy Wall", path: "/strategy-wall", icon: Layers },
  { label: "Performance Lab", path: "/performance-lab", icon: FlaskConical },
  { label: "Learning Hub", path: "/learning-hub", icon: GraduationCap },
];

const TickerBar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const items = [...tickerData, ...tickerData];

  return (
    <div className="flex items-center w-full border-b border-border/40 bg-card/60 backdrop-blur-sm shrink-0">
      {/* Hamburger */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 ml-1 text-muted-foreground hover:text-foreground">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[240px] bg-card border-border p-0">
          <SheetHeader className="p-4 border-b border-border">
            <SheetTitle className="flex items-center gap-2 text-sm">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-[10px]">W</span>
              </div>
              WeTradeDaily
            </SheetTitle>
          </SheetHeader>
          <nav className="p-2 space-y-0.5">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground transition-colors"
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </SheetContent>
      </Sheet>

      {/* Ticker scroll */}
      <div className="flex-1 overflow-hidden">
        <div className="flex animate-[ticker-scroll_30s_linear_infinite] w-max">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2 px-5 py-2 text-xs whitespace-nowrap">
              <span className="font-medium text-foreground">{item.symbol}</span>
              <span className="text-muted-foreground">${item.price}</span>
              <span className={item.change >= 0 ? "text-bullish" : "text-bearish"}>
                {item.change >= 0 ? "+" : ""}{item.change}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TickerBar;
