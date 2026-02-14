import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";

const NewsletterSection = () => {
  const [email, setEmail] = useState("");

  return (
    <section className="py-16 lg:py-24 bg-card border-t border-border">
      <div className="container mx-auto px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-xl mx-auto text-center"
        >
          <h2 className="text-3xl lg:text-4xl font-serif font-bold mb-3">
            Stay in the <span className="text-gradient-gold">Know</span>
          </h2>
          <p className="text-muted-foreground mb-8">
            Be the first to discover new arrivals, exclusive offers, and fragrance insights.
          </p>
          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-secondary border-border focus:border-primary"
            />
            <Button className="bg-gradient-gold text-primary-foreground shrink-0 shadow-gold hover:opacity-90">
              Subscribe <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default NewsletterSection;
