// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import {
//   Outlet,
//   Link,
//   createRootRouteWithContext,
//   useRouter,
//   HeadContent,
//   Scripts,
// } from "@tanstack/react-router";
// import { type ReactNode } from "react";

// import appCss from "../styles.css?url";
// import { Toaster } from "@/components/ui/sonner";
// import { AuthProvider } from "@/context/AuthContext";
// import { CartProvider } from "@/context/CartContext";
// import { CurrencyProvider } from "@/context/CurrencyContext";
// import { WishlistProvider } from "@/context/WishlistContext";
// import { RealtimeSync } from "@/components/shared/RealtimeSync";

// function NotFoundComponent() {
//   return (
//     <div className="flex min-h-screen items-center justify-center bg-background px-4">
//       <div className="max-w-md text-center">
//         <p className="eyebrow">404</p>
//         <h1 className="mt-4 font-display text-4xl text-foreground">This page has moved on</h1>
//         <p className="mt-3 text-sm text-muted-foreground">
//           The page you're looking for doesn't exist any more. The collection, however, is still here.
//         </p>
//         <div className="mt-8">
//           <Link
//             to="/"
//             className="selah-button inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
//           >
//             Back to the store
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// }

// function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
//   console.error(error);
//   const router = useRouter();

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-background px-4">
//       <div className="max-w-md text-center">
//         <h1 className="font-display text-3xl text-foreground">Something went wrong</h1>
//         <p className="mt-3 text-sm text-muted-foreground">
//           We couldn't load this page. Try again, or head back to the collection.
//         </p>
//         <div className="mt-8 flex flex-wrap justify-center gap-3">
//           <button
//             onClick={() => {
//               router.invalidate();
//               reset();
//             }}
//             className="selah-button inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
//           >
//             Try again
//           </button>
//           <a
//             href="/"
//             className="selah-button inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
//           >
//             Go home
//           </a>
//         </div>
//       </div>
//     </div>
//   );
// }

// export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
//   head: () => ({
//     meta: [
//       { charSet: "utf-8" },
//       { name: "viewport", content: "width=device-width, initial-scale=1" },
//       { title: "Selah - Modern Modest Fashion" },
//       {
//         name: "description",
//         content:
//           "Selah is a premium modest fashion house: satin dresses, linen sets, scarves, bags and shoes, made in small batches in UK.",
//       },
//       { property: "og:title", content: "Selah - Modern Modest Fashion" },
//       {
//         property: "og:description",
//         content: "Considered modest clothing, made in small batches and shipped across the World.",
//       },
//       { property: "og:type", content: "website" },
//       {
//         property: "og:image",
//         content: "https://selahgirls.vercel.app/selah-girls-logo-2.png",
//       },
//       { property: "og:image:width", content: "1200" },
//       { property: "og:image:height", content: "630" },
//       { name: "twitter:card", content: "summary_large_image" },
//       {
//         name: "twitter:image",
//         content: "https://selahgirls.vercel.app/selah-girls-logo-2.png",
//       },
//     ],
//     links: [
//       { rel: "stylesheet", href: appCss },
//       { rel: "preconnect", href: "https://fonts.googleapis.com" },
//       { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
//       {
//         rel: "stylesheet",
//         href: "https://fonts.googleapis.com/css2?family=Monsieur+La+Doulaise&family=Poppins:wght@300;400;500;600;700;800&display=swap",
//       },
//       { rel: "icon", href: "/selah-girls-logo.png", type: "image/png" },
//       { rel: "apple-touch-icon", href: "/selah-girls-logo.png" },
//     ],
//   }),
//   shellComponent: RootShell,
//   component: RootComponent,
//   notFoundComponent: NotFoundComponent,
//   errorComponent: ErrorComponent,
// });

// function RootShell({ children }: { children: ReactNode }) {
//   return (
//     <html lang="en">
//       <head>
//         <HeadContent />
//       </head>
//       <body>
//         {children}
//         <Scripts />
//       </body>
//     </html>
//   );
// }

// function RootComponent() {
//   const { queryClient } = Route.useRouteContext();

//   return (
//     <QueryClientProvider client={queryClient}>
//       <AuthProvider>
//         <WishlistProvider>
//           <CurrencyProvider>
//             <CartProvider>
//               {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
//               <Outlet />
//               <RealtimeSync />
//               <Toaster position="top-center" />
//             </CartProvider>
//           </CurrencyProvider>
//         </WishlistProvider>
//       </AuthProvider>
//     </QueryClientProvider>
//   );
// }

// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import {
//   Outlet,
//   Link,
//   createRootRouteWithContext,
//   useRouter,
//   HeadContent,
//   Scripts,
// } from "@tanstack/react-router";
// import { type ReactNode } from "react";

// import appCss from "../styles.css?url";
// import { Toaster } from "@/components/ui/sonner";
// import { AuthProvider } from "@/context/AuthContext";
// import { CartProvider } from "@/context/CartContext";
// import { CurrencyProvider } from "@/context/CurrencyContext";
// import { WishlistProvider } from "@/context/WishlistContext";
// import { RealtimeSync } from "@/components/shared/RealtimeSync";

