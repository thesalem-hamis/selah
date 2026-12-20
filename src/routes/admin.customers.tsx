import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { customerService } from "@/services/customerService";
import { useCurrency } from "@/context/CurrencyContext";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  Search,
  Filter,
  Download,
  Users,
  UserPlus,
  Mail,
  Phone,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Eye,
  DollarSign,
  LayoutGrid,
  List,
  X,
  ArrowUpRight,
  UserRound,
} from "lucide-react";
import { InstagramReviewPanel } from "@/components/store/InstagramReviewPanel";
import type { Customer } from "@/types";

export const Route = createFileRoute("/admin/customers")({
  component: CustomersAdmin,
});

function CustomersAdmin() {
  const { formatPrice } = useCurrency();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "blocked">("all");
  const [sortBy, setSortBy] = useState<"name" | "orders" | "spent">("orders");
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const itemsPerPage = 12;

  const query = useQuery({
    queryKey: ["admin-customers"],
    queryFn: () => customerService.list(),
  });

  const filteredCustomers = useMemo(() => {
    let customers = query.data ?? [];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();

      customers = customers.filter(
        (customer) =>
          customer.name.toLowerCase().includes(search) ||
          customer.email.toLowerCase().includes(search) ||
          (customer.phone && customer.phone.toLowerCase().includes(search)),
      );
    }

    if (statusFilter !== "all") {
      customers = customers.filter((customer) => customer.status === statusFilter);
    }

    switch (sortBy) {
      case "name":
        customers = [...customers].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "orders":
        customers = [...customers].sort((a, b) => b.orders - a.orders);
        break;
      case "spent":
        customers = [...customers].sort((a, b) => b.totalSpent - a.totalSpent);
        break;
    }

    return customers;
  }, [query.data, searchTerm, statusFilter, sortBy]);

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, sortBy]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const stats = useMemo(() => {
    const customers = query.data ?? [];
    const totalSpent = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);

    return {
      total: customers.length,
      active: customers.filter((customer) => customer.status === "active").length,
      blocked: customers.filter((customer) => customer.status === "blocked").length,
      avgCustomerValue: customers.length > 0 ? totalSpent / customers.length : 0,
    };
  }, [query.data]);

  const getStatusColor = (status: Customer["status"]) => {
    switch (status) {
      case "active":
        return "bg-success/10 text-success border-success/20";
      case "blocked":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  const getStatusIcon = (status: Customer["status"]) => {
    switch (status) {
      case "active":
        return CheckCircle2;
      case "blocked":
        return XCircle;
      default:
        return AlertCircle;
    }
  };

  const getCustomerInitials = (name: string) =>
    name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const selectedCustomerData = query.data?.find((customer) => customer.id === selectedCustomer);

  const statCards = [
    {
      label: "Total customers",
      value: stats.total.toLocaleString(),
      note: "All registered customers",
      icon: Users,
      tone: "text-foreground bg-muted",
    },
    {
      label: "Active customers",
      value: stats.active.toLocaleString(),
      note: "Currently active",
      icon: CheckCircle2,
      tone: "text-success bg-success/10",
    },
    {
      label: "Blocked customers",
      value: stats.blocked.toLocaleString(),
      note: "Restricted accounts",
      icon: XCircle,
      tone: "text-destructive bg-destructive/10",
    },
    {
      label: "Average value",
      value: formatPrice(stats.avgCustomerValue),
      note: "Average customer spend",
      icon: DollarSign,
      tone: "text-warning bg-warning/10",
    },
  ];

  return (
    <div className="min-w-0 space-y-7 pb-12">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end"
      >
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <Users className="size-4 text-muted-foreground" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Community
            </span>
          </div>

          <h1
            className="text-3xl text-foreground sm:text-4xl"
            style={{ fontFamily: "var(--font-selah)", fontWeight: 300 }}
          >
            Customers
          </h1>

          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Manage customer relationships and understand your audience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center gap-2 border border-border bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Download className="size-4" />
            Export
          </button>

          <button
            type="button"
            className="inline-flex h-10 items-center justify-center gap-2 bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <UserPlus className="size-4" />
            Add customer
          </button>
        </div>
      </motion.header>

      {/* Statistics */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group relative min-w-0 overflow-hidden rounded-lg border border-border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-sm sm:p-5"
          >
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-md",
                  stat.tone,
                )}
              >
                <stat.icon className="size-4" strokeWidth={1.8} />
              </div>

              <p className="min-w-0 truncate text-[11px] font-medium text-muted-foreground sm:text-xs">
                {stat.label}
              </p>
            </div>

            <p
              className="mt-4 truncate text-[25px] font-medium leading-none tracking-tight text-foreground sm:text-[30px]"
              style={{ fontFamily: "var(--font-selah)" }}
            >
              {stat.value}
            </p>

            <p className="mt-2 truncate text-[10px] text-muted-foreground sm:text-[11px]">
              {stat.note}
            </p>

            <div className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-primary/60 transition-transform duration-300 group-hover:scale-x-100" />
          </motion.div>
        ))}
      </motion.section>

      <InstagramReviewPanel />

      {/* Customer Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-11 w-full border border-input bg-background pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "inline-flex h-10 flex-1 items-center justify-center gap-2 border px-3 text-xs font-medium transition-colors sm:flex-none",
                showFilters || statusFilter !== "all"
                  ? "border-primary/40 bg-primary/5 text-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              <Filter className="size-3.5" />
              Filters
              {statusFilter !== "all" && <span className="size-1.5 rounded-full bg-primary" />}
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-10 min-w-0 flex-1 appearance-none border border-border bg-card px-3 text-xs text-foreground outline-none focus:border-primary sm:flex-none"
            >
              <option value="orders">Most orders</option>
              <option value="name">Name</option>
              <option value="spent">Highest spent</option>
            </select>

            <div className="hidden h-10 items-center border border-border bg-card sm:flex">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "flex size-10 items-center justify-center transition-colors",
                  viewMode === "grid"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                <LayoutGrid className="size-4" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={cn(
                  "flex size-10 items-center justify-center border-l border-border transition-colors",
                  viewMode === "list"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                <List className="size-4" />
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-3 border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                    Customer status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(["all", "active", "blocked"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={cn(
                          "border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                          statusFilter === status
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-card text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {statusFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="size-3.5" />
                    Clear filters
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Results heading */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Customer directory</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {filteredCustomers.length} {filteredCustomers.length === 1 ? "customer" : "customers"}{" "}
            found
          </p>
        </div>

        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {viewMode} view
        </span>
      </div>

      {/* Loading */}
      {query.isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-40 animate-pulse border border-border bg-muted/40" />
          ))}
        </div>
      )}

      {/* Error */}
      {query.isError && (
        <div className="border border-destructive/20 bg-destructive/5 px-5 py-8 text-center">
          <AlertCircle className="mx-auto size-6 text-destructive" />
          <p className="mt-3 text-sm font-medium text-foreground">Unable to load customers</p>
          <p className="mt-1 text-xs text-muted-foreground">Please try again.</p>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="mt-4 text-xs font-semibold text-foreground underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {/* Customer Grid / List */}
      {!query.isLoading && !query.isError && paginatedCustomers.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={cn(
            viewMode === "grid" ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "space-y-2",
          )}
        >
          {paginatedCustomers.map((customer, index) => {
            const StatusIcon = getStatusIcon(customer.status);

            if (viewMode === "grid") {
              return (
                <motion.article
                  key={customer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.035, 0.2) }}
                  className="group min-w-0 border border-border bg-card p-4 transition-all hover:border-primary/30 sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative flex size-11 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-semibold text-foreground">
                      {getCustomerInitials(customer.name)}
                      <span
                        className={cn(
                          "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card",
                          customer.status === "active" ? "bg-success" : "bg-destructive",
                        )}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-foreground">
                        {customer.name}
                      </h3>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {customer.email}
                      </p>
                      {customer.phone && (
                        <p className="mt-1.5 flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
                          <Phone className="size-3 shrink-0" />
                          {customer.phone}
                        </p>
                      )}
                    </div>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-semibold capitalize",
                        getStatusColor(customer.status),
                      )}
                    >
                      <StatusIcon className="size-3" />
                      {customer.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 divide-x divide-border border-y border-border py-3">
                    <div className="pr-3">
                      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                        <ShoppingBag className="size-3" />
                        Orders
                      </p>
                      <p className="mt-1.5 text-lg font-semibold tabular-nums text-foreground">
                        {customer.orders}
                      </p>
                    </div>

                    <div className="min-w-0 pl-3">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                        Total spent
                      </p>
                      <p className="mt-1.5 truncate text-lg font-semibold tabular-nums text-foreground">
                        {formatPrice(customer.totalSpent)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(customer.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      View profile
                      <ArrowUpRight className="size-3.5" />
                    </button>

                    <a
                      href={`mailto:${customer.email}`}
                      className="inline-flex size-8 items-center justify-center border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      aria-label={`Email ${customer.name}`}
                    >
                      <Mail className="size-3.5" />
                    </a>
                  </div>
                </motion.article>
              );
            }

            return (
              <motion.article
                key={customer.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.025, 0.15) }}
                className="flex min-w-0 flex-col gap-3 border border-border bg-card p-3 transition-colors hover:border-primary/30 sm:flex-row sm:items-center sm:gap-4 sm:px-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="relative flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-foreground">
                    {getCustomerInitials(customer.name)}
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card",
                        customer.status === "active" ? "bg-success" : "bg-destructive",
                      )}
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {customer.name}
                    </h3>
                    <p className="truncate text-xs text-muted-foreground">{customer.email}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="min-w-16">
                    <p className="text-sm font-semibold tabular-nums text-foreground">
                      {customer.orders}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Orders</p>
                  </div>

                  <div className="min-w-24">
                    <p className="truncate text-sm font-semibold tabular-nums text-foreground">
                      {formatPrice(customer.totalSpent)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Total spent</p>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-semibold capitalize",
                      getStatusColor(customer.status),
                    )}
                  >
                    <StatusIcon className="size-3" />
                    {customer.status}
                  </span>

                  <button
                    type="button"
                    aria-label={`View ${customer.name}`}
                    onClick={() => setSelectedCustomer(customer.id)}
                    className="flex size-8 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <MoreHorizontal className="size-4" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}

      {/* Empty State */}
      {!query.isLoading && !query.isError && paginatedCustomers.length === 0 && (
        <div className="border border-dashed border-border bg-card px-5 py-14 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
            <Users className="size-5 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-foreground">No customers found</h3>
          <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
            {searchTerm || statusFilter !== "all"
              ? "Try adjusting your search or filters to find what you're looking for."
              : "Customers will appear here when they join your store."}
          </p>

          {(searchTerm || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
              className="mt-4 text-xs font-semibold text-foreground underline underline-offset-4"
            >
              Clear search and filters
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {!query.isLoading && !query.isError && totalPages > 1 && (
        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Showing{" "}
            <span className="font-medium text-foreground">
              {(currentPage - 1) * itemsPerPage + 1}–
              {Math.min(currentPage * itemsPerPage, filteredCustomers.length)}
            </span>{" "}
            of <span className="font-medium text-foreground">{filteredCustomers.length}</span>{" "}
            customers
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous page"
              className="flex size-9 items-center justify-center border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="size-4" />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={cn(
                  "flex size-9 items-center justify-center border text-xs font-medium transition-colors",
                  currentPage === page
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              aria-label="Next page"
              className="flex size-9 items-center justify-center border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* Customer Detail Modal */}
      <AnimatePresence>
        {selectedCustomer && selectedCustomerData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-6"
          >
            <button
              type="button"
              aria-label="Close customer details"
              className="absolute inset-0 cursor-default bg-foreground/60 backdrop-blur-sm"
              onClick={() => setSelectedCustomer(null)}
            />

            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative my-auto w-full max-w-xl border border-border bg-card shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                    Customer profile
                  </p>
                  <h2
                    className="mt-1 text-2xl text-foreground"
                    style={{
                      fontFamily: "var(--font-selah)",
                      fontWeight: 300,
                    }}
                  >
                    Customer details
                  </h2>
                </div>

                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSelectedCustomer(null)}
                  className="flex size-9 items-center justify-center border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-lg font-semibold text-foreground">
                    {getCustomerInitials(selectedCustomerData.name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold text-foreground">
                      {selectedCustomerData.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {selectedCustomerData.email}
                    </p>
                    <span
                      className={cn(
                        "mt-2 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-semibold capitalize",
                        getStatusColor(selectedCustomerData.status),
                      )}
                    >
                      {(() => {
                        const Icon = getStatusIcon(selectedCustomerData.status);
                        return <Icon className="size-3" />;
                      })()}
                      {selectedCustomerData.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-border bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <ShoppingBag className="size-3.5" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider">
                        Orders
                      </span>
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-foreground">
                      {selectedCustomerData.orders}
                    </p>
                  </div>

                  <div className="min-w-0 border border-border bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="size-3.5" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider">
                        Total spent
                      </span>
                    </div>
                    <p className="mt-2 truncate text-xl font-semibold text-foreground">
                      {formatPrice(selectedCustomerData.totalSpent)}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                    Contact information
                  </p>

                  <div className="flex items-center gap-3 border border-border p-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded bg-muted">
                      <Mail className="size-3.5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground">Email address</p>
                      <p className="break-all text-xs font-medium text-foreground">
                        {selectedCustomerData.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 border border-border p-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded bg-muted">
                      <Phone className="size-3.5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground">Phone number</p>
                      <p className="text-xs font-medium text-foreground">
                        {selectedCustomerData.phone || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="h-10 border border-border px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    Close
                  </button>

                  <a
                    href={`mailto:${selectedCustomerData.email}`}
                    className="inline-flex h-10 items-center justify-center gap-2 bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <Mail className="size-3.5" />
                    Contact customer
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
