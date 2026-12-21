import { roundMoney } from "@/lib/pricing";

export interface CouponRule {
  code: string;
  type: "percent" | "fixed";
  /** percent: 10 means 10% off. fixed: an amount in NGN. */
  value: number;
}

/**
 * Add your real discount codes here. Codes are not case-sensitive.
 * Example: { code: "SELAH10", type: "percent", value: 10 },
 *
 * IMPORTANT: this list is bundled into the browser, so it only controls what the
 * checkout page shows. Your order backend must re-check the code and recalculate
 * the total, otherwise anyone can edit the discount in their browser.
 */
export const COUPONS: CouponRule[] = [];

export type CouponResult =
  | { ok: true; coupon: CouponRule; discount: number }
  | { ok: false; error: string };

export function validateCoupon(input: string, subtotal: number): CouponResult {
  const code = input.trim().toUpperCase();

  if (!code) return { ok: false, error: "Enter a discount code." };
  if (subtotal <= 0) return { ok: false, error: "Add items to your bag first." };

  const coupon = COUPONS.find((rule) => rule.code.toUpperCase() === code);
  if (!coupon) return { ok: false, error: "That code isn't valid." };

  const raw =
    coupon.type === "percent" ? subtotal * (coupon.value / 100) : coupon.value;
  const discount = roundMoney(Math.min(subtotal, Math.max(0, raw)));

  return { ok: true, coupon, discount };
}