import { useState } from "react";
import { Wifi, WifiOff, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AccountSyncProps {
  onConnect: () => void;
  isConnected: boolean;
}

const brokers = ["Exness", "IC Markets", "OctaFX", "FBS", "XM Global", "FXTM", "Pepperstone", "RoboForex"];

const AccountSync = ({ onConnect, isConnected }: AccountSyncProps) => {
  const [broker, setBroker] = useState("");
  const [accountId, setAccountId] = useState("");
  const [password, setPassword] = useState("");

  if (isConnected) {
    return (
      <div className="glass-card rounded-xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
              <Wifi className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">Account Connected</h3>
              <p className="text-[10px] text-muted-foreground">MT5 · Exness</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground">Last synced: 2m ago</span>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: "Account", value: "MT5-289401", icon: <CheckCircle2 className="w-3 h-3 text-primary" /> },
            { label: "Type", value: "Real", icon: <span className="w-2 h-2 rounded-full bg-primary" /> },
            { label: "Balance", value: "$10,200", icon: null },
            { label: "Health", value: "Good", icon: <CheckCircle2 className="w-3 h-3 text-primary" /> },
          ].map((item) => (
            <div key={item.label} className="bg-secondary/40 rounded-lg p-2.5 border border-border/30">
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">{item.label}</p>
              <div className="flex items-center gap-1">
                {item.icon}
                <span className="text-xs font-mono-data font-semibold text-foreground">{item.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-xl p-5 sm:p-6">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
          <WifiOff className="w-4.5 h-4.5 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Connect Your MT5 Account</h3>
          <p className="text-[11px] text-muted-foreground">Read-only access via investor password — your data stays safe.</p>
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Broker</Label>
          <Select value={broker} onValueChange={setBroker}>
            <SelectTrigger className="h-9 text-xs bg-secondary/40 border-border/50">
              <SelectValue placeholder="Select your broker" />
            </SelectTrigger>
            <SelectContent>
              {brokers.map((b) => (
                <SelectItem key={b} value={b} className="text-xs">{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Account ID</Label>
          <Input
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            placeholder="e.g. 289401"
            className="h-9 text-xs bg-secondary/40 border-border/50"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Investor Password</Label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Read-only investor password"
            className="h-9 text-xs bg-secondary/40 border-border/50"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-2 mb-4">
        <AlertCircle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <p className="text-[10px] text-muted-foreground">We use read-only access. No trades will be placed on your account.</p>
      </div>

      <Button
        onClick={onConnect}
        disabled={!broker || !accountId || !password}
        className="w-full h-10 text-sm font-semibold"
      >
        Connect Account
      </Button>
    </div>
  );
};

export default AccountSync;
