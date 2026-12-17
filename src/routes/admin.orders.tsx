import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { orderService } from "@/services/orderService";
import type { OrderStatus, PaymentStatus } from "@/types";
import { useCurrency } from "@/context/CurrencyContext";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode, ElementType } from "react";
import { cn } from "@/lib/utils";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  DollarSign,
  Users,
  ShoppingBag,
  MapPin,
  Mail,
  RotateCcw,
  SlidersHorizontal,
  ArrowUpDown,
  X,
} from "lucide-react";

export const Route = createFileRoute("/admin/orders")({
  component: OrdersAdmin,
});

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

const STATUS_FILTERS = [
  "all",
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out-for-delivery",
  "delivered",
  "cancelled",
] as const;

const PAYMENT_FILTERS = ["all", "paid", "unpaid", "failed"] as const;

type PaymentFilter = (typeof PAYMENT_FILTERS)[number];

function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status: string) {
  return status.replaceAll("-", " ");
}

function getStatusColor(status: OrderStatus) {
  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    confirmed: "bg-blue-50 text-blue-700 border-blue-200",
    processing: "bg-violet-50 text-violet-700 border-violet-200",
    shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
    "out-for-delivery": "bg-orange-50 text-orange-700 border-orange-200",
    delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  return styles[status] ?? "bg-muted text-muted-foreground border-border";
}

function getStatusIcon(status: OrderStatus) {
  const icons: Record<string, typeof Clock> = {
    pending: Clock,
    confirmed: CheckCircle2,
    processing: Package,
    shipped: Truck,
    "out-for-delivery": Truck,
    delivered: CheckCircle2,
    cancelled: XCircle,
  };

  return icons[status] ?? AlertCircle;
}

function getPaymentColor(status: string) {
  const styles: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    unpaid: "bg-amber-50 text-amber-700 border-amber-200",
    failed: "bg-red-50 text-red-700 border-red-200",
    refunded: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return styles[status] ?? "bg-muted text-muted-foreground border-border";
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const Icon = getStatusIcon(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize tracking-wide",
        getStatusColor(status),
      )}
    >
      <Icon className="size-3" />
      {formatStatus(status)}
    </span>
  );
}

function PaymentBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize tracking-wide",
        getPaymentColor(status),
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  description: string;
  icon: ElementType;
  accent: "primary" | "success" | "warning" | "neutral";
}) {
  const accents = {
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600",
    warning: "bg-amber-500/10 text-amber-600",
    neutral: "bg-muted text-foreground",
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 break-words text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {value}
          </p>
        </div>

        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            accents[accent],
          )}
        >
          <Icon className="size-5" />
        </div>
      </div>

      <p className="mt-3 text-[11px] text-muted-foreground">{description}</p>
    </div>
  );
}

