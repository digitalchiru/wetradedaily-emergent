import { Button } from "@/components/ui/button";
import { timeframes, smcContextBadges } from "@/data/tradeRoomData";

interface Props {
  symbol: string;
  timeframe: string;
  onTimeframeChange: (tf: string) => void;
}

const ChartArea = ({ symbol, timeframe, onTimeframeChange }: Props) => {
  const tvSymbol = `BINANCE:${symbol}`;
  const tvUrl = `https://www.tradingview.com/widgetembed/?symbol=${tvSymbol}&interval=${timeframe === "1D" ? "D" : timeframe.replace("m", "").replace("H", "60")}&theme=dark&style=1&locale=en&toolbar_bg=%23000000&enable_publishing=false&hide_top_toolbar=true&hide_side_toolbar=true&allow_symbol_change=false&withdateranges=false&hide_legend=true&save_image=false&studies=[]`;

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
            <span
              key={b.label}
              className={`text-[10px] px-2 py-0.5 rounded-md bg-secondary/40 border border-border/30 ${
                b.color === "bullish" ? "text-bullish" : b.color === "warning" ? "text-warning" : "text-muted-foreground"
              }`}
            >
              <span className="text-muted-foreground/70">{b.label}</span>{" "}
              <span className="font-medium">{b.value}</span>
            </span>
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
