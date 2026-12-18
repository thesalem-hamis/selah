import { Link } from "@tanstack/react-router";
import { useCurrency } from "@/context/CurrencyContext";
import "@/styles/footer.css";

export function SiteFooter() {
  const { currency, setCurrency } = useCurrency();
  const leftLinks = [
    { label: "Shipping & returns", to: "/support#shipping" },
    { label: "Support", to: "/support" },
  ];
  const rightLinks = [
    { label: "Our story", to: "/about" },
    { label: "Privacy", to: "/privacy-policy" },
  ];

  return (
    <footer className="site-footer">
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

        <nav aria-label="Footer, about" className="site-footer__links site-footer__links--right">
          {rightLinks.map((item) => (
            <Link key={item.label} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
