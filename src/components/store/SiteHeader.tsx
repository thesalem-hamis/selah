// import { Link, useRouterState } from "@tanstack/react-router";
// import { User } from "lucide-react";
// import { useEffect, useRef, useState } from "react";
// import { useCart } from "@/context/CartContext";
// import { CurrencyPicker } from "./CurrencyPicker";
// import { SidebarNav } from "./SidebarNav";
// import { MenuIcon, SearchIcon, BagIcon } from "./Icons";
// import "@/styles/header.css";

// interface SiteHeaderProps {
//   onSearch: () => void;
// }

// export function SiteHeader({ onSearch }: SiteHeaderProps) {
//   const pathname = useRouterState({ select: (state) => state.location.pathname });
//   const { count, openCart } = useCart();
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [bump, setBump] = useState(false);
//   const menuButtonRef = useRef<HTMLButtonElement>(null);

//   useEffect(() => {
//     setMenuOpen(false);
//   }, [pathname]);

//   // The drawer does not exist on desktop, so close it if the window grows.
//   useEffect(() => {
//     const desktop = window.matchMedia("(min-width: 1024px)");
//     const onChange = () => desktop.matches && setMenuOpen(false);
//     desktop.addEventListener("change", onChange);
//     return () => desktop.removeEventListener("change", onChange);
//   }, []);

//   useEffect(() => {
//     if (count === 0) return;
//     setBump(true);
//     const handle = setTimeout(() => setBump(false), 360);
//     return () => clearTimeout(handle);
//   }, [count]);

//   // On the homepage the header sits on the hero and scrolls away with the page.
//   // Everywhere else it stays fixed at the top.
//   const isHome = pathname === "/";
//   const closeMenu = () => {
//     setMenuOpen(false);
//     menuButtonRef.current?.focus();
//   };

//   return (
//     <>
//       <header className={`selah-header ${isHome ? "is-home" : "is-solid"}`}>
//         <div className="selah-header__row">
//           <div className="selah-header__start">
//             <button
//               ref={menuButtonRef}
//               type="button"
//               className="selah-header__action selah-header__menu-button"
//               onClick={() => setMenuOpen(true)}
//               aria-label="Open menu"
//               aria-expanded={menuOpen}
//               aria-controls="store-menu"
//             >
//               <MenuIcon className="selah-header__icon" />
//             </button>

//             <nav aria-label="Main navigation" className="selah-header__nav">
//               <Link to="/shop" className="selah-nav-link">
//                 Shop Selah
//               </Link>
//               <Link to="/about" className="selah-nav-link">
//                 About
//               </Link>
//               <Link to="/rewards" className="selah-nav-link">
//                 Rewards
//               </Link>
//               <Link to="/support" className="selah-nav-link">
//                 Support
//               </Link>
//             </nav>
//           </div>

//           <Link to="/" className="selah-header__brand">
//             <img
//               src="/selah-girls-logo.png"
//               alt="Selah Girl Society"
//               className="selah-header__logo"
//             />
//           </Link>

//           <div className="selah-header__actions">
//             <Link
//               to="/account"
//               aria-label="Account"
//               className={`selah-header__action selah-header__account${isHome ? " is-home" : ""}`}
//             >
//               <User aria-hidden="true" className="selah-header__icon" />
//               <span className="selah-nav-link">Account</span>
//             </Link>

//             <CurrencyPicker />

//             <button
//               type="button"
//               onClick={onSearch}
//               aria-label="Search"
//               className={`selah-header__action selah-header__search${isHome ? " is-home" : ""}`}
//             >
//               <SearchIcon className="selah-header__icon" />
//               <span className="selah-nav-link">Search</span>
//             </button>

//             <button
//               type="button"
//               onClick={openCart}
//               aria-label={`Cart, ${count} items`}
//               className="selah-header__action"
//             >
//               <BagIcon className={`selah-header__icon${bump ? " is-bumping" : ""}`} />
//               <span className="selah-nav-link">Cart</span>
//               {count > 0 && (
//                 <span
//                   aria-hidden="true"
//                   className={`selah-header__count${bump ? " is-bumping" : ""}`}
//                 >
//                   {count}
//                 </span>
//               )}
//             </button>
//           </div>
//         </div>
//       </header>

//       {/* Outside <header> so its blur and transform can't clip the fixed drawer. */}
//       <SidebarNav isOpen={menuOpen} onClose={closeMenu} />
//     </>
//   );
// }

import { Link, useRouterState } from "@tanstack/react-router";
import { User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { CurrencyPicker } from "./CurrencyPicker";
import { SidebarNav } from "./SidebarNav";
import { MenuIcon, SearchIcon, BagIcon } from "./Icons";
import "@/styles/header.css";

interface SiteHeaderProps {
  onSearch: () => void;
}

export function SiteHeader({ onSearch }: SiteHeaderProps) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { count, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // The drawer does not exist on desktop, so close it if the window grows.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = () => desktop.matches && setMenuOpen(false);
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (count === 0) return;
    setBump(true);
    const handle = setTimeout(() => setBump(false), 360);
    return () => clearTimeout(handle);
  }, [count]);

  // On the homepage the header sits on the hero and scrolls away with the page.
  // Everywhere else it stays fixed at the top.
  const isHome = pathname === "/";
  const closeMenu = () => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <header className={`selah-header ${isHome ? "is-home" : "is-solid"}`}>
        <div className="selah-header__row">
          <div className="selah-header__start">
            <button
              ref={menuButtonRef}
              type="button"
              className="selah-header__action selah-header__menu-button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="store-menu"
            >
              <MenuIcon className="selah-header__icon" />
            </button>

            <nav aria-label="Main navigation" className="selah-header__nav">
              <Link to="/shop" className="selah-nav-link">
                Shop Selah
              </Link>
              <Link to="/about" className="selah-nav-link">
                About
              </Link>
              <Link to="/rewards" className="selah-nav-link">
                Rewards
              </Link>
              <Link to="/support" className="selah-nav-link">
                Support
              </Link>
            </nav>
          </div>

          <Link to="/" className="selah-header__brand">
            <img
              src="/selah-girls-logo.png"
              alt="Selah Girl Society"
              className="selah-header__logo"
            />
          </Link>

          <div className="selah-header__actions">
            <Link
              to="/account"
              aria-label="Account"
              className={`selah-header__action selah-header__account${isHome ? " is-home" : ""}`}
            >
              <User aria-hidden="true" className="selah-header__icon" />
              <span className="selah-nav-link">Account</span>
            </Link>

            <CurrencyPicker />

            <button
              type="button"
              onClick={onSearch}
              aria-label="Search"
              className={`selah-header__action selah-header__search${isHome ? " is-home" : ""}`}
            >
              <SearchIcon className="selah-header__icon" />
              <span className="selah-nav-link">Search</span>
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Cart, ${count} items`}
              className="selah-header__action"
            >
              <BagIcon className={`selah-header__icon${bump ? " is-bumping" : ""}`} />
              <span className="selah-nav-link">Cart</span>
              {count > 0 && (
                <span
                  aria-hidden="true"
                  className={`selah-header__count${bump ? " is-bumping" : ""}`}
                >
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Outside <header> so its blur and transform can't clip the fixed drawer. */}
      <SidebarNav isOpen={menuOpen} onClose={closeMenu} onSearch={onSearch} />
    </>
  );
}
