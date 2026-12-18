// import { useEffect, useMemo, useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import { LayoutGroup, motion } from "framer-motion";
// import { SlidersHorizontal, PackageSearch } from "lucide-react";
// import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
// import { FilterPanel } from "./FilterPanel";
// import { ChromeOrnament } from "./ChromeOrnament";
// import { ProductGrid } from "@/components/product/ProductGrid";
// import { EmptyState, ErrorState } from "@/components/shared/states";
// import { productService } from "@/services/productService";
// import { useProductReviewSummary } from "@/hooks/useProductReviews";
// import type { ProductFilters, SortKey } from "@/types";
// import { useRouterState } from "@tanstack/react-router";
// import { is828Product, isTeeProduct } from "@/lib/format";
// import "@/styles/catalog.css";

// const sortOptions: Array<{ value: SortKey; label: string }> = [
//   { value: "featured", label: "Featured" },
//   { value: "newest", label: "Newest" },
//   { value: "best-selling", label: "Best selling" },
//   { value: "price-asc", label: "Price: low to high" },
//   { value: "price-desc", label: "Price: high to low" },
//   { value: "rating", label: "Top rated" },
// ];

// interface CatalogPageProps {
//   eyebrow?: string;
//   title: string;
//   description?: string;
//   /** Filters that can't be changed by the shopper (e.g. the current category). */
//   baseFilters?: ProductFilters;
//   viewMode?: "grid" | "list";
// }

// function GridGlyph({ cols }: { cols: number }) {
//   const gap = 2;
//   const width = (18 - gap * (cols - 1)) / cols;
//   return (
//     <svg aria-hidden="true" viewBox="0 0 18 14" width="18" height="14">
//       {Array.from({ length: cols }).map((_, i) => (
//         <rect
//           key={i}
//           x={i * (width + gap)}
//           y="0"
//           width={width}
//           height="14"
//           rx="1.5"
//           fill="currentColor"
//         />
//       ))}
//     </svg>
//   );
// }

// export function CatalogPage({
//   eyebrow,
//   title,
//   description,
//   baseFilters,
//   viewMode = "grid",
// }: CatalogPageProps) {
//   const locationHref = useRouterState({ select: (state) => state.location.href });
//   const collectionFromUrl = locationHref.includes("collection=828-series")
//     ? "828"
//     : locationHref.includes("collection=white-baby-tees")
//       ? "white-tees"
//       : "all";
//   // Changes on every navigation, so "Shop Selah" also resets the tab on this page.
//   const navigationKey = useRouterState({ select: (state) => state.location.state.__TSR_key });
//   const [activeTab, setActiveTab] = useState(collectionFromUrl);
//   const [filters, setFilters] = useState<ProductFilters>({ sort: "featured" });
//   const [mobileCols, setMobileCols] = useState(1);
//   const [desktopCols, setDesktopCols] = useState(3);

//   useEffect(() => setActiveTab(collectionFromUrl), [collectionFromUrl, navigationKey]);

//   const merged = useMemo<ProductFilters>(
//     () => ({ ...filters, ...baseFilters }),
//     [filters, baseFilters],
//   );

//   const query = useQuery({
//     queryKey: ["products", merged],
//     queryFn: () => productService.list(merged),
//   });

//   const tabProductsQuery = useQuery({
//     queryKey: ["products", { sort: "featured" }],
//     queryFn: () => productService.list({ sort: "featured" }),
//     enabled: !baseFilters?.category,
//     staleTime: 60_000,
//   });

//   const productIds = query.data?.map((p) => p.id) ?? [];
//   const reviewsQuery = useProductReviewSummary(productIds);

//   const change = (patch: Partial<ProductFilters>) =>
//     setFilters((current) => ({ ...current, ...patch }));
//   const reset = () => setFilters({ sort: filters.sort ?? "featured" });

