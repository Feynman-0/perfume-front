import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Tag, ShoppingCart, DollarSign } from "lucide-react";

const DashboardPage = () => {
  const { data: productCount } = useQuery({
    queryKey: ["admin-product-count"],
    queryFn: async () => {
      const { count } = await supabase.from("products").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const { data: brandCount } = useQuery({
    queryKey: ["admin-brand-count"],
    queryFn: async () => {
      const { count } = await supabase.from("brands").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const { data: orderCount } = useQuery({
    queryKey: ["admin-order-count"],
    queryFn: async () => {
      const { count } = await supabase.from("orders").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const { data: totalRevenue } = useQuery({
    queryKey: ["admin-revenue"],
    queryFn: async () => {
      const { data } = await supabase.from("orders").select("total").eq("status", "completed");
      return data?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0;
    },
  });

  const stats = [
    { label: "Products", value: productCount ?? 0, icon: Package },
    { label: "Brands", value: brandCount ?? 0, icon: Tag },
    { label: "Orders", value: orderCount ?? 0, icon: ShoppingCart },
    { label: "Revenue", value: `$${(totalRevenue ?? 0).toFixed(2)}`, icon: DollarSign },
  ];

  return (
    <div>
      <h1 className="text-3xl font-serif font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
