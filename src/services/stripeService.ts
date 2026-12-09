
import { supabase } from "@/lib/supabase";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { ApiError } from "./http";

export interface StripeIntent {
  checkoutUrl: string;
  reference: string;
  provider: "stripe";
}

export const stripeService = {
  async initialise(orderId: string): Promise<StripeIntent> {
    const client = supabase;
    if (!client) throw new Error("Supabase is not configured");

    const { data, error } = await client.functions.invoke<StripeIntent>(
      "stripe-payments",
      {
        body: { orderId },
      },
    );

    if (error) {
      if (error instanceof FunctionsHttpError) {
        const payload = await error.context.clone().json().catch(() => null) as { error?: string } | null;
        throw new ApiError(payload?.error ?? error.message, error.context.status);
      }
      throw new ApiError(error.message, 400);
    }

    if (!data?.checkoutUrl || !data.reference) {
      throw new ApiError("Stripe did not return a checkout link", 502);
    }

    return data;
  },
};
