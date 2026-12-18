// import { createFileRoute, Link } from "@tanstack/react-router";
// import { useQuery } from "@tanstack/react-query";
// import {
//   ArrowLeft,
//   ChevronRight,
//   Plus,
//   Minus,
//   Truck,
//   ShieldCheck,
//   Heart,
//   ShoppingBag,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import { StoreLayout } from "@/components/store/StoreLayout";
// import { ChromeOrnament } from "@/components/store/ChromeOrnament";

// import { productService } from "@/services/productService";
// import { useCart } from "@/context/CartContext";
// import { formatProductPrice, formatPrice, productPriceNgn, is828Product } from "@/lib/format";
// import type { Product } from "@/types";
// import { cn } from "@/lib/utils";
// import { useCurrency } from "@/context/CurrencyContext";
// import "@/styles/product.css";
// import "@/styles/product-detail.css";

// export const Route = createFileRoute("/product/$slug")({
//   component: ProductRoute,
// });

// function AccordionItem({
//   title,
//   children,
//   defaultOpen = false,
// }: {
//   title: string;
//   children: React.ReactNode;
//   defaultOpen?: boolean;
// }) {
//   const [isOpen, setIsOpen] = useState(defaultOpen);

//   return (
//     <div className="pd__acc">
//       <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
//         <span>{title}</span>
//         {isOpen ? (
//           <Minus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
//         ) : (
//           <Plus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
//         )}
//       </button>
//       {isOpen && <div className="pd__acc-body">{children}</div>}
//     </div>
//   );
// }

// function ProductRoute() {
//   const { slug } = Route.useParams();
//   return <ProductPage key={slug} />;
// }

// function ProductPage() {
//   const { slug } = Route.useParams();

//   const [selectedSize, setSelectedSize] = useState("");
//   const [selectedColor, setSelectedColor] = useState("");
//   const [activeImageIndex, setActiveImageIndex] = useState(0);
//   const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

//   const productQuery = useQuery({
//     queryKey: ["product", slug],
//     queryFn: () => productService.bySlug(slug),
//   });

//   const product = productQuery.data;
//   const { currency } = useCurrency();
//   const { add } = useCart();

//   // Start with the first size selected so Add to bag is ready.
//   useEffect(() => {
//     if (product && !selectedSize && product.sizes[0]) setSelectedSize(product.sizes[0]);
//   }, [product, selectedSize]);

//   const colors = (product?.colors ?? []).filter((color): color is NonNullable<typeof color> =>
//     Boolean(color && typeof color.name === "string" && color.name.trim()),
//   );

//   const handleAddToCart = () => {
//     if (
//       !product ||
//       product.stock <= 0 ||
//       (product.sizes.length > 0 && !product.sizes.includes(selectedSize))
//     )
//       return;
//     add(product, {
//       size: selectedSize || (product.sizes && product.sizes[0]) || "",
//       color: product.colors[0]?.name ?? "Default",
//       quantity: 1,
//     });
//   };

//   if (productQuery.isLoading) {
//     return (
//       <StoreLayout>
//         <div className="container-page py-32 flex justify-center">
//           <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A1A1A] border-r-transparent" />
//         </div>
//       </StoreLayout>
//     );
//   }

//   if (!product) {
//     return (
//       <StoreLayout>
//         <div className="container-page py-32 text-center">
//           <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#777777]">
//             Piece unavailable
//           </p>

//           <h1
//             className="mb-8 text-4xl text-[#1A1A1A] md:text-5xl"
//             style={{ fontFamily: "var(--font-selah)", fontWeight: 500 }}
//           >
//             We couldn't find that piece.
//           </h1>

//           <Link
//             to="/shop"
//             className="selah-button inline-flex h-14 items-center justify-center bg-[#1A1A1A] px-10 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-black/80"
//           >
//             Browse the collection
//           </Link>
//         </div>
//       </StoreLayout>
//     );
//   }

//   const images = product.images.length ? product.images : [""];
//   const activeImage = images[activeImageIndex] || images[0];
//   const unavailable =
//     product.stock <= 0 || (product.sizes.length > 0 && !product.sizes.includes(selectedSize));

//   return (
//     <StoreLayout>
//       <div className="pd" key={product.id}>
//         <ChromeOrnament variant="star" className="pd__chrome pd__chrome--bl" />
//         <ChromeOrnament variant="star" className="pd__chrome pd__chrome--br" />

//         <div className="pd__grid">
//           <Link to="/shop" className="pd__back">
//             <ArrowLeft aria-hidden="true" className="size-3.5" strokeWidth={2} />
//             Back to collection
//           </Link>

