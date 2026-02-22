import { motion } from "framer-motion";
import { 
  LineChart, Shield, Zap, BookOpen, BarChart3,
  ArrowRight, Lock, Brain, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const features = [
  {
    icon: LineChart,
    title: "Trade Room",
    subtitle: "Live SMC + Structure + Liquidity",
    description: "Real-time Smart Money Concepts analysis with institutional-grade market structure detection, liquidity zones, and order flow intelligence.",
    color: "text-primary",
    bgColor: "bg-primary/10",
    link: "/trade-room"
  },
  {
    icon: Shield,
    title: "Broker X-Ray",
    subtitle: "Prop & Retail Broker Intelligence",
    description: "Deep analysis of broker execution quality, spreads, commissions, and hidden costs. Compare prop firms and retail brokers side-by-side.",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    link: "/broker-xray"
  },
  {
    icon: Zap,
    title: "Strategy Vault",
    subtitle: "Algo Marketplace",
    description: "Access battle-tested algorithmic strategies. Each strategy comes with full performance metrics, risk parameters, and capital requirements.",
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    link: "/strategy-wall"
  },
  {
    icon: BarChart3,
    title: "Performance Lab",
    subtitle: "Analytics & Journaling",
    description: "Track your trading performance with institutional-grade analytics. AI-powered insights to identify patterns and optimize your edge.",
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    link: "/performance-lab"
  },
  {
    icon: BookOpen,
    title: "Learning Hub",
    subtitle: "Professional Courses",
    description: "Structured curriculum covering SMC, ICT concepts, risk management, and trading psychology. From fundamentals to advanced strategies.",
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    link: "/learning-hub"
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 lg:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
            <Brain className="w-4 h-4" />
            Institutional-Grade Tools
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Everything You Need to Trade
            <span className="text-gradient-green"> Like an Institution</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A complete trading operating system built for serious traders who demand professional-grade tools and execution.
          </p>
        </motion.div>

        <div className="space-y-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group"
            >
              <div className="bg-card/50 border border-border/50 rounded-2xl p-6 md:p-8 hover:border-primary/30 transition-all duration-300">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className={`${feature.bgColor} p-4 rounded-xl w-fit shrink-0`}>
                    <feature.icon className={`w-8 h-8 ${feature.color}`} />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                      <h3 className="text-xl md:text-2xl font-bold text-foreground">
                        {feature.title}
                      </h3>
                      <span className="text-sm text-muted-foreground md:ml-2">
                        — {feature.subtitle}
                      </span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed max-w-2xl">
                      {feature.description}
                    </p>
                  </div>
                  
                  <Link to={feature.link} className="shrink-0">
                    <Button 
                      variant="outline" 
                      className="group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300"
                    >
                      Explore
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Security Badge */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground"
        >
          <span className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            Bank-Grade Security
          </span>
          <span className="hidden sm:block w-px h-4 bg-border" />
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            No Capital Custody
          </span>
          <span className="hidden sm:block w-px h-4 bg-border" />
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            2,500+ Active Traders
          </span>
        </motion.div>
      </div>
    </section>
  );
}
