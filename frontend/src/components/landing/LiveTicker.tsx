import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useMarketTicker } from "@/hooks/useMarket";

export function LiveTicker() {
  const { tickers, loading } = useMarketTicker(5000);
  const [duplicatedTickers, setDuplicatedTickers] = useState<typeof tickers>([]);

  useEffect(() => {
    if (tickers.length > 0) {
      // Duplicate tickers for seamless scroll
      setDuplicatedTickers([...tickers, ...tickers, ...tickers]);
    }
  }, [tickers]);

  if (loading || tickers.length === 0) {
    return (
      <div className="bg-card/50 border-b border-border/50 py-2">
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          Loading market data...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card/50 border-b border-border/50 py-2 overflow-hidden">
      <motion.div
        className="flex gap-8 whitespace-nowrap"
        animate={{ x: ["0%", "-33.33%"] }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {duplicatedTickers.map((ticker, index) => (
          <div
            key={`${ticker.symbol}-${index}`}
            className="flex items-center gap-2 px-4"
          >
            <span className="font-semibold text-sm text-foreground">
              {ticker.symbol}
            </span>
            <span className="font-mono text-sm text-foreground">
              {ticker.price.toLocaleString(undefined, {
                minimumFractionDigits: ticker.price < 10 ? 4 : 2,
                maximumFractionDigits: ticker.price < 10 ? 4 : 2,
              })}
            </span>
            <span
              className={`flex items-center gap-0.5 text-xs font-medium ${
                ticker.change_percent >= 0 ? "text-green-500" : "text-red-500"
              }`}
            >
              {ticker.change_percent >= 0 ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {ticker.change_percent >= 0 ? "+" : ""}
              {ticker.change_percent.toFixed(2)}%
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
