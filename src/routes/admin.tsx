import { createFileRoute, Navigate, Outlet, useLocation } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AdminLayout, AdminLogin } from "@/components/store/AdminLayout";
import { useAuth } from "@/context/AuthContext";
import { orderService } from "@/services/orderService";
import { useCurrency } from "@/context/CurrencyContext";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Package,
  DollarSign,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  XCircle,
  BarChart3,
  Users,
  Star,
  Activity,
  CalendarDays,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useMemo, useCallback, memo } from "react";

export const Route = createFileRoute("/admin")({ component: AdminHome });

function LoadingScreen() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="size-8 animate-spin rounded-full border-2 border-muted border-t-foreground" />
        <p className="text-sm text-muted-foreground">Loading your workspace…</p>
      </div>
    </div>
  );
}

const AdminGate = ({ children }: { children: ReactNode }) => {
  const { isAdmin, ready, user } = useAuth();
  if (!ready) return <LoadingScreen />;
  if (!user) return <AdminLogin />;
  if (!isAdmin) return <Navigate to="/login" replace />;
  return <AdminLayout>{children}</AdminLayout>;
};

export const MemoizedAdminGate = memo(AdminGate);

function AdminHome() {
  const { pathname } = useLocation();
  const content = useMemo(() => (pathname === "/admin" ? <Overview /> : <Outlet />), [pathname]);
  return <MemoizedAdminGate>{content}</MemoizedAdminGate>;
}

type TimeRange = "7d" | "30d" | "90d";

function StatCard({
  label,
  value,
  change,
  icon: Icon,
  tone = "neutral",
  index = 0,
}: {
  label: string;
  value: string | number;
  change?: string | null | undefined;
  icon: typeof DollarSign;
  tone?: "neutral" | "positive" | "warning";
  index?: number;
}) {
  const positive = change?.startsWith("+");
  const negative = change?.startsWith("-");
  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.045, duration: 0.25 }}
      className="rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-md",
            tone === "positive"
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : tone === "warning"
                ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                : "bg-muted text-foreground",
          )}
        >
          <Icon className="size-[18px]" strokeWidth={1.8} />
        </span>
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight sm:text-[30px]">{value}</p>
        {change && (
          <span
            className={cn(
              "inline-flex items-center gap-1 pb-1 text-xs font-medium",
              positive
                ? "text-emerald-700 dark:text-emerald-400"
                : negative
                  ? "text-destructive"
                  : "text-muted-foreground",
            )}
          >
            {positive ? (
              <ArrowUpRight className="size-3.5" />
            ) : negative ? (
              <ArrowDownRight className="size-3.5" />
            ) : null}
            {change}
          </span>
        )}
      </div>
    </motion.article>
  );
}

