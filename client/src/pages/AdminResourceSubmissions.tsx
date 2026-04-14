import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
} from "lucide-react";
import { Link } from "wouter";
import SiteHeader from "@/components/SiteHeader";

type Submission = {
  id: number;
  title: string;
  url: string;
  description: string | null;
  category: string;
  submitterName: string | null;
  submitterEmail: string | null;
  status: "pending" | "approved" | "rejected";
  adminNotes: string | null;
  reviewedAt: Date | string | null;
  createdAt: Date | string;
};

const statusConfig = {
  pending: { label: "Pending", icon: Clock, className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
  approved: { label: "Approved", icon: CheckCircle2, className: "bg-green-500/10 text-green-600 border-green-500/20" },
  rejected: { label: "Rejected", icon: XCircle, className: "bg-red-500/10 text-red-600 border-red-500/20" },
};

export default function AdminResourceSubmissions() {
  const [statusFilter, setStatusFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [page, setPage] = useState(1);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [adminNotes, setAdminNotes] = useState("");

  const { data, isLoading, refetch } = trpc.resourceSubmissions.list.useQuery({
    status: statusFilter === "all" ? undefined : statusFilter,
    page,
    limit: 20,
  });

  const updateStatusMutation = trpc.resourceSubmissions.updateStatus.useMutation({
    onSuccess: (_, variables) => {
      toast.success(
        variables.status === "approved" ? "Resource approved!" : "Submission rejected",
        { description: variables.status === "approved" ? "The resource has been marked as approved." : "The submission has been rejected." }
      );
      setSelectedSubmission(null);
      setAdminNotes("");
      refetch();
    },
    onError: (err) => {
      toast.error("Update failed", { description: err.message });
    },
  });

  const handleReview = (submission: Submission) => {
    setSelectedSubmission(submission);
    setAdminNotes(submission.adminNotes ?? "");
  };

  const handleUpdateStatus = (status: "approved" | "rejected") => {
    if (!selectedSubmission) return;
    updateStatusMutation.mutate({ id: selectedSubmission.id, status, adminNotes: adminNotes || undefined });
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const submissions: Submission[] = (data?.submissions ?? []) as Submission[];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1 container py-10">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-2">
          <Link href="/admin/orders" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← Admin
          </Link>
        </div>
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold">Resource Submissions</h1>
            <p className="text-muted-foreground mt-1">
              Review community-suggested resources for the library.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v as any); setPage(1); }}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Submissions List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
            <Inbox className="h-12 w-12 mb-4 opacity-30" />
            <p className="font-medium">No {statusFilter === "all" ? "" : statusFilter} submissions</p>
            <p className="text-sm mt-1">Community resource suggestions will appear here.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">{total} submission{total !== 1 ? "s" : ""}</p>
            <div className="grid gap-4">
              {submissions.map((sub) => {
                const cfg = statusConfig[sub.status];
                const StatusIcon = cfg.icon;
                return (
                  <Card
                    key={sub.id}
                    className="cursor-pointer hover:border-border/80 hover:shadow-sm transition-all duration-200"
                    onClick={() => handleReview(sub)}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-sm truncate">{sub.title}</h3>
                            <Badge variant="outline" className={`text-xs shrink-0 ${cfg.className}`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {cfg.label}
                            </Badge>
                          </div>
                          <a
                            href={sub.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs text-accent hover:underline flex items-center gap-1 mb-2"
                          >
                            {sub.url.length > 60 ? sub.url.slice(0, 60) + "…" : sub.url}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          {sub.description && (
                            <p className="text-xs text-muted-foreground line-clamp-2">{sub.description}</p>
                          )}
                        </div>
                        <div className="text-right text-xs text-muted-foreground shrink-0">
                          <p className="capitalize font-medium text-foreground/70">{sub.category.replace(/-/g, " ")}</p>
                          <p className="mt-1">{formatDate(sub.createdAt)}</p>
                          {sub.submitterName && <p className="mt-0.5">by {sub.submitterName}</p>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-8">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Review Dialog */}
      <Dialog open={!!selectedSubmission} onOpenChange={(open) => { if (!open) { setSelectedSubmission(null); setAdminNotes(""); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Review Submission</DialogTitle>
            <DialogDescription>Approve or reject this community resource suggestion.</DialogDescription>
          </DialogHeader>
          {selectedSubmission && (
            <div className="space-y-4 pt-2">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Resource</p>
                <p className="font-semibold">{selectedSubmission.title}</p>
                <a
                  href={selectedSubmission.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-accent hover:underline flex items-center gap-1 mt-1"
                >
                  {selectedSubmission.url} <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {selectedSubmission.description && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Description</p>
                  <p className="text-sm">{selectedSubmission.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Category</p>
                  <p className="capitalize">{selectedSubmission.category.replace(/-/g, " ")}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Submitted</p>
                  <p>{formatDate(selectedSubmission.createdAt)}</p>
                </div>
                {selectedSubmission.submitterName && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Submitter</p>
                    <p>{selectedSubmission.submitterName}</p>
                  </div>
                )}
                {selectedSubmission.submitterEmail && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Email</p>
                    <p className="text-xs break-all">{selectedSubmission.submitterEmail}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Admin Notes (optional)</p>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add internal notes about this submission…"
                  rows={3}
                  maxLength={1000}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  className="flex-1 gap-2 bg-green-600 hover:bg-green-700 text-white"
                  disabled={updateStatusMutation.isPending}
                  onClick={() => handleUpdateStatus("approved")}
                >
                  <CheckCircle2 className="h-4 w-4" /> Approve
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2 border-red-500/30 text-red-600 hover:bg-red-500/10"
                  disabled={updateStatusMutation.isPending}
                  onClick={() => handleUpdateStatus("rejected")}
                >
                  <XCircle className="h-4 w-4" /> Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
