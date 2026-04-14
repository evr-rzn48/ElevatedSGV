import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Package,
  ArrowLeft,
  CalendarClock,
  Layers,
} from "lucide-react";
import { toast } from "sonner";

type SyncRecord = {
  id?: number;
  lastSyncAt: Date | string;
  productsCount: number;
  variantsCount: number;
  imagesCount: number;
  status: "success" | "partial" | "failed";
  errorMessage?: string | null;
  durationMs?: number | null;
};

function StatusBadge({ status }: { status: "success" | "partial" | "failed" }) {
  if (status === "success") {
    return (
      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 gap-1">
        <CheckCircle2 className="h-3 w-3" /> Success
      </Badge>
    );
  }
  if (status === "partial") {
    return (
      <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 gap-1">
        <AlertTriangle className="h-3 w-3" /> Partial
      </Badge>
    );
  }
  return (
    <Badge className="bg-red-500/20 text-red-400 border-red-500/30 gap-1">
      <XCircle className="h-3 w-3" /> Failed
    </Badge>
  );
}

function formatDuration(ms?: number | null) {
  if (!ms) return "—";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

function timeAgo(date: Date | string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function AdminSync() {
  const { user, isAuthenticated } = useAuth();
  const [isSyncing, setIsSyncing] = useState(false);

  const utils = trpc.useUtils();

  const { data: syncStatus, isLoading: statusLoading } = trpc.printify.syncStatus.useQuery(undefined, {
    refetchInterval: 30_000, // refresh every 30s
  });

  const { data: syncHistory, isLoading: historyLoading } = trpc.printify.syncHistory.useQuery(undefined, {
    refetchInterval: 30_000,
  });

  const { data: cachedProducts } = trpc.printify.cachedProducts.useQuery();

  const triggerSync = trpc.printify.syncProducts.useMutation({
    onMutate: () => setIsSyncing(true),
    onSuccess: (result) => {
      setIsSyncing(false);
      utils.printify.syncStatus.invalidate();
      utils.printify.syncHistory.invalidate();
      utils.printify.cachedProducts.invalidate();
      const msg = `${result.productsCount} products synced in ${formatDuration(result.durationMs ?? undefined)}.${result.errorMessage ? ` Note: ${result.errorMessage}` : ""}`;
      if (result.status === "failed") {
        toast.error("Sync failed", { description: msg });
      } else if (result.status === "partial") {
        toast.warning("Sync partially completed", { description: msg });
      } else {
        toast.success("Sync completed", { description: msg });
      }
    },
    onError: (err) => {
      setIsSyncing(false);
      toast.error("Sync failed", { description: err.message });
    },
  });

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <Card className="max-w-md w-full border-border/50">
          <CardHeader>
            <CardTitle className="text-destructive">Access Denied</CardTitle>
            <CardDescription>Admin access required to view this page.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button variant="outline">Return Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const cachedCount = Array.isArray(cachedProducts) ? cachedProducts.length : 0;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border/40 bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/admin/orders">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Admin
            </Button>
          </Link>
          <div className="h-4 w-px bg-border" />
          <h1 className="font-semibold tracking-wide text-sm uppercase">Printify Sync</h1>
        </div>
      </div>

      <div className="container py-8 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Cached products */}
          <Card className="border-border/50 bg-card/50">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Package className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{cachedCount}</p>
                  <p className="text-xs text-muted-foreground">Cached Products</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Last sync time */}
          <Card className="border-border/50 bg-card/50">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Clock className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    {syncStatus?.lastSyncAt ? timeAgo(syncStatus.lastSyncAt) : "Never"}
                  </p>
                  <p className="text-xs text-muted-foreground">Last Sync</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Last sync status */}
          <Card className="border-border/50 bg-card/50">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <CalendarClock className="h-4 w-4 text-accent" />
                </div>
                <div>
                  {syncStatus ? (
                    <StatusBadge status={syncStatus.status} />
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">Last Status</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Schedule */}
          <Card className="border-border/50 bg-card/50">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Layers className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Daily</p>
                  <p className="text-xs text-muted-foreground">Midnight PST</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Last sync detail + manual trigger */}
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-base">Sync Status</CardTitle>
              <CardDescription>
                Products are automatically synced from Printify every 24 hours at midnight PST.
                You can also trigger a manual sync at any time.
              </CardDescription>
            </div>
            <Button
              onClick={() => triggerSync.mutate()}
              disabled={isSyncing}
              className="shrink-0 gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "Syncing…" : "Sync Now"}
            </Button>
          </CardHeader>
          {syncStatus && (
            <CardContent>
              <div className="rounded-lg border border-border/40 bg-muted/30 p-4 space-y-3 text-sm">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wide mb-1">Last Run</p>
                    <p className="font-medium">{formatDate(syncStatus.lastSyncAt)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wide mb-1">Products</p>
                    <p className="font-medium">{syncStatus.productsCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wide mb-1">Variants</p>
                    <p className="font-medium">{syncStatus.variantsCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wide mb-1">Duration</p>
                    <p className="font-medium">{formatDuration(syncStatus.durationMs)}</p>
                  </div>
                </div>
                {syncStatus.errorMessage && (
                  <div className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-amber-400 text-xs">
                    {syncStatus.errorMessage}
                  </div>
                )}
              </div>
            </CardContent>
          )}
          {!syncStatus && !statusLoading && (
            <CardContent>
              <p className="text-sm text-muted-foreground">No sync records yet. Click "Sync Now" to run the first sync.</p>
            </CardContent>
          )}
        </Card>

        {/* Sync history table */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-base">Sync History</CardTitle>
            <CardDescription>Last 10 sync runs</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {historyLoading ? (
              <div className="p-6 text-sm text-muted-foreground">Loading history…</div>
            ) : !syncHistory || syncHistory.length === 0 ? (
              <div className="p-6 text-sm text-muted-foreground">No sync history yet.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-border/40">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">Date</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">Status</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground text-right">Products</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground text-right">Variants</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground text-right">Duration</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(syncHistory as SyncRecord[]).map((record, i) => (
                    <TableRow key={record.id ?? i} className="border-border/40 hover:bg-muted/20">
                      <TableCell className="text-sm">
                        <div>{formatDate(record.lastSyncAt)}</div>
                        <div className="text-xs text-muted-foreground">{timeAgo(record.lastSyncAt)}</div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={record.status} />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{record.productsCount}</TableCell>
                      <TableCell className="text-right tabular-nums">{record.variantsCount}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatDuration(record.durationMs)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                        {record.errorMessage || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Info card */}
        <Card className="border-border/50 bg-muted/20">
          <CardContent className="pt-5 pb-4">
            <div className="flex gap-3">
              <CalendarClock className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">How automatic sync works</p>
                <p>
                  A scheduled job runs every day at <strong>midnight Pacific Time</strong> and fetches all published products
                  from your Printify account, updating the local cache. This ensures the shop always reflects your latest
                  Printify catalog without requiring manual intervention.
                </p>
                <p>
                  The cache is also used as a fallback when the Printify API is slow — product detail pages check the cache
                  first and only call the live API if the product isn't found locally.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
