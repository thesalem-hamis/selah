import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { formatProductPrice, is828Product } from "@/lib/format";
import { cn } from "@/lib/utils";
import "@/styles/catalog.css";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { currency } = useCurrency();
  const { add } = useCart();

  return (
    <article
      className={cn("product-card", is828Product(product) && "product-card--828", className)}
    >
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="product-card__link"
        aria-label={product.name}
      >
        <span className="product-card__media">
          <img src={product.images[0]} alt="" loading="lazy" decoding="async" />
        </span>
        <span className="product-card__badge">New</span>
      </Link>

      <div className="product-card__body">
        <Link to="/product/$slug" params={{ slug: product.slug }} className="product-card__name">
          {product.name}
        </Link>
        <span className="product-card__price">{formatProductPrice(product, currency)}</span>
        <button
          type="button"
          className="product-card__quick"
          aria-label={`Quick add ${product.name} to bag`}
          onClick={() =>
            add(product, {
              size: product.sizes[0] ?? "One Size",
              color: product.colors[0]?.name ?? "Default",
              quantity: 1,
            })
          }
        >
          Quick add <ShoppingBag aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </article>
  );
}
