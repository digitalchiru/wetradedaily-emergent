/**
 * BillingSection Component
 * Handles subscription management with Stripe integration
 */

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Crown, User, Check, Loader2, CreditCard, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { paymentsService, type SubscriptionPackage, type PaymentTransaction } from "@/services/payments";
import type { BillingPlan, UserSubscription } from "@/services/profile";

interface BillingSectionProps {
  subscription: UserSubscription;
  plans: BillingPlan[];
}

export function BillingSection({ subscription: initialSubscription, plans: initialPlans }: BillingSectionProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState<SubscriptionPackage[]>([]);
  const [subscription, setSubscription] = useState(initialSubscription);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [processingPackage, setProcessingPackage] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  // Load packages and check for payment status on mount
  useEffect(() => {
    loadPackages();
    loadTransactions();
    checkPaymentReturn();
  }, []);

  const loadPackages = async () => {
    try {
      const { packages } = await paymentsService.getPackages();
      setPackages(packages);
    } catch (error) {
      console.error("Failed to load packages:", error);
      toast.error("Failed to load subscription packages");
    }
  };

  const loadTransactions = async () => {
    try {
      const { transactions } = await paymentsService.getPaymentHistory();
      setTransactions(transactions);
    } catch (error) {
      console.error("Failed to load transactions:", error);
    }
  };

  const loadSubscription = async () => {
    try {
      const sub = await paymentsService.getSubscription();
      setSubscription({
        plan_type: sub.tier,
        started_at: sub.started_at || null,
        expires_at: sub.expires_at || null,
        is_active: sub.has_subscription,
        auto_renew: false
      });
    } catch (error) {
      console.error("Failed to load subscription:", error);
    }
  };

  const checkPaymentReturn = async () => {
    const sessionId = searchParams.get("session_id");
    const cancelled = searchParams.get("cancelled");

    if (cancelled) {
      toast.info("Payment cancelled");
      // Clear params
      setSearchParams({});
      return;
    }

    if (sessionId) {
      setIsLoading(true);
      try {
        toast.loading("Checking payment status...", { id: "payment-check" });
        
        const status = await paymentsService.pollPaymentStatus(sessionId);
        
        if (status.payment_status === "paid" || status.status === "completed") {
          toast.success("Payment successful! Your subscription is now active.", { id: "payment-check" });
          await loadSubscription();
          await loadTransactions();
        } else if (status.status === "expired") {
          toast.error("Payment session expired. Please try again.", { id: "payment-check" });
        } else {
          toast.info("Payment is being processed...", { id: "payment-check" });
        }
      } catch (error) {
        toast.error("Failed to verify payment. Please check your subscription status.", { id: "payment-check" });
      } finally {
        setIsLoading(false);
        // Clear params
        setSearchParams({});
      }
    }
  };

  const handleSubscribe = async (packageId: string) => {
    setProcessingPackage(packageId);
    try {
      await paymentsService.checkout(packageId);
      // User will be redirected to Stripe
    } catch (error) {
      console.error("Checkout failed:", error);
      toast.error("Failed to start checkout. Please try again.");
      setProcessingPackage(null);
    }
  };

  const isCurrentPlan = (tier: string) => {
    return subscription.is_active && subscription.plan_type === tier;
  };

  return (
    <div className="space-y-4" data-testid="billing-section">
      {/* Current Plan */}
      <div className="glass-card rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-1">Current Plan</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 mt-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              subscription.is_active ? "bg-primary/15" : "bg-secondary/30"
            }`}>
              {subscription.is_active ? (
                <Crown className="w-6 h-6 text-primary" />
              ) : (
                <User className="w-6 h-6 text-muted-foreground" />
              )}
            </div>
            <div>
              <p className="text-lg font-bold">
                {subscription.is_active ? subscription.plan_type?.charAt(0).toUpperCase() + subscription.plan_type?.slice(1) : "Free"} Plan
              </p>
              {subscription.is_active && subscription.expires_at && (
                <p className="text-[10px] text-muted-foreground">
                  Expires: {new Date(subscription.expires_at).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHistory(!showHistory)}
            className="text-muted-foreground"
          >
            <History className="w-4 h-4 mr-1" />
            History
          </Button>
        </div>
      </div>

      {/* Payment History */}
      {showHistory && transactions.length > 0 && (
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-3">Payment History</h3>
          <div className="space-y-2">
            {transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.transaction_id}
                className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    tx.payment_status === "paid" ? "bg-primary/15 text-primary" : "bg-secondary/30 text-muted-foreground"
                  }`}>
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-medium">{tx.package_id.replace("_", " ").toUpperCase()}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(tx.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold">
                    ${tx.amount.toFixed(2)} {tx.currency.toUpperCase()}
                  </p>
                  <p className={`text-[10px] ${
                    tx.payment_status === "paid" ? "text-primary" : "text-muted-foreground"
                  }`}>
                    {tx.payment_status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="glass-card rounded-xl p-8 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Verifying payment...</p>
        </div>
      )}

      {/* Subscription Packages */}
      {!isLoading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {packages.map((pkg) => {
            const isCurrent = isCurrentPlan(pkg.tier);
            const isPopular = pkg.id === "pro_monthly";
            const isProcessing = processingPackage === pkg.id;

            return (
              <div
                key={pkg.id}
                className={`glass-card rounded-xl p-5 border-2 transition-all ${
                  isPopular ? "border-primary" : "border-transparent"
                } ${isCurrent ? "bg-primary/5" : ""}`}
              >
                {isPopular && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary text-primary-foreground font-medium mb-2 inline-block">
                    Most Popular
                  </span>
                )}
                <h4 className="text-lg font-bold">{pkg.name}</h4>
                <div className="flex items-baseline gap-1 mt-1 mb-4">
                  <span className="text-3xl font-bold">${pkg.amount}</span>
                  <span className="text-xs text-muted-foreground">/{pkg.period}</span>
                </div>
                <ul className="space-y-2 mb-4">
                  {pkg.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs">
                      <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={isPopular ? "default" : "outline"}
                  disabled={isCurrent || isProcessing || !!processingPackage}
                  onClick={() => handleSubscribe(pkg.id)}
                  data-testid={`subscribe-${pkg.id}`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Processing...
                    </>
                  ) : isCurrent ? (
                    "Current Plan"
                  ) : (
                    "Subscribe"
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Free Plan Info */}
      {!subscription.is_active && (
        <div className="glass-card rounded-xl p-4 border border-border/30">
          <p className="text-xs text-muted-foreground">
            You're currently on the free plan. Upgrade to Pro to unlock advanced SMC analysis, unlimited alerts, and priority support.
          </p>
        </div>
      )}
    </div>
  );
}

export default BillingSection;
