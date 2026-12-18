// import { X, Minus, Plus, Trash2 } from "lucide-react";
// import { Link } from "@tanstack/react-router";
// import { useCart } from "@/context/CartContext";
// import { useCurrency } from "@/context/CurrencyContext";
// import * as Dialog from "@radix-ui/react-dialog";
// import "@/styles/cart.css";

// function EmptyBagArt() {
//   return (
//     <svg viewBox="0 0 200 180" className="w-44" fill="none" aria-hidden="true">
//       {/* soft blobs */}
//       <circle cx="82" cy="100" r="56" fill="#E5348A" opacity="0.08" />
//       <circle cx="128" cy="78" r="38" fill="#E5348A" opacity="0.12" />

//       {/* arch */}
//       <path d="M66 146V82a34 34 0 0 1 68 0v64Z" fill="#fff" stroke="#1A1A1A" strokeWidth="1" />
//       <path
//         d="M82 82V68a18 18 0 0 1 36 0v14"
//         stroke="#1A1A1A"
//         strokeWidth="1"
//         strokeLinecap="round"
//       />

//       {/* orbit */}
//       <ellipse
//         cx="100"
//         cy="112"
//         rx="78"
//         ry="22"
//         stroke="#E5348A"
//         strokeWidth="1"
//         transform="rotate(-14 100 112)"
//       />

//       {/* sparkles */}
//       <path d="M156 36q2 12 14 14-12 2-14 14-2-12-14-14 12-2 14-14Z" fill="#E5348A" />
//       <path d="M40 52q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8Z" fill="#1A1A1A" />
//       <circle cx="160" cy="132" r="3" fill="#1A1A1A" />
//     </svg>
//   );
// }

// export function CartSidebar() {
//   const { formatPrice } = useCurrency();
//   const { isCartOpen, openCart, closeCart, items, count, remove, setQuantity } = useCart();
//   const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

//   return (
//     <Dialog.Root open={isCartOpen} onOpenChange={(open) => (open ? openCart() : closeCart())}>
//       <Dialog.Portal>
//         <Dialog.Overlay className="cart-drawer__overlay" />
//         <Dialog.Content className="cart-drawer" aria-describedby={undefined}>
//           {/* Header with Logo + UPPERCASE CART Subtitle */}
//           <div className="cart-drawer__header">
//             <div className="flex flex-col items-start">
//               <Link to="/" onClick={closeCart} className="block">
//                 <img
//                   src="/selah-girls-logo.png"
//                   alt="Selah Girl Society"
//                   className="h-7 w-auto object-contain"
//                 />
//               </Link>
//               <Dialog.Title className="mt-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
//                 Cart ({count})
//               </Dialog.Title>
//             </div>

//             <button
//               onClick={closeCart}
//               className="cart-drawer__icon-button"
//               aria-label="Close cart"
//             >
//               <X className="size-5" strokeWidth={1.5} />
//             </button>
//           </div>

//           {/* Scrollable Items Container */}
//           <div className="cart-drawer__items">
//             {items.length === 0 ? (
//               <div className="flex h-full flex-col items-center justify-center text-center">
//                 <EmptyBagArt />
//                 <p className="mt-6 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#1A1A1A]">
//                   Your bag is empty
//                 </p>
//                 <p className="mt-2 text-[12px] text-gray-500">
//                   Something pretty is waiting for you.
//                 </p>
//                 <button
//                   type="button"
//                   onClick={closeCart}
//                   style={{ textTransform: "uppercase" }}
//                   className="mt-7 border-b border-current pb-1 text-[11px] font-bold tracking-[0.2em] text-[#1A1A1A] transition-colors hover:text-[#E5348A]"
//                 >
//                   Continue Shopping
//                 </button>
//               </div>
//             ) : (
//               <div className="cart-drawer__list">
//                 {items.map((item) => (
//                   <div key={item.id} className="cart-drawer__item">
//                     {/* Clean Product Image Frame */}
//                     <div className="cart-drawer__image">
//                       <img
//                         src={item.image}
//                         alt={item.name}
//                         className="h-full w-full object-contain"
//                       />
//                     </div>

