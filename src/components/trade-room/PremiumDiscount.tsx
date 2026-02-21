import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const PremiumDiscount = () => {
  return (
    <Card className="glass-card">
      <CardHeader className="p-3 pb-0 flex-row items-center justify-between">
        <CardTitle className="text-xs font-semibold">Premium / Discount</CardTitle>
        <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-0 bg-bearish/20 text-bearish">
          Premium Zone
        </Badge>
      </CardHeader>
      <CardContent className="p-3 space-y-2">
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div>
            <span className="text-muted-foreground">Swing High</span>
            <p className="text-xs font-medium text-foreground">$105,400</p>
          </div>
          <div>
            <span className="text-muted-foreground">Swing Low</span>
            <p className="text-xs font-medium text-foreground">$102,800</p>
          </div>
          <div>
            <span className="text-muted-foreground">Equilibrium</span>
            <p className="text-xs font-medium text-foreground">$104,100</p>
          </div>
          <div>
            <span className="text-muted-foreground">OTE Zone</span>
            <p className="text-xs font-medium text-foreground">$103,500 – $103,900</p>
          </div>
        </div>
        <div className="rounded-md bg-secondary/60 p-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-muted-foreground">Position</span>
            <span className="text-bearish font-medium">62% (Premium)</span>
          </div>
          <div className="h-2 w-full rounded-full bg-background mt-1.5 overflow-hidden relative">
            <div className="absolute inset-0 flex">
              <div className="h-full bg-bullish/30 w-1/2" />
              <div className="h-full bg-bearish/30 w-1/2" />
            </div>
            <div
              className="absolute top-0 h-full w-0.5 bg-foreground"
              style={{ left: "62%" }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
            <span>Discount</span>
            <span>Eq</span>
            <span>Premium</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PremiumDiscount;
