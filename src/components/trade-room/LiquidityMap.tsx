import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { liquidityLevels } from "@/data/tradeRoomData";

const statusColor = {
  untested: "bg-bullish",
  tested: "bg-warning",
  swept: "bg-bearish",
};

const LiquidityMap = () => {
  return (
    <Card className="glass-card">
      <CardHeader className="p-3 pb-0">
        <CardTitle className="text-xs font-semibold">Liquidity Map</CardTitle>
      </CardHeader>
      <CardContent className="p-3 space-y-2">
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded-md bg-secondary/60 p-2">
            <span className="text-muted-foreground">Nearest Above</span>
            <p className="text-xs font-medium text-foreground mt-0.5">$105,200 <span className="text-bullish">EQH</span></p>
            <p className="text-muted-foreground">+0.65%</p>
          </div>
          <div className="rounded-md bg-secondary/60 p-2">
            <span className="text-muted-foreground">Nearest Below</span>
            <p className="text-xs font-medium text-foreground mt-0.5">$103,900 <span className="text-bearish">EQL</span></p>
            <p className="text-muted-foreground">-0.59%</p>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-border/50">
              <TableHead className="h-7 text-[10px] px-2">Level</TableHead>
              <TableHead className="h-7 text-[10px] px-2">Price</TableHead>
              <TableHead className="h-7 text-[10px] px-2">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {liquidityLevels.map((l) => (
              <TableRow key={l.level} className="border-border/30">
                <TableCell className="text-[10px] py-1.5 px-2 font-medium">{l.level}</TableCell>
                <TableCell className="text-[10px] py-1.5 px-2">${l.price}</TableCell>
                <TableCell className="text-[10px] py-1.5 px-2">
                  <div className="flex items-center gap-1.5">
                    <div className={`h-1.5 w-1.5 rounded-full ${statusColor[l.status]}`} />
                    <span className="capitalize">{l.status}</span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default LiquidityMap;
