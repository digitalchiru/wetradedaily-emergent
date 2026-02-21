import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3 } from "lucide-react";

const MarketStructure = () => {
  const biasScore = 4;
  const maxScore = 5;

  return (
    <Card className="glass-card">
      <CardHeader className="p-3 pb-0">
        <CardTitle className="text-xs font-semibold">Market Structure</CardTitle>
      </CardHeader>
      <CardContent className="p-3 space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-bullish" />
          <span className="text-xs font-medium text-bullish">Bullish</span>
        </div>
        <div>
          <span className="text-[10px] text-muted-foreground">Bias Score</span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-sm font-bold text-foreground">{biasScore}/{maxScore}</span>
            <div className="flex gap-1">
              {Array.from({ length: maxScore }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 w-2 rounded-full ${i < biasScore ? "bg-bullish" : "bg-secondary"}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-md bg-secondary/60 p-2">
          <p className="text-[10px] text-muted-foreground">
            BOS confirmed above <span className="text-bullish font-medium">$104,200</span> — bullish continuation expected
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default MarketStructure;