//                     {/* Item Details */}
//                     <div className="cart-drawer__details">
//                       <div>
//                         <div className="flex justify-between items-start gap-3">
//                           <Link
//                             to="/product/$slug"
//                             params={{ slug: item.slug }}
//                             onClick={closeCart}
//                             className="cart-drawer__name font-medium uppercase text-[#1A1A1A] hover:text-[#E5348A] transition-colors"
//                           >
//                             {item.name}
//                           </Link>
//                           <button
//                             onClick={() => remove(item.id)}
//                             className="cart-drawer__icon-button"
//                             aria-label={`Remove ${item.name} from bag`}
//                           >
//                             <Trash2 className="size-4" strokeWidth={1.5} />
//                           </button>
//                         </div>
//                         <p className="cart-drawer__size text-gray-500 uppercase">
//                           Size: <span className="text-[#1A1A1A] font-semibold">{item.size}</span>
//                         </p>
//                       </div>

//                       {/* Quantity Controls & Price */}
//                       <div className="cart-drawer__item-bottom">
//                         <div className="cart-drawer__quantity">
//                           <button
//                             className="flex h-full w-8 items-center justify-center text-[#1A1A1A] hover:bg-black/5 transition-colors"
//                             onClick={() => setQuantity(item.id, Math.max(1, item.quantity - 1))}
//                             disabled={item.quantity <= 1}
//                             aria-label={`Decrease quantity of ${item.name}`}
//                           >
//                             <Minus className="size-3" strokeWidth={1.5} />
//                           </button>
//                           <span className="flex h-full w-8 items-center justify-center text-[12px] font-medium">
//                             {item.quantity}
//                           </span>
//                           <button
//                             className="flex h-full w-8 items-center justify-center text-[#1A1A1A] hover:bg-black/5 transition-colors"
//                             onClick={() => setQuantity(item.id, item.quantity + 1)}
//                             disabled={item.quantity >= (item.stock || 99)}
//                             aria-label={`Increase quantity of ${item.name}`}
//                           >
//                             <Plus className="size-3" strokeWidth={1.5} />
//                           </button>
//                         </div>
//                         <p className="cart-drawer__price font-medium text-[#1A1A1A]">
//                           {formatPrice(item.price * item.quantity)}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* Footer / Checkout Section */}
//           {items.length > 0 && (
//             <div className="cart-drawer__footer">
//               <div className="mb-3 flex items-center justify-between">
//                 <span className="text-[13px] font-bold tracking-[0.1em] text-[#1A1A1A]">
//                   SUBTOTAL
//                 </span>
//                 <span className="text-[14px] font-medium text-[#1A1A1A]">
//                   {formatPrice(subtotal)}
//                 </span>
//               </div>
//               <p className="mb-6 text-[11px] text-gray-500">
//                 Shipping, taxes, and discounts calculated at checkout.
//               </p>
//               <Link
//                 to="/cart"
//                 onClick={closeCart}
//                 className="selah-button flex h-8 md:h-12 w-full items-center justify-center bg-[#1A1A1A] text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-[#E5348A]"
//               >
//                 Checkout
//               </Link>
//               <button
//                 type="button"
//                 onClick={closeCart}
//                 className="cart-drawer__continue selah-button selah-button--outline"
//               >
//                 Continue Shopping
//               </button>
//             </div>
//           )}
//         </Dialog.Content>
//       </Dialog.Portal>
//     </Dialog.Root>
//   );
// }

