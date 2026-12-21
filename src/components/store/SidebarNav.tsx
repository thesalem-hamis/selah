// import { Link } from "@tanstack/react-router";
// import { useQuery } from "@tanstack/react-query";
// import { useEffect, useRef, useState } from "react";
// import { LayoutGroup, MotionConfig, motion } from "framer-motion";
// import { ChevronRight } from "lucide-react";
// import { CloseIcon } from "./Icons";
// import { CurrencyPicker } from "./CurrencyPicker";
// import { productService } from "@/services/productService";
// import { formatProductPrice } from "@/lib/format";
// import type { Product } from "@/types";
// import { useCurrency } from "@/context/CurrencyContext";

// interface SidebarNavProps {
//   isOpen: boolean;
//   onClose: () => void;
// }

// const shopTabs = [
//   { id: "828", label: "828", href: "/shop?collection=828-series" },
//   { id: "tees", label: "White baby tees", href: "/shop?collection=white-baby-tees" },
// ] as const;

// const storyLinks = [
//   { label: "About us", to: "/about" },
//   { label: "Our Pakistan journey", to: "/pakistan-journey" },
//   { label: "Our story", to: "/about#founders-note" },
//   { label: "Rewards", to: "/rewards" },
//   { label: "Support", to: "/support" },
//   { label: "FAQ", to: "/about#faq" },
//   { label: "Account", to: "/account" },
// ] as const;

// function belongsToCollection(product: Product, collectionId: (typeof shopTabs)[number]["id"]) {
//   const text = [product.name, product.subcategory, ...product.tags]
//     .join(" ")
//     .toLowerCase()
//     .replace(/[_-]+/g, " ");

//   return collectionId === "828"
//     ? /\b828\b/.test(text)
//     : /babe.{0,12}i.{0,12}love.{0,12}jesus.{0,12}/.test(text) ||
//         /white.{0,12}baby.{0,12}tee|baby.{0,12}tee.{0,12}white/.test(text);
// }

// export function SidebarNav({ isOpen, onClose }: SidebarNavProps) {
//   const { currency } = useCurrency();
//   const [activeTab, setActiveTab] = useState<(typeof shopTabs)[number]["id"]>("828");
//   const closeRef = useRef<HTMLButtonElement>(null);

//   useEffect(() => {
//     if (!isOpen) return;
//     const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
//     window.addEventListener("keydown", onKeyDown);
//     // Wait a frame so the drawer is visible before it can take focus.
//     const frame = requestAnimationFrame(() => closeRef.current?.focus());
//     return () => {
//       window.removeEventListener("keydown", onKeyDown);
//       cancelAnimationFrame(frame);
//     };
//   }, [isOpen, onClose]);

//   useEffect(() => {
//     if (!isOpen) return;
//     const previousOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.body.style.overflow = previousOverflow;
//     };
//   }, [isOpen]);

//   const productQuery = useQuery({
//     queryKey: ["mobile-menu-products"],
//     queryFn: () => productService.list({ sort: "featured" }),
//     enabled: isOpen,
//     staleTime: 60_000,
//   });
//   const activeCollection = shopTabs.find((tab) => tab.id === activeTab) ?? shopTabs[0];
//   const products = (productQuery.data ?? [])
//     .filter((product) => belongsToCollection(product, activeCollection.id))
//     .slice(0, 5);
//   return (
//     <>
//       <div
//         className={`selah-menu-backdrop${isOpen ? " is-open" : ""}`}
//         onClick={onClose}
//         aria-hidden="true"
//       />

//       <aside
//         id="store-menu"
//         className={`selah-mobile-menu${isOpen ? " is-open" : ""}`}
//         aria-label="Mobile navigation"
//         inert={!isOpen}
//       >
//         <div className="selah-mobile-menu__topline">
//           <span className="selah-mobile-menu__heading">Shop Selah</span>
//           <button
//             ref={closeRef}
//             type="button"
//             className="selah-mobile-menu__close"
//             onClick={onClose}
//             aria-label="Close menu"
//           >
//             <CloseIcon />
//           </button>
//         </div>

//         <div className="selah-mobile-menu__scroll">
//           <MotionConfig reducedMotion="user">
//             <LayoutGroup>
//               <div
//                 className="selah-mobile-menu__tabs"
//                 role="tablist"
//                 aria-label="Shop Selah collections"
//               >
//                 {shopTabs.map((tab) => (
//                   <button
//                     key={tab.id}
//                     type="button"
//                     role="tab"
//                     id={`mobile-shop-tab-${tab.id}`}
//                     aria-selected={activeTab === tab.id}
//                     aria-controls="mobile-shop-products"
//                     className={activeTab === tab.id ? "is-active" : ""}
//                     onClick={() => setActiveTab(tab.id)}
//                   >
//                     {tab.label}
//                     {activeTab === tab.id && (
//                       <motion.span layoutId="shop-tab" className="selah-mobile-menu__indicator" />
//                     )}
//                   </button>
//                 ))}
//               </div>
//             </LayoutGroup>
//           </MotionConfig>