//           <h1 className="pd__title">{product.name}</h1>

//           <p className="pd__intro">{product.description}</p>

//           <div className="pd__more">
//             {product.details.length > 0 && (
//               <AccordionItem title="Details">
//                 <ul className="pd__list">
//                   {product.details.map((detail, index) => (
//                     <li key={index}>{detail}</li>
//                   ))}
//                 </ul>
//               </AccordionItem>
//             )}
//             <AccordionItem title="Sizing">
//               <p>True to size. We recommend sizing up for a more relaxed fit.</p>
//             </AccordionItem>
//             <AccordionItem title="Delivery & Returns">
//               <p>
//                 Complimentary standard shipping on all orders. Returns are accepted within 30 days
//                 of delivery.
//               </p>
//             </AccordionItem>
//           </div>

//           <div className="pd__gallery">
//             <div className="pd__stage">
//               <img src={activeImage} alt={product.name} />
//             </div>
//             {images.length > 1 && (
//               <div className="pd__thumbs" role="group" aria-label="Product images">
//                 {images.map((src, index) => (
//                   <button
//                     type="button"
//                     key={index}
//                     aria-label={`View image ${index + 1}`}
//                     aria-pressed={index === activeImageIndex}
//                     onClick={() => setActiveImageIndex(index)}
//                   >
//                     <img src={src} alt="" loading="lazy" />
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           <section className="pd__buy" aria-label="Product options">
//             <div className="pd__price">
//               <span>{formatProductPrice(product, currency)}</span>
//               {product.oldPrice && product.oldPrice > productPriceNgn(product) ? (
//                 <del>{formatPrice(product.oldPrice, currency)}</del>
//               ) : null}
//             </div>

//             {product.sizes.length > 0 && (
//               <div className="pd__sizes">
//                 <div className="pd__sizes-head">
//                   <span>Select size</span>
//                   <button
//                     type="button"
//                     onClick={() => setSizeGuideOpen(!sizeGuideOpen)}
//                     aria-expanded={sizeGuideOpen}
//                   >
//                     Sizing Guide
//                   </button>
//                 </div>
//                 <div className="pd__size-row" role="group" aria-label="Select size">
//                   {product.sizes.map((size) => (
//                     <button
//                       type="button"
//                       key={size}
//                       aria-pressed={selectedSize === size}
//                       onClick={() => setSelectedSize(size)}
//                       className={cn(selectedSize === size && "is-selected")}
//                     >
//                       {size}
//                     </button>
//                   ))}
//                 </div>
//                 {sizeGuideOpen && (
//                   <p className="pd__fit-note">
//                     True to size. We recommend sizing up for a more relaxed fit.
//                   </p>
//                 )}
//               </div>
//             )}

//             <button
//               type="button"
//               onClick={handleAddToCart}
//               disabled={unavailable}
//               className="pd__add"
//             >
//               Add to bag{" "}
//               <ShoppingBag aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
//             </button>

//             <ul className="pd__trust">
//               <li>
//                 <Truck aria-hidden="true" />
//                 <span>
//                   Complimentary standard shipping on all orders. Returns accepted within 30 days of
//                   delivery.
//                 </span>
//               </li>
//               <li>
//                 <ShieldCheck aria-hidden="true" />
//                 <span>
//                   <strong>Secure payments</strong>
//                   Encrypted checkout.
//                 </span>
//               </li>
//               <li>
//                 <Heart aria-hidden="true" />
//                 <span>
//                   <strong>Shop with Confidence</strong>
//                   Easy returns.
//                 </span>
//               </li>
//             </ul>
//           </section>
//         </div>

//         {/* Related Products */}
//         <Related product={product} />
//       </div>
//     </StoreLayout>
//   );
// }

// function Related({ product }: { product: Product }) {
//   const query = useQuery({
//     queryKey: ["related", product.id],
//     queryFn: () => productService.related(product),
//   });

//   return (
//     <section className="product-related">
//       <div className="product-related__heading">
//         <div>
//           <h2
//             className="product-related__title"
//             style={{ fontFamily: "var(--font-selah)", fontWeight: 500 }}
//           >
//             You May Also Like
//           </h2>
//         </div>
//         <Link
//           to="/shop"
//           className="hidden items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#1A1A1A] hover:opacity-60 transition-opacity md:flex"
//         >
//           VIEW ALL
//           <ChevronRight className="size-4" strokeWidth={1.5} />
//         </Link>
//       </div>
//       <div className="product-related__grid">
//         {(query.data ?? []).slice(0, 4).map((item) => (
//           <RelatedCard key={item.id} product={item} />
//         ))}
//       </div>
//     </section>
//   );
// }

