import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Lock, CheckCircle2, Upload, Clock } from "lucide-react";

const brokers = ["Exness", "IC Markets", "FP Markets", "Pepperstone", "XM", "FXTM", "OctaFX", "Zerodha", "Other"];

interface RequestAccessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  algoName: string;
}

export const RequestAccessModal = ({ open, onOpenChange, algoName }: RequestAccessModalProps) => {
  const [submitted, setSubmitted] = useState(false);
  const [broker, setBroker] = useState("");
  const [accountId, setAccountId] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const canSubmit = broker && accountId.trim().length > 3 && confirmed;

  const handleSubmit = () => {
    if (!canSubmit) return;
    setSubmitted(true);
  };

  const handleClose = (val: boolean) => {
    if (!val) {
      setSubmitted(false);
      setBroker("");
      setAccountId("");
      setConfirmed(false);
    }
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md bg-card border-border rounded-2xl p-0 overflow-hidden gap-0">
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        {submitted ? (
          <div className="flex flex-col items-center py-10 px-6 gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gain/10 border border-gain/20 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-gain" />
            </div>
            <div>
              <DialogTitle className="text-xl mb-2">Request Submitted</DialogTitle>
              <p className="text-sm text-muted-foreground max-w-xs">
                Your access request for <strong className="text-foreground">{algoName}</strong> is under review.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl px-4 py-2.5 border border-border/50">
              <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
              IB verification completes within 24 hours.
            </div>
            <Button variant="outline" onClick={() => handleClose(false)} className="mt-1 touch-target">Close</Button>
          </div>
        ) : (
          <div className="p-5 sm:p-6">
            <DialogHeader className="mb-5">
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4 text-primary" />
                </div>
                <DialogTitle className="text-lg">Request Access</DialogTitle>
              </div>
              <DialogDescription className="text-sm text-muted-foreground">
                Submit your IB-verified MT5 account to access <strong className="text-foreground">{algoName}</strong>.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="broker" className="text-xs font-medium">Broker Name</Label>
                <Select value={broker} onValueChange={setBroker}>
                  <SelectTrigger id="broker" className="h-10 rounded-xl bg-input border-border/60">
                    <SelectValue placeholder="Select your broker" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {brokers.map((b) => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="mt5id" className="text-xs font-medium">MT5 Account ID</Label>
                <Input id="mt5id" placeholder="e.g. 51234567" value={accountId} onChange={(e) => setAccountId(e.target.value)} className="font-mono h-10 rounded-xl bg-input border-border/60" />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Screenshot <span className="text-muted-foreground font-normal">(Optional)</span></Label>
                <div className="border border-dashed border-border/60 rounded-xl p-5 text-center cursor-pointer hover:border-primary/40 transition-all duration-200">
                  <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">Upload broker account screenshot for faster verification</p>
                  <p className="text-[10px] text-muted-foreground/60 mt-1">PNG, JPG up to 5MB</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-muted/40 rounded-xl p-3.5 border border-border/40">
                <Checkbox id="confirm" checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} className="mt-0.5 shrink-0" />
                <Label htmlFor="confirm" className="text-xs text-muted-foreground leading-relaxed cursor-pointer">
                  I confirm this MT5 account is registered under your IB partnership and I agree to the 15-day account-bound license terms.
                </Label>
              </div>

              <Button onClick={handleSubmit} disabled={!canSubmit} className="w-full h-11 rounded-xl text-sm font-medium shadow-[0_0_20px_hsl(145_100%_39%/0.2)] disabled:shadow-none touch-target">
                Submit Access Request
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
