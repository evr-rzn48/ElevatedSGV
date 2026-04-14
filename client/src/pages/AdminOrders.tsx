import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Package,
  DollarSign,
  Clock,
  CheckCircle2,
  RefreshCw,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Link } from "wouter";

type Order = {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  total: number;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  createdAt: Date | string;
  items: string;
  shippingAddress1: string;
  shippingAddress2?: string | null;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
  shippingCountry: string;
  subtotal: number;
  shipping: number;
  tax: number;
  stripePaymentIntentId?: string | null;
  printifyOrderId?: string | null;
  printifySubmissionStatus?: string | null;
  printifySubmissionError?: string | null;
  printifySubmittedAt?: Date | string | null;
  stripeCheckoutSessionId?: string | null;
  paidAt?: Date | string | null;
  userId?: number | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  notes?: string | null;
  updatedAt?: Date | string;
};

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const utils = trpc.useUtils();

  const { data, isLoading, refetch } = trpc.orders.getAll.useQuery({
    page,
    limit: 20,
    paymentStatus: paymentStatusFilter as any,
    status: orderStatusFilter as any,
  });

  const updateStatusMutation = trpc.orders.updateStatus.useMutation({
    onSuccess: () => {
      refetch();
      setSelectedOrder(null);
    },
  });

  const submitToPrintifyMutation = trpc.orders.submitToPrintify.useMutation({
    onSuccess: (result) => {
      toast.success("Submitted to Production", {
        description: `Order submitted successfully. Printify ID: ${result.printifyOrderId}`,
      });
      refetch();
      setSelectedOrder(null);
    },
    onError: (error) => {
      toast.error("Submission Failed", {
        description: error.message,
      });
    },
  });

  const retryPrintifyMutation = trpc.orders.retryPrintifySubmission.useMutation({
    onSuccess: (result) => {
      toast.success("Retry Successful", {
        description: `Order re-submitted to Printify. ID: ${result.printifyOrderId}`,
      });
      // Optimistically update the selected order state so the UI reflects the new status
      if (selectedOrder) {
        setSelectedOrder({
          ...selectedOrder,
          printifyOrderId: result.printifyOrderId ?? selectedOrder.printifyOrderId,
          printifySubmissionStatus: "submitted",
          printifySubmissionError: null,
        });
      }
      refetch();
    },
    onError: (error) => {
      toast.error("Retry Failed", {
        description: error.message,
      });
      // Refresh to get the latest failure state from the server
      refetch();
    },
  });

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return "—";
    const dateObj = typeof date === "string" ? new Date(date) : date;
    return dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPaymentStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "outline",
      paid: "default",
      failed: "destructive",
      refunded: "secondary",
    };
    return (
      <Badge variant={variants[status] || "outline"} className="capitalize">
        {status}
      </Badge>
    );
  };

  const getOrderStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "outline",
      processing: "secondary",
      shipped: "default",
      delivered: "default",
      cancelled: "destructive",
    };
    return (
      <Badge variant={variants[status] || "outline"} className="capitalize">
        {status}
      </Badge>
    );
  };

  const getPrintifyStatusBadge = (status: string | null | undefined) => {
    if (!status) return null;
    const config: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      submitted: { label: "Submitted", variant: "default" },
      pending: { label: "Pending", variant: "outline" },
      failed: { label: "Failed", variant: "destructive" },
      skipped: { label: "Skipped", variant: "secondary" },
    };
    const c = config[status] ?? { label: status, variant: "outline" as const };
    return (
      <Badge variant={c.variant} className="capitalize text-xs">
        {c.label}
      </Badge>
    );
  };

  const handleStatusUpdate = (orderId: number, newStatus: string) => {
    updateStatusMutation.mutate({ id: orderId, status: newStatus as any });
  };

  const handleSendToPrintify = (orderId: number) => {
    if (confirm("Submit this order for production and fulfillment?")) {
      submitToPrintifyMutation.mutate({ orderId });
    }
  };

  const handleRetryPrintify = (orderId: number, orderNumber: string) => {
    if (
      confirm(
        `Retry Printify submission for order ${orderNumber}?\n\nThis will re-attempt to send the order to the Etsy shop for fulfillment.`
      )
    ) {
      retryPrintifyMutation.mutate({ orderId });
    }
  };

  /** Determine whether the Retry button should be shown for an order */
  const shouldShowRetry = (order: Order): boolean => {
    if (order.paymentStatus !== "paid") return false;
    const status = order.printifySubmissionStatus;
    // Show retry when: failed, skipped, or paid with no submission attempt yet but no printifyOrderId
    return status === "failed" || status === "skipped" || (!order.printifyOrderId && !status);
  };

  /** Determine whether the first-time "Send to Production" button should be shown */
  const shouldShowFirstSubmit = (order: Order): boolean => {
    if (order.paymentStatus !== "paid") return false;
    if (order.printifyOrderId) return false;
    // Only show first-submit if there was no previous attempt at all
    return !order.printifySubmissionStatus;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-20 items-center justify-between">
          <Link href="/">
            <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tighter cursor-pointer">
              VISIONST48
            </h1>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/admin/sync" className="text-sm hover:text-accent transition-colors">
              Printify Sync
            </Link>
            <Link href="/" className="text-sm hover:text-accent transition-colors">
              Back to Store
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12 px-4">
        <div className="container max-w-7xl">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data?.total || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Payment</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data?.orders.filter((o) => o.paymentStatus === "pending").length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Paid Orders</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data?.orders.filter((o) => o.paymentStatus === "paid").length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data?.orders.filter((o) => o.status === "delivered").length || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Orders Table */}
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <CardTitle>Orders</CardTitle>
                  <CardDescription>Manage and track all customer orders</CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Payment Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Payments</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                      <SelectItem value="refunded">Refunded</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={orderStatusFilter} onValueChange={setOrderStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Order Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">Loading orders...</div>
              ) : data?.orders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No orders found matching your filters.
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order #</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Payment</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Fulfillment</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data?.orders.map((order) => (
                          <TableRow key={order.id} className="cursor-pointer hover:bg-muted/50">
                            <TableCell className="font-medium">{order.orderNumber}</TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">{order.customerName}</span>
                                <span className="text-xs text-muted-foreground">
                                  {order.customerEmail}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{formatDate(order.createdAt)}</TableCell>
                            <TableCell className="font-semibold">
                              {formatCurrency(order.total)}
                            </TableCell>
                            <TableCell>{getPaymentStatusBadge(order.paymentStatus)}</TableCell>
                            <TableCell>{getOrderStatusBadge(order.status)}</TableCell>
                            <TableCell>
                              {(order as any).printifySubmissionStatus ? (
                                getPrintifyStatusBadge((order as any).printifySubmissionStatus)
                              ) : order.printifyOrderId ? (
                                <Badge variant="default" className="text-xs">Submitted</Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedOrder(order as Order)}
                              >
                                View Details
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {data && data.totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                      <div className="text-sm text-muted-foreground">
                        Page {data.page} of {data.totalPages} ({data.total} total orders)
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page === 1}
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" />
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                          disabled={page === data.totalPages}
                        >
                          Next
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle>Order {selectedOrder.orderNumber}</DialogTitle>
                <DialogDescription>
                  Placed on {formatDate(selectedOrder.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Customer & Shipping Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-2">Customer Information</h3>
                    <div className="text-sm space-y-1">
                      <p>{selectedOrder.customerName}</p>
                      <p className="text-muted-foreground">{selectedOrder.customerEmail}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Shipping Address</h3>
                    <div className="text-sm space-y-1">
                      <p>{selectedOrder.shippingAddress1}</p>
                      {selectedOrder.shippingAddress2 && <p>{selectedOrder.shippingAddress2}</p>}
                      <p>
                        {selectedOrder.shippingCity}, {selectedOrder.shippingState}{" "}
                        {selectedOrder.shippingZip}
                      </p>
                      <p>{selectedOrder.shippingCountry}</p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="font-semibold mb-3">Order Items</h3>
                  <div className="border rounded-lg divide-y">
                    {JSON.parse(selectedOrder.items).map((item: any, index: number) => (
                      <div key={index} className="p-4 flex justify-between items-center">
                        <div className="flex gap-4">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-16 h-16 object-cover rounded"
                            />
                          )}
                          <div>
                            <p className="font-medium">{item.title}</p>
                            {item.variantTitle && (
                              <p className="text-sm text-muted-foreground">{item.variantTitle}</p>
                            )}
                            <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                            {item.productId && (
                              <p className="text-xs text-muted-foreground font-mono">
                                Product ID: {item.productId}
                              </p>
                            )}
                          </div>
                        </div>
                        <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>{formatCurrency(selectedOrder.shipping)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax</span>
                    <span>{formatCurrency(selectedOrder.tax)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg border-t pt-2">
                    <span>Total</span>
                    <span>{formatCurrency(selectedOrder.total)}</span>
                  </div>
                </div>

                {/* Payment Info */}
                <div>
                  <h3 className="font-semibold mb-2">Payment Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Payment Status:</span>
                      {getPaymentStatusBadge(selectedOrder.paymentStatus)}
                    </div>
                    {selectedOrder.paidAt && (
                      <div className="flex justify-between">
                        <span>Paid At:</span>
                        <span>{formatDate(selectedOrder.paidAt)}</span>
                      </div>
                    )}
                    {selectedOrder.stripePaymentIntentId && (
                      <div className="flex justify-between">
                        <span>Payment Intent ID:</span>
                        <span className="font-mono text-xs">
                          {selectedOrder.stripePaymentIntentId}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Production Fulfillment Section */}
                <div>
                  <h3 className="font-semibold mb-3">Production Fulfillment</h3>

                  {/* Submission status summary */}
                  {selectedOrder.printifySubmissionStatus && (
                    <div className="mb-4 p-3 rounded-lg border bg-muted/40 space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Printify Status:</span>
                        {getPrintifyStatusBadge(selectedOrder.printifySubmissionStatus)}
                      </div>
                      {selectedOrder.printifyOrderId && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Printify Order ID:</span>
                          <span className="font-mono text-xs">{selectedOrder.printifyOrderId}</span>
                        </div>
                      )}
                      {selectedOrder.printifySubmittedAt && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Submitted At:</span>
                          <span>{formatDate(selectedOrder.printifySubmittedAt)}</span>
                        </div>
                      )}
                      {selectedOrder.printifySubmissionError && (
                        <div className="mt-2 p-2 rounded bg-destructive/10 border border-destructive/20">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                            <div>
                              <p className="text-xs font-medium text-destructive">Submission Error</p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {selectedOrder.printifySubmissionError}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tracking info (when available) */}
                  {selectedOrder.printifyOrderId && (
                    <div className="mb-4 space-y-2 text-sm">
                      {selectedOrder.trackingNumber && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tracking Number:</span>
                          <span className="font-mono text-xs">{selectedOrder.trackingNumber}</span>
                        </div>
                      )}
                      {selectedOrder.trackingUrl && (
                        <div>
                          <a
                            href={selectedOrder.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline text-sm"
                          >
                            Track Shipment →
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-3">
                    {/* First-time submit (no previous attempt) */}
                    {shouldShowFirstSubmit(selectedOrder) && (
                      <Button
                        onClick={() => handleSendToPrintify(selectedOrder.id)}
                        disabled={submitToPrintifyMutation.isPending}
                      >
                        {submitToPrintifyMutation.isPending ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          "Send to Production"
                        )}
                      </Button>
                    )}

                    {/* Retry button — shown for failed/skipped/unsubmitted paid orders */}
                    {shouldShowRetry(selectedOrder) &&
                      !shouldShowFirstSubmit(selectedOrder) && (
                        <Button
                          variant="outline"
                          onClick={() =>
                            handleRetryPrintify(selectedOrder.id, selectedOrder.orderNumber)
                          }
                          disabled={retryPrintifyMutation.isPending}
                          className="border-amber-500/50 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 dark:text-amber-400"
                        >
                          {retryPrintifyMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Retrying...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Retry Printify Submission
                            </>
                          )}
                        </Button>
                      )}

                    {/* Already submitted — no action needed */}
                    {selectedOrder.printifyOrderId &&
                      selectedOrder.printifySubmissionStatus === "submitted" && (
                        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Order submitted to Printify for fulfillment</span>
                        </div>
                      )}
                  </div>

                  {/* Helper text */}
                  {(shouldShowFirstSubmit(selectedOrder) ||
                    (shouldShowRetry(selectedOrder) && !shouldShowFirstSubmit(selectedOrder))) && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {shouldShowRetry(selectedOrder) && !shouldShowFirstSubmit(selectedOrder)
                        ? "The previous submission attempt failed. Retrying will re-send this order to the Etsy shop via Printify."
                        : "Submit this order for production and fulfillment via Printify."}
                    </p>
                  )}
                </div>

                {/* Update Status */}
                <div>
                  <h3 className="font-semibold mb-3">Update Order Status</h3>
                  <div className="flex gap-2 flex-wrap">
                    {["pending", "processing", "shipped", "delivered", "cancelled"].map(
                      (status) => (
                        <Button
                          key={status}
                          variant={selectedOrder.status === status ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleStatusUpdate(selectedOrder.id, status)}
                          disabled={updateStatusMutation.isPending}
                          className="capitalize"
                        >
                          {status}
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
