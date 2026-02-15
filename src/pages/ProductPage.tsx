import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/hooks/useAuth";
import { useWishlist } from "@/hooks/useWishlist";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { motion } from "framer-motion";
import { Minus, Plus, ChevronRight, Heart } from "lucide-react";
import { toast } from "sonner";

const ProductPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCart();
  const { user } = useAuth();
  const { isInWishlist, toggle: toggleWishlist } = useWishlist();
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, brands(name), product_variants(*), product_images(*)")
        .eq("slug", slug!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const { data: relatedProducts } = useQuery({
    queryKey: ["related-products", product?.gender, product?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, brands(name), product_variants(*)")
        .eq("gender", product!.gender!)
        .neq("id", product!.id)
        .limit(4);
      if (error) throw error;
      return data;
    },
    enabled: !!product,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20 lg:pt-24">
          <div className="container mx-auto px-4 lg:px-8 py-8">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
              <Skeleton className="aspect-square rounded-lg" />
              <div className="space-y-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20 lg:pt-24 text-center py-20">
          <p className="text-lg text-muted-foreground">Product not found</p>
          <Button variant="outline" className="mt-4" asChild>
            <Link to="/category/all">Browse Products</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const sortedVariants = [...(product.product_variants || [])].sort(
    (a, b) => a.price - b.price
  );
  const selectedVariant = sortedVariants[selectedVariantIndex];
  const images = product.product_images?.sort(
    (a: any, b: any) => (a.display_order || 0) - (b.display_order || 0)
  ) || [];
  const mainImage = images[selectedImageIndex]?.image_url || product.image_url;

  const notesSections = [
    { label: "Top Notes", value: product.top_notes },
    { label: "Heart Notes", value: product.heart_notes },
    { label: "Base Notes", value: product.base_notes },
  ].filter((n) => n.value);

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      brand: product.brands?.name || "",
      size: selectedVariant.size,
      price: selectedVariant.price,
      originalPrice: selectedVariant.original_price,
      imageUrl: product.image_url,
      slug: product.slug,
    }, quantity);
    toast.success(`${product.name} added to bag`);
    setQuantity(1);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 lg:pt-24">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 lg:px-8 py-4">
          <nav className="flex items-center gap-1 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to={`/category/${product.gender?.toLowerCase()}`} className="hover:text-foreground transition-colors">
              {product.gender}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">{product.name}</span>
          </nav>
        </div>

        {/* Product */}
        <div className="container mx-auto px-4 lg:px-8 pb-16">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Image Gallery */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="aspect-square rounded-lg overflow-hidden bg-muted mb-3">
                {mainImage ? (
                  <img
                    src={mainImage}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-6xl font-serif text-muted-foreground">{product.name[0]}</span>
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {images.map((img: any, i: number) => (
                    <button
                      key={img.id}
                      onClick={() => setSelectedImageIndex(i)}
                      className={`w-16 h-16 rounded-md overflow-hidden flex-shrink-0 border-2 transition-colors ${
                        i === selectedImageIndex ? "border-primary" : "border-transparent"
                      }`}
                    >
                      <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Brand & Badges */}
              <div>
                {product.brands && (
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    {product.brands.name}
                  </p>
                )}
                <h1 className="text-2xl lg:text-4xl font-serif font-bold text-foreground mb-3">
                  {product.name}
                </h1>
                <div className="flex items-center gap-2">
                  {product.is_new_arrival && (
                    <Badge className="bg-primary text-primary-foreground text-[10px] uppercase tracking-wider">New</Badge>
                  )}
                  {product.is_on_sale && (
                    <Badge className="bg-destructive text-destructive-foreground text-[10px] uppercase tracking-wider">Sale</Badge>
                  )}
                  {product.concentration && (
                    <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                      {product.concentration}
                    </Badge>
                  )}
                  {product.scent_family && (
                    <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                      {product.scent_family}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Price */}
              {selectedVariant && (
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-primary">
                    ${selectedVariant.price.toFixed(2)}
                  </span>
                  {selectedVariant.original_price && (
                    <span className="text-lg text-muted-foreground line-through">
                      ${selectedVariant.original_price.toFixed(2)}
                    </span>
                  )}
                </div>
              )}

              {/* Description */}
              {product.description && (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {product.description}
                </p>
              )}

              <Separator className="bg-border" />

              {/* Size Selector */}
              {sortedVariants.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    Size
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {sortedVariants.map((variant, i) => (
                      <button
                        key={variant.id}
                        onClick={() => { setSelectedVariantIndex(i); }}
                        className={`px-4 py-2.5 rounded-md border text-sm font-medium transition-all ${
                          i === selectedVariantIndex
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-foreground hover:border-muted-foreground"
                        }`}
                      >
                        {variant.size}
                        <span className="ml-2 text-xs text-muted-foreground">${variant.price.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & Add to Cart */}
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-border rounded-md">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-10 text-center text-sm font-medium text-foreground">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  className="flex-1 h-12 text-sm uppercase tracking-wider font-semibold"
                  onClick={handleAddToCart}
                  disabled={!selectedVariant}
                >
                  Add to Bag
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12 shrink-0"
                  onClick={() => {
                    if (!user) {
                      toast.error("Please sign in to add to wishlist");
                      return;
                    }
                    toggleWishlist(product.id);
                    toast.success(isInWishlist(product.id) ? "Removed from wishlist" : "Added to wishlist");
                  }}
                >
                  <Heart className={`h-5 w-5 ${isInWishlist(product.id) ? "fill-destructive text-destructive" : ""}`} />
                </Button>
              </div>

              <Separator className="bg-border" />

              {/* Scent Notes */}
              {notesSections.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                    Fragrance Notes
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    {notesSections.map((note) => (
                      <div key={note.label} className="text-center p-4 rounded-lg bg-card border border-border">
                        <p className="text-[10px] uppercase tracking-wider text-primary mb-2 font-semibold">
                          {note.label}
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{note.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Related Products */}
          {relatedProducts && relatedProducts.length > 0 && (
            <section className="mt-20">
              <h2 className="text-2xl font-serif font-bold text-foreground mb-8 text-center">
                You May Also Like
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductPage;
