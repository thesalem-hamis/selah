// import { Link } from "@tanstack/react-router";
// import { Instagram, Facebook, Twitter, Mail, ArrowRight } from "lucide-react";
// import { useEffect, useRef, useState } from "react";
// import { toast } from "sonner";
// import { categories } from "@/data/catalog";
// import { useCurrency } from "@/context/CurrencyContext";
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from "@/components/ui/accordion";
// import "@/styles/footer.css";

// const customerService = [
//   { label: "Shipping", to: "/support#shipping" },
//   { label: "Orders & payments", to: "/support#orders-and-payments" },
//   { label: "Refunds & returns", to: "/support#returns" },
//   { label: "Contact us directly", to: "/support#contact" },
// ];

// const company = [
//   { label: "Our story", to: "/about" },
//   { label: "InnerCity Mission", to: "/pakistan-journey" },
//   { label: "Rewards", to: "/rewards" },
//   { label: "FAQ", to: "/about#faq" },
//   { label: "Collections", to: "/collections" },
//   { label: "New arrivals", to: "/new-arrivals" },
//   { label: "Privacy Policy", to: "/privacy-policy" },
// ];

// function NewsletterForm() {
//   const [email, setEmail] = useState("");
//   return (
//     <form
//       className="footer-newsletter mt-4"
//       onSubmit={(event) => {
//         event.preventDefault();
//         if (!email.includes("@")) {
//           toast.error("Enter a valid email address");
//           return;
//         }
//         toast.success("You're on the list", { description: "Watch your inbox for the next drop." });
//         setEmail("");
//       }}
//     >
//       <label className="sr-only" htmlFor="footer-email">
//         Email address
//       </label>
//       <input
//         id="footer-email"
//         type="email"
//         value={email}
//         onChange={(event) => setEmail(event.target.value)}
//         placeholder="Email address"
//         className="footer-newsletter__input"
//       />
//       <button type="submit" className="footer-newsletter__button">
//         <ArrowRight aria-hidden="true" className="size-4" />
//         <span className="sr-only">Subscribe</span>
//       </button>
//     </form>
//   );
// }

// export function SiteFooter() {
//   const { currency, setCurrency } = useCurrency();
//   const [scrollDirection, setScrollDirection] = useState<"up" | "down">("up");
//   const lastScrollY = useRef(0);

//   useEffect(() => {
//     lastScrollY.current = window.scrollY;

//     const updateScrollDirection = () => {
//       const currentY = window.scrollY;
//       const distance = currentY - lastScrollY.current;
//       if (Math.abs(distance) > 2) {
//         setScrollDirection(distance > 0 ? "down" : "up");
//         lastScrollY.current = currentY;
//       }
//     };

//     window.addEventListener("scroll", updateScrollDirection, { passive: true });
//     return () => window.removeEventListener("scroll", updateScrollDirection);
//   }, []);

//   const columns = [
//     {
//       id: "shop",
//       title: "Shop",
//       links: [
//         { label: "Shop Selah", to: "/shop" },
//         ...categories.map((category) => ({
//           label: category.name,
//           to: `/category/${category.slug}`,
//         })),
//         { label: "New arrivals", to: "/new-arrivals" },
//       ],
//     },
//     {
//       id: "about",
//       title: "About",
//       links: [
//         { label: "Our story", to: "/about" },
//         { label: "InnerCity Mission", to: "/pakistan-journey" },
//         { label: "Rewards", to: "/rewards" },
//         { label: "Support", to: "/support" },
//       ],
//     },
//     {
//       id: "connect",
//       title: "Connect",
//       links: [
//         ...customerService,
//         { label: "FAQ", to: "/about#faq" },
//         { label: "Privacy Policy", to: "/privacy-policy" },
//       ],
//     },
//   ];

//   return (
//     <footer className="site-footer">
//       <div className="site-footer__inner">
//         <div className="site-footer__grid">
//           <div className="site-footer__brand">
//             <div className="home-footer-wordmark">
//               <Link
//                 to="/"
//                 className={`home-footer-wordmark__text is-scroll-${scrollDirection}`}
//                 aria-label="Selah Girl Society home"
//               >
//                 selah
//               </Link>
//               <img
//                 src="/girls2.png"
//                 alt="girls"
//                 className="home-footer-wordmark__girls"
//                 loading="lazy"
//                 decoding="async"
//               />
//             </div>
//           </div>

//           {/* Desktop columns */}
//           {columns.map((column) => (
//             <nav key={column.id} aria-label={column.title} className="site-footer__column">
//               <h2>{column.title}</h2>
//               <ul>
//                 {column.links.map((item) => (
//                   <li key={item.label}>
//                     <Link to={item.to}>{item.label}</Link>
//                   </li>
//                 ))}
//               </ul>
//             </nav>
//           ))}

//           {/* Mobile collapsed columns */}
//           <div className="site-footer__accordion">
//             <Accordion type="single" collapsible className="w-full">
//               {columns.map((column) => (
//                 <AccordionItem key={column.id} value={column.id}>
//                   <AccordionTrigger className="text-sm">{column.title}</AccordionTrigger>
//                   <AccordionContent>
//                     <ul className="space-y-3 pb-2 text-sm">
//                       {column.links.map((item) => (
//                         <li key={item.label}>
//                           <Link to={item.to}>{item.label}</Link>
//                         </li>
//                       ))}
//                     </ul>
//                   </AccordionContent>
//                 </AccordionItem>
//               ))}
//             </Accordion>
//           </div>

