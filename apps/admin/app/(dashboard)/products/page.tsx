import React from "react";
import { createClient } from "../../../lib/supabase/server";
import ProductsContainer from "../../../components/ProductsContainer";

export const metadata = {
  title: "Atelier Catalog | MODAIRA",
};

export default async function ProductsPage() {
  const supabase = await createClient();

  // Fetch all products with images and variants
  const { data: products } = await supabase
    .from("products")
    .select("*, product_images(*), product_variants(*)")
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand mb-1">
          Atelier Catalog
        </h1>
        <p className="text-xs uppercase tracking-widest text-outline-default">
          MODAIRA Product Collections & Variant Stock Management
        </p>
      </div>

      <ProductsContainer initialProducts={(products as any) || []} />
    </div>
  );
}
