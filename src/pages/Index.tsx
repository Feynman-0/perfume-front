import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import BrandCarousel from "@/components/home/BrandCarousel";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import NewsletterSection from "@/components/home/NewsletterSection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <BrandCarousel />
        <FeaturedProducts
          title="Best Sellers"
          subtitle="Our most-loved fragrances, chosen by you"
          filter="is_featured"
        />
        <FeaturedProducts
          title="New Arrivals"
          subtitle="The latest additions to our collection"
          filter="is_new_arrival"
        />
        <FeaturedProducts
          title="On Sale"
          subtitle="Premium scents at exceptional prices"
          filter="is_on_sale"
        />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