// function NotFoundComponent() {
//   return (
//     <div className="flex min-h-screen items-center justify-center bg-background px-4">
//       <div className="max-w-md text-center">
//         <p className="eyebrow">404</p>
//         <h1 className="mt-4 font-display text-4xl text-foreground">This page has moved on</h1>
//         <p className="mt-3 text-sm text-muted-foreground">
//           The page you're looking for doesn't exist any more. The collection, however, is still
//           here.
//         </p>
//         <div className="mt-8">
//           <Link
//             to="/"
//             className="selah-button inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
//           >
//             Back to the store
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// }

// function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
//   console.error(error);
//   const router = useRouter();

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-background px-4">
//       <div className="max-w-md text-center">
//         <h1 className="font-display text-3xl text-foreground">Something went wrong</h1>
//         <p className="mt-3 text-sm text-muted-foreground">
//           We couldn't load this page. Try again, or head back to the collection.
//         </p>
//         <div className="mt-8 flex flex-wrap justify-center gap-3">
//           <button
//             onClick={() => {
//               router.invalidate();
//               reset();
//             }}
//             className="selah-button inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
//           >
//             Try again
//           </button>
//           <a
//             href="/"
//             className="selah-button inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
//           >
//             Go home
//           </a>
//         </div>
//       </div>
//     </div>
//   );
// }

// export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
//   head: () => ({
//     meta: [
//       { charSet: "utf-8" },
//       { name: "viewport", content: "width=device-width, initial-scale=1" },
//       { title: "Selah - Modern Modest Fashion" },
//       {
//         name: "description",
//         content:
//           "Selah is a premium modest fashion house: satin dresses, linen sets, scarves, bags and shoes, made in small batches in UK.",
//       },
//       { property: "og:title", content: "Selah - Modern Modest Fashion" },
//       {
//         property: "og:description",
//         content: "Considered modest clothing, made in small batches and shipped across the World.",
//       },
//       { property: "og:type", content: "website" },
//       {
//         property: "og:image",
//         content: "https://selahgirls.vercel.app/selah-girls-logo-2.png",
//       },
//       { property: "og:image:width", content: "1200" },
//       { property: "og:image:height", content: "630" },
//       { name: "twitter:card", content: "summary_large_image" },
//       {
//         name: "twitter:image",
//         content: "https://selahgirls.vercel.app/selah-girls-logo-2.png",
//       },
//     ],
//     links: [
//       { rel: "stylesheet", href: appCss },
//       { rel: "preconnect", href: "https://fonts.googleapis.com" },
//       { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
//       {
//         rel: "stylesheet",
//         href: "https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Monsieur+La+Doulaise&family=Poppins:wght@300;400;500;600;700;800&display=swap",
//       },
//       { rel: "icon", href: "/selah-girls-logo.png", type: "image/png" },
//       { rel: "apple-touch-icon", href: "/selah-girls-logo.png" },
//     ],
//   }),
//   shellComponent: RootShell,
//   component: RootComponent,
//   notFoundComponent: NotFoundComponent,
//   errorComponent: ErrorComponent,
// });

// function RootShell({ children }: { children: ReactNode }) {
//   return (
//     <html lang="en">
//       <head>
//         <HeadContent />
//       </head>
//       <body>
//         {children}
//         <Scripts />
//       </body>
//     </html>
//   );
// }

// function RootComponent() {
//   const { queryClient } = Route.useRouteContext();

//   return (
//     <QueryClientProvider client={queryClient}>
//       <AuthProvider>
//         <WishlistProvider>
//           <CurrencyProvider>
//             <CartProvider>
//               {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
//               <Outlet />
//               <RealtimeSync />
//               <Toaster position="top-center" />
//             </CartProvider>
//           </CurrencyProvider>
//         </WishlistProvider>
//       </AuthProvider>
//     </QueryClientProvider>
//   );
// }

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { RealtimeSync } from "@/components/shared/RealtimeSync";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 font-display text-4xl text-foreground">This page has moved on</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The page you're looking for doesn't exist any more. The collection, however, is still
          here.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="selah-button inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Back to the store
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl text-foreground">Something went wrong</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We couldn't load this page. Try again, or head back to the collection.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="selah-button inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="selah-button inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      // Chrome Silver browser bar on mobile Chrome, Safari and installed PWAs.
      { name: "theme-color", content: "#bfc3ca" },
      { name: "color-scheme", content: "light" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { title: "Selah - Modern Modest Fashion" },
      {
        name: "description",
        content:
          "Selah is a premium modest fashion house: satin dresses, linen sets, scarves, bags and shoes, made in small batches in UK.",
      },
      { property: "og:title", content: "Selah - Modern Modest Fashion" },
      {
        property: "og:description",
        content: "Considered modest clothing, made in small batches and shipped across the World.",
      },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://selahgirls.vercel.app/selah-girls-logo-2.png",
      },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:image",
        content: "https://selahgirls.vercel.app/selah-girls-logo-2.png",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/selah-girls-logo.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/selah-girls-logo.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <WishlistProvider>
          <CurrencyProvider>
            <CartProvider>
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <Outlet />
              <RealtimeSync />
              <Toaster position="top-center" />
            </CartProvider>
          </CurrencyProvider>
        </WishlistProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
