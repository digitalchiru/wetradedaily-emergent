import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import dashboardMockup from "@/assets/dashboard-mockup.png";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
      <div className="absolute top-1/3 left-1/4 w-[600px] h-[600px] rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, hsl(145 100% 39%), transparent 70%)" }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
            Trade With Structure.{" "}
            <span className="text-gradient-green">Operate With Control.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
            An institutional-grade trader operating system combining smart money execution, broker cost intelligence, automation access, and behavioral analytics.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Link to="/trade-room">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 glow-green font-semibold text-base px-8 py-6">
                Live Terminal <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <Link to="#pricing">
              <Button size="lg" variant="outline" className="border-border text-foreground hover:bg-secondary font-semibold text-base px-8 py-6">
                Get Access — $1,499
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            No signals. No fund custody. No hype.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="glass-card p-2 glow-green animate-float">
            <img
              src={dashboardMockup}
              alt="WeTradeDaily trading dashboard preview"
              className="rounded-lg w-full"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
