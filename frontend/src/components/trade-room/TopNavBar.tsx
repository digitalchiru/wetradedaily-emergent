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

const navItems = [
  { label: "Trade Room", path: "/trade-room", icon: BarChart3 },
  { label: "Broker X-Ray", path: "/broker-xray", icon: Search },
  { label: "Strategy Wall", path: "/strategy-wall", icon: Layers },
  { label: "Performance Lab", path: "/performance-lab", icon: FlaskConical },
  { label: "Learning Hub", path: "/learning-hub", icon: GraduationCap },
];

const TopNavBar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex items-center bg-background/90 backdrop-blur-md px-2 h-10 shrink-0 shadow-[0_1px_3px_0_hsl(0_0%_0%/0.2)]">
      {/* Hamburger menu */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground">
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

      {/* Compact nav pills */}
      <div className="flex items-center gap-0.5 ml-1.5 overflow-x-auto no-scrollbar">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all ${
                isActive
                  ? "bg-primary/15 text-primary shadow-[0_0_8px_hsl(145_100%_39%/0.15)]"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
            >
              <item.icon className="h-3 w-3" />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Logo */}
      <div className="ml-auto shrink-0">
        <Link to="/" className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-[9px]">W</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default TopNavBar;
