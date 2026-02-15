import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { GripVertical, Loader2, Plus, Trash2, Upload } from "lucide-react";

interface VariantForm {
  id?: string;
  size: string;
  price: string;
  original_price: string;
  stock_quantity: string;
}

const emptyVariant: VariantForm = { size: "", price: "", original_price: "", stock_quantity: "0" };

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const ProductFormPage = () => {
  const { id } = useParams();
  const isEdit = !!id && id !== "new";
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [gender, setGender] = useState("Unisex");
  const [concentration, setConcentration] = useState("");
  const [scentFamily, setScentFamily] = useState("");
  const [topNotes, setTopNotes] = useState("");
  const [heartNotes, setHeartNotes] = useState("");
  const [baseNotes, setBaseNotes] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isOnSale, setIsOnSale] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [variants, setVariants] = useState<VariantForm[]>([{ ...emptyVariant }]);
  const [additionalImages, setAdditionalImages] = useState<{ id?: string; image_url: string; display_order: number }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadingAdditional, setUploadingAdditional] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const { data: brands } = useQuery({
    queryKey: ["admin-brands-list"],
    queryFn: async () => {
      const { data } = await supabase.from("brands").select("id, name").order("name");
      return data ?? [];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["admin-categories-list"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("id, name").order("name");
      return data ?? [];
    },
  });

  const { data: existingProduct, isLoading: loadingProduct } = useQuery({
    queryKey: ["admin-product", id],
    enabled: isEdit,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, product_variants(*), product_images(*)")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (existingProduct) {
      setName(existingProduct.name);
      setSlug(existingProduct.slug);
      setDescription(existingProduct.description ?? "");
      setBrandId(existingProduct.brand_id ?? "");
      setCategoryId(existingProduct.category_id ?? "");
      setGender(existingProduct.gender ?? "Unisex");
      setConcentration(existingProduct.concentration ?? "");
      setScentFamily(existingProduct.scent_family ?? "");
      setTopNotes(existingProduct.top_notes ?? "");
      setHeartNotes(existingProduct.heart_notes ?? "");
      setBaseNotes(existingProduct.base_notes ?? "");
      setIsFeatured(existingProduct.is_featured ?? false);
      setIsNewArrival(existingProduct.is_new_arrival ?? false);
      setIsOnSale(existingProduct.is_on_sale ?? false);
      setImageUrl(existingProduct.image_url ?? "");
      if (existingProduct.product_variants?.length) {
        setVariants(
          existingProduct.product_variants.map((v: any) => ({
            id: v.id,
            size: v.size,
            price: String(v.price),
            original_price: v.original_price ? String(v.original_price) : "",
            stock_quantity: String(v.stock_quantity),
          }))
        );
      }
      if (existingProduct.product_images?.length) {
        setAdditionalImages(
          existingProduct.product_images
            .sort((a: any, b: any) => (a.display_order ?? 0) - (b.display_order ?? 0))
            .map((img: any) => ({ id: img.id, image_url: img.image_url, display_order: img.display_order ?? 0 }))
        );
      }
    }
  }, [existingProduct]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEdit) setSlug(slugify(val));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file);
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }
    const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
    setImageUrl(urlData.publicUrl);
    setUploading(false);
  };

  const handleMultiImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploadingAdditional(true);
    const newImages: { image_url: string; display_order: number }[] = [];
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file);
      if (error) {
        toast({ title: "Upload failed", description: error.message, variant: "destructive" });
        continue;
      }
      const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
      newImages.push({ image_url: urlData.publicUrl, display_order: additionalImages.length + newImages.length });
    }
    setAdditionalImages((prev) => [...prev, ...newImages]);
    setUploadingAdditional(false);
    e.target.value = "";
  };

  const removeAdditionalImage = (index: number) => {
    setAdditionalImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (index: number) => {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    setAdditionalImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(index, 0, moved);
      return next.map((img, i) => ({ ...img, display_order: i }));
    });
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const productData = {
      name,
      slug,
      description: description || null,
      brand_id: brandId || null,
      category_id: categoryId || null,
      gender,
      concentration: concentration || null,
      scent_family: scentFamily || null,
      top_notes: topNotes || null,
      heart_notes: heartNotes || null,
      base_notes: baseNotes || null,
      is_featured: isFeatured,
      is_new_arrival: isNewArrival,
      is_on_sale: isOnSale,
      image_url: imageUrl || null,
    };

    try {
      let productId = id;
      if (isEdit) {
        const { error } = await supabase.from("products").update(productData).eq("id", id!);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("products").insert(productData).select("id").single();
        if (error) throw error;
        productId = data.id;
      }

      // Handle variants
      if (isEdit) {
        // Delete removed variants
        const existingIds = variants.filter((v) => v.id).map((v) => v.id!);
        if (existingProduct?.product_variants?.length) {
          const toDelete = existingProduct.product_variants
            .filter((v: any) => !existingIds.includes(v.id))
            .map((v: any) => v.id);
          if (toDelete.length) {
            await supabase.from("product_variants").delete().in("id", toDelete);
          }
        }
      }

      for (const v of variants) {
        if (!v.size || !v.price) continue;
        const variantData = {
          product_id: productId!,
          size: v.size,
          price: parseFloat(v.price),
          original_price: v.original_price ? parseFloat(v.original_price) : null,
          stock_quantity: parseInt(v.stock_quantity) || 0,
        };
        if (v.id) {
          await supabase.from("product_variants").update(variantData).eq("id", v.id);
        } else {
          await supabase.from("product_variants").insert(variantData);
        }
      }

      // Handle additional images
      if (isEdit) {
        const existingImageIds = additionalImages.filter((img) => img.id).map((img) => img.id!);
        if (existingProduct?.product_images?.length) {
          const toDeleteImgs = existingProduct.product_images
            .filter((img: any) => !existingImageIds.includes(img.id))
            .map((img: any) => img.id);
          if (toDeleteImgs.length) {
            await supabase.from("product_images").delete().in("id", toDeleteImgs);
          }
        }
      }

      for (let i = 0; i < additionalImages.length; i++) {
        const img = additionalImages[i];
        const imgData = { product_id: productId!, image_url: img.image_url, display_order: i };
        if (img.id) {
          await supabase.from("product_images").update(imgData).eq("id", img.id);
        } else {
          await supabase.from("product_images").insert(imgData);
        }
      }

      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      toast({ title: isEdit ? "Product updated" : "Product created" });
      navigate("/admin/products");
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && loadingProduct) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-serif font-bold mb-6">{isEdit ? "Edit Product" : "New Product"}</h1>
      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        {/* Basic Info */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input value={name} onChange={(e) => handleNameChange(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Slug *</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Brand</Label>
                <Select value={brandId} onValueChange={setBrandId}>
                  <SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger>
                  <SelectContent>
                    {brands?.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Men">Men</SelectItem>
                    <SelectItem value="Women">Women</SelectItem>
                    <SelectItem value="Unisex">Unisex</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fragrance Details */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Fragrance Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Concentration</Label>
                <Input value={concentration} onChange={(e) => setConcentration(e.target.value)} placeholder="e.g. Eau de Parfum" />
              </div>
              <div className="space-y-2">
                <Label>Scent Family</Label>
                <Input value={scentFamily} onChange={(e) => setScentFamily(e.target.value)} placeholder="e.g. Woody" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Top Notes</Label>
                <Input value={topNotes} onChange={(e) => setTopNotes(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Heart Notes</Label>
                <Input value={heartNotes} onChange={(e) => setHeartNotes(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Base Notes</Label>
                <Input value={baseNotes} onChange={(e) => setBaseNotes(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Image */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Images</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4">
              {imageUrl && <img src={imageUrl} alt="Product" className="h-24 w-24 rounded object-cover border border-border" />}
              <div className="space-y-2 flex-1">
                <Label>Main Image</Label>
                <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                {uploading && <p className="text-xs text-muted-foreground flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" />Uploading...</p>}
                <div className="space-y-2 mt-2">
                  <Label>Or paste URL</Label>
                  <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <Label className="mb-2 block">Additional Images</Label>
              {additionalImages.length > 0 && (
                <div className="flex flex-wrap gap-3 mb-3">
                  {additionalImages.map((img, i) => (
                    <div
                      key={i}
                      draggable
                      onDragStart={() => handleDragStart(i)}
                      onDragOver={(e) => handleDragOver(e, i)}
                      onDrop={() => handleDrop(i)}
                      onDragEnd={handleDragEnd}
                      className={`relative group flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing transition-all ${
                        dragIndex === i ? "opacity-40 scale-95" : ""
                      } ${dragOverIndex === i && dragIndex !== i ? "ring-2 ring-primary rounded" : ""}`}
                    >
                      <div className="relative">
                        <img src={img.image_url} alt={`Additional ${i + 1}`} className="h-24 w-24 rounded object-cover border border-border" />
                        <span className="absolute top-0 left-0 bg-primary text-primary-foreground text-[10px] font-bold rounded-br px-1.5">{i + 1}</span>
                        <div className="absolute bottom-0 left-0 right-0 flex justify-center bg-black/40 rounded-b py-0.5">
                          <GripVertical className="h-3 w-3 text-white" />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAdditionalImage(i)}
                          className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Input type="file" accept="image/*" multiple onChange={handleMultiImageUpload} disabled={uploadingAdditional} />
              {uploadingAdditional && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><Loader2 className="h-3 w-3 animate-spin" />Uploading...</p>}
            </div>
          </CardContent>
        </Card>

        {/* Flags */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Flags</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-6 flex-wrap">
              <div className="flex items-center gap-2">
                <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
                <Label>Featured</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={isNewArrival} onCheckedChange={setIsNewArrival} />
                <Label>New Arrival</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={isOnSale} onCheckedChange={setIsOnSale} />
                <Label>On Sale</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Variants */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Variants</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={() => setVariants([...variants, { ...emptyVariant }])}>
              <Plus className="h-4 w-4 mr-1" />Add Variant
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {variants.map((v, i) => (
              <div key={i} className="grid grid-cols-5 gap-3 items-end">
                <div className="space-y-1">
                  <Label className="text-xs">Size</Label>
                  <Input value={v.size} placeholder="50ml" onChange={(e) => { const copy = [...variants]; copy[i].size = e.target.value; setVariants(copy); }} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Price</Label>
                  <Input type="number" step="0.01" value={v.price} onChange={(e) => { const copy = [...variants]; copy[i].price = e.target.value; setVariants(copy); }} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Original Price</Label>
                  <Input type="number" step="0.01" value={v.original_price} onChange={(e) => { const copy = [...variants]; copy[i].original_price = e.target.value; setVariants(copy); }} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Stock</Label>
                  <Input type="number" value={v.stock_quantity} onChange={(e) => { const copy = [...variants]; copy[i].stock_quantity = e.target.value; setVariants(copy); }} />
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => setVariants(variants.filter((_, j) => j !== i))} disabled={variants.length === 1}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {isEdit ? "Update Product" : "Create Product"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate("/admin/products")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
};

export default ProductFormPage;