//   const categories = [...new Set((tabProductsQuery.data ?? []).map((product) => product.category))]
//     .filter((category) => category && !/828|tee/i.test(category))
//     .sort();
//   const tabs = [
//     { id: "all", label: "All" },
//     { id: "828", label: "828" },
//     { id: "white-tees", label: "White baby tees" },
//   ];
//   const visibleProducts = (query.data ?? []).filter((product) => {
//     if (activeTab === "828") return is828Product(product);
//     if (activeTab === "white-tees") {
//       const text = [product.name, product.category, product.subcategory, ...product.tags]
//         .join(" ")
//         .toLowerCase();
//       return (
//         /white.{0,14}baby.{0,14}tee|baby.{0,14}tee.{0,14}white/.test(text) ||
//         (/white|selah girls|pretty and prayed up|babe,? i love jesus|ask me about jesus/i.test(
//           product.name,
//         ) &&
//           isTeeProduct(product) &&
//           !is828Product(product))
//       );
//     }
//     if (activeTab.startsWith("category:")) {
//       return product.category === activeTab.slice("category:".length);
//     }
//     return true;
//   });
//   const is828Selection = activeTab === "828";

//   const activeCount = [
//     filters.sizes?.length,
//     filters.colors?.length,
//     filters.inStockOnly ? 1 : 0,
//     filters.onSaleOnly ? 1 : 0,
//     filters.minRating ? 1 : 0,
//     filters.maxPrice ? 1 : 0,
//   ].reduce<number>((sum, value) => sum + (value ?? 0), 0);

//   return (
//     <div
//       className={`catalog-page mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 md:py-12 lg:px-8${is828Selection ? " catalog-page--828" : ""}`}
//     >
//       {!baseFilters?.category && (
//         <header className="catalog-hero">
//           {/* <ChromeOrnament variant="star" className="catalog-hero__star" /> */}
//           {/* <h1>Our Collection.</h1> */}
//         </header>
//       )}
//       {!baseFilters?.category && (
//         <div className="catalog-bar">
//           <nav className="catalog-tabs overflow-x-auto" role="tablist" aria-label="Shop categories">
//             <LayoutGroup id="catalog-tabs">
//               {tabs.map((tab) => (
//                 <button
//                   key={tab.id}
//                   type="button"
//                   role="tab"
//                   aria-selected={activeTab === tab.id}
//                   className={`catalog-tabs__tab${activeTab === tab.id ? " is-active" : ""}`}
//                   onClick={() => setActiveTab(tab.id)}
//                 >
//                   {tab.label}
//                   {activeTab === tab.id && (
//                     <motion.span layoutId="catalog-tab-line" className="catalog-tabs__indicator" />
//                   )}
//                 </button>
//               ))}
//             </LayoutGroup>
//           </nav>
//           <div className="catalog-view" role="group" aria-label="Products per row">
//             <div className="catalog-view__set catalog-view__set--mobile">
//               {[1, 2].map((n) => (
//                 <button
//                   key={n}
//                   type="button"
//                   aria-label={`${n} per row`}
//                   aria-pressed={mobileCols === n}
//                   onClick={() => setMobileCols(n)}
//                 >
//                   <GridGlyph cols={n} />
//                 </button>
//               ))}
//             </div>
//             <div className="catalog-view__set catalog-view__set--desktop">
//               {[2, 3, 4].map((n) => (
//                 <button
//                   key={n}
//                   type="button"
//                   aria-label={`${n} per row`}
//                   aria-pressed={desktopCols === n}
//                   onClick={() => setDesktopCols(n)}
//                 >
//                   <GridGlyph cols={n} />
//                 </button>
//               ))}
//             </div>
//           </div>
//           <span className="catalog-count" aria-live="polite">
//             {query.isLoading
//               ? ""
//               : `${visibleProducts.length} ${visibleProducts.length === 1 ? "product" : "products"}`}
//           </span>
//         </div>
//       )}
//       {/* <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4 mb-8 text-[12px]">
//         <div className="font-medium text-[#1A1A1A]">
//           {title} {!baseFilters?.category && "+"}
//         </div>
//         <div className="flex items-center gap-6 text-[#1A1A1A]">
//           <label className="flex items-center gap-2">
//             <span className="text-[#777777]">Sort:</span>
//             <select
//               value={filters.sort ?? "featured"}
//               onChange={(event) => change({ sort: event.target.value as SortKey })}
//               className="bg-transparent outline-none font-medium cursor-pointer"
//               aria-label="Sort products"
//             >
//               {sortOptions.map((option) => (
//                 <option key={option.value} value={option.value}>
//                   {option.label}
//                 </option>
//               ))}
//             </select>
//           </label>
//           <Sheet>
//             <SheetTrigger className="font-medium hover:text-[#777777] transition-colors">
//               Refine
//             </SheetTrigger>
//             <SheetContent side="right" className="w-[86vw] overflow-y-auto p-6 sm:max-w-sm">
//               <div className="mt-6">
//                 <FilterPanel filters={filters} onChange={change} onReset={reset} />
//               </div>
//             </SheetContent>
//           </Sheet>
//         </div>
//       </div> */}

