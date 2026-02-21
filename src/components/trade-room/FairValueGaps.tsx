import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fvgData } from "@/data/tradeRoomData";

const FairValueGaps = () => {
  return (
    <Card className="glass-card">
      <CardHeader className="p-3 pb-0 flex-row items-center justify-between">
        <CardTitle className="text-xs font-semibold">Fair Value Gaps</CardTitle>
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{fvgData.length} Active</Badge>
      </CardHeader>
      <CardContent className="p-3 space-y-2">
        {fvgData.map((fvg, i) => {
          const isBearish = fvg.type === "Bearish";
          return (
            <div key={i} className="rounded-md bg-secondary/60 p-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <Badge
                  variant="outline"
                  className={`text-[10px] px-1.5 py-0 border-0 ${
                    isBearish ? "bg-bearish/20 text-bearish" : "bg-bullish/20 text-bullish"
                  }`}
                >
                  {fvg.type}
                </Badge>
                <span className="text-[10px] text-muted-foreground">Size: {fvg.size}%</span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-[10px]">
                <div>
                  <span className="text-muted-foreground">Top</span>
                  <p className="font-medium text-foreground">${fvg.top}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Mid</span>
                  <p className="font-medium text-foreground">${fvg.mid}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Bottom</span>
                  <p className="font-medium text-foreground">${fvg.bottom}</p>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-0.5">
                  <span className="text-muted-foreground">Filled</span>
                  <span className="text-foreground">{fvg.filled}%</span>
                </div>
                <div className="h-1 w-full rounded-full bg-background overflow-hidden">
                  <div
                    className={`h-full rounded-full ${isBearish ? "bg-bearish" : "bg-bullish"}`}
                    style={{ width: `${fvg.filled}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default FairValueGaps;
