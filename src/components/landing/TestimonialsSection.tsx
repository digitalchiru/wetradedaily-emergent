import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Marcus T.",
    role: "Prop Trader, London",
    text: "The Trade Room's liquidity mapping changed how I read price action. I stopped chasing and started positioning. My win rate jumped from 42% to 63% in two months.",
    stars: 5,
  },
  {
    name: "Sarah K.",
    role: "Retail Trader, Dubai",
    text: "Broker X-Ray saved me over $4,200 in hidden swap charges last quarter. I had no idea my broker was overcharging on overnight holds until I ran the comparison.",
    stars: 5,
  },
  {
    name: "James L.",
    role: "Algo Trader, Singapore",
    text: "Strategy Vault is the only platform I trust for algorithmic execution. Account-bound licensing, no fund custody, verified live metrics — exactly what serious traders need.",
    stars: 5,
  },
  {
    name: "Priya M.",
    role: "Full-Time Trader, Toronto",
    text: "Performance Lab's behavioral analytics exposed my revenge trading pattern. The discipline score tracking alone is worth the subscription. Finally trading with data, not emotion.",
    stars: 5,
  },
];

export function TestimonialsSection() {
  return (
    <section className="relative py-24 bg-card/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold">What Traders Say</h2>
          <p className="mt-4 text-muted-foreground text-lg">Real results from real operators.</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-6"
            >
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: t.stars }).map((_, j) => (
                  <Star key={j} className="w-3.5 h-3.5 text-primary fill-primary" />
                ))}
              </div>
              <p className="text-sm text-foreground/90 leading-relaxed mb-4">"{t.text}"</p>
              <div>
                <p className="text-sm font-semibold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
