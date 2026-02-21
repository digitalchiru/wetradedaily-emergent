import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { watchlistData, type WatchlistItem } from "@/data/tradeRoomData";

interface Props {
  selected: string;
  onSelect: (symbol: string) => void;
}

const WatchlistSidebar = ({ selected, onSelect }: Props) => {
  const [search, setSearch] = useState("");

  const filtered = watchlistData.filter((item) =>
    item.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col border-r border-border bg-card/40">
      <div className="border-b border-border p-3">
        <h2 className="mb-2 text-sm font-semibold text-foreground">Watchlist</h2>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search pairs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs bg-background/50"
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {filtered.map((item) => (
            <WatchlistCard
              key={item.symbol}
              item={item}
              isSelected={selected === item.symbol}
              onClick={() => onSelect(item.symbol)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

const WatchlistCard = ({
  item,
  isSelected,
  onClick,
}: {
  item: WatchlistItem;
  isSelected: boolean;
  onClick: () => void;
}) => {
  const isBullish = item.trend === "Bullish";
  const barColor = isBullish ? "bg-bullish" : item.trend === "Bearish" ? "bg-bearish" : "bg-neutral";

  return (
    <button
      onClick={onClick}
      className={`w-full rounded-lg p-2.5 text-left transition-colors ${
        isSelected ? "bg-secondary border border-primary/30" : "hover:bg-secondary/60"
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-foreground">{item.symbol}</span>
        <span className={`text-xs font-medium ${item.change >= 0 ? "text-bullish" : "text-bearish"}`}>
          {item.change >= 0 ? "+" : ""}{item.change}%
        </span>
      </div>
      <div className="flex items-center justify-between text-[10px] mb-1">
        <span className={isBullish ? "text-bullish" : "text-bearish"}>
          {item.trend} · {item.trendScore}%
        </span>
        <span className="text-muted-foreground">
          Liq: {item.liquidity}% · {item.liquidityStrength}
        </span>
      </div>
      <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${item.trendScore}%` }} />
      </div>
    </button>
  );
};

export default WatchlistSidebar;
