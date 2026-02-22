import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "Is this platform suitable for beginners?",
    answer: "While WeTradeDaily is built for serious traders, beginners can absolutely benefit from our Learning Hub. We recommend completing the foundational courses before using advanced tools like the Trade Room. The platform grows with you as your skills develop."
  },
  {
    question: "How much capital do I need to start trading?",
    answer: "We don't provide capital. You trade with your own broker accounts. Our Strategy Vault shows minimum capital requirements for each algorithm (ranging from ₹25,000 to ₹75,000+). For the Trade Room analysis, you can start with any capital as it's purely for analysis—no trade execution through our platform."
  },
  {
    question: "Is this an automated trading system?",
    answer: "No, we don't execute trades on your behalf. The Strategy Vault provides MT5-compatible algorithms you can run on your own accounts. The Trade Room provides analysis and signals—you decide when to execute. We believe in empowering traders, not replacing them."
  },
  {
    question: "What's your refund policy?",
    answer: "We offer a full refund within 7 days of purchase, no questions asked. After 7 days, we provide a pro-rated refund based on your remaining subscription period. We're confident in our platform—most users see value within the first week."
  },
  {
    question: "Which brokers are compatible?",
    answer: "Our Strategy Vault algorithms work with any MT5-compatible broker. For optimal performance, we recommend ECN brokers with low spreads. The Broker X-Ray section provides detailed analysis of popular Indian and international brokers including Exness, IC Markets, Pepperstone, and more."
  },
  {
    question: "What kind of support do you provide?",
    answer: "All members get access to our private Discord community with active traders and moderators. Priority support is available via email with 24-hour response times. We also have weekly live Q&A sessions where you can ask questions directly to our team."
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-20 lg:py-28 bg-card/30">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
            <HelpCircle className="w-4 h-4" />
            Common Questions
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Frequently Asked <span className="text-gradient-green">Questions</span>
          </h2>
          <p className="text-muted-foreground">
            Everything you need to know before getting started.
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full bg-card border border-border/50 rounded-xl p-5 text-left hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-semibold text-foreground">{faq.question}</h3>
                  <motion.div
                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0"
                  >
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  </motion.div>
                </div>
                
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="text-muted-foreground mt-4 leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
