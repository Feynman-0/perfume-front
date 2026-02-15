import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <h1 className="text-3xl lg:text-4xl font-serif font-bold mb-6">About Us</h1>
          <div className="prose prose-lg text-muted-foreground space-y-6">
            <p>
              Welcome to <strong className="text-foreground">Noir Essence</strong> — your destination for the world's most captivating fragrances. We believe that scent is the most intimate form of self-expression, and our mission is to make luxury perfumery accessible to everyone.
            </p>
            <h2 className="text-xl font-semibold text-foreground mt-8">Our Story</h2>
            <p>
              Founded with a passion for fine fragrance, Noir Essence was born from a simple idea: everyone deserves to discover their signature scent. We curate an exceptional collection from iconic designer houses and niche perfumers, bringing you authentic fragrances at competitive prices.
            </p>
            <h2 className="text-xl font-semibold text-foreground mt-8">What Sets Us Apart</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>100% authentic fragrances sourced directly from authorised distributors</li>
              <li>A carefully curated selection of designer, niche, and traditional attar perfumes</li>
              <li>Expert fragrance guidance to help you find your perfect scent</li>
              <li>Fast, secure shipping with careful packaging to protect every bottle</li>
            </ul>
            <h2 className="text-xl font-semibold text-foreground mt-8">Our Promise</h2>
            <p>
              Every product on Noir Essence is guaranteed authentic. We stand behind the quality of our collection and are committed to providing an exceptional shopping experience from browsing to unboxing.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AboutPage;
