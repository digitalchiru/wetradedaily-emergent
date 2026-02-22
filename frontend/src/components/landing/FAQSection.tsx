import { motion } from "framer-motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Do you manage funds or handle my capital?", a: "No. WeTradeDaily is a tools and analytics platform. We never hold, manage, or have custody of your trading capital. You trade on your own broker account." },
  { q: "How does the Strategy Vault licensing work?", a: "Each algorithm license is bound to a single MT5 account number for a 15-day period. You deploy the EA on your own account. We provide the verified performance metrics and the licensed file." },
  { q: "What brokers are supported?", a: "The Broker X-Ray module covers 50+ major brokers. Trade Room works with any broker that supports TradingView charting. Strategy Vault algorithms run on any MT5-compatible broker." },
  { q: "Can I cancel anytime?", a: "Yes. All plans are non-recurring by default. You purchase access for the selected duration. No auto-renewals, no hidden charges." },
  { q: "Is there a free trial?", a: "We don't offer a free trial, but we do offer a comprehensive demo walkthrough and the Learning Hub is accessible to give you a sense of the educational content before purchasing." },
  { q: "What makes this different from other trading platforms?", a: "We combine four verticals — execution, cost intelligence, automation, and behavioral analytics — into one operating system. Most platforms only cover one. We also never provide signals or financial advice." },
];

export function FAQSection() {
  return (
    <section className="relative py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold">Frequently Asked Questions</h2>
        </motion.div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="glass-card px-5 border-none">
              <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline py-4">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
