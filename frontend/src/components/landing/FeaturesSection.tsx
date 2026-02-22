import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { BarChart3, Search, Lock, Brain, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: BarChart3,
    title: "Trade Room",
    description: "Smart money execution with real-time market structure, liquidity zones, and institutional order flow analysis.",
    to: "/trade-room",
  },
  {
    icon: Search,
    title: "Broker X-Ray",
    description: "Transparent broker cost intelligence — spreads, commissions, swap charges, and hidden fee analysis.",
    to: "/broker-xray",
  },
  {
    icon: Lock,
    title: "Strategy Vault",
    description: "Institutional-grade algorithmic strategies with account-bound licensing and verified live performance.",
    to: "/strategy-wall",
  },
  {
    icon: Brain,
    title: "Performance Lab",
    description: "Behavioral analytics engine tracking discipline scores, emotional triggers, and trading consistency.",
    to: "/performance-lab",
  },
  {
    icon: GraduationCap,
    title: "Learning Hub",
    description: "Structured SMC education with video modules, lesson notes, and key takeaways for every concept.",
    to: "/learning-hub",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold">Complete Trading Infrastructure</h2>
          <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
            Five integrated verticals designed for institutional-level execution and self-improvement.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 group hover:border-primary/50 transition-all duration-300 hover:glow-green flex flex-col"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <f.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground mb-6 flex-1">{f.description}</p>
              <Link to={f.to}>
                <Button variant="outline" size="sm" className="w-full border-border text-foreground hover:bg-secondary text-sm">
                  Explore
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
