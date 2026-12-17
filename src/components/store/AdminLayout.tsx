import { Link, useLocation } from "@tanstack/react-router";
import type { FormEvent, ReactNode } from "react";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Boxes,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock3,
  Eye,
  EyeOff,
  Gift,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shield,
  Store,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types & static data                                                */
/* ------------------------------------------------------------------ */

type NavigationLink = {
  to: string;
  label: string;
  icon: LucideIcon;
  description: string;
};

type NavigationGroup = {
  label: string;
  links: NavigationLink[];
};

type AdminNotification = {
  id: number;
  title: string;
  description: string;
  time: string;
  unread: boolean;
};

const NAVIGATION_GROUPS: NavigationGroup[] = [
  {
    label: "GENERAL",
    links: [
      {
        to: "/admin",
        label: "Overview",
        icon: LayoutDashboard,
        description: "Store summary",
      },
      {
        to: "/admin/products",
        label: "Products",
        icon: Boxes,
        description: "Manage inventory",
      },
      {
        to: "/admin/orders",
        label: "Orders",
        icon: ClipboardList,
        description: "Track and fulfil orders",
      },
    ],
  },
  {
    label: "CUSTOMER MANAGEMENT",
    links: [
      {
        to: "/admin/customers",
        label: "Customers",
        icon: Users,
        description: "Customer directory",
      },
      {
        to: "/admin/rewards",
        label: "Rewards",
        icon: Gift,
        description: "Customer rewards",
      },
    ],
  },
  {
    label: "REPORTING",
    links: [
      {
        to: "/admin/analytics",
        label: "Analytics",
        icon: BarChart3,
        description: "Insights and reports",
      },
    ],
  },
];

const NOTIFICATIONS: AdminNotification[] = [
  {
    id: 1,
    title: "New order received",
    description: "Order #1234 from UK",
    time: "2 min ago",
    unread: true,
  },
  {
    id: 2,
    title: "Low stock alert",
    description: "3 products running low",
    time: "1 hour ago",
    unread: true,
  },
  {
    id: 3,
    title: "Payment received",
    description: "Order #1230 payment confirmed",
    time: "3 hours ago",
    unread: false,
  },
];

const SIDEBAR_EXPANDED = 252;
const SIDEBAR_COLLAPSED = 76;

const SIDEBAR_BG = "bg-sidebar";
const SIDEBAR_BORDER = "border-sidebar-border";

const SIDEBAR_FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar";

const HEADER_FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* ------------------------------------------------------------------ */
/*  Hooks                                                              */
/* ------------------------------------------------------------------ */

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia(query);
    const handleChange = (event: MediaQueryListEvent) => setMatches(event.matches);

    setMatches(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);

    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [query]);

  return matches;
}

/* ------------------------------------------------------------------ */
/*  Presentational subcomponents                                       */
/* ------------------------------------------------------------------ */

function BrandMark() {
  return <img src="/selah-girls-logo.png" alt="Selah Girl Studio" className="h-[28px] w-auto" />;
}

function BrandLink() {
  return (
    <Link
      to="/"
      aria-label="Selah Girl Studio home"
      className={cn("flex min-w-0 items-center gap-3 rounded-sm", SIDEBAR_FOCUS_RING)}
    >
      <BrandMark />
      <div className="min-w-0">
        <p className="truncate font-display text-[16px] leading-none tracking-[0.04em] text-sidebar-foreground">
          SELAH GIRL
        </p>
        <p className="mt-[7px] text-[8px] font-medium uppercase tracking-[0.24em] text-sidebar-foreground/60">
          Studio
        </p>
      </div>
    </Link>
  );
}

