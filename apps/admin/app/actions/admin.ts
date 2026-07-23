"use server";

import { createAdminClient } from "../../lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateOrderStatus(
  orderId: string,
  status: "pending" | "confirmed" | "shipped" | "delivered"
) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  if (error) {
    console.error("Failed to update order status:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/orders");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateReviewStatus(
  reviewId: string,
  status: "pending" | "approved" | "rejected"
) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("reviews")
    .update({ status })
    .eq("id", reviewId);

  if (error) {
    console.error("Failed to update review status:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/moderation");
  return { success: true };
}

export async function toggleDiscountActive(codeId: string, active: boolean) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("discount_codes")
    .update({ active })
    .eq("id", codeId);

  if (error) {
    console.error("Failed to toggle discount active state:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/discounts");
  return { success: true };
}

export async function createDiscountCode(input: {
  code: string;
  type: "percent" | "flat";
  value: number;
  minOrderValue: number;
  expiresAt: string;
  active: boolean;
}) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("discount_codes").insert({
    code: input.code.toUpperCase().trim(),
    type: input.type,
    value: input.value,
    min_order_value: input.minOrderValue,
    expires_at: input.expiresAt,
    active: input.active,
  });

  if (error) {
    console.error("Failed to create discount code:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/discounts");
  return { success: true };
}

export async function deleteProduct(productId: string) {
  const supabase = createAdminClient();

  // Cascade deletes on product_images and product_variants first (if database RLS/cascade rules don't do it)
  await supabase.from("product_images").delete().eq("product_id", productId);
  await supabase.from("product_variants").delete().eq("product_id", productId);

  const { error } = await supabase.from("products").delete().eq("id", productId);

  if (error) {
    console.error("Failed to delete product:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/products");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function upsertProduct(
  productId: string | null,
  productData: {
    name: string;
    slug: string;
    description: string;
    category: "abaya" | "hijab" | "accessory" | "set";
    price: number;
    sale_price: number | null;
    fabric_type: string;
    stock_count: number;
  },
  variants: Array<{ id?: string; color: string; size: string; stock_count: number }>,
  images: Array<{ url: string; alt_text?: string }>
) {
  const supabase = createAdminClient();

  let targetId = productId;

  if (productId) {
    // Update product
    const { error: prodErr } = await supabase
      .from("products")
      .update({
        name: productData.name,
        slug: productData.slug,
        description: productData.description,
        category: productData.category,
        price: productData.price,
        sale_price: productData.sale_price,
        fabric_type: productData.fabric_type,
        stock_count: productData.stock_count,
        updated_at: new Date().toISOString(),
      })
      .eq("id", productId);

    if (prodErr) return { success: false, error: prodErr.message };
  } else {
    // Insert new product
    const { data: newProd, error: prodErr } = await supabase
      .from("products")
      .insert({
        name: productData.name,
        slug: productData.slug,
        description: productData.description,
        category: productData.category,
        price: productData.price,
        sale_price: productData.sale_price,
        fabric_type: productData.fabric_type,
        stock_count: productData.stock_count,
      })
      .select("id")
      .single();

    if (prodErr || !newProd) return { success: false, error: prodErr?.message || "Failed to create product." };
    targetId = newProd.id;
  }

  if (!targetId) return { success: false, error: "Product reference missing." };

  // Update variants: simple strategy is to delete existing and write new list
  await supabase.from("product_variants").delete().eq("product_id", targetId);
  if (variants.length > 0) {
    const variantsToInsert = variants.map((v) => ({
      product_id: targetId!,
      color: v.color,
      size: v.size,
      stock_count: v.stock_count,
      sku: `${productData.category.slice(0,2).toUpperCase()}-${productData.name.slice(0,3).toUpperCase()}-${v.color.slice(0,3).toUpperCase()}-${v.size}`,
    }));
    await supabase.from("product_variants").insert(variantsToInsert);
  }

  // Update images: simple strategy is to delete existing and write new list
  await supabase.from("product_images").delete().eq("product_id", targetId);
  if (images.length > 0) {
    const imagesToInsert = images.map((img, index) => ({
      product_id: targetId!,
      url: img.url,
      alt_text: img.alt_text || `${productData.name} image ${index + 1}`,
      sort_order: index,
    }));
    await supabase.from("product_images").insert(imagesToInsert);
  }

  revalidatePath("/products");
  revalidatePath("/dashboard");
  return { success: true, productId: targetId };
}
