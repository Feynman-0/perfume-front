import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";
import { toast } from "sonner";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    image_url: string | null;
    is_on_sale: boolean | null;
    is_new_arrival: boolean | null;
    brands: { name: string } | null;
    product_variants: {
      price: number;
      original_price: number | null;
      size: string;
    }[];
  };
}

const ProductCard = ({ product }: ProductCardProps) => {
  const lowestVariant = product.product_variants?.sort((a, b) => a.price - b.price)[0];
  const { isInWishlist, toggle, isLoggedIn } = useWishlist();
  const wished = isInWishlist(product.id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) {
      toast.error("Please sign in to add to wishlist");
      return;
    }
    toggle(product.id);
    toast.success(wished ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <Link to={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted mb-3">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <span className="text-4xl font-serif">{product.name[0]}</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.is_new_arrival && (
            <Badge className="bg-primary text-primary-foreground text-[10px] uppercase tracking-wider">New</Badge>
          )}
          {product.is_on_sale && lowestVariant?.original_price && (
            <Badge className="bg-destructive text-destructive-foreground text-[10px] uppercase tracking-wider">
              Sale
            </Badge>
          )}
        </div>

        {/* Wishlist Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 h-8 w-8 rounded-full bg-background/70 backdrop-blur-sm hover:bg-background"
          onClick={handleWishlist}
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-destructive text-destructive" : "text-foreground"}`} />
        </Button>
      </div>

      {/* Info */}
      <div>
        {product.brands && (
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
            {product.brands.name}
          </p>
        )}
        <h3 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
          {product.name}
        </h3>
        {lowestVariant && (
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-semibold text-primary">
              ${lowestVariant.price.toFixed(2)}
            </span>
            {lowestVariant.original_price && (
              <span className="text-xs text-muted-foreground line-through">
                ${lowestVariant.original_price.toFixed(2)}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
