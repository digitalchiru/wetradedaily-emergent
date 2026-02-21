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
    <div className="flex items-center border-b border-border bg-card/80 backdrop-blur-sm px-2 h-11 shrink-0">
      {/* Hamburger menu */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[260px] bg-card p-0">
          <SheetHeader className="p-4 border-b border-border">
            <SheetTitle className="flex items-center gap-2 text-base">
              <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs">W</span>
              </div>
              WeTradeDaily
            </SheetTitle>
          </SheetHeader>
          <nav className="p-3 space-y-1">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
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
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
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

      {/* Desktop nav tabs */}
      <div className="flex items-center gap-1 ml-2 overflow-x-auto no-scrollbar">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Logo right side */}
      <div className="ml-auto flex items-center gap-2 shrink-0">
        <Link to="/" className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-[10px]">W</span>
          </div>
          <span className="hidden sm:inline text-xs font-semibold text-foreground">WeTradeDaily</span>
        </Link>
      </div>
    </div>
  );
};

export default TopNavBar;
