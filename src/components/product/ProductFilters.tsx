import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const scentFamilies = [
  "Woody",
  "Floral",
  "Fresh",
  "Oriental",
  "Citrus",
  "Aquatic",
  "Gourmand",
  "Spicy",
];

interface ProductFiltersProps {
  brands: { id: string; name: string }[];
  selectedBrand: string;
  selectedScent: string;
  minPrice?: number;
  maxPrice?: number;
  onBrandChange: (val: string) => void;
  onScentChange: (val: string) => void;
  onMinPriceChange: (val: number | undefined) => void;
  onMaxPriceChange: (val: number | undefined) => void;
}

const ProductFilters = ({
  brands,
  selectedBrand,
  selectedScent,
  minPrice,
  maxPrice,
  onBrandChange,
  onScentChange,
  onMinPriceChange,
  onMaxPriceChange,
}: ProductFiltersProps) => {
  return (
    <div className="space-y-6">
      {/* Brand Filter */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Brand</h4>
        <RadioGroup value={selectedBrand} onValueChange={onBrandChange}>
          <div className="flex items-center gap-2 mb-2">
            <RadioGroupItem value="" id="brand-all" />
            <Label htmlFor="brand-all" className="text-sm text-foreground cursor-pointer">All Brands</Label>
          </div>
          {brands.map((brand) => (
            <div key={brand.id} className="flex items-center gap-2 mb-2">
              <RadioGroupItem value={brand.id} id={`brand-${brand.id}`} />
              <Label htmlFor={`brand-${brand.id}`} className="text-sm text-foreground cursor-pointer">
                {brand.name}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {/* Scent Family Filter */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Scent Family</h4>
        <RadioGroup value={selectedScent} onValueChange={onScentChange}>
          <div className="flex items-center gap-2 mb-2">
            <RadioGroupItem value="" id="scent-all" />
            <Label htmlFor="scent-all" className="text-sm text-foreground cursor-pointer">All Scents</Label>
          </div>
          {scentFamilies.map((scent) => (
            <div key={scent} className="flex items-center gap-2 mb-2">
              <RadioGroupItem value={scent} id={`scent-${scent}`} />
              <Label htmlFor={`scent-${scent}`} className="text-sm text-foreground cursor-pointer">
                {scent}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Price Range</h4>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={minPrice ?? ""}
            onChange={(e) => onMinPriceChange(e.target.value ? Number(e.target.value) : undefined)}
            className="h-9 text-sm"
          />
          <span className="text-muted-foreground text-sm">–</span>
          <Input
            type="number"
            placeholder="Max"
            value={maxPrice ?? ""}
            onChange={(e) => onMaxPriceChange(e.target.value ? Number(e.target.value) : undefined)}
            className="h-9 text-sm"
          />
        </div>
      </div>
    </div>
  );
};

export default ProductFilters;
