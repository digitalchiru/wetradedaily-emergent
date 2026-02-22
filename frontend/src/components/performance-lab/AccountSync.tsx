import { useState } from "react";
import { Wifi, WifiOff, RefreshCw, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { MT5Account } from "@/data/performanceLabData";
import { supportedBrokers } from "@/data/performanceLabData";

interface AccountSyncProps {
  account: MT5Account | null;
  onConnect: (broker: string, accountId: string, password: string) => Promise<void>;
  onSync: () => Promise<void>;
  isConnecting?: boolean;
  isSyncing?: boolean;
}

const AccountSync = ({ account, onConnect, onSync, isConnecting, isSyncing }: AccountSyncProps) => {
  const [broker, setBroker] = useState("");
  const [accountId, setAccountId] = useState("");
  const [password, setPassword] = useState("");

  const handleConnect = async () => {
    await onConnect(broker, accountId, password);
  };

  const getTimeSinceSync = (lastSynced: string): string => {
    const diff = Date.now() - new Date(lastSynced).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    return `${hours}h ago`;
  };

  if (account?.is_connected) {
    return (
      <div className="glass-card rounded-xl p-4 sm:p-5" data-testid="account-connected-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
              <Wifi className="w-4.5 h-4.5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">Account Connected</h3>
              <p className="text-[10px] text-muted-foreground">MT5 · {account.broker}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground hidden sm:inline">
              Last synced: {getTimeSinceSync(account.last_synced)}
            </span>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8" 
              onClick={onSync}
              disabled={isSyncing}
              data-testid="sync-button"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="bg-secondary/40 rounded-lg p-2.5 border border-border/30">
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Account</p>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-primary" />
              <span className="text-xs font-mono font-semibold text-foreground">MT5-{account.account_id}</span>
            </div>
          </div>
          <div className="bg-secondary/40 rounded-lg p-2.5 border border-border/30">
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Type</p>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-xs font-semibold text-foreground">{account.account_type}</span>
            </div>
          </div>
          <div className="bg-secondary/40 rounded-lg p-2.5 border border-border/30">
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Balance</p>
            <span className="text-xs font-mono font-semibold text-foreground">
              ${account.balance.toLocaleString()}
            </span>
          </div>
          <div className="bg-secondary/40 rounded-lg p-2.5 border border-border/30">
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Health</p>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-primary" />
              <span className="text-xs font-semibold text-primary">{account.health}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-xl p-5 sm:p-6" data-testid="connect-account-form">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
          <WifiOff className="w-4.5 h-4.5 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Connect Your MT5 Account</h3>
          <p className="text-[11px] text-muted-foreground">
            Read-only access via investor password — your data stays safe.
          </p>
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Broker</Label>
          <Select value={broker} onValueChange={setBroker}>
            <SelectTrigger className="h-9 text-xs bg-secondary/40 border-border/50" data-testid="broker-select">
              <SelectValue placeholder="Select your broker" />
            </SelectTrigger>
            <SelectContent>
              {supportedBrokers.map((b) => (
                <SelectItem key={b.id} value={b.name} className="text-xs">
                  {b.name}
                </SelectItem>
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
            data-testid="account-id-input"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Investor Password
          </Label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Read-only investor password"
            className="h-9 text-xs bg-secondary/40 border-border/50"
            data-testid="password-input"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-2 mb-4">
        <AlertCircle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <p className="text-[10px] text-muted-foreground">
          We use read-only access. No trades will be placed on your account.
        </p>
      </div>

      <Button
        onClick={handleConnect}
        disabled={!broker || !accountId || !password || isConnecting}
        className="w-full h-10 text-sm font-semibold"
        data-testid="connect-button"
      >
        {isConnecting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Connecting...
          </>
        ) : (
          "Connect Account"
        )}
      </Button>
    </div>
  );
};

export default AccountSync;
