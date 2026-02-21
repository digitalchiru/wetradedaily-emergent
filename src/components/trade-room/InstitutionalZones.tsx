import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const InstitutionalZones = () => {
  return (
    <Card className="glass-card">
      <CardHeader className="p-3 pb-0">
        <CardTitle className="text-xs font-semibold">Institutional Zones</CardTitle>
      </CardHeader>
      <CardContent className="p-3 space-y-2">
        <div className="rounded-md bg-secondary/60 p-2">
          <div className="flex items-center gap-1.5 mb-1">
            <div className="h-2 w-2 rounded-full bg-bullish" />
            <span className="text-[10px] font-medium text-bullish">Bullish OB Detected</span>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Order block at <span className="text-foreground font-medium">$103,400 – $103,650</span>
          </p>
        </div>
        <div className="rounded-md bg-secondary/60 p-2">
          <div className="flex items-center gap-1.5 mb-1">
            <div className="h-2 w-2 rounded-full bg-bearish" />
            <span className="text-[10px] font-medium text-bearish">Bearish OB Detected</span>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Order block at <span className="text-foreground font-medium">$105,800 – $106,100</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default InstitutionalZones;
