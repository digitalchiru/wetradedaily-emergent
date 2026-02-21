import { motion } from "framer-motion";

const stats = [
  { value: "12,400+", label: "Active Traders" },
  { value: "5", label: "MT5 Algorithms" },
  { value: "$2.1B+", label: "Volume Analyzed" },
  { value: "99.97%", label: "Uptime" },
];

export function StatsSection() {
  return (
    <section className="relative py-16 border-y border-border/30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="text-center"
            >
              <p className="text-3xl sm:text-4xl font-bold font-mono-data text-primary">{s.value}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
