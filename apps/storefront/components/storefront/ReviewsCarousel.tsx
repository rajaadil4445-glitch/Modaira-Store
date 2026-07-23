"use client";

import React, { useState } from "react";

type ReviewWithProduct = {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string | null;
  products?: {
    name: string;
  } | null;
};

export default function ReviewsCarousel({ reviews }: { reviews: ReviewWithProduct[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!reviews || reviews.length === 0) return null;

  return (
    <div className="relative border border-outline-muted p-8 max-w-xl mx-auto bg-surface-base text-center">
      <h3 className="font-display text-xs uppercase tracking-widest text-outline-default mb-4">
        Client Testimonials
      </h3>

      {/* Review Content */}
      <div className="min-h-[140px] flex flex-col justify-center">
        <p className="font-body text-body-md italic text-primary-charcoal mb-4">
          &ldquo;{reviews[activeIndex].review_text}&rdquo;
        </p>
        <div className="flex justify-center gap-1 mb-2 text-antique-bronze text-sm">
          {Array.from({ length: reviews[activeIndex].rating }).map((_, i) => (
            <span key={i}>&#9733;</span>
          ))}
        </div>
        <p className="font-body text-xs uppercase tracking-widest text-outline-default font-medium">
          {reviews[activeIndex].customer_name}
          {reviews[activeIndex].products && (
            <span className="normal-case font-normal text-outline-variant">
              {" "}
              &mdash; Verified buyer of {reviews[activeIndex].products.name}
            </span>
          )}
        </p>
      </div>

      {/* Carousel Controls */}
      <div className="flex justify-center gap-2 mt-6">
        {reviews.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === activeIndex ? "bg-antique-bronze w-4" : "bg-outline-muted"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
