"use client";

import React, { useState } from "react";
import { updateReviewStatus } from "../app/actions/admin";

type Review = {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string | null;
  products?: {
    name: string;
  } | null;
};

export default function ReviewsModerator({ initialReviews }: { initialReviews: Review[] }) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [activeTab, setActiveTab] = useState<"pending" | "approved">("pending");
  const [updatingId, setUpdatingId] = useState("");

  const handleAction = async (reviewId: string, status: "approved" | "rejected") => {
    setUpdatingId(reviewId);
    try {
      const res = await updateReviewStatus(reviewId, status);
      if (res.success) {
        setReviews(
          reviews.map((r) => (r.id === reviewId ? { ...r, status } : r))
        );
      } else {
        alert(res.error || "Failed to update review status.");
      }
    } catch (e) {
      alert("Unexpected error occurred.");
    } finally {
      setUpdatingId("");
    }
  };

  const filteredReviews = reviews.filter((r) =>
    activeTab === "pending" ? r.status === "pending" : r.status === "approved"
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Tabs */}
      <div className="flex gap-4 border-b border-outline-muted pb-4">
        {[
          { id: "pending", name: `Pending Queue (${reviews.filter((r) => r.status === "pending").length})` },
          { id: "approved", name: `Approved Reviews (${reviews.filter((r) => r.status === "approved").length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`font-display text-sm font-semibold tracking-wider uppercase pb-2 -mb-[17px] border-b-2 transition-all ${
              activeTab === tab.id
                ? "border-antique-bronze text-antique-bronze"
                : "border-transparent text-outline-default hover:text-primary-charcoal"
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* Reviews Queue */}
      <div className="flex flex-col gap-4">
        {filteredReviews.length === 0 ? (
          <div className="text-center py-12 border border-outline-muted text-outline-default text-xs uppercase tracking-wide">
            No reviews in this queue.
          </div>
        ) : (
          filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="border border-outline-muted p-6 bg-surface-base flex flex-col gap-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-display text-sm font-semibold text-primary-brand">
                    {rev.customer_name}
                  </h4>
                  {rev.products && (
                    <span className="text-[10px] text-outline-default uppercase">
                      Product: {rev.products.name}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-end gap-1">
                  <div className="flex text-antique-bronze text-sm">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i}>{i < rev.rating ? "\u2605" : "\u2606"}</span>
                    ))}
                  </div>
                  {rev.created_at && (
                    <span className="text-[9px] text-outline-variant font-mono">
                      {new Date(rev.created_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              <p className="font-body text-xs leading-relaxed text-primary-charcoal bg-secondary-stone/5 p-3 italic">
                &ldquo;{rev.review_text}&rdquo;
              </p>

              {/* Action Buttons for Pending Queue */}
              {activeTab === "pending" && (
                <div className="flex gap-2 justify-end mt-2">
                  <button
                    disabled={updatingId === rev.id}
                    onClick={() => handleAction(rev.id, "approved")}
                    className="bg-green-700 text-white px-4 py-2 text-[10px] uppercase tracking-widest font-semibold hover:bg-green-800 transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    disabled={updatingId === rev.id}
                    onClick={() => handleAction(rev.id, "rejected")}
                    className="border border-deep-wine text-deep-wine px-4 py-2 text-[10px] uppercase tracking-widest font-semibold hover:bg-deep-wine/5 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
