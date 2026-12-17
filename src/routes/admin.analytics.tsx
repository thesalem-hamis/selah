import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { orderService } from "@/services/orderService";
import { useCurrency } from "@/context/CurrencyContext";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  TrendingUp,
  DollarSign,
  Users,
  ShoppingBag,
  BarChart3,
  LineChart,
  Download,
  RefreshCw,
  ArrowUpRight,
  Target,
  Activity,
  Star,
  Clock,
  ChevronDown,
  Package,
  CalendarDays,
  AlertCircle,
  Loader2,
  FileSpreadsheet,
} from "lucide-react";

export const Route = createFileRoute("/admin/analytics")({
  component: AnalyticsAdmin,
});

type TimeRange = "7d" | "30d" | "90d" | "12m";
type ChartType = "bar" | "line";

function AnalyticsAdmin() {
  const { formatPrice } = useCurrency();

  const [timeRange, setTimeRange] = useState<TimeRange>("12m");
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [showDetailedStats, setShowDetailedStats] = useState(false);

  const query = useQuery({
    queryKey: ["analytics", timeRange],
    queryFn: () => orderService.analytics(timeRange as "7d" | "30d" | "12m" | "today" | "3m"),
  });

  const { data, isLoading, isError, refetch, isFetching } = query;

  const series = data?.series ?? [];
  const topProducts = data?.topProducts ?? [];

  const metrics = useMemo(() => {
    if (!data) return null;

    const totalOrders = data.orders ?? 0;
    const totalRevenue = data.revenue ?? 0;
    const customerCount = data.customers ?? 0;

    return {
      ...data,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      ordersPerCustomer: customerCount > 0 ? totalOrders / customerCount : 0,
      revenuePerCustomer: customerCount > 0 ? totalRevenue / customerCount : 0,
    };
  }, [data]);

  const maxRevenue = useMemo(() => {
    if (!series.length) return 1;

    return Math.max(...series.map((item) => item.revenue ?? 0), 1);
  }, [series]);

  const peakMonth = useMemo(() => {
    if (!series.length) return "N/A";

    return series.reduce((highest, current) =>
      (current.revenue ?? 0) > (highest.revenue ?? 0) ? current : highest,
    ).month;
  }, [series]);

  const timeRanges: { value: TimeRange; label: string }[] = [
    { value: "7d", label: "7 days" },
    { value: "30d", label: "30 days" },
    { value: "90d", label: "90 days" },
    { value: "12m", label: "12 months" },
  ];

  const stats = [
    {
      label: "Paid revenue",
      value: formatPrice(metrics?.paidRevenue ?? 0),
      description: "Revenue from paid orders",
      icon: DollarSign,
      accent: "text-emerald-600",
      iconBg: "bg-emerald-500/10",
    },
    {
      label: "Total customers",
      value: metrics?.customers ?? 0,
      description: "Registered customers",
      icon: Users,
      accent: "text-blue-600",
      iconBg: "bg-blue-500/10",
    },
    {
      label: "Conversion rate",
      value: `${metrics?.conversionRate ?? 0}%`,
      description: "Visitor-to-customer conversion",
      icon: Target,
      accent: "text-violet-600",
      iconBg: "bg-violet-500/10",
    },
    {
      label: "Average order value",
      value: formatPrice(metrics?.averageOrderValue ?? 0),
      description: "Average revenue per order",
      icon: ShoppingBag,
      accent: "text-amber-600",
      iconBg: "bg-amber-500/10",
    },
  ];

  const detailedStats = [
    {
      label: "Average order value",
      value: formatPrice(metrics?.averageOrderValue ?? 0),
      icon: ShoppingBag,
    },
    {
      label: "Orders per customer",
      value: metrics?.ordersPerCustomer?.toFixed(1) ?? "0",
      icon: Activity,
    },
    {
      label: "Revenue per customer",
      value: formatPrice(metrics?.revenuePerCustomer ?? 0),
      icon: DollarSign,
    },
    {
      label: "Top product",
      value: topProducts[0]?.name ?? "N/A",
      icon: Star,
    },
    {
      label: "Units sold",
      value: metrics?.unitsSold ?? 0,
      icon: Package,
    },
    {
      label: "Peak month",
      value: peakMonth,
      icon: TrendingUp,
    },
  ];

  const exportReport = () => {
    if (!data) return;

    const rows = [
      ["Selah Girl Studio - Analytics Report"],
      ["Period", timeRanges.find((range) => range.value === timeRange)?.label ?? timeRange],
      [],
      ["Performance metrics", "Value"],
      ["Paid revenue", metrics?.paidRevenue ?? 0],
      ["Total revenue", metrics?.revenue ?? 0],
      ["Total orders", metrics?.orders ?? 0],
      ["Total customers", metrics?.customers ?? 0],
      ["Conversion rate", `${metrics?.conversionRate ?? 0}%`],
      ["Average order value", metrics?.averageOrderValue ?? 0],
      [],
      ["Revenue overview"],
      ["Period", "Revenue"],
      ...series.map((item) => [item.month, item.revenue ?? 0]),
      [],
      ["Top products"],
      ["Product", "Units sold", "Revenue"],
      ...topProducts
        .slice(0, 5)
        .map((product) => [product.name, product.units, product.revenue ?? 0]),
    ];

    const escapeCell = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = rows.map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `selah-analytics-${timeRange}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderChart = () => {
    if (isLoading) {
      return (
        <div className="flex h-[280px] items-end gap-3 px-2 pb-7">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="flex-1 animate-pulse rounded-t-sm bg-muted"
              style={{
                height: `${25 + ((index * 17) % 60)}%`,
              }}
            />
          ))}
        </div>
      );
    }

    if (isError) {
      return (
        <div className="flex h-[280px] flex-col items-center justify-center text-center">
          <AlertCircle className="size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">Unable to load revenue data</p>
          <p className="mt-1 text-xs text-muted-foreground">Please try refreshing the report.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 text-xs font-semibold text-foreground underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      );
    }

    if (!series.length) {
      return (
        <div className="flex h-[280px] flex-col items-center justify-center text-center">
          <BarChart3 className="size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">No revenue data available</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Revenue activity will appear here when available.
          </p>
        </div>
      );
    }

    if (chartType === "bar") {
      return (
        <div className="flex h-[280px] items-end gap-2 border-b border-border px-1 pb-0 sm:gap-3 sm:px-3">
          {series.map((point, index) => {
            const height = Math.max(0, ((point.revenue ?? 0) / maxRevenue) * 100);

            return (
              <div
                key={point.month}
                className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              >
                <div className="pointer-events-none absolute bottom-[calc(100%-12px)] z-10 mb-2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1.5 text-[10px] font-medium text-background opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                  {formatPrice(point.revenue ?? 0)}
                </div>

                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.035,
                    ease: "easeOut",
                  }}
                  className={cn(
                    "w-full max-w-12 rounded-t-sm transition-colors",
                    index === series.length - 1
                      ? "bg-foreground"
                      : "bg-primary/30 group-hover:bg-primary/70",
                  )}
                  style={{ minHeight: height > 0 ? 4 : 0 }}
                />

                <span className="mt-3 h-5 whitespace-nowrap text-[9px] font-medium text-muted-foreground">
                  {point.month}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    const chartWidth = 100;
    const chartHeight = 52;
    const coordinates = series.map((point, index) => {
      const x = series.length > 1 ? 4 + (index / (series.length - 1)) * 92 : 50;

      const y = chartHeight - 5 - ((point.revenue ?? 0) / maxRevenue) * 42;

      return {
        x,
        y,
        month: point.month,
        revenue: point.revenue ?? 0,
      };
    });

    const linePath = coordinates
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
      .join(" ");

    const lastCoord = coordinates[coordinates.length - 1];
    const firstCoord = coordinates[0];
    const areaPath =
      coordinates.length > 0 && lastCoord && firstCoord
        ? `${linePath} L ${lastCoord.x} ${chartHeight} L ${firstCoord.x} ${chartHeight} Z`
        : "";

    return (
      <div className="relative h-[280px] pb-7">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="h-full w-full overflow-visible"
          preserveAspectRatio="none"
          role="img"
          aria-label="Revenue trend chart"
        >
          {[10, 20, 30, 40, 50].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2={chartWidth}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.09"
              strokeDasharray="3 3"
            />
          ))}

          <defs>
            <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.17" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path d={areaPath} fill="url(#revenueArea)" />

          <motion.path
            d={linePath}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="0.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
          />

          {coordinates.map((point, index) => (
            <g key={point.month}>
              <circle cx={point.x} cy={point.y} r="2.4" fill="hsl(var(--primary))" />
              <title>{`${point.month}: ${formatPrice(point.revenue)}`}</title>
            </g>
          ))}
        </svg>

        <div
          className="absolute bottom-0 left-0 right-0 grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
          }}
        >
          {series.map((point) => (
            <span
              key={point.month}
              className="truncate text-center text-[9px] font-medium text-muted-foreground"
            >
              {point.month}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-16">
      {/* Page heading */}
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end"
      >
        <div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <BarChart3 className="size-3.5" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
              Store performance
            </span>
          </div>

          <h1
            className="mt-2 text-3xl text-foreground sm:text-4xl"
            style={{
              fontFamily: "var(--font-selah)",
              fontWeight: 300,
            }}
          >
            Analytics
          </h1>

          <p className="mt-1.5 max-w-lg text-sm text-muted-foreground">
            Understand your revenue, customers and product performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportReport}
            disabled={!data || isLoading}
            className="inline-flex h-10 items-center justify-center gap-2 border border-border bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="size-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh analytics"
            className="inline-flex size-10 items-center justify-center border border-border bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} />
          </button>
        </div>
      </motion.header>

      {/* Period selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Performance overview</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Review your store's performance over time.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-md border border-border bg-muted/40 p-1">
          {timeRanges.map((range) => (
            <button
              key={range.value}
              type="button"
              onClick={() => setTimeRange(range.value)}
              className={cn(
                "rounded px-3 py-2 text-[11px] font-medium transition-all",
                timeRange === range.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.article
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            className="min-w-0 rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/20 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>

              <div
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-md",
                  stat.iconBg,
                  stat.accent,
                )}
              >
                <stat.icon className="size-4" />
              </div>
            </div>

            {isLoading ? (
              <div className="mt-5 h-8 w-32 animate-pulse rounded bg-muted" />
            ) : (
              <p
                className="mt-5 truncate text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]"
                title={String(stat.value)}
              >
                {stat.value}
              </p>
            )}

            <p className="mt-1.5 text-[11px] text-muted-foreground">{stat.description}</p>
          </motion.article>
        ))}
      </section>

      {isError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="size-4 shrink-0 text-destructive" />
            <div>
              <p className="text-sm font-medium text-foreground">Analytics could not be loaded.</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Check your connection and try again.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            className="text-left text-xs font-semibold text-foreground underline underline-offset-4"
          >
            Retry
          </button>
        </div>
      )}

      {/* Revenue chart */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">Revenue overview</h2>
              <span className="rounded bg-muted px-2 py-0.5 text-[9px] font-medium text-muted-foreground">
                {timeRanges.find((range) => range.value === timeRange)?.label}
              </span>
            </div>

            <p className="mt-1 text-xs text-muted-foreground">
              Revenue generated across the selected period.
            </p>
          </div>

          <div className="flex w-fit items-center rounded-md border border-border bg-background p-1">
            <button
              type="button"
              onClick={() => setChartType("bar")}
              aria-label="Show bar chart"
              aria-pressed={chartType === "bar"}
              className={cn(
                "flex size-8 items-center justify-center rounded transition-colors",
                chartType === "bar"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <BarChart3 className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => setChartType("line")}
              aria-label="Show line chart"
              aria-pressed={chartType === "line"}
              className={cn(
                "flex size-8 items-center justify-center rounded transition-colors",
                chartType === "line"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <LineChart className="size-4" />
            </button>
          </div>
        </div>

        <div className="px-4 pb-4 pt-6 sm:px-6">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Total revenue
              </p>
              {isLoading ? (
                <div className="mt-2 h-8 w-36 animate-pulse rounded bg-muted" />
              ) : (
                <p className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {formatPrice(metrics?.revenue ?? 0)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <CalendarDays className="size-3.5" />
              <span>Revenue by period</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${chartType}-${timeRange}-${isLoading ? "loading" : "ready"}`}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              {renderChart()}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.section>

      {/* Detailed statistics */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <button
          type="button"
          onClick={() => setShowDetailedStats((current) => !current)}
          aria-expanded={showDetailedStats}
          className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-muted/30 sm:px-5"
        >
          <div>
            <h2 className="text-sm font-semibold text-foreground">Detailed statistics</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Additional indicators for your store.
            </p>
          </div>

          <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border">
            <ChevronDown
              className={cn(
                "size-4 text-muted-foreground transition-transform",
                showDetailedStats && "rotate-180",
              )}
            />
          </div>
        </button>

        <AnimatePresence initial={false}>
          {showDetailedStats && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="grid border-t border-border sm:grid-cols-2 lg:grid-cols-3">
                {detailedStats.map((item, index) => (
                  <div
                    key={item.label}
                    className={cn(
                      "flex min-w-0 items-center gap-3 px-4 py-4 sm:px-5",
                      index !== 0 && "border-t border-border sm:border-t-0",
                      index % 3 !== 0 && "lg:border-l lg:border-border",
                      index >= 2 && "sm:border-l sm:border-border",
                      index >= 3 && "lg:border-t",
                    )}
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                      <item.icon className="size-4 text-muted-foreground" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-medium text-muted-foreground">{item.label}</p>
                      <p className="mt-1 truncate text-sm font-semibold text-foreground">
                        {isLoading ? "—" : item.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      {/* Top products */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Top performing products</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Your best-selling products by units sold.
            </p>
          </div>

          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
            <Package className="size-4 text-muted-foreground" />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4 p-4 sm:p-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="size-9 animate-pulse rounded-md bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-2 w-20 animate-pulse rounded bg-muted" />
                </div>
                <div className="h-4 w-20 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : topProducts.length ? (
          <div className="divide-y divide-border">
            {topProducts.slice(0, 5).map((product, index) => {
              const percentage =
                metrics?.unitsSold && metrics.unitsSold > 0
                  ? Math.min(100, Math.max(0, (product.units / metrics.unitsSold) * 100))
                  : 0;

              return (
                <motion.div
                  key={product.name}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {product.units} units sold
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:w-2/5 sm:justify-end">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted sm:max-w-32">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.7, delay: index * 0.06 }}
                        className="h-full rounded-full bg-foreground"
                      />
                    </div>

                    <div className="min-w-[105px] text-right">
                      <p className="text-sm font-semibold text-foreground">
                        {formatPrice(product.revenue ?? 0)}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {percentage.toFixed(1)}% of units sold
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Package className="size-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium text-foreground">No product data yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Your top products will appear here when sales are recorded.
            </p>
          </div>
        )}
      </motion.section>

      {/* Report footer */}
      <div className="flex flex-col gap-2 border-t border-border pt-4 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>Analytics · Selah Girl Studio</p>
        <div className="flex items-center gap-1.5">
          {isFetching ? (
            <>
              <Loader2 className="size-3 animate-spin" />
              <span>Updating report...</span>
            </>
          ) : (
            <>
              <Clock className="size-3" />
              <span>Data reflects the selected reporting period.</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
