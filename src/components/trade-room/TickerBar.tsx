import { tickerData } from "@/data/tradeRoomData";

const TickerBar = () => {
  const items = [...tickerData, ...tickerData];

  return (
    <div className="w-full overflow-hidden border-b border-border bg-card/60 backdrop-blur-sm">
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
  );
};

export default TickerBar;