function OrdersAdmin() {
  const { formatPrice } = useCurrency();
  const client = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "total-asc" | "total-desc">("newest");
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isUpdating, setIsUpdating] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");

  const itemsPerPage = 10;

  const query = useQuery({
    queryKey: ["admin-orders"],
    queryFn: () => orderService.list(),
  });

  const orders = query.data ?? [];

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, paymentFilter, sortBy]);

  useEffect(() => {
    setPaymentMessage("");
  }, [selectedOrder]);

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();

      result = result.filter(
        (order) =>
          order.reference.toLowerCase().includes(search) ||
          order.customerName.toLowerCase().includes(search) ||
          order.customerEmail.toLowerCase().includes(search),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((order) => order.status === statusFilter);
    }

    if (paymentFilter !== "all") {
      result = result.filter((order) => {
        if (paymentFilter === "unpaid") {
          return order.paymentStatus === "unpaid" || order.paymentStatus === "pending";
        }

        return order.paymentStatus === paymentFilter;
      });
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "total-asc":
          return a.total - b.total;
        case "total-desc":
          return b.total - a.total;
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [orders, searchTerm, statusFilter, paymentFilter, sortBy]);

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const stats = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((order) =>
        ["pending", "confirmed", "processing"].includes(order.status),
      ).length,
      shipped: orders.filter((order) => ["shipped", "out-for-delivery"].includes(order.status))
        .length,
      delivered: orders.filter((order) => order.status === "delivered").length,
      totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
    }),
    [orders],
  );

  const activeFilterCount = Number(statusFilter !== "all") + Number(paymentFilter !== "all");

  const selectedOrderData = orders.find((order) => order.id === selectedOrder);

  const handleStatusUpdate = async (orderId: string, status: OrderStatus) => {
    setIsUpdating(true);

    try {
      await orderService.updateStatus(orderId, status);
      await client.invalidateQueries({ queryKey: ["admin-orders"] });
    } catch (error) {
      console.error("Failed to update order status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePaymentUpdate = async (orderId: string, paymentStatus: PaymentStatus) => {
    setIsUpdating(true);
    setPaymentMessage("");

    try {
      await orderService.updatePayment(orderId, paymentStatus);
      await client.invalidateQueries({ queryKey: ["admin-orders"] });
      setPaymentMessage("Refund recorded. Points from this order have been reversed.");
    } catch (error) {
      setPaymentMessage(
        error instanceof Error ? error.message : "The refund could not be recorded.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const clearFilters = () => {
    setStatusFilter("all");
    setPaymentFilter("all");
    setSearchTerm("");
  };

  const renderStatusSelect = (orderId: string, status: OrderStatus) => {
    const Icon = getStatusIcon(status);

    return (
      <div className="relative inline-flex">
        <select
          aria-label="Update order status"
          value={status}
          onChange={(event) => void handleStatusUpdate(orderId, event.target.value as OrderStatus)}
          disabled={isUpdating}
          className={cn(
            "max-w-[165px] appearance-none rounded-full border py-1.5 pl-3 pr-8 text-[10px] font-semibold capitalize outline-none transition-opacity",
            getStatusColor(status),
            isUpdating && "cursor-not-allowed opacity-50",
          )}
        >
          {ORDER_STATUSES.map((option) => (
            <option key={option} value={option}>
              {formatStatus(option)}
            </option>
          ))}
        </select>
        <Icon className="pointer-events-none absolute right-2.5 top-1/2 size-3 -translate-y-1/2 opacity-60" />
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-16">
      {/* Page heading */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end"
      >
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            <ShoppingBag className="size-3.5" />
            <span>Store management</span>
            <span className="text-border">/</span>
            <span>Fulfilment</span>
          </div>

          <h1
            className="text-4xl text-foreground sm:text-5xl"
            style={{
              fontFamily: "var(--font-selah)",
              fontWeight: 300,
            }}
          >
            Orders
          </h1>

          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            Keep track of purchases, payments and customer fulfilment.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="inline-flex h-10 items-center gap-2 self-start border border-border bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw className={cn("size-3.5", query.isFetching && "animate-spin")} />
          Refresh
        </button>
      </motion.header>

      {/* Statistics */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total orders"
          value={stats.total.toLocaleString("en-NG")}
          description="All recorded orders"
          icon={ShoppingBag}
          accent="primary"
        />

        <StatCard
          label="Awaiting fulfilment"
          value={stats.pending.toLocaleString("en-NG")}
          description="Pending to processing"
          icon={Clock}
          accent="warning"
        />

        <StatCard
          label="On the way"
          value={stats.shipped.toLocaleString("en-NG")}
          description="Shipped and out for delivery"
          icon={Truck}
          accent="neutral"
        />

        <StatCard
          label="Total revenue"
          value={formatPrice(stats.totalRevenue)}
          description="Combined order value"
          icon={DollarSign}
          accent="success"
        />
      </motion.section>

      {/* Order workspace */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">All orders</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {filteredOrders.length} {filteredOrders.length === 1 ? "order" : "orders"} found
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
            <div className="relative min-w-0 flex-1 sm:min-w-[260px] lg:w-[320px] lg:flex-none">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search reference or customer..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="h-10 w-full border border-input bg-card pl-10 pr-4 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              aria-expanded={showFilters}
              className={cn(
                "inline-flex h-10 items-center justify-center gap-2 border px-4 text-xs font-medium transition-colors",
                showFilters || activeFilterCount > 0
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              <SlidersHorizontal className="size-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-background text-[10px] text-foreground">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <select
                aria-label="Sort orders"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as typeof sortBy)}
                className="h-10 w-full appearance-none border border-border bg-card pl-9 pr-8 text-xs text-foreground outline-none focus:border-foreground sm:w-auto"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="total-asc">Lowest total</option>
                <option value="total-desc">Highest total</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filters */}
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-5 border border-border bg-card p-4 sm:p-5">
                <div className="flex flex-col gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Order status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_FILTERS.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status as "all" | OrderStatus)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[10px] font-medium capitalize transition-colors",
                          statusFilter === status
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {status === "all" ? "All statuses" : formatStatus(status)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-border pt-5">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Payment status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PAYMENT_FILTERS.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setPaymentFilter(status)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[10px] font-medium capitalize transition-colors",
                          paymentFilter === status
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {status === "all" ? "All payments" : status}
                      </button>
                    ))}
                  </div>
                </div>

                {activeFilterCount > 0 && (
                  <div className="flex justify-end border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <X className="size-3.5" />
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading */}
        {query.isLoading && (
          <div className="border border-border bg-card p-12 text-center">
            <RefreshCw className="mx-auto size-5 animate-spin text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">Loading orders...</p>
          </div>
        )}

        {/* Error */}
        {query.isError && !query.isLoading && (
          <div className="border border-red-200 bg-red-50 p-6 text-center">
            <AlertCircle className="mx-auto size-5 text-red-600" />
            <p className="mt-3 text-sm font-medium text-red-800">We couldn't load your orders.</p>
            <p className="mt-1 text-xs text-red-700">Please check your connection and try again.</p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="mt-4 inline-flex h-9 items-center gap-2 border border-red-200 bg-white px-4 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              <RefreshCw className="size-3.5" />
              Try again
            </button>
          </div>
        )}

        {/* Orders */}
        {!query.isLoading && !query.isError && (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden border border-border bg-card md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-border bg-muted/40">
                    <tr className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                      <th className="px-5 py-4">Order</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Order status</th>
                      <th className="px-5 py-4">Payment</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {paginatedOrders.map((order) => (
                      <tr key={order.id} className="transition-colors hover:bg-muted/30">
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order.id)}
                            className="text-left"
                          >
                            <span className="block text-xs font-semibold text-foreground transition-colors hover:text-muted-foreground">
                              {order.reference}
                            </span>
                            <span className="mt-1 block text-[10px] text-muted-foreground">
                              {formatDate(order.createdAt)}
                            </span>
                          </button>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
                              <Users className="size-4 text-muted-foreground" />
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-[190px] truncate text-xs font-medium text-foreground">
                                {order.customerName}
                              </p>
                              <p className="mt-1 max-w-[190px] truncate text-[10px] text-muted-foreground">
                                {order.customerEmail}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-xs font-semibold tabular-nums text-foreground">
                            {formatPrice(order.total)}
                          </span>
                        </td>

                        <td className="px-5 py-4">{renderStatusSelect(order.id, order.status)}</td>

                        <td className="px-5 py-4">
                          <PaymentBadge status={order.paymentStatus} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              aria-label={`View order ${order.reference}`}
                              onClick={() => setSelectedOrder(order.id)}
                              className="flex size-9 items-center justify-center border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
                            >
                              <Eye className="size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {paginatedOrders.length === 0 && (
                <EmptyOrders
                  hasFilters={Boolean(
                    searchTerm || statusFilter !== "all" || paymentFilter !== "all",
                  )}
                  onClear={clearFilters}
                />
              )}
            </div>

            {/* Mobile order cards */}
            <div className="space-y-3 md:hidden">
              {paginatedOrders.map((order) => (
                <motion.article
                  key={order.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-border bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order.id)}
                        className="truncate text-left text-xs font-semibold text-foreground"
                      >
                        {order.reference}
                      </button>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <PaymentBadge status={order.paymentStatus} />
                  </div>

                  <div className="my-4 flex items-center gap-3 border-y border-border py-4">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
                      <Users className="size-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-foreground">
                        {order.customerName}
                      </p>
                      <p className="truncate text-[10px] text-muted-foreground">
                        {order.customerEmail}
                      </p>
                    </div>
                    <p className="ml-auto shrink-0 text-sm font-semibold tabular-nums text-foreground">
                      {formatPrice(order.total)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                        Fulfilment
                      </span>
                      {renderStatusSelect(order.id, order.status)}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order.id)}
                      className="flex h-9 items-center justify-center gap-2 border border-border text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <Eye className="size-3.5" />
                      View order details
                    </button>
                  </div>
                </motion.article>
              ))}

              {paginatedOrders.length === 0 && (
                <EmptyOrders
                  hasFilters={Boolean(
                    searchTerm || statusFilter !== "all" || paymentFilter !== "all",
                  )}
                  onClear={clearFilters}
                />
              )}
            </div>
          </>
        )}

        {/* Pagination */}
        {!query.isLoading && !query.isError && filteredOrders.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {(currentPage - 1) * itemsPerPage + 1}–
                {Math.min(currentPage * itemsPerPage, filteredOrders.length)}
              </span>{" "}
              of <span className="font-medium text-foreground">{filteredOrders.length}</span> orders
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous page"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage === 1}
                  className="flex size-9 items-center justify-center border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                </button>

                <span className="min-w-20 text-center text-xs text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  aria-label="Next page"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={currentPage === totalPages}
                  className="flex size-9 items-center justify-center border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Order details modal */}
      <AnimatePresence>
        {selectedOrder && selectedOrderData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-5"
          >
            <button
              type="button"
              aria-label="Close order details"
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
              onClick={() => setSelectedOrder(null)}
            />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.99 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-detail-title"
              className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-border bg-card shadow-2xl sm:max-h-[88vh]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-5 py-5 sm:px-7">
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Order information
                  </p>
                  <h2
                    id="order-detail-title"
                    className="mt-1 truncate text-2xl text-foreground"
                    style={{
                      fontFamily: "var(--font-selah)",
                      fontWeight: 300,
                    }}
                  >
                    {selectedOrderData.reference}
                  </h2>
                </div>

                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSelectedOrder(null)}
                  className="flex size-9 shrink-0 items-center justify-center border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-6 p-5 sm:p-7">
                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-border bg-muted/30 p-4">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      Order total
                    </p>
                    <p
                      className="mt-2 text-2xl text-foreground"
                      style={{
                        fontFamily: "var(--font-selah)",
                        fontWeight: 300,
                      }}
                    >
                      {formatPrice(selectedOrderData.total)}
                    </p>
                  </div>

                  <div className="border border-border bg-muted/30 p-4">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      Order date
                    </p>
                    <p className="mt-2 text-sm font-medium text-foreground">
                      {formatDate(selectedOrderData.createdAt)}
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {selectedOrderData.paymentStatus}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      Fulfilment status
                    </p>
                    <div className="mt-2">
                      <StatusBadge status={selectedOrderData.status} />
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      Payment status
                    </p>
                    <div className="mt-2 sm:flex sm:justify-end">
                      <PaymentBadge status={selectedOrderData.paymentStatus} />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <Users className="size-4 text-muted-foreground" />
                    <h3 className="text-xs font-semibold text-foreground">Customer</h3>
                  </div>

                  <div className="border border-border p-4">
                    <p className="text-sm font-semibold text-foreground">
                      {selectedOrderData.customerName}
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" />
                      <span className="break-all">{selectedOrderData.customerEmail}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <MapPin className="size-4 text-muted-foreground" />
                    <h3 className="text-xs font-semibold text-foreground">Delivery address</h3>
                  </div>

                  <div className="border border-border p-4">
                    <p className="text-xs leading-6 text-foreground">
                      {selectedOrderData.address.street}, {selectedOrderData.address.city},{" "}
                      {selectedOrderData.address.state}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-foreground">Items ordered</h3>
                    <span className="text-[10px] text-muted-foreground">
                      {selectedOrderData.items.length}{" "}
                      {selectedOrderData.items.length === 1 ? "item" : "items"}
                    </span>
                  </div>

                  <div className="divide-y divide-border border border-border">
                    {selectedOrderData.items.map((item) => (
                      <div
                        key={`${item.slug}-${item.size}`}
                        className="flex items-start justify-between gap-4 p-4"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-foreground">{item.name}</p>
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            Quantity: {item.quantity}
                            {item.size ? ` · Size: ${item.size}` : ""}
                          </p>
                        </div>

                        <p className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedOrderData.paymentStatus === "paid" && (
                  <div className="border-t border-border pt-5">
                    <div className="border border-amber-200 bg-amber-50 p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" />
                        <div>
                          <p className="text-xs font-semibold text-amber-900">
                            Record a completed refund
                          </p>
                          <p className="mt-1 text-[11px] leading-5 text-amber-800">
                            Only mark this after the customer has actually received their refund.
                            Points from this order will also be reversed.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => {
                          if (
                            window.confirm(
                              "Confirm the customer has received their refund? The points from this order will be removed.",
                            )
                          ) {
                            void handlePaymentUpdate(selectedOrder, "refunded");
                          }
                        }}
                        className="mt-4 inline-flex h-10 items-center justify-center gap-2 border border-amber-300 bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-50"
                      >
                        <RotateCcw className="size-3.5" />
                        {isUpdating ? "Processing..." : "Mark refund complete"}
                      </button>
                    </div>
                  </div>
                )}

                {paymentMessage && (
                  <p
                    role="status"
                    className={cn(
                      "border p-3 text-xs leading-5",
                      paymentMessage.startsWith("Refund recorded")
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-red-200 bg-red-50 text-red-800",
                    )}
                  >
                    {paymentMessage}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyOrders({ hasFilters, onClear }: { hasFilters: boolean; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <ShoppingBag className="size-5 text-muted-foreground" />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-foreground">
        {hasFilters ? "No matching orders" : "No orders yet"}
      </h3>

      <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
        {hasFilters
          ? "Try adjusting your search or filters to find what you're looking for."
          : "Customer orders will appear here once purchases start coming in."}
      </p>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="mt-4 text-xs font-semibold text-foreground underline underline-offset-4"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}
