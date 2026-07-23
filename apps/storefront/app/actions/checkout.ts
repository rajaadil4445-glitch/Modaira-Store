"use server";

import { createAdminClient } from "../../lib/supabase/server";

export type CheckoutItem = {
  productId: string;
  variantId?: string;
  price: number;
  quantity: number;
  name: string;
};

export type CheckoutInput = {
  customerName: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: "cod" | "easypaisa" | "jazzcash";
  paymentProofUrl?: string;
  discountCode?: string;
  items: CheckoutItem[];
};

export async function submitOrder(input: CheckoutInput) {
  const supabase = createAdminClient();

  // 1. Calculate subtotal
  const subtotal = input.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let total = subtotal;
  let discountApplied = 0;
  let validatedCode = "";

  // 2. Validate discount code if provided
  if (input.discountCode) {
    const { data: codeData, error: codeErr } = await supabase
      .from("discount_codes")
      .select("*")
      .eq("code", input.discountCode.toUpperCase().trim())
      .eq("active", true)
      .gt("expires_at", new Date().toISOString())
      .single();

    if (codeErr || !codeData) {
      return { success: false, error: "Invalid or expired discount code." };
    }

    if (subtotal < Number(codeData.min_order_value)) {
      return {
        success: false,
        error: `Minimum order value for code ${codeData.code} is PKR ${codeData.min_order_value}`,
      };
    }

    validatedCode = codeData.code;
    if (codeData.type === "percent") {
      discountApplied = (subtotal * Number(codeData.value)) / 100;
    } else {
      discountApplied = Number(codeData.value);
    }
    total = Math.max(0, subtotal - discountApplied);
  }

  // 3. Start order transaction/insertions
  // Insert order
  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      customer_name: input.customerName,
      phone: input.phone,
      address: input.address,
      city: input.city,
      payment_method: input.paymentMethod,
      payment_proof_url: input.paymentProofUrl || null,
      status: "pending",
      subtotal,
      discount_code: validatedCode || null,
      total,
    })
    .select("id, total")
    .single();

  if (orderErr || !order) {
    console.error("Order insertion failed:", orderErr);
    return { success: false, error: "Failed to create order. Please try again." };
  }

  // Insert order items
  const orderItemsData = input.items.map((item) => ({
    order_id: order.id,
    product_id: item.productId,
    variant_id: item.variantId || null,
    quantity: item.quantity,
    price_at_purchase: item.price,
  }));

  const { error: itemsErr } = await supabase.from("order_items").insert(orderItemsData);

  if (itemsErr) {
    console.error("Order items insertion failed:", itemsErr);
    // Note: In real app we would rollback/delete the order, but let's keep it simple.
    return { success: false, error: "Failed to save order items." };
  }

  // 4. Update stocks
  for (const item of input.items) {
    if (item.variantId) {
      // Decrement variant stock
      const { data: variant } = await supabase
        .from("product_variants")
        .select("stock_count")
        .eq("id", item.variantId)
        .single();

      if (variant) {
        await supabase
          .from("product_variants")
          .update({ stock_count: Math.max(0, variant.stock_count - item.quantity) })
          .eq("id", item.variantId);
      }
    }

    // Decrement main product stock
    const { data: product } = await supabase
      .from("products")
      .select("stock_count")
      .eq("id", item.productId)
      .single();

    if (product) {
      await supabase
        .from("products")
        .update({ stock_count: Math.max(0, product.stock_count - item.quantity) })
        .eq("id", item.productId);
    }
  }

  return { success: true, orderId: order.id, total: order.total };
}
