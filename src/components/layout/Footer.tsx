import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div>
            <h3 className="text-xl font-serif font-bold text-gradient-gold mb-4">NOIR ESSENCE</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Curating the world's finest fragrances. Luxury scents from iconic designer houses, delivered to your door.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground mb-4">Shop</h4>
            <div className="flex flex-col gap-2">
              {[
                { label: "Men's Fragrances", href: "/category/men" },
                { label: "Women's Fragrances", href: "/category/women" },
                { label: "Unisex", href: "/category/unisex" },
                { label: "New Arrivals", href: "/category/all?filter=new" },
                { label: "Best Sellers", href: "/category/all?filter=featured" },
              ].map((item) => (
                <Link key={item.label} to={item.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground mb-4">Company</h4>
            <div className="flex flex-col gap-2">
              {[
                { label: "About Us", href: "/about" },
                { label: "Contact", href: "/contact" },
                { label: "Shipping & Returns", href: "/shipping-returns" },
                { label: "Privacy Policy", href: "/privacy-policy" },
              ].map((item) => (
                <Link key={item.label} to={item.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground mb-4">Get in Touch</h4>
            <p className="text-sm text-muted-foreground mb-2">support@noiressence.com</p>
            <p className="text-sm text-muted-foreground">Mon - Fri, 9am - 6pm EST</p>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Noir Essence. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
