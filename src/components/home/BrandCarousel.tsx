import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const BrandCarousel = () => {
  const { data: brands } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const { data, error } = await supabase.from("brands").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });

  return (
    <section className="py-16 lg:py-20 border-b border-border">
      <div className="container mx-auto px-4 lg:px-8">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-sm uppercase tracking-[0.3em] text-muted-foreground mb-10"
        >
          Featured Designer Houses
        </motion.p>

        <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-14">
          {brands?.map((brand, i) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="text-xl lg:text-2xl font-serif font-semibold text-muted-foreground/50 hover:text-primary transition-colors duration-500 cursor-pointer tracking-wide"
            >
              {brand.name}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BrandCarousel;