import { X, Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import * as Dialog from "@radix-ui/react-dialog";
import "@/styles/cart.css";

function EmptyBagArt() {
  return (
    <svg viewBox="0 0 200 180" className="w-44" fill="none" aria-hidden="true">
      {/* soft blobs */}
      <circle cx="82" cy="100" r="56" fill="#E5348A" opacity="0.08" />
      <circle cx="128" cy="78" r="38" fill="#E5348A" opacity="0.12" />

      {/* bag */}
      <path
        d="M68 74h64l7 72H61Z"
        fill="#fff"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M83 88V66a17 17 0 0 1 34 0v22"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* orbit */}
      <ellipse
        cx="100"
        cy="112"
        rx="78"
        ry="22"
        stroke="#E5348A"
        strokeWidth="1"
        transform="rotate(-14 100 112)"
      />

      {/* sparkles */}
      <path d="M156 36q2 12 14 14-12 2-14 14-2-12-14-14 12-2 14-14Z" fill="#E5348A" />
      <path d="M40 52q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8Z" fill="#1A1A1A" />
      <circle cx="160" cy="132" r="3" fill="#1A1A1A" />
    </svg>
  );
}

export function CartSidebar() {
  const { formatPrice } = useCurrency();
  const { isCartOpen, openCart, closeCart, items, count, remove, setQuantity } = useCart();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <Dialog.Root open={isCartOpen} onOpenChange={(open) => (open ? openCart() : closeCart())}>
      <Dialog.Portal>
        <Dialog.Overlay className="cart-drawer__overlay" />
        <Dialog.Content className="cart-drawer" aria-describedby={undefined}>
          {/* Header with Logo + UPPERCASE CART Subtitle */}
          <div className="cart-drawer__header">
            <div className="flex flex-col items-start">
              <Link to="/" onClick={closeCart} className="block">
                <img
                  src="/selah-girls-logo.png"
                  alt="Selah Girl Society"
                  className="h-7 w-auto object-contain"
                />
              </Link>
              <Dialog.Title className="mt-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
                Cart ({count})
              </Dialog.Title>
            </div>

            <button
              onClick={closeCart}
              className="cart-drawer__icon-button"
              aria-label="Close cart"
            >
              <X className="size-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Scrollable Items Container */}
          <div className="cart-drawer__items">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <EmptyBagArt />
                <p className="my-6 text-[13px] tracking-wide text-gray-500">
                  Your bag is currently empty.
                </p>
                <button
                  onClick={closeCart}
                  style={{ textTransform: "uppercase" }}
                  className="selah-button selah-button--outline inline-flex h-12 items-center justify-center bg-[#1A1A1A] px-10 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-[#E5348A]"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="cart-drawer__list">
                {items.map((item) => (
                  <div key={item.id} className="cart-drawer__item">
                    {/* Clean Product Image Frame */}
                    <div className="cart-drawer__image">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    {/* Item Details */}
                    <div className="cart-drawer__details">
                      <div>
                        <div className="flex justify-between items-start gap-3">
                          <Link
                            to="/product/$slug"
                            params={{ slug: item.slug }}
                            onClick={closeCart}
                            className="cart-drawer__name font-medium uppercase text-[#1A1A1A] hover:text-[#E5348A] transition-colors"
                          >
                            {item.name}
                          </Link>
                          <button
                            onClick={() => remove(item.id)}
                            className="cart-drawer__icon-button"
                            aria-label={`Remove ${item.name} from bag`}
                          >
                            <Trash2 className="size-4" strokeWidth={1.5} />
                          </button>
                        </div>
                        <p className="cart-drawer__size text-gray-500 uppercase">
                          Size: <span className="text-[#1A1A1A] font-semibold">{item.size}</span>
                        </p>
                      </div>

                      {/* Quantity Controls & Price */}
                      <div className="cart-drawer__item-bottom">
                        <div className="cart-drawer__quantity">
                          <button
                            className="flex h-full w-8 items-center justify-center text-[#1A1A1A] hover:bg-black/5 transition-colors"
                            onClick={() => setQuantity(item.id, Math.max(1, item.quantity - 1))}
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus className="size-3" strokeWidth={1.5} />
                          </button>
                          <span className="flex h-full w-8 items-center justify-center text-[12px] font-medium">
                            {item.quantity}
                          </span>
                          <button
                            className="flex h-full w-8 items-center justify-center text-[#1A1A1A] hover:bg-black/5 transition-colors"
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= (item.stock || 99)}
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus className="size-3" strokeWidth={1.5} />
                          </button>
                        </div>
                        <p className="cart-drawer__price font-medium text-[#1A1A1A]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer / Checkout Section */}
          {items.length > 0 && (
            <div className="cart-drawer__footer">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[13px] font-bold tracking-[0.1em] text-[#1A1A1A]">
                  SUBTOTAL
                </span>
                <span className="text-[14px] font-medium text-[#1A1A1A]">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="mb-6 text-[11px] text-gray-500">
                Shipping, taxes, and discounts calculated at checkout.
              </p>
              <Link
                to="/cart"
                onClick={closeCart}
                className="selah-button flex h-8 md:h-12 w-full items-center justify-center bg-[#1A1A1A] text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-[#E5348A]"
              >
                Checkout
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="cart-drawer__continue selah-button selah-button--outline"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
