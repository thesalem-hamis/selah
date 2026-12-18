import { productDetails } from "@/lib/productDetails";
import { NGN_PER_UNIT, roundMoney } from "@/lib/pricing";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Copy,
  Eye,
  Trash2,
  Plus,
  Search,
  Filter,
  Package,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Upload,
  Boxes,
  DollarSign,
  Edit,
  Archive,
  Clock,
  ImagePlus,
  X,
  Loader2,
  ArrowUpDown,
  RefreshCw,
  SlidersHorizontal,
  MoreHorizontal,
  Layers3,
  PackageCheck,
  XCircle,
} from "lucide-react";
import { productService } from "@/services/productService";
import { useCurrency } from "@/context/CurrencyContext";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useRef, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/products")({
  component: ProductsAdmin,
});

const ITEMS_PER_PAGE = 10;

function ProductsAdmin() {
  const { formatPrice } = useCurrency();
  const client = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "draft" | "archived">("all");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc" | "stock" | "name">(
    "newest",
  );

  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const query = useQuery({
    queryKey: ["admin-products"],
    queryFn: () =>
      productService.list({
        sort: sortBy === "name" || sortBy === "stock" ? "featured" : sortBy,
      }),
  });

  const products = query.data ?? [];

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (normalizedSearch) {
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(normalizedSearch) ||
          product.slug.toLowerCase().includes(normalizedSearch) ||
          product.sku?.toLowerCase().includes(normalizedSearch),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((product) => product.status === statusFilter);
    }

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;

      case "stock":
        result.sort((a, b) => a.stock - b.stock);
        break;

      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      default:
        break;
    }

    return result;
  }, [products, searchTerm, statusFilter, sortBy]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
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
    return {
      total: products.length,
      active: products.filter((p) => p.status === "active").length,
      drafts: products.filter((p) => p.status === "draft").length,
      lowStock: products.filter((p) => p.stock < 10 && p.stock > 0).length,
      outOfStock: products.filter((p) => p.stock <= 0).length,
      totalValue: products.reduce((sum, p) => sum + p.price * p.stock, 0),
    };
  }, [products]);

  const currentPageIds = paginatedProducts.map((p) => p.id);

  const allCurrentPageSelected =
    currentPageIds.length > 0 && currentPageIds.every((id) => selectedProducts.has(id));

  const handleDelete = async (id: string) => {
    setIsDeleting(true);

    try {
      await productService.remove(id);
      await client.invalidateQueries({
        queryKey: ["admin-products"],
      });

      setDeleteConfirm(null);

      setSelectedProducts((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (error) {
      console.error("Failed to delete product:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await productService.duplicate(id);
      await client.invalidateQueries({
        queryKey: ["admin-products"],
      });
    } catch (error) {
      console.error("Failed to duplicate product:", error);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedProducts.size === 0) return;

    setIsDeleting(true);

    try {
      for (const id of selectedProducts) {
        await productService.remove(id);
      }

      await client.invalidateQueries({
        queryKey: ["admin-products"],
      });

      setSelectedProducts(new Set());
    } catch (error) {
      console.error("Failed to delete products:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleSelectAll = () => {
    setSelectedProducts((prev) => {
      const next = new Set(prev);

      if (allCurrentPageSelected) {
        currentPageIds.forEach((id) => next.delete(id));
      } else {
        currentPageIds.forEach((id) => next.add(id));
      }

      return next;
    });
  };

  const toggleSelectProduct = (id: string) => {
    setSelectedProducts((prev) => {
      const next = new Set(prev);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  const closeProductForm = () => {
    setShowAddProduct(false);
    setEditingProduct(null);
  };

  return (
    <div className="min-w-0 space-y-8 pb-16">
      {/* Page heading */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-6 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Package className="size-4" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              Store management
            </span>
          </div>

          <h1
            className="text-4xl leading-tight text-foreground sm:text-5xl"
            style={{
              fontFamily: "var(--font-selah)",
              fontWeight: 300,
            }}
          >
            Products
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
            Manage your collections, keep track of inventory, and maintain your product catalogue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled
            title="Product import is not configured yet"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-xs font-medium text-muted-foreground opacity-60"
          >
            <Upload className="size-4" />
            Import
          </button>

          <button
            type="button"
            disabled
            title="Product export is not configured yet"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-xs font-medium text-muted-foreground opacity-60"
          >
            <Download className="size-4" />
            Export
          </button>

          <button
            type="button"
            onClick={() => setShowAddProduct(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
          >
            <Plus className="size-4" />
            Add product
          </button>
        </div>
      </motion.section>

      {/* Statistics */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total products"
          value={stats.total.toLocaleString()}
          description="Across your catalogue"
          icon={Boxes}
          accent="primary"
        />

        <StatCard
          label="Active products"
          value={stats.active.toLocaleString()}
          description="Currently published"
          icon={PackageCheck}
          accent="success"
        />

        <StatCard
          label="Inventory alerts"
          value={(stats.lowStock + stats.outOfStock).toLocaleString()}
          description={`${stats.lowStock} low stock · ${stats.outOfStock} out of stock`}
          icon={AlertTriangle}
          accent="warning"
        />

        <StatCard
          label="Inventory value"
          value={formatPrice(stats.totalValue)}
          description="Current stock value"
          icon={DollarSign}
          accent="neutral"
        />
      </motion.section>

      {/* Inventory overview */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Inventory overview</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              A quick look at your product availability.
            </p>
          </div>

          <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Live catalogue data
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <InventoryMetric
            label="Published"
            value={stats.active}
            total={stats.total}
            color="bg-emerald-500"
          />

          <InventoryMetric
            label="Drafts"
            value={stats.drafts}
            total={stats.total}
            color="bg-amber-500"
          />

          <InventoryMetric
            label="Out of stock"
            value={stats.outOfStock}
            total={stats.total}
            color="bg-rose-500"
          />
        </div>
      </section>

      {/* Search and filters */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by product name, SKU or slug..."
              className="h-11 w-full rounded-lg border border-border bg-card pl-10 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/10"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((value) => !value)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-xs font-medium transition-colors",
                showFilters || statusFilter !== "all"
                  ? "border-primary/40 bg-primary/5 text-primary"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              <SlidersHorizontal className="size-4" />
              Filters
              {statusFilter !== "all" && (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                  1
                </span>
              )}
            </button>

            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="h-10 appearance-none rounded-lg border border-border bg-card pl-9 pr-8 text-xs font-medium text-foreground outline-none transition-colors hover:bg-muted focus:border-primary"
              >
                <option value="newest">Newest first</option>
                <option value="name">Name</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="stock">Stock level</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => query.refetch()}
              disabled={query.isFetching}
              title="Refresh products"
              className="flex size-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <RefreshCw className={cn("size-4", query.isFetching && "animate-spin")} />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Product status</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Filter your catalogue by publication status.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(["all", "active", "draft", "archived"] as const).map((status) => (
                      <button
                        type="button"
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={cn(
                          "rounded-lg border px-3.5 py-2 text-xs font-medium capitalize transition-all",
                          statusFilter === status
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        {status === "all" ? "All products" : status}
                      </button>
                    ))}
                  </div>
                </div>

                {statusFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className="mt-4 text-xs font-medium text-primary hover:underline"
                  >
                    Clear status filter
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Results heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Your catalogue</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"} found
          </p>
        </div>

        {selectedProducts.size > 0 && (
          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-semibold text-primary">
            {selectedProducts.size} selected
          </span>
        )}
      </div>

      {/* Bulk actions */}
      <AnimatePresence>
        {selectedProducts.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col gap-3 rounded-xl border border-border bg-foreground p-4 text-background sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold">{selectedProducts.size} products selected</p>
              <p className="mt-1 text-xs text-background/60">
                Bulk actions for your selected products.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedProducts(new Set())}
                className="h-9 rounded-lg border border-background/20 px-4 text-xs font-medium transition-colors hover:bg-background/10"
              >
                Clear selection
              </button>

              <button
                type="button"
                onClick={handleBulkDelete}
                disabled={isDeleting}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-destructive px-4 text-xs font-semibold text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Trash2 className="size-4" />
                )}
                Delete selected
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state */}
      {query.isLoading && (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="size-7 animate-spin text-primary" />
          <p className="mt-4 text-sm font-medium text-foreground">Loading products</p>
          <p className="mt-1 text-xs text-muted-foreground">Preparing your catalogue...</p>
        </div>
      )}

      {/* Error state */}
      {query.isError && !query.isLoading && (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-card px-6 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <XCircle className="size-5" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-foreground">Couldn't load products</h3>
          <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
            Something went wrong while retrieving your catalogue. Please try again.
          </p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <RefreshCw className="size-3.5" />
            Try again
          </button>
        </div>
      )}

      {/* Desktop product table */}
      {!query.isLoading && !query.isError && (
        <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="w-12 px-5 py-4">
                    <input
                      type="checkbox"
                      checked={allCurrentPageSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all products on this page"
                      className="size-4 rounded border-border accent-primary"
                    />
                  </th>
                  <th className="px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Product
                  </th>
                  <th className="px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Price
                  </th>
                  <th className="px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Inventory
                  </th>
                  <th className="px-4 py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Status
                  </th>
                  <th className="px-5 py-4 text-right text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {paginatedProducts.map((product) => (
                  <tr
                    key={product.id}
                    className={cn(
                      "group transition-colors hover:bg-muted/40",
                      selectedProducts.has(product.id) && "bg-primary/[0.035]",
                    )}
                  >
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selectedProducts.has(product.id)}
                        onChange={() => toggleSelectProduct(product.id)}
                        aria-label={`Select ${product.name}`}
                        className="size-4 rounded border-border accent-primary"
                      />
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex min-w-[220px] items-center gap-3">
                        <ProductThumbnail product={product} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {product.name}
                          </p>
                          <p className="mt-1 truncate text-[11px] text-muted-foreground">
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <span className="text-sm font-semibold text-foreground">
                        {formatPrice(product.price)}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-sm font-semibold",
                            product.stock < 10 ? "text-amber-600" : "text-foreground",
                          )}
                        >
                          {product.stock}
                        </span>

                        {product.stock <= 0 ? (
                          <span className="text-[10px] font-medium text-rose-600">
                            Out of stock
                          </span>
                        ) : product.stock < 10 ? (
                          <span className="text-[10px] font-medium text-amber-600">Low stock</span>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <ProductStatus status={product.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <ActionButton
                          label="View product"
                          onClick={() => setSelectedProduct(product)}
                        >
                          <Eye className="size-4" />
                        </ActionButton>

                        <ActionButton
                          label="Edit product"
                          onClick={() => setEditingProduct(product)}
                        >
                          <Edit className="size-4" />
                        </ActionButton>

                        <ActionButton
                          label="Duplicate product"
                          onClick={() => handleDuplicate(product.id)}
                        >
                          <Copy className="size-4" />
                        </ActionButton>

                        <ActionButton
                          label="Delete product"
                          destructive
                          onClick={() => setDeleteConfirm(product.id)}
                        >
                          <Trash2 className="size-4" />
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedProducts.length === 0 && (
            <EmptyProducts
              searchTerm={searchTerm}
              onAdd={() => setShowAddProduct(true)}
              onClear={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
            />
          )}
        </div>
      )}

      {/* Mobile product cards */}
      {!query.isLoading && !query.isError && (
        <div className="space-y-3 md:hidden">
          {paginatedProducts.map((product) => (
            <motion.article
              key={product.id}
              layout
              className={cn(
                "rounded-xl border border-border bg-card p-4 transition-colors",
                selectedProducts.has(product.id) && "border-primary/40 bg-primary/[0.025]",
              )}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={selectedProducts.has(product.id)}
                  onChange={() => toggleSelectProduct(product.id)}
                  aria-label={`Select ${product.name}`}
                  className="mt-1 size-4 shrink-0 rounded border-border accent-primary"
                />

                <ProductThumbnail product={product} className="size-16 shrink-0" />

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold leading-5 text-foreground">
                    {product.name}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-muted-foreground">{product.slug}</p>
                  <div className="mt-2">
                    <ProductStatus status={product.status} />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  aria-label={`View ${product.name}`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <MoreHorizontal className="size-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Price
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {formatPrice(product.price)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Stock
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-sm font-semibold",
                      product.stock < 10 ? "text-amber-600" : "text-foreground",
                    )}
                  >
                    {product.stock} units
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-border text-xs font-medium text-foreground hover:bg-muted"
                >
                  <Eye className="size-3.5" />
                  View
                </button>

                <button
                  type="button"
                  onClick={() => setEditingProduct(product)}
                  className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-border text-xs font-medium text-foreground hover:bg-muted"
                >
                  <Edit className="size-3.5" />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDuplicate(product.id)}
                  aria-label={`Duplicate ${product.name}`}
                  className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Copy className="size-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteConfirm(product.id)}
                  aria-label={`Delete ${product.name}`}
                  className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </motion.article>
          ))}

          {paginatedProducts.length === 0 && (
            <div className="rounded-xl border border-border bg-card">
              <EmptyProducts
                searchTerm={searchTerm}
                onAdd={() => setShowAddProduct(true)}
                onClear={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {!query.isLoading && !query.isError && filteredProducts.length > 0 && (
        <div className="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {(currentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>
            {" – "}
            <span className="font-semibold text-foreground">
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}
            </span>
            {" of "}
            <span className="font-semibold text-foreground">{filteredProducts.length}</span>{" "}
            products
          </p>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1,
                )
                .map((page, index, pages) => (
                  <span key={page} className="contents">
                    {index > 0 && pages[index - 1] !== page - 1 && (
                      <span className="px-1 text-xs text-muted-foreground">...</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      aria-current={currentPage === page ? "page" : undefined}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-lg border text-xs font-semibold transition-colors",
                        currentPage === page
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {page}
                    </button>
                  </span>
                ))}

              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Product details modal */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductDetailsModal
            product={selectedProduct}
            formatPrice={formatPrice}
            onClose={() => setSelectedProduct(null)}
            onEdit={() => {
              setEditingProduct(selectedProduct);
              setSelectedProduct(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Add/edit product modal */}
      {(showAddProduct || editingProduct) && (
        <ProductFormModal
          key={editingProduct?.id ?? "new"}
          {...(editingProduct ? { product: editingProduct } : {})}
          onClose={closeProductForm}
        />
      )}

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <DeleteConfirmationModal
            isDeleting={isDeleting}
            onCancel={() => setDeleteConfirm(null)}
            onConfirm={() => handleDelete(deleteConfirm)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable dashboard components                                              */
/* -------------------------------------------------------------------------- */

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
  icon: React.ElementType;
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

function InventoryMetric({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const percentage = total > 0 ? Math.min((value / total) * 100, 100) : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className="text-xs font-semibold text-foreground">{value}</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function ProductThumbnail({ product, className }: { product: Product; className?: string }) {
  const image = product.images?.[0];

  return (
    <div
      className={cn(
        "flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted",
        className,
      )}
    >
      {image ? (
        <img src={image} alt={product.name} loading="lazy" className="size-full object-cover" />
      ) : (
        <Package className="size-5 text-muted-foreground" />
      )}
    </div>
  );
}

function ProductStatus({ status }: { status: Product["status"] }) {
  const config = {
    active: {
      label: "Active",
      icon: CheckCircle2,
      className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    },
    draft: {
      label: "Draft",
      icon: Clock,
      className: "border-amber-500/20 bg-amber-500/10 text-amber-600",
    },
    archived: {
      label: "Archived",
      icon: Archive,
      className: "border-border bg-muted text-muted-foreground",
    },
  };

  const item = config[status];
  const Icon = item?.icon ?? Archive;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold",
        item?.className ?? config.archived.className,
      )}
    >
      <Icon className="size-3" />
      {item?.label ?? status}
    </span>
  );
}

function ActionButton({
  children,
  label,
  destructive,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  destructive?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "flex size-8 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-all hover:border-border hover:bg-muted hover:text-foreground",
        destructive && "hover:border-destructive/20 hover:bg-destructive/5 hover:text-destructive",
      )}
    >
      {children}
    </button>
  );
}

function EmptyProducts({
  searchTerm,
  onAdd,
  onClear,
}: {
  searchTerm: string;
  onAdd: () => void;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Layers3 className="size-6" />
      </div>

      <h3 className="mt-5 text-sm font-semibold text-foreground">
        {searchTerm ? "No matching products" : "Your catalogue is empty"}
      </h3>

      <p className="mt-2 max-w-xs text-xs leading-5 text-muted-foreground">
        {searchTerm
          ? "Try another search term or clear your filters to see more products."
          : "Start building your collection by adding your first product."}
      </p>

      {searchTerm ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 text-xs font-semibold text-primary hover:underline"
        >
          Clear search and filters
        </button>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" />
          Add your first product
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Product details                                                             */
/* -------------------------------------------------------------------------- */

function ProductDetailsModal({
  product,
  formatPrice,
  onClose,
  onEdit,
}: {
  product: Product;
  formatPrice: (value: number) => string;
  onClose: () => void;
  onEdit: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button
        type="button"
        aria-label="Close product details"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Product details
            </p>
            <h2 className="mt-1 text-sm font-semibold text-foreground">Catalogue information</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-xl border border-border bg-muted sm:w-36">
              {product.images?.[0] ? (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <Package className="size-8 text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <ProductStatus status={product.status} />

              <h3
                className="mt-3 text-2xl leading-tight text-foreground"
                style={{
                  fontFamily: "var(--font-selah)",
                  fontWeight: 300,
                }}
              >
                {product.name}
              </h3>

              <p className="mt-2 text-xs leading-6 text-muted-foreground">
                {product.description || "No description available."}
              </p>

              <p className="mt-3 text-[11px] text-muted-foreground">
                SKU:{" "}
                <span className="font-semibold text-foreground">
                  {product.sku || "Not assigned"}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <DetailItem label="Price" value={formatPrice(product.price)} />
            <DetailItem label="Stock" value={String(product.stock)} />
            <DetailItem label="Collection" value={product.category || "—"} />
            <DetailItem label="Category" value={product.subcategory || "—"} />
          </div>

          {product.images && product.images.length > 1 && (
            <div className="mt-7">
              <p className="mb-3 text-xs font-semibold text-foreground">Product images</p>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {product.images.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="aspect-square overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <img
                      src={image}
                      alt={`${product.name} image ${index + 1}`}
                      className="size-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-border px-5 text-xs font-medium text-foreground hover:bg-muted"
            >
              Close
            </button>

            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Edit className="size-3.5" />
              Edit product
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-muted/30 p-3">
      <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Delete confirmation                                                         */
/* -------------------------------------------------------------------------- */

function DeleteConfirmationModal({
  isDeleting,
  onCancel,
  onConfirm,
}: {
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button
        type="button"
        aria-label="Close delete confirmation"
        disabled={isDeleting}
        onClick={onCancel}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-7"
      >
        <div className="flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" />
        </div>

        <h2
          className="mt-5 text-2xl text-foreground"
          style={{
            fontFamily: "var(--font-selah)",
            fontWeight: 300,
          }}
        >
          Delete this product?
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This action cannot be undone. The product will be removed from your catalogue.
        </p>

        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="h-10 rounded-lg border border-border px-5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-destructive px-5 text-xs font-semibold text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="size-4" />
                Delete product
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Add / edit product form                                                     */
/* -------------------------------------------------------------------------- */

function ProductFormModal({ product, onClose }: { product?: Product; onClose: () => void }) {
  const isOpen = true;
  const { currency } = useCurrency();
  const client = useQueryClient();

  const [existingImages, setExistingImages] = useState(product?.images ?? []);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Array<{ id: string; slug: string; name: string }>>(
    [],
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrls = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const definedCategories = [
      { id: "828", slug: "828", name: "828" },
      {
        id: "ask-me-about-jesus",
        slug: "ask-me-about-jesus",
        name: "Ask Me About Jesus",
      },
      {
        id: "babe-i-love-jesus",
        slug: "babe-i-love-jesus",
        name: "Babe, I Love Jesus",
      },
      {
        id: "pretty-and-prayed-up",
        slug: "pretty-and-prayed-up",
        name: "Pretty And Prayed Up",
      },
      {
        id: "selah-girl-society",
        slug: "selah-girl-society",
        name: "Selah Girl Society",
      },
    ];

    setCategories(definedCategories);

    const ensureCategoriesInDb = async () => {
      try {
        const { data: existing } = await supabase.from("categories").select("slug");

        const existingSlugs = new Set(existing?.map((category) => category.slug) || []);

        const missingCategories = definedCategories
          .filter((category) => !existingSlugs.has(category.slug))
          .map((category) => ({
            name: category.name,
            slug: category.slug,
            active: true,
          }));

        if (missingCategories.length > 0) {
          await supabase.from("categories").insert(missingCategories);
        }
      } catch (error) {
        console.error("Failed to sync categories to db:", error);
      }
    };

    ensureCategoriesInDb();
  }, [isOpen]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    const remainingSlots = Math.max(0, 5 - existingImages.length - imageFiles.length);

    const filesToAdd = files.slice(0, remainingSlots);

    setImageFiles((prev) => [...prev, ...filesToAdd]);

    const newPreviews = filesToAdd.map((file) => URL.createObjectURL(file));

    previewUrls.current.push(...newPreviews);
    setImagePreviews((prev) => [...prev, ...newPreviews]);

    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));

    setImagePreviews((prev) => {
      const preview = prev[index];

      if (preview) {
        URL.revokeObjectURL(preview);
      }

      return prev.filter((_, i) => i !== index);
    });
  };

  const uploadImages = async (productId: string): Promise<string[]> => {
    if (imageFiles.length === 0) return [];

    const uploaded: string[] = [];

    for (const file of imageFiles) {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `products/${productId}/${crypto.randomUUID()}.${ext}`;

      const { error } = await supabase.storage.from("product-images").upload(path, file, {
        contentType: file.type,
      });

      if (error) {
        throw new Error(`Image upload failed: ${error.message}`);
      }

      const { data } = supabase.storage.from("product-images").getPublicUrl(path);

      uploaded.push(data.publicUrl);
    }

    return uploaded;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);
    setSubmitError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const name = String(formData.get("name")).trim();
      const priceRaw = Number(formData.get("price"));
      const category = String(formData.get("category") || "").trim();

      if (!name) {
        setSubmitError("Product name is required.");
        return;
      }

      if (!category) {
        setSubmitError("Please select a category.");
        return;
      }

      if (Number.isNaN(priceRaw) || priceRaw < 0) {
        setSubmitError("Enter a valid price.");
        return;
      }

      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const id = product?.id ?? `prd-${Date.now()}`;

      const SKU = String(formData.get("sku") || `SLH-${Date.now().toString(36).toUpperCase()}`);

      const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL"];

      const sizeRangeRaw = (formData.get("sizeRange")?.toString() ?? "").trim();

      let sizes: string[];

      if (sizeRangeRaw) {
        if (sizeRangeRaw.includes("-") && !sizeRangeRaw.includes(",")) {
          const [fromRaw, toRaw] = sizeRangeRaw.split("-").map((s) => s.trim().toUpperCase());

          if (!fromRaw || !toRaw) {
            sizes = sizeOrder;
          } else {
            const fromIdx = sizeOrder.indexOf(fromRaw);
            const toIdx = sizeOrder.indexOf(toRaw);

            sizes =
              fromIdx >= 0 && toIdx >= 0 && fromIdx <= toIdx
                ? sizeOrder.slice(fromIdx, toIdx + 1)
                : sizeOrder;
          }
        } else {
          sizes = sizeRangeRaw
            .split(",")
            .map((s) => s.trim().toUpperCase())
            .filter(Boolean);
        }
      } else {
        sizes = ["XS", "S", "M", "L", "XL", "XXL"];
      }

      const imageUrls = [...existingImages, ...(await uploadImages(id))];

      if (imageUrls.length === 0) {
        imageUrls.push("https://placehold.co/600x800?text=Selah");
      }

      const input = {
        name,
        slug: product?.slug ?? slug,
        description: String(formData.get("description") ?? ""),
        details: productDetails({
          name,
          category,
          subcategory: String(formData.get("subcategory") ?? ""),
          colors: product?.colors ?? [],
          details: product?.details ?? [],
        }),
        category,
        subcategory: String(formData.get("subcategory") ?? ""),
        price:
          product && priceRaw === roundMoney(product.price / NGN_PER_UNIT[currency])
            ? product.price
            : roundMoney(priceRaw * NGN_PER_UNIT[currency]),
        oldPrice: product?.oldPrice,
        sku: SKU,
        stock: Number(formData.get("stock") ?? 0),
        sizes,
        colors: product?.colors ?? [],
        images: imageUrls,
        tags: product?.tags ?? [],
        rating: product?.rating ?? 0,
        reviewsCount: product?.reviewsCount ?? 0,
        featured: product?.featured ?? false,
        bestSeller: product?.bestSeller ?? false,
        newArrival: product?.newArrival ?? true,
        status: String(formData.get("status") ?? "active") as Product["status"],
      };

      const created = product
        ? await productService.update(product.id, input)
        : await productService.create(input);

      client.setQueryData<Product[]>(["admin-products"], (prev) =>
        prev
          ? product
            ? prev.map((item) => (item.id === created.id ? created : item))
            : [created, ...prev]
          : [created],
      );

      client.setQueryData(["product", created.slug], created);

      await client.invalidateQueries();

      setImageFiles([]);
      setImagePreviews([]);
      form.reset();
      onClose();
    } catch (error) {
      console.error("Failed to save product:", error);

      setSubmitError(
        error instanceof Error ? error.message : "Failed to save product. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/10";

  const labelClass = "mb-2 block text-xs font-medium text-foreground";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Close product form"
            disabled={isSubmitting}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.form
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmit}
            className="relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            {/* Form header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-5 sm:px-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Catalogue management
                </p>

                <h2
                  className="mt-1 text-2xl text-foreground sm:text-3xl"
                  style={{
                    fontFamily: "var(--font-selah)",
                    fontWeight: 300,
                  }}
                >
                  {product ? "Edit product" : "New product"}
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  {product
                    ? "Update your product information."
                    : "Add a new item to your collection."}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                aria-label="Close form"
                className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Form body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              {submitError && (
                <div className="mb-6 flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <p>{submitError}</p>
                </div>
              )}

              <fieldset disabled={isSubmitting} className="space-y-7">
                {/* Basic information */}
                <section>
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-foreground">Basic information</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      The essential details customers will see.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className={labelClass}>
                        Product name <span className="text-destructive">*</span>
                      </label>

                      <input
                        name="name"
                        defaultValue={product?.name}
                        required
                        placeholder="Enter product name"
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>
                        Description <span className="text-destructive">*</span>
                      </label>

                      <textarea
                        name="description"
                        defaultValue={product?.description}
                        required
                        rows={4}
                        placeholder="Describe this product..."
                        className="w-full resize-y rounded-lg border border-border bg-background px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/10"
                      />
                    </div>
                  </div>
                </section>

                <div className="border-t border-border" />

                {/* Pricing and inventory */}
                <section>
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-foreground">Pricing and inventory</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Set the selling price and available quantity.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>
                        Price ({currency}) <span className="text-destructive">*</span>
                      </label>

                      <input
                        name="price"
                        defaultValue={
                          product ? roundMoney(product.price / NGN_PER_UNIT[currency]) : undefined
                        }
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        placeholder="0.00"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Available stock <span className="text-destructive">*</span>
                      </label>

                      <input
                        name="stock"
                        defaultValue={product?.stock}
                        type="number"
                        min="0"
                        required
                        placeholder="0"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>SKU</label>

                      <input
                        name="sku"
                        defaultValue={product?.sku}
                        placeholder="Auto-generated if empty"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Product status</label>

                      <select
                        name="status"
                        defaultValue={product?.status ?? "active"}
                        className={inputClass}
                      >
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                </section>

                <div className="border-t border-border" />

                {/* Collections and categories */}
                <section>
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-foreground">
                      Collection and category
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Organise this product within your store.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>
                        Collection <span className="text-destructive">*</span>
                      </label>

                      <select
                        name="category"
                        required
                        defaultValue={product?.category ?? ""}
                        className={inputClass}
                      >
                        <option value="" disabled>
                          Select a collection
                        </option>

                        {product?.category &&
                          !categories.some((cat) => cat.slug === product.category) && (
                            <option value={product.category}>{product.category}</option>
                          )}

                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.slug}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Category <span className="text-destructive">*</span>
                      </label>

                      <select
                        name="subcategory"
                        required
                        defaultValue={product?.subcategory ?? ""}
                        className={inputClass}
                      >
                        <option value="" disabled>
                          Select a category
                        </option>

                        {product?.subcategory &&
                          ![
                            "tops",
                            "bottoms",
                            "dresses",
                            "outerwear",
                            "accessories",
                            "jewelry",
                            "bags",
                          ].includes(product.subcategory) && (
                            <option value={product.subcategory}>{product.subcategory}</option>
                          )}

                        <option value="tops">Tops</option>
                        <option value="bottoms">Bottoms</option>
                        <option value="dresses">Dresses</option>
                        <option value="outerwear">Outerwear</option>
                        <option value="accessories">Accessories</option>
                        <option value="jewelry">Jewelry</option>
                        <option value="bags">Bags</option>
                      </select>
                    </div>
                  </div>
                </section>

                <div className="border-t border-border" />

                {/* Sizes */}
                <section>
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-foreground">Size options</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Specify the available product sizes.
                    </p>
                  </div>

                  <label className={labelClass}>Size range</label>

                  <input
                    name="sizeRange"
                    defaultValue={product?.sizes.join(", ")}
                    placeholder="e.g. XS-XL or XS, S, M, L, XL"
                    className={inputClass}
                  />

                  <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                    Enter a range or comma-separated sizes. Defaults to XS–XXL if left empty.
                  </p>
                </section>

                <div className="border-t border-border" />

                {/* Images */}
                <section>
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-foreground">Product images</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Add up to five images. Your first image is the main product image.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {existingImages.map((url, index) => (
                      <div
                        key={`${url}-${index}`}
                        className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-border bg-muted"
                      >
                        <img
                          src={url}
                          alt={`Product image ${index + 1}`}
                          className="size-full object-cover"
                        />

                        {index === 0 && (
                          <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-white">
                            Main image
                          </span>
                        )}

                        <button
                          type="button"
                          aria-label={`Remove image ${index + 1}`}
                          onClick={() =>
                            setExistingImages((images) => images.filter((_, i) => i !== index))
                          }
                          className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-lg bg-black/65 text-white opacity-100 transition-opacity hover:bg-destructive sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ))}

                    {imagePreviews.map((preview, index) => (
                      <div
                        key={preview}
                        className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-border bg-muted"
                      >
                        <img
                          src={preview}
                          alt={`New product preview ${index + 1}`}
                          className="size-full object-cover"
                        />

                        {existingImages.length === 0 && index === 0 && (
                          <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-white">
                            Main image
                          </span>
                        )}

                        <button
                          type="button"
                          aria-label={`Remove new image ${index + 1}`}
                          onClick={() => removeImage(index)}
                          className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-lg bg-black/65 text-white opacity-100 transition-opacity hover:bg-destructive sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ))}

                    {existingImages.length + imageFiles.length < 5 && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 transition-all hover:border-primary/50 hover:bg-primary/[0.03]"
                      >
                        <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                          <ImagePlus className="size-5" />
                        </div>

                        <div className="text-center">
                          <span className="block text-xs font-semibold text-foreground">
                            Add image
                          </span>
                          <span className="mt-1 block text-[10px] text-muted-foreground">
                            JPG, PNG or WEBP
                          </span>
                        </div>
                      </button>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />

                  <p className="mt-3 text-[11px] text-muted-foreground">
                    {existingImages.length + imageFiles.length} of 5 images selected.
                  </p>
                </section>
              </fieldset>
            </div>

            {/* Form footer */}
            <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-card px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="h-10 rounded-lg border border-border px-5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {product ? "Saving changes..." : "Creating product..."}
                  </>
                ) : (
                  <>
                    <Plus className="size-4" />
                    {product ? "Save changes" : "Create product"}
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
