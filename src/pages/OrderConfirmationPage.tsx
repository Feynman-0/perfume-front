import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2 } from "lucide-react";

const OrderConfirmationPage = () => {
  const { orderId } = useParams<{ orderId: string }>();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*, products(name, image_url, slug), product_variants(size))")
        .eq("id", orderId!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!orderId,
  });

  const shipping = order?.shipping_address as Record<string, string> | null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 lg:pt-24">
        <div className="container mx-auto px-4 lg:px-8 py-8 max-w-2xl">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-48 mx-auto" />
              <Skeleton className="h-4 w-64 mx-auto" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : !order ? (
            <div className="text-center py-20">
              <p className="text-lg text-muted-foreground">Order not found</p>
              <Button variant="outline" className="mt-4" asChild>
                <Link to="/">Go Home</Link>
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <CheckCircle2 className="h-16 w-16 text-primary mx-auto mb-4" />
              <h1 className="text-2xl lg:text-3xl font-serif font-bold text-foreground mb-2">
                Order Confirmed!
              </h1>
              <p className="text-sm text-muted-foreground mb-8">
                Order #{order.id.slice(0, 8).toUpperCase()} has been placed successfully.
              </p>

              <div className="bg-card border border-border rounded-lg p-6 text-left space-y-4">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Items Ordered
                </h2>
                <div className="space-y-3">
                  {order.order_items?.map((item: any) => (
                    <div key={item.id} className="flex gap-3 items-center">
                      <div className="w-12 h-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                        {item.products?.image_url ? (
                          <img src={item.products.image_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-muted" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.products?.name || "Product"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.product_variants?.size} × {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="flex justify-between font-semibold text-foreground">
                  <span>Total</span>
                  <span>${Number(order.total).toFixed(2)}</span>
                </div>

                {shipping && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                        Shipping Address
                      </h3>
                      <p className="text-sm text-foreground">{shipping.full_name}</p>
                      <p className="text-sm text-muted-foreground">{shipping.address}</p>
                      <p className="text-sm text-muted-foreground">
                        {shipping.city}, {shipping.state} {shipping.zip}
                      </p>
                      <p className="text-sm text-muted-foreground">{shipping.country}</p>
                    </div>
                  </>
                )}
              </div>

              <Button className="mt-8" asChild>
                <Link to="/category/all">Continue Shopping</Link>
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default OrderConfirmationPage;
