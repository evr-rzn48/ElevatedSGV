import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Package, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function MyAccount() {
  const { user, loading: authLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const { data: ordersData, isLoading: ordersLoading } = trpc.orders.myOrders.useQuery({
    page: currentPage,
    limit: 10,
  });

  const { data: selectedOrder } = trpc.orders.myOrderById.useQuery(
    { id: selectedOrderId! },
    { enabled: selectedOrderId !== null }
  );

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your account...</p>
        </div>
      </div>
    );
  }

  const orders = ordersData?.orders || [];
  const totalPages = ordersData?.totalPages || 0;

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
      processing: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      shipped: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyles[status as keyof typeof statusStyles] || statusStyles.pending}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusStyles = {
      pending: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
      paid: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      refunded: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyles[status as keyof typeof statusStyles] || statusStyles.pending}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(date));
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">My Account</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.name || user.email}
          </p>
        </div>

        {/* Profile Card */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Name</p>
              <p className="font-medium">{user.name || "Not set"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Email</p>
              <p className="font-medium">{user.email || "Not set"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Member Since</p>
              <p className="font-medium">
                {formatDate(user.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Last Login</p>
              <p className="font-medium">
                {user.lastSignedIn ? formatDate(user.lastSignedIn) : "N/A"}
              </p>
            </div>
          </div>
        </Card>

        {/* Order History */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Order History</h2>
            <Link href="/">
              <Button variant="outline">Continue Shopping</Button>
            </Link>
          </div>

          {ordersLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <Card className="p-12 text-center">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground mb-6">
                Start shopping to see your orders here
              </p>
              <Link href="/">
                <Button>Browse Products</Button>
              </Link>
            </Card>
          ) : (
            <>
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id} className="p-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{order.orderNumber}</h3>
                          {getStatusBadge(order.status)}
                          {getPaymentStatusBadge(order.paymentStatus)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {JSON.parse(order.items).length} item(s) • {formatCurrency(order.total)}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View Details
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-4">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Order Details Dialog */}
      <Dialog open={selectedOrderId !== null} onOpenChange={() => setSelectedOrderId(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">Order Details</DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {/* Order Info */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-lg font-semibold">{selectedOrder.orderNumber}</h3>
                    {getStatusBadge(selectedOrder.status)}
                    {getPaymentStatusBadge(selectedOrder.paymentStatus)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Placed on {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>

                {/* Shipping Address */}
                <div>
                  <h4 className="font-semibold mb-2">Shipping Address</h4>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="font-medium">{selectedOrder.customerName}</p>
                    <p className="text-sm">{selectedOrder.shippingAddress1}</p>
                    {selectedOrder.shippingAddress2 && (
                      <p className="text-sm">{selectedOrder.shippingAddress2}</p>
                    )}
                    <p className="text-sm">
                      {selectedOrder.shippingCity}, {selectedOrder.shippingState}{" "}
                      {selectedOrder.shippingZip}
                    </p>
                    <p className="text-sm">{selectedOrder.shippingCountry}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h4 className="font-semibold mb-3">Order Items</h4>
                  <div className="border rounded-lg divide-y">
                    {JSON.parse(selectedOrder.items).map((item: any, index: number) => (
                      <div key={index} className="p-4 flex items-center gap-4">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-16 h-16 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{item.title}</p>
                          {item.variantTitle && (
                            <p className="text-sm text-muted-foreground">{item.variantTitle}</p>
                          )}
                          <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="bg-muted p-4 rounded-lg">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatCurrency(selectedOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>{formatCurrency(selectedOrder.shipping)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span>{formatCurrency(selectedOrder.tax)}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>{formatCurrency(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Fulfillment Status */}
                <div>
                  <h4 className="font-semibold mb-2">Fulfillment</h4>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    {/* Printify submission status */}
                    {(selectedOrder as any).printifySubmissionStatus && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Print Fulfillment:</span>
                        {(selectedOrder as any).printifySubmissionStatus === "submitted" && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            Submitted to Printify
                          </span>
                        )}
                        {(selectedOrder as any).printifySubmissionStatus === "pending" && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                            Pending Submission
                          </span>
                        )}
                        {(selectedOrder as any).printifySubmissionStatus === "failed" && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                            Submission Failed
                          </span>
                        )}
                        {(selectedOrder as any).printifySubmissionStatus === "skipped" && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                            Not Applicable
                          </span>
                        )}
                      </div>
                    )}

                    {/* Printify order ID */}
                    {(selectedOrder as any).printifyOrderId && (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Printify Order ID:</span>{" "}
                        <span className="font-mono text-xs">{(selectedOrder as any).printifyOrderId}</span>
                      </p>
                    )}

                    {/* Submitted at */}
                    {(selectedOrder as any).printifySubmittedAt && (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Submitted:</span>{" "}
                        {formatDate((selectedOrder as any).printifySubmittedAt)}
                      </p>
                    )}

                    {/* Tracking info */}
                    {selectedOrder.trackingNumber && (
                      <div className="pt-1">
                        <p className="text-sm">
                          <span className="text-muted-foreground">Tracking Number:</span>{" "}
                          {selectedOrder.trackingUrl ? (
                            <a
                              href={selectedOrder.trackingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent underline hover:no-underline"
                            >
                              {selectedOrder.trackingNumber}
                            </a>
                          ) : (
                            <span className="font-mono">{selectedOrder.trackingNumber}</span>
                          )}
                        </p>
                      </div>
                    )}

                    {/* No fulfillment info yet */}
                    {!(selectedOrder as any).printifySubmissionStatus && !selectedOrder.trackingNumber && (
                      <p className="text-sm text-muted-foreground italic">Your order is being prepared for fulfillment.</p>
                    )}
                  </div>
                </div>

                {/* Payment Info */}
                {selectedOrder.stripePaymentIntentId && (
                  <div>
                    <h4 className="font-semibold mb-2">Payment Information</h4>
                    <div className="bg-muted p-4 rounded-lg space-y-1">
                      <p className="text-sm">
                        <span className="text-muted-foreground">Payment ID:</span>{" "}
                        {selectedOrder.stripePaymentIntentId}
                      </p>
                      {selectedOrder.paidAt && (
                        <p className="text-sm">
                          <span className="text-muted-foreground">Paid on:</span>{" "}
                          {formatDate(selectedOrder.paidAt)}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