// function RelatedCard({ product }: { product: Product }) {
//   const { currency } = useCurrency();
//   const { add } = useCart();
//   return (
//     <article className="product-related__card">
//       <div className="product-related__image">
//         <Link to="/product/$slug" params={{ slug: product.slug }}>
//           <img src={product.images[0]} alt={product.name} loading="lazy" />
//         </Link>
//         {product.stock > 0 && (
//           <div className="product-related__quick">
//             <span>Quick add</span>
//             {(product.sizes.length ? product.sizes : ["One Size"]).map((size) => (
//               <button
//                 key={size}
//                 type="button"
//                 aria-label={`Add ${product.name}, size ${size} to bag`}
//                 onClick={() =>
//                   add(product, { size, color: product.colors[0]?.name ?? "Default", quantity: 1 })
//                 }
//               >
//                 {size}
//               </button>
//             ))}
//           </div>
//         )}
//       </div>
//       <div className="product-related__caption">
//         <Link to="/product/$slug" params={{ slug: product.slug }}>
//           {product.name}
//         </Link>
//         <span>{formatProductPrice(product, currency)}</span>
//         <p>{product.subcategory || product.category}</p>
//         {product.oldPrice && product.oldPrice > productPriceNgn(product) ? (
//           <del>{formatPrice(product.oldPrice, currency)}</del>
//         ) : null}
//       </div>
//     </article>
//   );
// }

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ChevronRight,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  Heart,
  ShoppingBag,
} from "lucide-react";
import { useEffect, useState } from "react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { ChromeOrnament } from "@/components/store/ChromeOrnament";

import { productService } from "@/services/productService";
import { useCart } from "@/context/CartContext";
import { formatProductPrice, formatPrice, productPriceNgn, is828Product } from "@/lib/format";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/context/CurrencyContext";
import "@/styles/product.css";
import "@/styles/product-detail.css";

export const Route = createFileRoute("/product/$slug")({
  component: ProductRoute,
});

function AccordionItem({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="pd__acc">
      <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <span>{title}</span>
        {isOpen ? (
          <Minus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        ) : (
          <Plus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        )}
      </button>
      {isOpen && <div className="pd__acc-body">{children}</div>}
    </div>
  );
}

function ProductRoute() {
  const { slug } = Route.useParams();
  return <ProductPage key={slug} />;
}