function SidebarNav({ compact, pathname }: { compact: boolean; pathname: string }) {
  const isActive = (to: string) =>
    to === "/admin" ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <nav aria-label="Admin navigation" className="flex flex-col gap-8">
      {NAVIGATION_GROUPS.map((group) => (
        <div key={group.label}>
          {!compact ? (
            <div className="mb-3 flex items-center gap-3 px-3">
              <p className="whitespace-nowrap text-[9px] font-semibold tracking-[0.17em] text-sidebar-foreground/50">
                {group.label}
              </p>
              <div className="h-px flex-1 bg-sidebar-border" />
            </div>
          ) : (
            <div className="mb-3 flex justify-center">
              <span className="h-px w-7 bg-sidebar-border" />
            </div>
          )}

          <div className="space-y-1">
            {group.links.map(({ to, label, icon: Icon, description }) => {
              const active = isActive(to);

              return (
                <Link
                  key={to}
                  to={to}
                  title={compact ? `${label} — ${description}` : description}
                  aria-label={compact ? label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex h-[44px] items-center rounded-lg transition-all duration-200",
                    SIDEBAR_FOCUS_RING,
                    compact ? "justify-center px-0" : "gap-3 px-3",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.035)]"
                      : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  )}
                >
                  {active && (
                    <span className="absolute bottom-2.5 left-0 top-2.5 w-[2px] rounded-r-full bg-sidebar-primary" />
                  )}

                  <Icon
                    className={cn(
                      "size-[17px] shrink-0 transition-colors",
                      active
                        ? "text-sidebar-primary"
                        : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground",
                    )}
                    strokeWidth={active ? 2 : 1.7}
                  />

                  {!compact && (
                    <>
                      <span className="min-w-0 flex-1 truncate text-[12px] font-medium">
                        {label}
                      </span>

                      {active && (
                        <ChevronRight className="size-3.5 shrink-0 text-sidebar-primary" />
                      )}
                    </>
                  )}

                  {compact && (
                    <span className="pointer-events-none absolute left-[calc(100%+12px)] z-[80] hidden whitespace-nowrap rounded-md border border-sidebar-border bg-sidebar px-3 py-2 text-[10px] font-medium text-sidebar-foreground shadow-xl group-hover:block group-focus-visible:block">
                      {label}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function SidebarFooter({ compact, onLogout }: { compact: boolean; onLogout: () => void }) {
  return (
    <div>
      {!compact ? (
        <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/30 p-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary/10 text-sidebar-primary">
              <Store className="size-[15px]" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-sidebar-foreground">
                Selah Girl Studio
              </p>
              <p className="mt-1 text-[9px] text-sidebar-foreground/50">Store administration</p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-sidebar-border pt-3">
            <span className="size-[6px] rounded-full bg-emerald-500" />
            <span className="text-[9px] text-sidebar-foreground/50">Workspace active</span>
          </div>
        </div>
      ) : (
        <div
          title="Selah Girl Studio — Workspace active"
          className="flex h-11 items-center justify-center rounded-lg border border-sidebar-border bg-sidebar-accent/30"
        >
          <Store className="size-[17px] text-sidebar-primary" />
        </div>
      )}

      <button
        type="button"
        onClick={onLogout}
        title={compact ? "Sign out" : undefined}
        aria-label="Sign out"
        className={cn(
          "group mt-3 flex h-10 w-full items-center rounded-lg text-sidebar-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive",
          SIDEBAR_FOCUS_RING,
          compact ? "justify-center" : "gap-3 px-3",
        )}
      >
        <LogOut className="size-[15px] shrink-0 transition-transform group-hover:-translate-x-0.5" />
        {!compact && <span className="text-[11px] font-medium">Sign out</span>}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Admin layout                                                       */
/* ------------------------------------------------------------------ */

export function AdminLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const shouldReduceMotion = useReducedMotion() ?? false;
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("selah-admin-sidebar") === "collapsed";
    } catch {
      return false;
    }
  });

  /* Persist sidebar preference */
  useEffect(() => {
    try {
      localStorage.setItem("selah-admin-sidebar", sidebarCollapsed ? "collapsed" : "expanded");
    } catch {
      // Sidebar preference is optional.
    }
  }, [sidebarCollapsed]);

  /* Close transient UI on route change */
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  /* Escape closes any open overlay */
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setNotificationsOpen(false);
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  /* Lock body scroll while the mobile drawer is open */
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const unreadCount = NOTIFICATIONS.filter((item) => item.unread).length;

  return (
    <div className="theme-admin min-h-screen bg-background text-foreground">
      {/* Desktop fixed sidebar */}
      <motion.aside
        aria-label="Admin sidebar"
        initial={false}
        animate={{
          width: sidebarCollapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED,
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.24,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={cn(
          "fixed inset-y-0 left-0 z-50 hidden flex-col border-r lg:flex",
          SIDEBAR_BG,
          SIDEBAR_BORDER,
        )}
      >
        {/* Brand */}
        <div
          className={cn(
            "relative flex h-[76px] shrink-0 items-center border-b border-sidebar-border",
            sidebarCollapsed ? "justify-center px-2" : "px-6",
          )}
        >
          <div className="flex w-full items-center justify-between">
            <Link
              to="/"
              aria-label="Selah Girl Studio home"
              className={cn(
                "flex min-w-0 items-center gap-3 rounded-sm",
                SIDEBAR_FOCUS_RING,
                sidebarCollapsed && "justify-center",
              )}
            >
              <BrandMark />
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="truncate font-display text-[16px] leading-none tracking-[0.04em] text-sidebar-foreground">
                    SELAH GIRL
                  </p>
                  <p className="mt-[7px] text-[8px] font-medium uppercase tracking-[0.24em] text-sidebar-foreground/60">
                    Studio
                  </p>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((value) => !value)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!sidebarCollapsed}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
                SIDEBAR_FOCUS_RING,
              )}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div
          className={cn(
            "min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-8 [scrollbar-color:var(--sidebar-border)_transparent] [scrollbar-width:thin]",
            sidebarCollapsed ? "px-3" : "px-4",
          )}
        >
          <SidebarNav compact={sidebarCollapsed} pathname={pathname} />
        </div>

        {/* Sidebar bottom */}
        <div
          className={cn(
            "shrink-0 border-t border-sidebar-border py-4",
            sidebarCollapsed ? "px-3" : "px-4",
          )}
        >
          <SidebarFooter compact={sidebarCollapsed} onLogout={logout} />

          {!sidebarCollapsed && (
            <div className="mt-4 flex items-center justify-between px-1">
              <span className="text-[8px] font-medium uppercase tracking-[0.15em] text-sidebar-foreground/50">
                Selah Girl Studio
              </span>
              <span className="text-[9px] text-sidebar-foreground/50">
                © {new Date().getFullYear()}
              </span>
            </div>
          )}
        </div>
      </motion.aside>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.button
            key="mobile-backdrop"
            type="button"
            aria-label="Close navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] lg:hidden"
          />
        )}
        {mobileMenuOpen && (
          <motion.aside
            key="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.23,
              ease: "easeOut",
            }}
            className={cn(
              "fixed inset-y-0 left-0 z-[60] flex w-[min(290px,85vw)] flex-col border-r lg:hidden",
              SIDEBAR_BG,
              SIDEBAR_BORDER,
            )}
          >
            <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-sidebar-border px-5">
              <BrandLink />
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex size-8 items-center justify-center rounded text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  SIDEBAR_FOCUS_RING,
                )}
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-8">
              <SidebarNav compact={false} pathname={pathname} />
            </div>

            <div className="shrink-0 border-t border-sidebar-border p-4">
              <SidebarFooter compact={false} onLogout={logout} />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main area */}
      <motion.div
        initial={false}
        animate={{
          marginLeft: isDesktop ? (sidebarCollapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED) : 0,
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.24,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="min-h-screen"
      >
        {/* Header */}
        <header className="sticky top-0 z-40 h-[66px] border-b border-border bg-background/95 backdrop-blur-xl">
          <div className="container-page flex h-full items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((value) => !value)}
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:bg-muted lg:hidden",
                  HEADER_FOCUS_RING,
                )}
              >
                {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>

              <div className="hidden min-w-0 sm:block">
                <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  SELAH GIRL / ADMINISTRATION
                </p>
                <p className="mt-1 truncate text-[12px] font-medium text-foreground">
                  Studio workspace
                </p>
              </div>

              <Link
                to="/"
                className="font-display text-[19px] tracking-tight text-foreground sm:hidden"
              >
                SELAH GIRL
              </Link>
            </div>

            {/* Search */}
            <form
              role="search"
              aria-label="Dashboard search"
              className="hidden w-full max-w-[320px] lg:block"
              onSubmit={(event) => event.preventDefault()}
            >
              <label className="relative block">
                <span className="sr-only">Search dashboard</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-[15px] -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Search dashboard..."
                  className="h-[36px] w-full rounded-md border border-input bg-background pl-9 pr-3 text-[11px] text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-2 focus:ring-ring/10"
                />
              </label>
            </form>

            {/* Header actions */}
            <div className="flex shrink-0 items-center gap-2">
              <div className="mx-1 h-6 w-px bg-border" />

              {/* Account menu */}
              <div className="relative">
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={userMenuOpen}
                  aria-controls="account-menu"
                  onClick={() => {
                    setUserMenuOpen((value) => !value);
                    setNotificationsOpen(false);
                  }}
                  className={cn(
                    "flex h-9 items-center gap-2 rounded-md px-1.5 transition-colors hover:bg-muted sm:px-2",
                    HEADER_FOCUS_RING,
                    userMenuOpen && "bg-muted",
                  )}
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-primary-foreground">
                    {user?.name?.[0]?.toUpperCase() || "A"}
                  </span>
                  <span className="hidden max-w-32 text-left sm:block">
                    <span className="block truncate text-[10px] font-semibold text-foreground">
                      {user?.name || "Administrator"}
                    </span>
                    <span className="mt-0.5 block text-[9px] text-muted-foreground">
                      Administrator
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "hidden size-3 text-muted-foreground transition-transform sm:block",
                      userMenuOpen && "rotate-180",
                    )}
                  />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.button
                      key="account-backdrop"
                      type="button"
                      aria-label="Close account menu"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.14,
                      }}
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setUserMenuOpen(false)}
                    />
                  )}
                  {userMenuOpen && (
                    <motion.div
                      key="account-panel"
                      id="account-menu"
                      aria-label="Account menu"
                      initial={{ opacity: 0, y: 7, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 7, scale: 0.98 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.16,
                      }}
                      className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-lg border border-border bg-card shadow-lg"
                    >
                      <div className="border-b border-border px-4 py-3.5">
                        <p className="truncate text-[12px] font-semibold text-foreground">
                          {user?.name || "Administrator"}
                        </p>
                        <p className="mt-1 truncate text-[10px] text-muted-foreground">
                          {user?.email}
                        </p>
                      </div>

                      <div className="p-2">
                        <div className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[10px] text-muted-foreground">
                          <Shield className="size-3.5" />
                          Administrator access
                        </div>
                        <button
                          type="button"
                          onClick={logout}
                          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[10px] font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <LogOut className="size-3.5" />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
          className="container-page min-w-0 py-5 sm:py-6 lg:py-7"
        >
          {children}
        </motion.main>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Admin login                                                        */
/* ------------------------------------------------------------------ */

export function AdminLogin() {
  const { adminLogin } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (!email || !password) {
      setError("Please enter your email address and password.");
      setIsLoading(false);
      return;
    }

    try {
      await adminLogin(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Administrator sign-in failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="grid w-full max-w-[900px] overflow-hidden rounded-xl border border-border bg-card shadow-lg lg:min-h-[540px] lg:grid-cols-[0.9fr_1.1fr]">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-9 text-sidebar-foreground lg:flex">
          <div
            aria-hidden="true"
            className="absolute -right-28 -top-24 size-80 rounded-full border border-sidebar-border"
          />
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-8 size-48 rounded-full border border-sidebar-border"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-20 size-72 rounded-full border border-sidebar-border"
          />

          <div className="relative z-10">
            <p className="font-display text-2xl tracking-tight">SELAH GIRL</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-sidebar-foreground/45">
              Studio administration
            </p>
          </div>

          <div className="relative z-10 max-w-[300px]">
            <div className="mb-6 h-px w-12 bg-sidebar-primary" />
            <h2
              className="text-4xl leading-tight"
              style={{
                fontFamily: "var(--font-selah)",
                fontWeight: 300,
              }}
            >
              A thoughtful space to manage your store.
            </h2>
            <p className="mt-5 text-sm leading-7 text-sidebar-foreground/55">
              Manage products, keep track of orders, connect with customers and follow your
              studio&apos;s progress.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-sidebar-border pt-5">
            <span className="text-[9px] font-medium uppercase tracking-[0.18em] text-sidebar-foreground/45">
              Studio workspace
            </span>
            <span className="text-[10px] text-sidebar-foreground/45">Private access</span>
          </div>
        </div>

        {/* Login form */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <div className="mb-8 lg:hidden">
            <p className="font-display text-2xl tracking-tight text-foreground">SELAH GIRL</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Studio administration
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full">
            <div className="mb-7">
              <div className="mb-5 flex size-11 items-center justify-center rounded-lg bg-foreground text-primary-foreground">
                <Lock className="size-5" />
              </div>

              <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-muted-foreground">
                Administrator access
              </p>

              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                Welcome back
              </h1>

              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                Sign in to manage your store and review its performance.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-5 flex items-start gap-2 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Email address</span>
                <span className="relative mt-2 block">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    inputMode="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="admin@selah.store"
                    className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/10"
                  />
                </span>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-foreground">Password</span>
                <span className="relative mt-2 block">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-11 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-foreground px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to dashboard
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>

            <div className="mt-6 flex items-center gap-2 border-t border-border pt-5 text-[11px] text-muted-foreground">
              <Shield className="size-3.5 shrink-0" />
              Protected administrator access
            </div>
          </form>

          <p className="mt-8 text-center text-[10px] text-muted-foreground">
            © {new Date().getFullYear()} Selah Girl Studio
          </p>
        </div>
      </div>
    </main>
  );
}