function Overview() {
  const { formatPrice } = useCurrency();
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");
  const analytics = useQuery({
    queryKey: ["analytics", timeRange],
    queryFn: () => orderService.analytics(timeRange === "90d" ? "3m" : timeRange),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
  const orders = useQuery({
    queryKey: ["admin-orders"],
    queryFn: () => orderService.list(),
    staleTime: 60 * 1000,
  });

  const data = analytics.data;
  const orderRows = orders.data ?? [];
  const topProducts = useMemo(() => data?.topProducts?.slice(0, 5) ?? [], [data?.topProducts]);
  const completedOrders = useMemo(
    () => orderRows.filter((order) => order.status === "delivered").length,
    [orderRows],
  );

  const stats = [
    {
      label: "Total revenue",
      value: formatPrice(data?.revenue ?? 0),
      change: data?.revenueChange,
      icon: DollarSign,
      tone: "positive" as const,
    },
    {
      label: "Total orders",
      value: data?.orders ?? 0,
      change: data?.ordersChange,
      icon: ShoppingBag,
      tone: "neutral" as const,
    },
    {
      label: "Units sold",
      value: data?.unitsSold ?? 0,
      change: data?.unitsSoldChange,
      icon: Package,
      tone: "neutral" as const,
    },
    {
      label: "Average order value",
      value: formatPrice(data?.averageOrderValue ?? 0),
      change: data?.aovChange,
      icon: Activity,
      tone: "neutral" as const,
    },
  ];

  const healthItems = [
    {
      label: "Pending orders",
      value: data?.pendingOrders ?? 0,
      icon: Clock,
      note: "Awaiting processing",
    },
    {
      label: "Low stock products",
      value: data?.lowStock ?? 0,
      icon: AlertTriangle,
      note: "Consider replenishing",
    },
    {
      label: "Out of stock",
      value: data?.outOfStock ?? 0,
      icon: XCircle,
      note: "Unavailable to customers",
    },
  ];

  const refresh = useCallback(async () => {
    await Promise.all([analytics.refetch(), orders.refetch()]);
  }, [analytics.refetch, orders.refetch]);

  const isRefreshing = analytics.isFetching || orders.isFetching;

  return (
    <div className="space-y-7 sm:space-y-8">
      <section className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <BarChart3 className="size-4" /> Store overview
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Good to see you.</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Here’s a snapshot of what’s happening in your store.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-md border border-border bg-card p-1"
            aria-label="Analytics time range"
          >
            {(["7d", "30d", "90d"] as const).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setTimeRange(range)}
                aria-pressed={timeRange === range}
                className={cn(
                  "rounded px-3 py-2 text-xs font-medium transition-colors",
                  timeRange === range
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {range === "7d" ? "7 days" : range === "30d" ? "30 days" : "90 days"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={isRefreshing}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-primary px-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
          >
            <RefreshCw className={cn("size-4", isRefreshing && "animate-spin")} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </section>

      {(analytics.isError || orders.isError) && (
        <div
          role="alert"
          className="rounded-md border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          Some dashboard information could not be loaded. Try refreshing the page.
        </div>
      )}

      <section aria-label="Store performance" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.label} {...stat} index={index} />
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-semibold">Store health</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Items that may need your attention
              </p>
            </div>
            <span className="rounded-md bg-muted p-2 text-muted-foreground">
              <Activity className="size-4" />
            </span>
          </div>
          <div className="divide-y divide-border px-5 sm:px-6">
            {healthItems.map(({ label, value, icon: Icon, note }) => (
              <div key={label} className="flex items-center justify-between gap-4 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <Icon className="size-[17px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{label}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>
                  </div>
                </div>
                <span className="text-lg font-semibold tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-semibold">Top products</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Best-performing products in this period
              </p>
            </div>
            <Star className="size-4 text-muted-foreground" />
          </div>
          <div className="px-5 sm:px-6">
            {topProducts.length ? (
              topProducts.map((item, index) => {
                const share = data?.unitsSold ? (item.units / data.unitsSold) * 100 : 0;
                return (
                  <div
                    key={`${item.name}-${index}`}
                    className="flex items-center gap-3 border-b border-border py-4 last:border-0"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-foreground/70"
                          style={{ width: `${Math.min(100, Math.max(0, share))}%` }}
                        />
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums">{item.units}</p>
                      <p className="text-[11px] text-muted-foreground">sold</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center">
                <Package className="mx-auto size-7 text-muted-foreground/60" />
                <p className="mt-3 text-sm font-medium">No product sales yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Top products will appear here when sales come in.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card">
        <div className="flex flex-col gap-2 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold">Store activity</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              A few useful totals from your store
            </p>
          </div>
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-4" /> Selected period:{" "}
            {timeRange === "7d"
              ? "Last 7 days"
              : timeRange === "30d"
                ? "Last 30 days"
                : "Last 90 days"}
          </span>
        </div>
        <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Users className="size-4" /> New customers
            </div>
            <p className="mt-4 text-2xl font-semibold tabular-nums">{data?.newCustomers ?? "—"}</p>
          </div>
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Package className="size-4" /> Active products
            </div>
            <p className="mt-4 text-2xl font-semibold tabular-nums">{data?.totalProducts ?? "—"}</p>
          </div>
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <ShoppingBag className="size-4" /> Delivered orders
            </div>
            <p className="mt-4 text-2xl font-semibold tabular-nums">
              {orders.isLoading ? "—" : completedOrders}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
