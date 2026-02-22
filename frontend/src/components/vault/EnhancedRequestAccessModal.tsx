import { useState, useRef } from "react";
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
import { Lock, CheckCircle2, Upload, Clock, User, Mail, Send, Wallet, Image, AlertCircle, Sparkles } from "lucide-react";
import { strategyVaultService, AccountType } from "@/services/strategyVault";
import { cn } from "@/lib/utils";

const BROKERS = [
  "FundingPips",
  "FTMO", 
  "IC Markets",
  "Exness",
  "XM",
  "Pepperstone",
  "FP Markets",
  "OctaFX",
  "Other"
];

const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: "demo", label: "Demo Account" },
  { value: "live", label: "Live Account" },
  { value: "funded", label: "Funded Account" },
];

interface EnhancedRequestAccessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  strategyId: string;
  strategyName: string;
}

export const EnhancedRequestAccessModal = ({ 
  open, 
  onOpenChange, 
  strategyId,
  strategyName 
}: EnhancedRequestAccessModalProps) => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [telegramId, setTelegramId] = useState("");
  const [broker, setBroker] = useState("");
  const [otherBroker, setOtherBroker] = useState("");
  const [accountType, setAccountType] = useState<AccountType | "">("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountSize, setAccountSize] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const effectiveBroker = broker === "Other" ? otherBroker : broker;
  
  const canSubmit = 
    fullName.trim().length >= 2 &&
    email.includes("@") &&
    effectiveBroker.trim().length > 0 &&
    accountType &&
    accountNumber.trim().length >= 4 &&
    accountSize.trim().length > 0 &&
    confirmed &&
    !loading;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        return;
      }
      setScreenshotFile(file);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit || !accountType) return;
    
    setLoading(true);
    setError(null);

    try {
      // In production, upload screenshot first and get URL
      const screenshotUrl = screenshotFile ? `demo_screenshot_${Date.now()}.png` : undefined;

      await strategyVaultService.submitAccessRequest({
        strategy_id: strategyId,
        full_name: fullName,
        email,
        telegram_id: telegramId || undefined,
        broker: effectiveBroker,
        account_type: accountType,
        account_number: accountNumber,
        account_size: accountSize,
        screenshot_url: screenshotUrl,
        confirmed,
      });

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = (val: boolean) => {
    if (!val) {
      // Reset form
      setSubmitted(false);
      setFullName("");
      setEmail("");
      setTelegramId("");
      setBroker("");
      setOtherBroker("");
      setAccountType("");
      setAccountNumber("");
      setAccountSize("");
      setScreenshotFile(null);
      setConfirmed(false);
      setError(null);
    }
    onOpenChange(val);
  };

  const inputClass = "h-11 rounded-xl bg-input border-border/60 focus:border-primary/50 focus:ring-1 focus:ring-primary/20";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-lg bg-card border-border rounded-2xl p-0 overflow-hidden gap-0 max-h-[90vh] overflow-y-auto">
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        {submitted ? (
          /* Success State */
          <div className="flex flex-col items-center py-10 px-6 gap-5 text-center relative">
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" />
            </div>
            
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center animate-fade-in">
                <CheckCircle2 className="w-10 h-10 text-primary" />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center animate-bounce">
                <Sparkles className="w-3 h-3 text-primary-foreground" />
              </div>
            </div>
            
            <div className="relative z-10">
              <DialogTitle className="text-2xl mb-3 font-bold">Request Submitted Successfully</DialogTitle>
              <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
                Your access request for <strong className="text-primary">{strategyName}</strong> is under review.
              </p>
            </div>
            
            <div className="flex items-center gap-3 text-sm bg-secondary/50 rounded-xl px-5 py-4 border border-border/50 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground">Verification in Progress</p>
                <p className="text-xs text-muted-foreground">Our team will verify your account within 24 hours.</p>
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground max-w-xs relative z-10">
              If approved, your strategy license will appear in <strong className="text-foreground">"My Licenses"</strong> section.
            </p>
            
            <Button 
              onClick={() => handleClose(false)} 
              className="mt-2 px-8 shadow-[0_0_20px_hsl(145_100%_39%/0.2)] touch-target"
            >
              Close
            </Button>
          </div>
        ) : (
          /* Form State */
          <div className="p-5 sm:p-6">
            <DialogHeader className="mb-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-lg">Request Access</DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Submit your details to access <strong className="text-foreground">{strategyName}</strong>
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {error && (
              <div className="mb-4 flex items-start gap-2 bg-destructive/10 border border-destructive/30 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                <p className="text-xs text-destructive">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              {/* Personal Info Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-xs font-medium flex items-center gap-1.5">
                    <User className="w-3 h-3 text-muted-foreground" /> Full Name
                  </Label>
                  <Input 
                    id="fullName" 
                    placeholder="John Doe" 
                    value={fullName} 
                    onChange={(e) => setFullName(e.target.value)} 
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-medium flex items-center gap-1.5">
                    <Mail className="w-3 h-3 text-muted-foreground" /> Email
                  </Label>
                  <Input 
                    id="email" 
                    type="email"
                    placeholder="john@example.com" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Telegram */}
              <div className="space-y-1.5">
                <Label htmlFor="telegram" className="text-xs font-medium flex items-center gap-1.5">
                  <Send className="w-3 h-3 text-muted-foreground" /> Telegram ID <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <Input 
                  id="telegram" 
                  placeholder="@yourusername" 
                  value={telegramId} 
                  onChange={(e) => setTelegramId(e.target.value)} 
                  className={inputClass}
                />
              </div>

              {/* Broker Selection */}
              <div className="space-y-1.5">
                <Label htmlFor="broker" className="text-xs font-medium">Select Broker</Label>
                <Select value={broker} onValueChange={setBroker}>
                  <SelectTrigger id="broker" className={inputClass}>
                    <SelectValue placeholder="Choose your broker" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {BROKERS.map((b) => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Other Broker Input */}
              {broker === "Other" && (
                <div className="space-y-1.5 animate-fade-in">
                  <Label htmlFor="otherBroker" className="text-xs font-medium">Broker Name</Label>
                  <Input 
                    id="otherBroker" 
                    placeholder="Enter broker name" 
                    value={otherBroker} 
                    onChange={(e) => setOtherBroker(e.target.value)} 
                    className={inputClass}
                  />
                </div>
              )}

              {/* Account Type & Size Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="accountType" className="text-xs font-medium">Account Type</Label>
                  <Select value={accountType} onValueChange={(v) => setAccountType(v as AccountType)}>
                    <SelectTrigger id="accountType" className={inputClass}>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {ACCOUNT_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="accountSize" className="text-xs font-medium flex items-center gap-1.5">
                    <Wallet className="w-3 h-3 text-muted-foreground" /> Account Size
                  </Label>
                  <Input 
                    id="accountSize" 
                    placeholder="e.g. $10,000 or ₹50,000" 
                    value={accountSize} 
                    onChange={(e) => setAccountSize(e.target.value)} 
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Account Number */}
              <div className="space-y-1.5">
                <Label htmlFor="accountNumber" className="text-xs font-medium">MT5/MT4 Account Number</Label>
                <Input 
                  id="accountNumber" 
                  placeholder="e.g. 51234567" 
                  value={accountNumber} 
                  onChange={(e) => setAccountNumber(e.target.value)} 
                  className={cn(inputClass, "font-mono")}
                />
              </div>

              {/* Screenshot Upload */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <Image className="w-3 h-3 text-muted-foreground" /> Account Screenshot <span className="text-muted-foreground font-normal">(Optional)</span>
                </Label>
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200",
                    screenshotFile 
                      ? "border-primary/40 bg-primary/5" 
                      : "border-border/60 hover:border-primary/40 hover:bg-primary/5"
                  )}
                >
                  {screenshotFile ? (
                    <div className="flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      <span className="text-xs text-primary font-medium">{screenshotFile.name}</span>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1.5" />
                      <p className="text-xs text-muted-foreground">Upload account dashboard screenshot</p>
                      <p className="text-[10px] text-muted-foreground/60 mt-0.5">PNG, JPG up to 5MB</p>
                    </>
                  )}
                </div>
              </div>

              {/* Confirmation Checkbox */}
              <div className="flex items-start gap-3 bg-secondary/50 rounded-xl p-4 border border-border/40">
                <Checkbox 
                  id="confirm" 
                  checked={confirmed} 
                  onCheckedChange={(v) => setConfirmed(v === true)} 
                  className="mt-0.5 shrink-0 data-[state=checked]:bg-primary data-[state=checked]:border-primary" 
                />
                <Label htmlFor="confirm" className="text-xs text-muted-foreground leading-relaxed cursor-pointer">
                  I confirm this account is <strong className="text-foreground">owned and operated by me</strong> and I agree to the 15-day account-bound license terms.
                </Label>
              </div>

              {/* Submit Button */}
              <Button 
                onClick={handleSubmit} 
                disabled={!canSubmit} 
                className="w-full h-12 rounded-xl text-sm font-semibold shadow-[0_0_20px_hsl(145_100%_39%/0.2)] disabled:shadow-none touch-target gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Submit Access Request
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedRequestAccessModal;
