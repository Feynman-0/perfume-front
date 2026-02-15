import { useState, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/product/ProductCard";
import ProductFilters from "@/components/product/ProductFilters";
import ProductSort from "@/components/product/ProductSort";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const genderMap: Record<string, string> = {
  men: "Men",
  women: "Women",
  unisex: "Unisex",
};

const specialCategoryMap: Record<string, { field: string; value: string; title: string }> = {
  attar: { field: "concentration", value: "Attar", title: "Attar Collection" },
};

const CategoryPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const gender = slug ? genderMap[slug] : undefined;
  const specialCategory = slug ? specialCategoryMap[slug] : undefined;
  const sortBy = searchParams.get("sort") || "newest";
  const brandFilter = searchParams.get("brand") || "";
  const scentFilter = searchParams.get("scent") || "";
  const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
  const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;

  const { data: products, isLoading } = useQuery({
    queryKey: ["category-products", gender, specialCategory, sortBy, brandFilter, scentFilter, minPrice, maxPrice],
    queryFn: async () => {
      let query = supabase
        .from("products")
        .select("*, brands(name), product_variants(*)");

      if (specialCategory) {
        query = query.eq(specialCategory.field as any, specialCategory.value);
      } else if (gender) {
        query = query.eq("gender", gender);
      }

      if (brandFilter) {
        query = query.eq("brand_id", brandFilter);
      }

      if (scentFilter) {
        query = query.eq("scent_family", scentFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const { data: brands } = useQuery({
    queryKey: ["all-brands"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("brands")
        .select("*")
        .order("name");
      if (error) throw error;
      return data;
    },
  });

  const filteredAndSorted = useMemo(() => {
    if (!products) return [];

    let result = [...products];

    // Price filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      result = result.filter((p) => {
        const lowest = p.product_variants?.sort((a: any, b: any) => a.price - b.price)[0];
        if (!lowest) return false;
        if (minPrice !== undefined && lowest.price < minPrice) return false;
        if (maxPrice !== undefined && lowest.price > maxPrice) return false;
        return true;
      });
    }

    // Sort
    result.sort((a, b) => {
      const aPrice = a.product_variants?.sort((x: any, y: any) => x.price - y.price)[0]?.price || 0;
      const bPrice = b.product_variants?.sort((x: any, y: any) => x.price - y.price)[0]?.price || 0;

      switch (sortBy) {
        case "price-low":
          return aPrice - bPrice;
        case "price-high":
          return bPrice - aPrice;
        case "name-az":
          return a.name.localeCompare(b.name);
        case "newest":
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return result;
  }, [products, sortBy, minPrice, maxPrice]);

  const activeFilterCount = [brandFilter, scentFilter, minPrice, maxPrice].filter(Boolean).length;

  const title = specialCategory ? specialCategory.title : gender ? `${gender}'s Fragrances` : "All Fragrances";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 lg:pt-24">
        {/* Header */}
        <div className="container mx-auto px-4 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl lg:text-5xl font-serif font-bold text-foreground mb-2">
              {title}
            </h1>
            <p className="text-muted-foreground">
              {filteredAndSorted.length} {filteredAndSorted.length === 1 ? "product" : "products"}
            </p>
          </motion.div>

          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6 gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            <ProductSort value={sortBy} onChange={(val) => {
              searchParams.set("sort", val);
              setSearchParams(searchParams);
            }} />
          </div>

          <div className="flex gap-8">
            {/* Filters Sidebar */}
            {showFilters && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="hidden lg:block w-64 flex-shrink-0"
              >
                <div className="sticky top-24">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">Filters</h3>
                    <Button variant="ghost" size="sm" onClick={() => {
                      setSearchParams({});
                      setShowFilters(false);
                    }} className="text-xs text-muted-foreground">
                      Clear All
                    </Button>
                  </div>
                  <ProductFilters
                    brands={brands || []}
                    selectedBrand={brandFilter}
                    selectedScent={scentFilter}
                    minPrice={minPrice}
                    maxPrice={maxPrice}
                    onBrandChange={(val) => {
                      if (val) searchParams.set("brand", val);
                      else searchParams.delete("brand");
                      setSearchParams(searchParams);
                    }}
                    onScentChange={(val) => {
                      if (val) searchParams.set("scent", val);
                      else searchParams.delete("scent");
                      setSearchParams(searchParams);
                    }}
                    onMinPriceChange={(val) => {
                      if (val !== undefined) searchParams.set("minPrice", String(val));
                      else searchParams.delete("minPrice");
                      setSearchParams(searchParams);
                    }}
                    onMaxPriceChange={(val) => {
                      if (val !== undefined) searchParams.set("maxPrice", String(val));
                      else searchParams.delete("maxPrice");
                      setSearchParams(searchParams);
                    }}
                  />
                </div>
              </motion.aside>
            )}

            {/* Mobile Filters */}
            {showFilters && (
              <div className="lg:hidden fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-serif font-bold text-foreground">Filters</h3>
                    <Button variant="ghost" size="icon" onClick={() => setShowFilters(false)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  <ProductFilters
                    brands={brands || []}
                    selectedBrand={brandFilter}
                    selectedScent={scentFilter}
                    minPrice={minPrice}
                    maxPrice={maxPrice}
                    onBrandChange={(val) => {
                      if (val) searchParams.set("brand", val);
                      else searchParams.delete("brand");
                      setSearchParams(searchParams);
                    }}
                    onScentChange={(val) => {
                      if (val) searchParams.set("scent", val);
                      else searchParams.delete("scent");
                      setSearchParams(searchParams);
                    }}
                    onMinPriceChange={(val) => {
                      if (val !== undefined) searchParams.set("minPrice", String(val));
                      else searchParams.delete("minPrice");
                      setSearchParams(searchParams);
                    }}
                    onMaxPriceChange={(val) => {
                      if (val !== undefined) searchParams.set("maxPrice", String(val));
                      else searchParams.delete("maxPrice");
                      setSearchParams(searchParams);
                    }}
                  />
                  <div className="mt-6 flex gap-3">
                    <Button variant="outline" className="flex-1" onClick={() => {
                      setSearchParams({});
                    }}>Clear All</Button>
                    <Button className="flex-1" onClick={() => setShowFilters(false)}>
                      Show Results
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Product Grid */}
            <div className="flex-1">
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                      <Skeleton className="aspect-[3/4] rounded-lg" />
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              ) : filteredAndSorted.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20"
                >
                  <p className="text-lg text-muted-foreground mb-2">No products found</p>
                  <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6"
                >
                  {filteredAndSorted.map((product, i) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CategoryPage;
