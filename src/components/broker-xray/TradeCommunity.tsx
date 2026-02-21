import { ThumbsUp, TrendingUp, Flame, Award, ArrowBigUp } from "lucide-react";

const posts = [
  {
    id: 1, avatar: "WD", title: "BTC Long Setup",
    description: "Liquidity Sweep + OB Rejection",
    likes: 126, upvotes: 24, time: "2h ago",
  },
  {
    id: 2, avatar: "WD", title: "EURUSD Scalp Entry",
    description: "FVG fill at 1.0842, targeting 1.0860",
    likes: 89, upvotes: 15, time: "4h ago",
  },
  {
    id: 3, avatar: "WD", title: "BankNifty Options Play",
    description: "CE Buy at support retest, expiry day scalp",
    likes: 204, upvotes: 41, time: "6h ago",
  },
  {
    id: 4, avatar: "WD", title: "GBPJPY Short from Supply",
    description: "H4 supply zone + divergence",
    likes: 67, upvotes: 9, time: "8h ago",
  },
];

const trending = [
  { label: "Top Performing", items: ["BTC Long 1:5 RR", "XAUUSD Breakout", "NIFTY CE Scalp"] },
  { label: "Most Discussed Brokers", items: ["IC Markets", "Exness", "Zerodha"] },
  { label: "Highest Win Rate Setups", items: ["OB + Liquidity Sweep", "FVG + Displacement", "Supply/Demand Flip"] },
];

const TradeCommunity = () => {
  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-5 h-auto lg:h-[calc(100vh-120px)] animate-fade-in">
      {/* Trending - mobile horizontal scroll */}
      <div className="lg:hidden">
        <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-2">
          {trending.map((section) => (
            <div key={section.label} className="glass-card p-3 min-w-[200px] shrink-0">
              <div className="flex items-center gap-1.5 mb-2">
                <Flame className="w-3.5 h-3.5 text-chart-yellow" />
                <h3 className="font-semibold text-foreground text-[10px] uppercase tracking-wider">{section.label}</h3>
              </div>
              <div className="space-y-1.5">
                {section.items.map((item, i) => (
                  <div key={item} className="flex items-center gap-2 text-xs">
                    <span className="text-[9px] font-bold text-muted-foreground w-3">{i + 1}</span>
                    <span className="text-foreground/80">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Feed */}
      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3 pr-0 lg:pr-1">
        {/* Pinned */}
        <div className="glass-card p-3 md:p-4 border-primary/20">
          <div className="flex items-center gap-2 mb-1.5">
            <Award className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">Official WeTradeDaily Update</span>
          </div>
          <p className="text-xs md:text-sm text-foreground">
            🚨 Spread Alert: IC Markets EURUSD spread widened to 2.1 pips during NFP. Average normalized within 3 minutes.
          </p>
          <p className="text-[10px] text-muted-foreground mt-1.5">15 min ago</p>
        </div>

        {/* Posts */}
        {posts.map((post) => (
          <div key={post.id} className="glass-card-hover p-3 md:p-4 group">
            <div className="flex items-center gap-2.5 md:gap-3 mb-2.5">
              <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">
                {post.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground">Official WeTradeDaily</p>
                <p className="text-[10px] text-muted-foreground">{post.time}</p>
              </div>
            </div>

            <h4 className="text-sm md:text-base font-bold text-foreground mb-1">{post.title}</h4>
            <p className="text-xs md:text-sm text-muted-foreground mb-2.5">{post.description}</p>

            {/* Chart placeholder */}
            <div className="h-32 md:h-40 bg-secondary/50 rounded-lg mb-2.5 flex items-center justify-center border border-border/50">
              <div className="text-center">
                <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-primary/30 mx-auto mb-1" />
                <p className="text-[10px] md:text-xs text-muted-foreground">Chart Snapshot</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-muted-foreground">
              <button className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors">
                <ThumbsUp className="w-3.5 h-3.5" /> {post.likes}
              </button>
              <button className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors">
                <ArrowBigUp className="w-3.5 h-3.5" /> {post.upvotes}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Right Panel - Trending (desktop only) */}
      <div className="hidden lg:block w-72 shrink-0 space-y-4">
        {trending.map((section) => (
          <div key={section.label} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-4 h-4 text-chart-yellow" />
              <h3 className="font-semibold text-foreground text-xs uppercase tracking-wider">{section.label}</h3>
            </div>
            <div className="space-y-2">
              {section.items.map((item, i) => (
                <div key={item} className="flex items-center gap-2.5 text-sm">
                  <span className="text-[10px] font-bold text-muted-foreground w-4">{i + 1}</span>
                  <span className="text-foreground/80 hover:text-primary cursor-pointer transition-colors">{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TradeCommunity;
