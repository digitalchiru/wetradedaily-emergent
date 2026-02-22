import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "1-Month Access",
    price: "₹1,24,999",
    features: ["Trade Room", "Broker X-Ray", "Strategy Vault", "Performance Lab", "Learning Hub", "AI Reports"],
    cta: "Start 1-Month Access",
    highlight: false,
  },
  {
    name: "3-Month Access",
    price: "₹2,49,999",
    features: ["Everything Included", "Lower Effective Monthly Cost", "Priority Algorithm Review"],
    cta: "Start 3-Month Access",
    highlight: true,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="relative py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold">Full Access. No Feature Gating.</h2>
          <p className="mt-4 text-muted-foreground text-lg">
            Everything on this platform is included in both plans.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`glass-card p-8 flex flex-col ${plan.highlight ? "border-primary/50 glow-green" : ""}`}
            >
              <h3 className="text-lg font-semibold text-muted-foreground">{plan.name}</h3>
              <div className="mt-4 mb-6">
                <span className="text-4xl sm:text-5xl font-bold text-foreground">{plan.price}</span>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full font-semibold text-base py-6 ${
                  plan.highlight
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 glow-green"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          No auto-renewals. Cancel anytime.
        </p>
      </div>
    </section>
  );
}
