import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2, Search, Eye, Users, ShoppingCart, Star, Heart, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const CustomersPage = () => {
  const [search, setSearch] = useState("");
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const deleteCustomer = useMutation({
    mutationFn: async (userId: string) => {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-users?action=delete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.access_token}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({ user_id: userId }),
        }
      );
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to delete customer");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-customer-stats"] });
      toast.success("Customer deleted");
      setDeleteUserId(null);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const { data: customers, isLoading } = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () => {
      // Get admin user IDs to exclude from customers
      const { data: adminRoles } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "admin");
      const adminIds = adminRoles?.map((r) => r.user_id) ?? [];

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      // Filter out admin users
      return data.filter((p) => !adminIds.includes(p.user_id));
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["admin-customer-stats"],
    queryFn: async () => {
      const [ordersRes, reviewsRes, wishlistRes] = await Promise.all([
        supabase.from("orders").select("id, user_id, total, status"),
        supabase.from("reviews").select("user_id"),
        supabase.from("wishlists").select("user_id"),
      ]);

      const ordersByUser: Record<string, { count: number; total: number; orderIds: string[] }> = {};
      ordersRes.data?.forEach((o) => {
        if (!o.user_id) return;
        if (!ordersByUser[o.user_id]) ordersByUser[o.user_id] = { count: 0, total: 0, orderIds: [] };
        ordersByUser[o.user_id].count++;
        ordersByUser[o.user_id].total += Number(o.total);
        ordersByUser[o.user_id].orderIds.push(o.id);
      });

      const reviewsByUser: Record<string, number> = {};
      reviewsRes.data?.forEach((r) => {
        reviewsByUser[r.user_id] = (reviewsByUser[r.user_id] || 0) + 1;
      });

      const wishlistByUser: Record<string, number> = {};
      wishlistRes.data?.forEach((w) => {
        wishlistByUser[w.user_id] = (wishlistByUser[w.user_id] || 0) + 1;
      });

      return { ordersByUser, reviewsByUser, wishlistByUser };
    },
  });

  const filtered = customers?.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      c.full_name?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.city?.toLowerCase().includes(q)
    );
  });

  const totalCustomers = customers?.length ?? 0;
  const totalOrders = stats ? Object.values(stats.ordersByUser).reduce((s, o) => s + o.count, 0) : 0;
  const totalRevenue = stats ? Object.values(stats.ordersByUser).reduce((s, o) => s + o.total, 0) : 0;
  const totalReviews = stats ? Object.values(stats.reviewsByUser).reduce((s, n) => s + n, 0) : 0;

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-serif font-bold mb-6">Customers</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{totalCustomers}</p>
              <p className="text-xs text-muted-foreground">Total Customers</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <ShoppingCart className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{totalOrders}</p>
              <p className="text-xs text-muted-foreground">Total Orders</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Star className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{totalReviews}</p>
              <p className="text-xs text-muted-foreground">Total Reviews</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Heart className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">${totalRevenue.toFixed(0)}</p>
              <p className="text-xs text-muted-foreground">Total Revenue</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, phone, city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Customer Table */}
      <div className="border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Order IDs</TableHead>
              <TableHead>Spent</TableHead>
              <TableHead>Reviews</TableHead>
              <TableHead>Wishlist</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered?.map((c) => {
              const userOrders = stats?.ordersByUser[c.user_id] ?? { count: 0, total: 0, orderIds: [] };
              const userReviews = stats?.reviewsByUser[c.user_id] ?? 0;
              const userWishlist = stats?.wishlistByUser[c.user_id] ?? 0;
              return (
                <TableRow key={c.id}>
                  <TableCell>
                    <p className="font-medium">{c.full_name || "—"}</p>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{c.phone || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {[c.city, c.state].filter(Boolean).join(", ") || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{userOrders.count}</Badge>
                  </TableCell>
                  <TableCell>
                    {userOrders.orderIds.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {userOrders.orderIds.map((orderId) => (
                          <Link
                            key={orderId}
                            to={`/admin/orders`}
                            className="text-xs font-mono text-primary hover:underline"
                          >
                            {orderId.slice(0, 8)}…
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">${userOrders.total.toFixed(2)}</TableCell>
                  <TableCell>{userReviews}</TableCell>
                  <TableCell>{userWishlist}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {format(new Date(c.created_at), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/admin/customers/${c.user_id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteUserId(c.user_id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {!filtered?.length && (
              <TableRow>
                <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                  No customers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteUserId} onOpenChange={(open) => !open && setDeleteUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this customer account and all associated data. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteUserId && deleteCustomer.mutate(deleteUserId)}
            >
              {deleteCustomer.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CustomersPage;
