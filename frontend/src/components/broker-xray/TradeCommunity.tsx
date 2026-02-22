import { useState, useEffect } from "react";
import { ThumbsUp, TrendingUp, Flame, Award, ArrowBigUp, RefreshCw, MessageCircle } from "lucide-react";
import brokerXrayService, { CommunityPost, CommunityFeedResponse } from "@/services/brokerXray";

const TradeCommunity = () => {
  const [feed, setFeed] = useState<CommunityFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const data = await brokerXrayService.getCommunityFeed();
        setFeed(data);
      } catch (err) {
        console.error("Failed to fetch community feed:", err);
        setError("Failed to load community feed");
        // Use fallback data
        setFeed({
          posts: [
            {
              id: "post-1",
              author: "WeTradeDaily",
              avatar: "WD",
              title: "BTC Long Setup - Liquidity Sweep Complete",
              description: "Liquidity swept at 98.5K, now looking for OB rejection entry at 99.2K. Targeting 102K with stops below sweep.",
              symbol: "BTCUSD",
              direction: "LONG",
              likes: 156,
              upvotes: 34,
              created_at: new Date().toISOString(),
              is_official: true,
              is_pinned: true
            },
            {
              id: "post-2",
              author: "SMC_Trader",
              avatar: "ST",
              title: "EURUSD FVG Fill Analysis",
              description: "H4 FVG at 1.0842 filled perfectly. Entered long, targeting 1.0890. Risk:Reward 1:3",
              symbol: "EURUSD",
              direction: "LONG",
              likes: 89,
              upvotes: 18,
              created_at: new Date().toISOString(),
              is_official: false,
              is_pinned: false
            },
            {
              id: "post-3",
              author: "NiftyPro",
              avatar: "NP",
              title: "BankNifty CE Scalp - Expiry Day Play",
              description: "Support retest at 51200, buying CE for quick scalp. Target 150 points.",
              symbol: "BANKNIFTY",
              direction: "LONG",
              likes: 234,
              upvotes: 52,
              created_at: new Date().toISOString(),
              is_official: false,
              is_pinned: false
            },
            {
              id: "post-4",
              author: "GoldTrader",
              avatar: "GT",
              title: "XAUUSD Supply Zone Short",
              description: "H4 supply zone rejection + bearish divergence. Shorting from 2645, TP at 2620.",
              symbol: "XAUUSD",
              direction: "SHORT",
              likes: 112,
              upvotes: 27,
              created_at: new Date().toISOString(),
              is_official: false,
              is_pinned: false
            }
          ],
          trending_setups: ["OB + Liquidity Sweep", "FVG Fill", "Supply/Demand Flip", "BOS Confirmation"],
          trending_brokers: ["IC Markets", "Exness", "Zerodha"],
          top_performers: ["BTC Long 1:5 RR", "XAUUSD Breakout", "NIFTY CE Scalp"]
        });
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, []);

  const handleLike = async (postId: string) => {
    try {
      await brokerXrayService.likePost(postId);
      // Optimistically update UI
      if (feed) {
        setFeed({
          ...feed,
          posts: feed.posts.map(p => 
            p.id === postId ? { ...p, likes: p.likes + 1 } : p
          )
        });
      }
    } catch (err) {
      console.error("Failed to like post:", err);
    }
  };

  const handleUpvote = async (postId: string) => {
    try {
      await brokerXrayService.upvotePost(postId);
      if (feed) {
        setFeed({
          ...feed,
          posts: feed.posts.map(p => 
            p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p
          )
        });
      }
    } catch (err) {
      console.error("Failed to upvote post:", err);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] animate-fade-in">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading community feed...</p>
        </div>
      </div>
    );
  }

  if (!feed) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-muted-foreground">Failed to load community feed</p>
      </div>
    );
  }

  const trending = [
    { label: "Top Performing", items: feed.top_performers },
    { label: "Most Discussed Brokers", items: feed.trending_brokers },
    { label: "Highest Win Rate Setups", items: feed.trending_setups.slice(0, 3) },
  ];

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
      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3 pr-0 lg:pr-1 pb-24 lg:pb-4">
        {/* Pinned Official Post */}
        {feed.posts.filter(p => p.is_pinned).map(post => (
          <div key={post.id} className="glass-card p-3 md:p-4 border-primary/20" data-testid={`community-post-${post.id}`}>
            <div className="flex items-center gap-2 mb-1.5">
              <Award className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">Official WeTradeDaily Update</span>
            </div>
            <h4 className="text-sm font-bold text-foreground mb-1">{post.title}</h4>
            <p className="text-xs md:text-sm text-muted-foreground">{post.description}</p>
            <div className="flex items-center justify-between mt-2.5">
              <p className="text-[10px] text-muted-foreground">{formatTimeAgo(post.created_at)}</p>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleLike(post.id)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                  data-testid={`like-btn-${post.id}`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" /> {post.likes}
                </button>
                <button 
                  onClick={() => handleUpvote(post.id)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                  data-testid={`upvote-btn-${post.id}`}
                >
                  <ArrowBigUp className="w-3.5 h-3.5" /> {post.upvotes}
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Regular Posts */}
        {feed.posts.filter(p => !p.is_pinned).map((post) => (
          <div key={post.id} className="glass-card-hover p-3 md:p-4 group" data-testid={`community-post-${post.id}`}>
            <div className="flex items-center gap-2.5 md:gap-3 mb-2.5">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                post.is_official ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
              }`}>
                {post.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground">{post.author}</p>
                <p className="text-[10px] text-muted-foreground">{formatTimeAgo(post.created_at)}</p>
              </div>
              {post.direction && (
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                  post.direction === "LONG" 
                    ? "bg-primary/15 text-primary" 
                    : "bg-destructive/15 text-destructive"
                }`}>
                  {post.direction}
                </span>
              )}
            </div>

            <h4 className="text-sm md:text-base font-bold text-foreground mb-1">{post.title}</h4>
            <p className="text-xs md:text-sm text-muted-foreground mb-2.5">{post.description}</p>

            {post.symbol && (
              <div className="mb-2.5">
                <span className="px-2 py-1 rounded-lg bg-secondary/60 text-[10px] font-semibold text-foreground">
                  {post.symbol}
                </span>
              </div>
            )}

            {/* Chart placeholder */}
            <div className="h-32 md:h-40 bg-secondary/50 rounded-lg mb-2.5 flex items-center justify-center border border-border/50">
              <div className="text-center">
                <TrendingUp className={`w-6 h-6 md:w-8 md:h-8 mx-auto mb-1 ${
                  post.direction === "LONG" ? "text-primary/30" : "text-destructive/30"
                }`} />
                <p className="text-[10px] md:text-xs text-muted-foreground">Chart Snapshot</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-muted-foreground">
              <button 
                onClick={() => handleLike(post.id)}
                className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors"
                data-testid={`like-btn-${post.id}`}
              >
                <ThumbsUp className="w-3.5 h-3.5" /> {post.likes}
              </button>
              <button 
                onClick={() => handleUpvote(post.id)}
                className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors"
                data-testid={`upvote-btn-${post.id}`}
              >
                <ArrowBigUp className="w-3.5 h-3.5" /> {post.upvotes}
              </button>
              <button className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors ml-auto">
                <MessageCircle className="w-3.5 h-3.5" /> Reply
              </button>
            </div>
          </div>
        ))}

        {/* Coming Soon Notice */}
        <div className="glass-card p-4 text-center border-dashed border-2 border-border/50">
          <MessageCircle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm font-semibold text-muted-foreground">Share Your Trades</p>
          <p className="text-xs text-muted-foreground mt-1">Post your setups and analysis — coming soon!</p>
        </div>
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

        {/* Join Community Card */}
        <div className="glass-card p-4 border-primary/20">
          <h3 className="font-semibold text-foreground text-sm mb-2">Join the Community</h3>
          <p className="text-xs text-muted-foreground mb-3">Connect with thousands of traders sharing setups and analysis.</p>
          <button className="w-full py-2 rounded-lg bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors">
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default TradeCommunity;
