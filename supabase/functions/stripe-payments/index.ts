
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14.14.0";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY")!;
const siteUrl = Deno.env.get("SITE_URL")!;

const admin = createClient(supabaseUrl, serviceRoleKey);
const stripe = new Stripe(stripeSecret, {
  apiVersion: "2024-12-18.acacia",
  httpClient: Stripe.createFetchHttpClient(),
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

type OrderItem = {
  product_id: string;
  name?: string;
  quantity: number;
  size: string;
  color: string;
  price: number;
};

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function customerIdFromRequest(request: Request) {
  const token = request.headers
    .get("Authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!token) return null;

  const { data, error } = await admin.auth.getUser(token);

  return error ? null : data.user.id;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return response({ error: "Method not allowed" }, 405);
  }

  if (!stripeSecret) {
    return response(
      {
        error:
          "Stripe is not configured. Ask the store team to set STRIPE_SECRET_KEY.",
      },
      503,
    );
  }

  const customerId = await customerIdFromRequest(request);

  if (!customerId) {
    return response({ error: "Sign in to continue" }, 401);
  }

  let body: { orderId: string };

  try {
    body = (await request.json()) as { orderId: string };
  } catch {
    return response({ error: "Invalid request body" }, 400);
  }

  if (typeof body.orderId !== "string") {
    return response({ error: "Invalid order" }, 400);
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .select("*")
    .eq("id", body.orderId)
    .eq("customer_id", customerId)
    .maybeSingle();

  if (orderError || !order || order.payment_status !== "unpaid") {
    return response(
      { error: "Order is not available for payment" },
      400,
    );
  }

  if (order.payment_method !== "Stripe") {
    return response(
      { error: "This order is not set up for Stripe payment." },
      400,
    );
  }

  const items = order.items as OrderItem[];

  if (
    !Array.isArray(items) ||
    !items.length ||
    items.some(
      (item) =>
        !item.product_id ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1,
    )
  ) {
    return response({ error: "Order items are invalid" }, 400);
  }

  const line_items = items.map((item) => {
    const metadata: Record<string, string> = {};
    if (item.size) metadata.size = item.size;
    if (item.color) metadata.color = item.color;

    return {
      price_data: {
        currency: "ngn",
        product_data: {
          name: item.name || "Item",
          ...(Object.keys(metadata).length ? { metadata } : {}),
        },
        unit_amount: Math.round(Number(item.price) * 100),
      },
      quantity: item.quantity,
    };
  });

  const successUrl = `${siteUrl}/order/${encodeURIComponent(order.id)}?payment=stripe_success&session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${siteUrl}/order/${encodeURIComponent(order.id)}?payment=stripe_cancel`;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items,
    customer_reference: order.customer_email,
    client_reference_id: order.id,
    metadata: {
      order_id: order.id,
      reference: order.reference,
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  return response({
    checkoutUrl: session.url,
    reference: order.reference,
    provider: "stripe",
  });
});
