
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const admin = createClient(supabaseUrl, serviceRoleKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

const VALID_PAYMENT_METHODS = new Set([
  "Flutterwave",
  "Espees Transfer",
  "Stripe",
]);

type OrderItem = {
  productId: string;
  name: string;
  slug: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
};

type CheckoutBody = {
  customer: {
    id?: string;
    name: string;
    email: string;
    phone: string;
  };
  address: Record<string, unknown>;
  deliveryMethod: string;
  paymentMethod: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string | null;
  shipping: number;
  total: number;
};

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function customerIdFromRequest(request: Request) {
  const token = request.headers
    .get("Authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!token) return null;

  const { data, error } = admin.auth.getUser(token);

  return error ? null : data.user.id;
}

function generateReference() {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `ORD_${ts}_${rand}`.toUpperCase();
}

function generateOrderId() {
  return `SLH-${Math.floor(10000 + Math.random() * 90000)}`;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return response({ error: "Method not allowed" }, 405);
  }

  const customerId = await customerIdFromRequest(request);

  if (!customerId) {
    return response({ error: "Sign in to continue" }, 401);
  }

  let body: CheckoutBody;

  try {
    body = (await request.json()) as CheckoutBody;
  } catch {
    return response({ error: "Invalid request body" }, 400);
  }

  const {
    customer,
    address,
    deliveryMethod,
    paymentMethod,
    items,
    subtotal,
    discount,
    couponCode,
    shipping,
    total,
  } = body;

  if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
    return response(
      { error: "Select a valid payment method." },
      400,
    );
  }

  if (
    !Array.isArray(items) ||
    !items.length ||
    items.some(
      (item) =>
        !item.productId ||
        !item.name ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        !Number.isFinite(item.price) ||
        item.price < 0,
    )
  ) {
    return response({ error: "Order items are invalid" }, 400);
  }

  const productIds = [...new Set(items.map((item) => item.productId))];

  const { data: productRows, error: productError } = await admin
    .from("products")
    .select("id,name,price,stock,status,sizes,colors")
    .in("id", productIds);

  if (
    productError ||
    !productRows ||
    productRows.length !== productIds.length
  ) {
    return response({ error: "Some items are unavailable" }, 400);
  }

  const products = productRows as Array<{
    id: string;
    name: string;
    price: number;
    stock: number;
    status: string;
    sizes: string[];
    colors: unknown;
  }>;

  let serverSubtotal = 0;

  for (const item of items) {
    const product = products.find((candidate) => candidate.id === item.productId);

    if (!product || product.status !== "active") {
      return response(
        {
          error: `An item in your bag is no longer available. Remove it and try again.`,
        },
        409,
      );
    }

    if (item.quantity > product.stock) {
      return response(
        {
          error: `Only ${product.stock} of ${item.name} are currently available.`,
        },
        409,
      );
    }

    if (!product.sizes.includes(item.size)) {
      return response(
        {
          error: `The selected size for ${item.name} is no longer available. Update your bag and try again.`,
        },
        409,
      );
    }

    serverSubtotal += Number(product.price) * item.quantity;
  }

  const serverDiscount = Number(discount ?? 0);
  const serverShipping = Number(shipping);
  const serverTotal = serverSubtotal - serverDiscount + serverShipping;

  if (
    Number(subtotal) !== serverSubtotal ||
    Number(total) !== serverTotal
  ) {
    return response(
      {
        error: "Order total could not be verified. Please refresh checkout.",
      },
      409,
    );
  }

  const id = generateOrderId();
  const reference = generateReference();

  const orderRecord = {
    id,
    reference,
    customer_id: customerId,
    customer_name: customer.name,
    customer_email: customer.email,
    items: items.map((item) => ({
      productId: item.productId,
      name: item.name,
      slug: item.slug,
      image: item.image,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      price: item.price,
    })),
    subtotal: serverSubtotal,
    discount: serverDiscount,
    shipping: serverShipping,
    total: serverTotal,
    status: "pending",
    payment_status: "unpaid",
    payment_method: paymentMethod,
    delivery_method: deliveryMethod,
    address,
    estimated_delivery: null,
  };

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert(orderRecord)
    .select()
    .single();

  if (orderError) {
    return response({ error: orderError.message }, 400);
  }

  return response({ order }, 200);
});
