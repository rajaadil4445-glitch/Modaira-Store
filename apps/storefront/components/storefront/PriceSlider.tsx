"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function PriceSlider({ currentPrice }: { currentPrice: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    params.set("price", value);
    router.push(`?${params.toString()}`);
  };

  return (
    <input
      type="range"
      min="1000"
      max="25000"
      step="1000"
      value={currentPrice || "25000"}
      onChange={handleChange}
      className="w-full accent-antique-bronze cursor-pointer"
    />
  );
}
