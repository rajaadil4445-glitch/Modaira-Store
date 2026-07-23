import React from "react";
import { createClient } from "../../../lib/supabase/server";
import DiscountsManager from "../../../components/DiscountsManager";

export const metadata = {
  title: "Atelier Vouchers | MODAIRA",
};

export default async function DiscountsPage() {
  const supabase = await createClient();

  // Fetch all discount codes
  const { data: codes } = await supabase
    .from("discount_codes")
    .select("*")
    .order("expires_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand mb-1">
          Promo Voucher Registry
        </h1>
        <p className="text-xs uppercase tracking-widest text-outline-default">
          MODAIRA Campaigns & Discount Code Management
        </p>
      </div>

      <DiscountsManager initialCodes={(codes as any) || []} />
    </div>
  );
}