//       <div>
//         {query.isError ? (
//           <ErrorState onRetry={() => void query.refetch()} />
//         ) : !query.isLoading && visibleProducts.length === 0 ? (
//           <EmptyState
//             icon={PackageSearch}
//             title="Nothing matches those filters"
//             description="Try widening your price range or clearing a filter or two."
//             actionLabel="Clear filters"
//             onAction={reset}
//           />
//         ) : (
//           <ProductGrid
//             products={visibleProducts}
//             reviews={reviewsQuery.data ?? {}}
//             loading={query.isLoading || reviewsQuery.isLoading}
//             columns={3}
//             viewMode={viewMode}
//             gridCols={{ mobile: mobileCols, desktop: desktopCols }}
//           />
//         )}
//       </div>
//     </div>
//   );
// }

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LayoutGroup, motion } from "framer-motion";
import { SlidersHorizontal, PackageSearch } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { FilterPanel } from "./FilterPanel";
import { ProductGrid } from "@/components/product/ProductGrid";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { productService } from "@/services/productService";
import { useProductReviewSummary } from "@/hooks/useProductReviews";
import type { ProductFilters, SortKey } from "@/types";
import { useRouterState } from "@tanstack/react-router";
import { is828Product, isTeeProduct } from "@/lib/format";
import "@/styles/catalog.css";

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "best-selling", label: "Best selling" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

interface CatalogPageProps {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Filters that can't be changed by the shopper (e.g. the current category). */
  baseFilters?: ProductFilters;
  viewMode?: "grid" | "list";
}