//           <div className="site-footer__join">
//             <h2>Join our community</h2>
//             <p>Early access to new pieces and restocks. No noise.</p>
//             <NewsletterForm />
//           </div>
//         </div>

//         <div className="site-footer__bottom">
//           <p>© {new Date().getFullYear()} Selah Girl Society. All rights reserved.</p>
//           <div className="site-footer__currency">
//             <label htmlFor="footer-currency">Currency</label>
//             <select
//               id="footer-currency"
//               aria-label="Choose country and currency"
//               value={currency}
//               onChange={(event) => setCurrency(event.target.value as typeof currency)}
//             >
//               <option value="GBP">United Kingdom (GBP £)</option>
//               <option value="USD">United States (USD $)</option>
//               <option value="NGN">Nigeria (NGN ₦)</option>
//               <option value="ESPEES">Espees</option>
//             </select>
//           </div>
//           <div className="site-footer__social">
//             {[Instagram, Facebook, Twitter, Mail].map((Icon, index) => (
//               <a key={index} href="#" aria-label="Selah social profile">
//                 <Icon className="size-4" />
//               </a>
//             ))}
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// }

import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Twitter, Mail, ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { categories } from "@/data/catalog";
import { useCurrency } from "@/context/CurrencyContext";
import "@/styles/footer.css";

const customerService = [
  { label: "Shipping", to: "/support#shipping" },
  { label: "Orders & payments", to: "/support#orders-and-payments" },
  { label: "Refunds & returns", to: "/support#returns" },
  { label: "Contact us directly", to: "/support#contact" },
];

const company = [
  { label: "Our story", to: "/about" },
  { label: "InnerCity Mission", to: "/pakistan-journey" },
  { label: "Rewards", to: "/rewards" },
  { label: "FAQ", to: "/about#faq" },
  { label: "Collections", to: "/collections" },
  { label: "New arrivals", to: "/new-arrivals" },
  { label: "Privacy Policy", to: "/privacy-policy" },
];

function NewsletterForm() {
  const [email, setEmail] = useState("");
  return (
    <form
      className="footer-newsletter mt-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!email.includes("@")) {
          toast.error("Enter a valid email address");
          return;
        }
        toast.success("You're on the list", { description: "Watch your inbox for the next drop." });
        setEmail("");
      }}
    >
      <label className="sr-only" htmlFor="footer-email">
        Email address
      </label>
      <input
        id="footer-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email address"
        className="footer-newsletter__input"
      />
      <button type="submit" className="footer-newsletter__button">
        <ArrowRight aria-hidden="true" className="size-4" />
        <span className="sr-only">Subscribe</span>
      </button>
    </form>
  );
}

export function SiteFooter() {
  const { currency, setCurrency } = useCurrency();
  const columns = [
    {
      id: "shop",
      title: "Shop",
      links: [
        { label: "Shop Selah", to: "/shop" },
        ...categories.map((category) => ({
          label: category.name,
          to: `/category/${category.slug}`,
        })),
        { label: "New arrivals", to: "/new-arrivals" },
      ],
    },
    {
      id: "about",
      title: "About",
      links: [
        { label: "Our story", to: "/about" },
        { label: "InnerCity Mission", to: "/pakistan-journey" },
        { label: "Rewards", to: "/rewards" },
        { label: "Support", to: "/support" },
      ],
    },
    {
      id: "connect",
      title: "Connect",
      links: [
        ...customerService,
        { label: "FAQ", to: "/about#faq" },
        { label: "Privacy Policy", to: "/privacy-policy" },
      ],
    },
  ];

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <h2 className="site-footer__headline">
            Faith and fashion,
            <br />
            beautifully aligned.
          </h2>
          <div className="site-footer__join">
            <p>Early access to new pieces and restocks. No noise.</p>
            <NewsletterForm />
          </div>
        </div>

        <nav className="site-footer__links" aria-label="Footer">
          {columns.map((column) => (
            <ul key={column.id}>
              {column.links.map((item) => (
                <li key={item.label}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          ))}
        </nav>

        <div className="site-footer__middle">
          <div className="site-footer__social">
            {[
              { Icon: Instagram, label: "Instagram" },
              { Icon: Facebook, label: "Facebook" },
              { Icon: Twitter, label: "Twitter" },
              { Icon: Mail, label: "Email" },
            ].map(({ Icon, label }) => (
              <a key={label} href="#" aria-label={`Selah on ${label}`}>
                <Icon className="size-4" />
              </a>
            ))}
          </div>
          <Link to="/" aria-label="Selah Girl Society home">
            <img
              src="/selah-girls-logo.png"
              alt="Selah Girls"
              className="site-footer__logo"
              loading="lazy"
              decoding="async"
            />
          </Link>
        </div>

        <div className="site-footer__bottom">
          <p>© {new Date().getFullYear()} Selah Girl Society. All rights reserved.</p>
          <div className="site-footer__currency">
            <label htmlFor="footer-currency">Currency</label>
            <select
              id="footer-currency"
              aria-label="Choose country and currency"
              value={currency}
              onChange={(event) => setCurrency(event.target.value as typeof currency)}
            >
              <option value="GBP">United Kingdom (GBP £)</option>
              <option value="USD">United States (USD $)</option>
              <option value="NGN">Nigeria (NGN ₦)</option>
              <option value="ESPEES">Espees</option>
            </select>
          </div>
        </div>
      </div>
    </footer>
  );
}
