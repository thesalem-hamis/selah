
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14.14.0";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY")!;
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;

const admin = createClient(supabaseUrl, serviceRoleKey);
const stripe = new Stripe(stripeSecret, {
  apiVersion: "2024-12-18.acacia",
  httpClient: Stripe.createFetchHttpClient(),
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, stripe-signature",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function setPaid(orderId: string, reference: string) {
  const { error } = await admin
    .from("orders")
    .update({
      payment_status: "paid",
      status: "confirmed",
      reference,
    })
    .eq("id", orderId)
    .eq("payment_status", "unpaid");

  if (error) throw error;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return response({ error: "Method not allowed" }, 405);
  }

  if (!webhookSecret) {
    return response(
      { error: "Stripe webhook is not configured." },
      503,
    );
  }

  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return response({ error: "Missing stripe-signature header" }, 401);
  }

  const body = await request.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    return response(
      { error: `Webhook signature verification failed: ${error.message}` },
      400,
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const orderId = session.client_reference_id ?? session.metadata?.order_id;
    const reference = session.metadata?.reference;

    if (orderId) {
      await setPaid(orderId, reference ?? "");
    }
  }

  return response({ received: true });
});
