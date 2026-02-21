import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { timeframes, smcContextBadges } from "@/data/tradeRoomData";

interface Props {
  symbol: string;
  timeframe: string;
  onTimeframeChange: (tf: string) => void;
}

const ChartArea = ({ symbol, timeframe, onTimeframeChange }: Props) => {
  const tvSymbol = `BINANCE:${symbol}`;
  const tvUrl = `https://www.tradingview.com/widgetembed/?symbol=${tvSymbol}&interval=${timeframe === "1D" ? "D" : timeframe.replace("m", "").replace("H", "60")}&theme=dark&style=1&locale=en&toolbar_bg=%23000000&enable_publishing=false&hide_top_toolbar=false&hide_side_toolbar=false&allow_symbol_change=false&withdateranges=true`;

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <span className="text-sm font-bold text-foreground mr-2">{symbol}</span>
        <div className="flex gap-1">
          {timeframes.map((tf) => (
            <Button
              key={tf}
              variant={timeframe === tf ? "default" : "ghost"}
              size="sm"
              className="h-6 px-2 text-[10px]"
              onClick={() => onTimeframeChange(tf)}
            >
              {tf}
            </Button>
          ))}
        </div>
        <div className="ml-auto flex gap-1.5">
          {smcContextBadges.map((b) => (
            <Badge
              key={b.label}
              variant="secondary"
              className={`text-[10px] px-1.5 py-0 ${
                b.color === "bullish" ? "text-bullish" : b.color === "warning" ? "text-warning" : "text-neutral"
              }`}
            >
              {b.label}: {b.value}
            </Badge>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0">
        <iframe
          src={tvUrl}
          className="h-full w-full border-0"
          allowFullScreen
          title="TradingView Chart"
        />
      </div>
    </div>
  );
};

export default ChartArea;
