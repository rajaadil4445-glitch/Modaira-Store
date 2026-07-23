import React from "react";
import { createClient } from "../../../lib/supabase/server";
import OrdersContainer from "../../../components/OrdersContainer";

export const metadata = {
  title: "Atelier Orders | MODAIRA",
};

export default async function OrdersPage() {
  const supabase = await createClient();

  // Query all orders joined with line items and product metadata
  const { data: orders } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (
        id,
        quantity,
        price_at_purchase,
        products (
          name
        ),
        product_variants (
          color,
          size
        )
      )
    `)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand mb-1">
          Orders Ledger
        </h1>
        <p className="text-xs uppercase tracking-widest text-outline-default">
          Atelier Transaction & Fulfillment Management
        </p>
      </div>

      <OrdersContainer initialOrders={(orders as any) || []} />
    </div>
  );
}
