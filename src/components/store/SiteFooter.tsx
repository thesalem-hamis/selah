import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CurrencyPicker } from "@/components/store/CurrencyPicker";
import "@/styles/footer.css";

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const [height, setHeight] = useState(0);

  /* The footer is fixed behind the page (curtain reveal). This spacer keeps the page
     exactly one footer tall at the end, so scrolling to the bottom uncovers the footer. */
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const update = () => setHeight(footer.offsetHeight);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  const leftLinks = [
    { label: "Shipping & returns", to: "/support#shipping" },
    { label: "Support", to: "/support" },
  ];
  const rightLinks = [
    { label: "Our story", to: "/about" },
    { label: "Privacy", to: "/privacy-policy" },
  ];

  return (
    <>
      <div className="site-footer-spacer" style={{ height }} aria-hidden="true" />

      <footer ref={footerRef} className="site-footer">
        <div className="site-footer__inner">
          <nav aria-label="Footer, shop help" className="site-footer__links site-footer__links--left">
            {leftLinks.map((item) => (
              <Link key={item.label} to={item.to}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="site-footer__center">
            <p>© {new Date().getFullYear()} Selah Girl Society</p>
            <div className="site-footer__currency">
              <span>Currency</span>
              <CurrencyPicker />
            </div>
          </div>

          <nav aria-label="Footer, about" className="site-footer__links site-footer__links--right">
            {rightLinks.map((item) => (
              <Link key={item.label} to={item.to}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}

