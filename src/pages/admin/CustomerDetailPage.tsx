import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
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
import { Loader2, ArrowLeft, MapPin, Phone, Calendar, Star, Heart, Package, MoreHorizontal, RotateCcw, CreditCard, Trash2, CheckCircle, UserX } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const statusColor: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-500",
  completed: "bg-green-500/10 text-green-500",
  cancelled: "bg-destructive/10 text-destructive",
  refunded: "bg-blue-500/10 text-blue-500",
  credited: "bg-purple-500/10 text-purple-500",
};

const CustomerDetailPage = () => {
  const { userId } = useParams<{ userId: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);
  const [showDeleteCustomer, setShowDeleteCustomer] = useState(false);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["admin-customer", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  const { data: orders } = useQuery({
    queryKey: ["admin-customer-orders", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(id, quantity, price, products(name))")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  const { data: reviews } = useQuery({
    queryKey: ["admin-customer-reviews", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*, products(name, image_url)")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  const { data: wishlist } = useQuery({
    queryKey: ["admin-customer-wishlist", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wishlists")
        .select("*, products(name, image_url, slug)")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
      if (error) throw error;
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["admin-customer-orders", userId] });
      toast.success(`Order marked as ${status}`);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteOrder = useMutation({
    mutationFn: async (orderId: string) => {
      const { error: itemsErr } = await supabase.from("order_items").delete().eq("order_id", orderId);
      if (itemsErr) throw itemsErr;
      const { error } = await supabase.from("orders").delete().eq("id", orderId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-customer-orders", userId] });
      toast.success("Order deleted");
      setDeleteOrderId(null);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteCustomer = useMutation({
    mutationFn: async () => {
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
      toast.success("Customer deleted");
      navigate("/admin/customers");
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (profileLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Customer not found.</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/admin/customers">← Back to Customers</Link>
        </Button>
      </div>
    );
  }

  const totalSpent = orders?.reduce((s, o) => s + Number(o.total), 0) ?? 0;

  return (
    <div>
      <Button variant="ghost" size="sm" className="mb-4" asChild>
        <Link to="/admin/customers"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Customers</Link>
      </Button>

      <h1 className="text-3xl font-serif font-bold mb-6 flex items-center justify-between">
        {profile.full_name || "Customer"}
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setShowDeleteCustomer(true)}
        >
          <UserX className="h-4 w-4 mr-1" /> Delete Customer
        </Button>
      </h1>

      {/* Profile Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Contact Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{profile.phone || "Not provided"}</div>
            <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />
              {[profile.address, profile.city, profile.state, profile.zip].filter(Boolean).join(", ") || "No address"}
            </div>
            <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground" />Joined {format(new Date(profile.created_at), "MMM d, yyyy")}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Order Summary</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><Package className="h-4 w-4 text-muted-foreground" />{orders?.length ?? 0} orders</div>
            <p className="text-2xl font-bold">${totalSpent.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Total spent</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Engagement</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2"><Star className="h-4 w-4 text-muted-foreground" />{reviews?.length ?? 0} reviews</div>
            <div className="flex items-center gap-2"><Heart className="h-4 w-4 text-muted-foreground" />{wishlist?.length ?? 0} wishlist items</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="orders">
        <TabsList>
          <TabsTrigger value="orders">Orders ({orders?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({reviews?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="wishlist">Wishlist ({wishlist?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          {!orders?.length ? (
            <p className="text-muted-foreground py-8 text-center">No orders yet.</p>
          ) : (
            <div className="border border-border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-16">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs">{o.id.slice(0, 8)}...</TableCell>
                      <TableCell className="text-muted-foreground">{format(new Date(o.created_at), "MMM d, yyyy")}</TableCell>
                      <TableCell>{o.order_items?.length ?? 0} item(s)</TableCell>
                      <TableCell className="font-medium">${Number(o.total).toFixed(2)}</TableCell>
                      <TableCell><Badge className={statusColor[o.status] ?? ""}>{o.status}</Badge></TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => updateStatus.mutate({ orderId: o.id, status: "completed" })}>
                              <CheckCircle className="h-4 w-4 mr-2" /> Mark Completed
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateStatus.mutate({ orderId: o.id, status: "refunded" })}>
                              <RotateCcw className="h-4 w-4 mr-2" /> Refund
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateStatus.mutate({ orderId: o.id, status: "credited" })}>
                              <CreditCard className="h-4 w-4 mr-2" /> Credit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => setDeleteOrderId(o.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" /> Delete Order
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="reviews">
          {!reviews?.length ? (
            <p className="text-muted-foreground py-8 text-center">No reviews yet.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <Card key={r.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{(r as any).products?.name}</p>
                        <div className="flex gap-0.5 my-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                          ))}
                        </div>
                        {r.title && <p className="text-sm font-medium">{r.title}</p>}
                        {r.comment && <p className="text-sm text-muted-foreground mt-1">{r.comment}</p>}
                      </div>
                      <span className="text-xs text-muted-foreground">{format(new Date(r.created_at), "MMM d, yyyy")}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="wishlist">
          {!wishlist?.length ? (
            <p className="text-muted-foreground py-8 text-center">No wishlist items.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {wishlist.map((w) => (
                <Card key={w.id}>
                  <CardContent className="p-4 flex items-center gap-3">
                    {(w as any).products?.image_url && (
                      <img src={(w as any).products.image_url} alt="" className="h-12 w-12 object-cover rounded" />
                    )}
                    <div>
                      <p className="font-medium text-sm">{(w as any).products?.name}</p>
                      <p className="text-xs text-muted-foreground">Added {format(new Date(w.created_at), "MMM d, yyyy")}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteOrderId} onOpenChange={(open) => !open && setDeleteOrderId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Order</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this order and all its items. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteOrderId && deleteOrder.mutate(deleteOrderId)}
            >
              {deleteOrder.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Customer Confirmation Dialog */}
      <AlertDialog open={showDeleteCustomer} onOpenChange={setShowDeleteCustomer}>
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
              onClick={() => deleteCustomer.mutate()}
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

export default CustomerDetailPage;
