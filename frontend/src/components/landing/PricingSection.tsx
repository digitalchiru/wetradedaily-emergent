import { motion } from "framer-motion";
import { Check, Zap, Shield, Lock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const features = [
  "Full Trade Room Access",
  "All Algorithmic Strategies",
  "Broker X-Ray Intelligence",
  "Performance Analytics",
  "Learning Hub Courses",
  "Private Discord Community",
  "Priority Support",
  "All Future Updates",
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-20 lg:py-28 bg-card/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-sm font-medium mb-4">
            <Star className="w-4 h-4" />
            Limited Seats Available
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            One Plan. <span className="text-gradient-green">Everything Included.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            No hidden fees. No upsells. Get complete access to the entire platform.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-lg mx-auto"
        >
          <div className="relative bg-card border-2 border-primary/50 rounded-3xl p-8 md:p-10 shadow-[0_0_60px_-15px_hsl(145_100%_39%/0.3)]">
            {/* Popular Badge */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                Most Popular
              </div>
            </div>

            <div className="text-center mb-8">
              <h3 className="text-xl font-bold text-foreground mb-2">Annual Access</h3>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl md:text-6xl font-bold text-foreground">₹1,24,999</span>
                <span className="text-muted-foreground">/year</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                ≈ ₹10,417/month • Billed annually
              </p>
            </div>

            <div className="space-y-4 mb-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-foreground">{feature}</span>
                </motion.div>
              ))}
            </div>

            <Link to="/auth">
              <Button 
                size="lg" 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 glow-green font-semibold text-lg py-6"
              >
                <Zap className="w-5 h-5 mr-2" />
                Get Started Now
              </Button>
            </Link>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Shield className="w-3 h-3" />
                7-Day Trial Included
              </span>
              <span className="flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Secure Payment
              </span>
            </div>
          </div>

          {/* Refund Policy */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-8 text-center"
          >
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Refund Policy:</strong> Full refund within 7 days if you're not satisfied. 
              No questions asked. After 7 days, pro-rated refund based on usage.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