function GridGlyph({ cols }: { cols: number }) {
  const gap = 2;
  const width = (18 - gap * (cols - 1)) / cols;
  return (
    <svg aria-hidden="true" viewBox="0 0 18 14" width="18" height="14">
      {Array.from({ length: cols }).map((_, i) => (
        <rect
          key={i}
          x={i * (width + gap)}
          y="0"
          width={width}
          height="14"
          rx="1.5"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function CatalogPage({
  eyebrow,
  title,
  description,
  baseFilters,
  viewMode = "grid",
}: CatalogPageProps) {
  const locationHref = useRouterState({ select: (state) => state.location.href });
  const collectionFromUrl = locationHref.includes("collection=828-series")
    ? "828"
    : locationHref.includes("collection=white-baby-tees")
      ? "white-tees"
      : "all";
  // Changes on every navigation, so "Shop Selah" also resets the tab on this page.
  const navigationKey = useRouterState({ select: (state) => state.location.state.__TSR_key });
  const [activeTab, setActiveTab] = useState(collectionFromUrl);
  const [filters, setFilters] = useState<ProductFilters>({ sort: "featured" });
  const [mobileCols, setMobileCols] = useState(1);
  const [desktopCols, setDesktopCols] = useState(3);

  useEffect(() => setActiveTab(collectionFromUrl), [collectionFromUrl, navigationKey]);

  // Keep the page and the sticky category bar exactly below the fixed header,
  // whatever height the header (and its announcement strip) ends up with.
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".selah-header");
    const main = pageRef.current?.closest<HTMLElement>(".storefront-main");
    if (!header) return;
    const root = document.documentElement;
    const sync = () => {
      const bottom = Math.ceil(header.getBoundingClientRect().bottom);
      root.style.setProperty("--selah-head-h", `${bottom}px`);
      if (main) main.style.paddingTop = `${bottom}px`;
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(header);
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
      root.style.removeProperty("--selah-head-h");
      if (main) main.style.removeProperty("padding-top");
    };
  }, []);

  const merged = useMemo<ProductFilters>(
    () => ({ ...filters, ...baseFilters }),
    [filters, baseFilters],
  );

  const query = useQuery({
    queryKey: ["products", merged],
    queryFn: () => productService.list(merged),
  });

  const tabProductsQuery = useQuery({
    queryKey: ["products", { sort: "featured" }],
    queryFn: () => productService.list({ sort: "featured" }),
    enabled: !baseFilters?.category,
    staleTime: 60_000,
  });

  const productIds = query.data?.map((p) => p.id) ?? [];
  const reviewsQuery = useProductReviewSummary(productIds);

  const change = (patch: Partial<ProductFilters>) =>
    setFilters((current) => ({ ...current, ...patch }));
  const reset = () => setFilters({ sort: filters.sort ?? "featured" });

  const categories = [...new Set((tabProductsQuery.data ?? []).map((product) => product.category))]
    .filter((category) => category && !/828|tee/i.test(category))
    .sort();
  const tabs = [
    { id: "all", label: "All" },
    { id: "828", label: "828" },
    { id: "white-tees", label: "White baby tees" },
  ];
  const visibleProducts = (query.data ?? []).filter((product) => {
    if (activeTab === "828") return is828Product(product);
    if (activeTab === "white-tees") {
      const text = [product.name, product.category, product.subcategory, ...product.tags]
        .join(" ")
        .toLowerCase();
      return (
        /white.{0,14}baby.{0,14}tee|baby.{0,14}tee.{0,14}white/.test(text) ||
        (/white|selah girls|pretty and prayed up|babe,? i love jesus|ask me about jesus/i.test(
          product.name,
        ) &&
          isTeeProduct(product) &&
          !is828Product(product))
      );
    }
    if (activeTab.startsWith("category:")) {
      return product.category === activeTab.slice("category:".length);
    }
    return true;
  });
  const is828Selection = activeTab === "828";

  const activeCount = [
    filters.sizes?.length,
    filters.colors?.length,
    filters.inStockOnly ? 1 : 0,
    filters.onSaleOnly ? 1 : 0,
    filters.minRating ? 1 : 0,
    filters.maxPrice ? 1 : 0,
  ].reduce<number>((sum, value) => sum + (value ?? 0), 0);

  return (
    <div ref={pageRef}>
      {!baseFilters?.category && (
        <div className="catalog-bar-wrap">
          <div className="catalog-bar">
            <nav
              className="catalog-tabs overflow-x-auto"
              role="tablist"
              aria-label="Shop categories"
            >
              <LayoutGroup id="catalog-tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    className={`catalog-tabs__tab${activeTab === tab.id ? " is-active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.span
                        layoutId="catalog-tab-line"
                        className="catalog-tabs__indicator"
                      />
                    )}
                  </button>
                ))}
              </LayoutGroup>
            </nav>
            <div className="catalog-view" role="group" aria-label="Products per row">
              <div className="catalog-view__set catalog-view__set--mobile">
                {[1, 2].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} per row`}
                    aria-pressed={mobileCols === n}
                    onClick={() => setMobileCols(n)}
                  >
                    <GridGlyph cols={n} />
                  </button>
                ))}
              </div>
              <div className="catalog-view__set catalog-view__set--desktop">
                {[2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} per row`}
                    aria-pressed={desktopCols === n}
                    onClick={() => setDesktopCols(n)}
                  >
                    <GridGlyph cols={n} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <div
        className={`catalog-page mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 md:py-12 lg:px-8${is828Selection ? " catalog-page--828" : ""}`}
      >
        {/* <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4 mb-8 text-[12px]">
        <div className="font-medium text-[#1A1A1A]">
          {title} {!baseFilters?.category && "+"}
        </div>
        <div className="flex items-center gap-6 text-[#1A1A1A]">
          <label className="flex items-center gap-2">
            <span className="text-[#777777]">Sort:</span>
            <select
              value={filters.sort ?? "featured"}
              onChange={(event) => change({ sort: event.target.value as SortKey })}
              className="bg-transparent outline-none font-medium cursor-pointer"
              aria-label="Sort products"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <Sheet>
            <SheetTrigger className="font-medium hover:text-[#777777] transition-colors">
              Refine
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] overflow-y-auto p-6 sm:max-w-sm">
              <div className="mt-6">
                <FilterPanel filters={filters} onChange={change} onReset={reset} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div> */}

        <div>
          {query.isError ? (
            <ErrorState onRetry={() => void query.refetch()} />
          ) : !query.isLoading && visibleProducts.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="Nothing matches those filters"
              description="Try widening your price range or clearing a filter or two."
              actionLabel="Clear filters"
              onAction={reset}
            />
          ) : (
            <ProductGrid
              products={visibleProducts}
              reviews={reviewsQuery.data ?? {}}
              loading={query.isLoading || reviewsQuery.isLoading}
              columns={3}
              viewMode={viewMode}
              gridCols={{ mobile: mobileCols, desktop: desktopCols }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
