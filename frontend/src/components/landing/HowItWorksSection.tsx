import { motion } from "framer-motion";
import { UserPlus, Link2, BarChart3, Rocket } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Create Account", desc: "Sign up in 30 seconds with email or Google. No KYC required for platform access." },
  { icon: Link2, title: "Connect Your Broker", desc: "Link your MT5 account via read-only credentials. We never touch your capital." },
  { icon: BarChart3, title: "Analyze & Optimize", desc: "Use Trade Room for execution, Broker X-Ray for cost intelligence, and Performance Lab for behavioral analytics." },
  { icon: Rocket, title: "Deploy Strategies", desc: "Access verified algorithms from the Strategy Vault with account-bound 15-day licensing." },
];

export function HowItWorksSection() {
  return (
    <section className="relative py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold">How It Works</h2>
          <p className="mt-4 text-muted-foreground text-lg max-w-xl mx-auto">
            From sign-up to live execution in four steps.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 border border-primary/20">
                <step.icon className="w-6 h-6 text-primary" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2 block">Step {i + 1}</span>
              <h3 className="text-base font-semibold mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-7 -right-3 w-6 h-px bg-border" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