function ProductPage() {
  const { slug } = Route.useParams();

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const productQuery = useQuery({
    queryKey: ["product", slug],
    queryFn: () => productService.bySlug(slug),
  });

  const product = productQuery.data;
  const { currency } = useCurrency();
  const { add } = useCart();

  // Start with the first size selected so Add to bag is ready.
  useEffect(() => {
    if (product && !selectedSize && product.sizes[0]) setSelectedSize(product.sizes[0]);
  }, [product, selectedSize]);

  const colors = (product?.colors ?? []).filter((color): color is NonNullable<typeof color> =>
    Boolean(color && typeof color.name === "string" && color.name.trim()),
  );

  const handleAddToCart = () => {
    if (
      !product ||
      product.stock <= 0 ||
      (product.sizes.length > 0 && !product.sizes.includes(selectedSize))
    )
      return;
    add(product, {
      size: selectedSize || (product.sizes && product.sizes[0]) || "",
      color: product.colors[0]?.name ?? "Default",
      quantity: 1,
    });
  };

  if (productQuery.isLoading) {
    return (
      <StoreLayout>
        <div className="container-page py-32 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A1A1A] border-r-transparent" />
        </div>
      </StoreLayout>
    );
  }

  if (!product) {
    return (
      <StoreLayout>
        <div className="container-page py-32 text-center">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#777777]">
            Piece unavailable
          </p>

          <h1
            className="mb-8 text-4xl text-[#1A1A1A] md:text-5xl"
            style={{ fontFamily: "var(--font-selah)", fontWeight: 500 }}
          >
            We couldn't find that piece.
          </h1>

          <Link
            to="/shop"
            className="selah-button inline-flex h-14 items-center justify-center bg-[#1A1A1A] px-10 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-black/80"
          >
            Browse the collection
          </Link>
        </div>
      </StoreLayout>
    );
  }

  const images = product.images.length ? product.images : [""];
  const activeImage = images[activeImageIndex] || images[0];
  const unavailable =
    product.stock <= 0 || (product.sizes.length > 0 && !product.sizes.includes(selectedSize));

  return (
    <StoreLayout>
      <div className="pd" key={product.id}>
        {/* <ChromeOrnament variant="star" className="pd__chrome pd__chrome--bl" />
        <ChromeOrnament variant="star" className="pd__chrome pd__chrome--br" /> */}

        <div className="pd__grid">
          <Link to="/shop" className="pd__back">
            <ArrowLeft aria-hidden="true" className="size-3.5" strokeWidth={2} />
            Back to collection
          </Link>

          <h1 className="pd__title">{product.name}</h1>

          <p className="pd__intro">{product.description}</p>

          <div className="pd__more">
            {product.details.length > 0 && (
              <AccordionItem title="Details">
                <ul className="pd__list">
                  {product.details.map((detail, index) => (
                    <li key={index}>{detail}</li>
                  ))}
                </ul>
              </AccordionItem>
            )}
            <AccordionItem title="Sizing">
              <p>True to size. We recommend sizing up for a more relaxed fit.</p>
            </AccordionItem>
            <AccordionItem title="Delivery & Returns">
              <p>
                Complimentary standard shipping on all orders. Returns are accepted within 30 days
                of delivery.
              </p>
            </AccordionItem>
          </div>

          <div className="pd__gallery">
            <div className="pd__stage">
              <img src={activeImage} alt={product.name} />
            </div>
            {images.length > 1 && (
              <div className="pd__thumbs" role="group" aria-label="Product images">
                {images.map((src, index) => (
                  <button
                    type="button"
                    key={index}
                    aria-label={`View image ${index + 1}`}
                    aria-pressed={index === activeImageIndex}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <img src={src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <section className="pd__buy" aria-label="Product options">
            <div className="pd__price">
              <span>{formatProductPrice(product, currency)}</span>
              {product.oldPrice && product.oldPrice > productPriceNgn(product) ? (
                <del>{formatPrice(product.oldPrice, currency)}</del>
              ) : null}
            </div>

            {product.sizes.length > 0 && (
              <div className="pd__sizes">
                <div className="pd__sizes-head">
                  <span>Select size</span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(!sizeGuideOpen)}
                    aria-expanded={sizeGuideOpen}
                  >
                    Sizing Guide
                  </button>
                </div>
                <div className="pd__size-row" role="group" aria-label="Select size">
                  {product.sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      aria-pressed={selectedSize === size}
                      onClick={() => setSelectedSize(size)}
                      className={cn(selectedSize === size && "is-selected")}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {sizeGuideOpen && (
                  <p className="pd__fit-note">
                    True to size. We recommend sizing up for a more relaxed fit.
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={unavailable}
              className="pd__add"
            >
              Add to bag{" "}
              <ShoppingBag aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
            </button>

            <ul className="pd__trust">
              <li>
                <Truck aria-hidden="true" />
                <span>
                  Complimentary standard shipping on all orders. Returns accepted within 30 days of
                  delivery.
                </span>
              </li>
              <li>
                <ShieldCheck aria-hidden="true" />
                <span>
                  <strong>Secure payments</strong>
                  Encrypted checkout.
                </span>
              </li>
              <li>
                <Heart aria-hidden="true" />
                <span>
                  <strong>Shop with Confidence</strong>
                  Easy returns.
                </span>
              </li>
            </ul>
          </section>
        </div>

        {/* Related Products */}
        <Related product={product} />
      </div>
    </StoreLayout>
  );
}

function Related({ product }: { product: Product }) {
  const query = useQuery({
    queryKey: ["related", product.id],
    queryFn: () => productService.related(product),
  });

  return (
    <section className="product-related">
      <div className="product-related__heading">
        <div>
          <h2
            className="product-related__title"
            style={{ fontFamily: "var(--font-selah)", fontWeight: 500 }}
          >
            You May Also Like
          </h2>
        </div>
      </div>
      <div className="product-related__grid">
        {(query.data ?? []).slice(0, 3).map((item) => (
          <RelatedCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}

function RelatedCard({ product }: { product: Product }) {
  const { currency } = useCurrency();
  return (
    <article className="product-related__card">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="product-related__link"
        aria-label={product.name}
      >
        <span className="product-related__image">
          <img src={product.images[0]} alt={product.name} loading="lazy" />
          {product.newArrival && <span className="product-related__badge">New</span>}
        </span>
        <span className="product-related__caption">
          <span className="product-related__name">{product.name}</span>
          <span className="product-related__price">{formatProductPrice(product, currency)}</span>
        </span>
      </Link>
    </article>
  );
}
