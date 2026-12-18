import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useCurrency, type StoreCurrency } from "@/context/CurrencyContext";

function Flag({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="selah-currency__image"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const options: { value: StoreCurrency; label: string; country?: string; image: ReactNode }[] = [
  {
    value: "GBP",
    country: "United Kingdom",
    label: "GBP £",
    image: (
      <Flag>
        <path fill="#012169" d="M0 0h24v24H0z" />
        <path stroke="#fff" strokeWidth="5" d="M0 0l24 24M24 0L0 24" />
        <path stroke="#c8102e" strokeWidth="2" d="M0 0l24 24M24 0L0 24" />
        <path stroke="#fff" strokeWidth="8" d="M12 0v24M0 12h24" />
        <path stroke="#c8102e" strokeWidth="4.5" d="M12 0v24M0 12h24" />
      </Flag>
    ),
  },
  {
    value: "USD",
    country: "United States",
    label: "USD $",
    image: (
      <Flag>
        <path fill="#fff" d="M0 0h24v24H0z" />
        <path stroke="#b22234" strokeWidth="3.4" d="M0 1.7h24M0 8.6h24M0 15.4h24M0 22.3h24" />
        <path fill="#3c3b6e" d="M0 0h13v12H0z" />
        <path
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="0 4"
          d="M2 3h10M4 6h8M2 9h10"
        />
      </Flag>
    ),
  },
  {
    value: "NGN",
    country: "Nigeria",
    label: "NGN ₦",
    image: (
      <Flag>
        <path fill="#008751" d="M0 0h24v24H0z" />
        <path fill="#fff" d="M8 0h8v24H8z" />
      </Flag>
    ),
  },
  {
    value: "ESPEES",
    label: "Espees",
    image: <img src="/espees.png" alt="" className="selah-currency__image" />,
  },
];

export function CurrencyPicker({ fullName = false }: { fullName?: boolean }) {
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // The saved currency is only known in the browser.
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const selected =
    options.find((option) => option.value === (mounted ? currency : "GBP")) ?? options[0]!;

  return (
    <div
      ref={rootRef}
      className="selah-currency"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
          setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="selah-currency__button"
        aria-label={`Currency: ${selected.label}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {selected.image}
        <span className="selah-currency__code">
          {fullName && selected.country
            ? `${selected.country} (${selected.label})`
            : selected.label}
        </span>
        <ChevronDown aria-hidden="true" className="selah-currency__chevron" />
      </button>
      {open && (
        <div className="selah-currency__menu" role="group" aria-label="Choose a currency">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={option.value === selected.value}
              onClick={() => {
                setCurrency(option.value);
                setOpen(false);
                buttonRef.current?.focus();
              }}
            >
              {option.image}
              {option.label}
              {option.value === selected.value && <Check aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
