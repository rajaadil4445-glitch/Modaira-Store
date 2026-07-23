import React from "react";
import { createClient } from "../../../lib/supabase/server";
import ReviewsModerator from "../../../components/ReviewsModerator";

export const metadata = {
  title: "Atelier Moderation | MODAIRA",
};

export default async function ModerationPage() {
  const supabase = await createClient();

  // Query reviews with their linked products
  const { data: reviews } = await supabase
    .from("reviews")
    .select("*, products(name)")
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand mb-1">
          Editorial Moderation
        </h1>
        <p className="text-xs uppercase tracking-widest text-outline-default">
          Client Feedback Review Queue
        </p>
      </div>

      <ReviewsModerator initialReviews={(reviews as any) || []} />
    </div>
  );
}