//           <div
//             id="mobile-shop-products"
//             className="selah-mobile-menu__products"
//             role="tabpanel"
//             aria-labelledby={`mobile-shop-tab-${activeCollection.id}`}
//           >
//             {productQuery.isLoading ? (
//               <p className="selah-mobile-menu__message">Loading the collection…</p>
//             ) : productQuery.isError ? (
//               <p className="selah-mobile-menu__message">The collection is unavailable right now.</p>
//             ) : products.length ? (
//               products.map((product) => (
//                 <Link
//                   key={product.id}
//                   to="/product/$slug"
//                   params={{ slug: product.slug }}
//                   className="selah-mobile-product"
//                   onClick={onClose}
//                 >
//                   <img src={product.images[0]} alt="" loading="lazy" />
//                   <span className="selah-mobile-product__copy">
//                     <strong>{product.name}</strong>
//                     <span>{formatProductPrice(product, currency)}</span>
//                   </span>
//                   {product.newArrival && <span className="selah-mobile-product__badge">new</span>}
//                 </Link>
//               ))
//             ) : (
//               <p className="selah-mobile-menu__message">New pieces are coming soon.</p>
//             )}
//           </div>

//           <a href={activeCollection.href} className="selah-mobile-menu__shop-all" onClick={onClose}>
//             Shop {activeCollection.label}
//           </a>

//           <nav className="selah-mobile-menu__links" aria-label="More from Selah">
//             {storyLinks.map((link) => (
//               <a key={link.label} href={link.to} onClick={onClose}>
//                 {link.label}
//                 <ChevronRight aria-hidden="true" />
//               </a>
//             ))}
//           </nav>
//         </div>
//         <div className="selah-mobile-menu__footer">
//           <div className="selah-mobile-menu__currency">
//             <span className="selah-mobile-menu__currency-label">Currency</span>
//             <CurrencyPicker />
//           </div>
//         </div>
//       </aside>
//     </>
//   );
// }
import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowUpRight, Search, User } from "lucide-react";
import { CloseIcon } from "./Icons";
import { CurrencyPicker } from "./CurrencyPicker";
import "@/styles/site-menu.css";

interface SidebarNavProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch?: () => void;
}

interface MenuLink {
  label: string;
  href: string;
}

/* The big links. Edit labels or order here. */
const primaryLinks: MenuLink[] = [
  { label: "Shop all", href: "/shop" },
  { label: "About us", href: "/about" },
  { label: "Our Pakistan journey", href: "/pakistan-journey" },
  { label: "Rewards", href: "/rewards" },
];

/* Smaller pill links under the big ones (Search and Account are added in the markup). */
const quickLinks: MenuLink[] = [
  { label: "Our story", href: "/about#founders-note" },
  { label: "Support", href: "/support" },
  { label: "FAQ", href: "/about#faq" },
];

const indexStyle = (index: number) => ({ "--i": index }) as CSSProperties;

export function SidebarNav({ isOpen, onClose, onSearch }: SidebarNavProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    // Wait a frame so the menu is visible before it can take focus.
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      cancelAnimationFrame(frame);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);


  return (
    <aside
      id="store-menu"
      className={`sm-menu${isOpen ? " is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!isOpen}
    >
      <div className="sm-menu__bar">
        <button
          ref={closeRef}
          type="button"
          className="sm-menu__close"
          onClick={onClose}
          aria-label="Close menu"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="sm-menu__body">
        <nav className="sm-menu__primary" aria-label="Main">
          <ul className="sm-links">
            {primaryLinks.map((link, index) => (
              <li key={link.label} style={indexStyle(index)}>
                <a href={link.href} className="sm-link" onClick={onClose}>
                  <span className="sm-link__label">{link.label}</span>
                  <span className="sm-link__go">
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="sm-chips" style={indexStyle(primaryLinks.length)}>
            <button
              type="button"
              className="sm-chip"
              onClick={() => {
                onClose();
                onSearch?.();
              }}
            >
              <Search aria-hidden="true" />
              Search
            </button>
            <a href="/account" className="sm-chip" onClick={onClose}>
              <User aria-hidden="true" />
              Account
            </a>
            {quickLinks.map((link) => (
              <a key={link.label} href={link.href} className="sm-chip" onClick={onClose}>
                {link.label}
              </a>
            ))}
          </div>
        </nav>

      </div>

      <div className="sm-menu__foot">
        <div className="sm-currency">
          <span className="sm-currency__label">Currency</span>
          <CurrencyPicker />
        </div>
      </div>
    </aside>
  );
}