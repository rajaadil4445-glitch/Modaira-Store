"use client";

import React, { useState } from "react";
import Image from "next/image";

type ImageType = {
  id: string;
  url: string;
  alt_text: string | null;
};

export default function ProductGallery({ images }: { images: ImageType[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (!images || images.length === 0) {
    return <div className="h-96 w-full bg-outline-muted flex items-center justify-center">No Image Available</div>;
  }

  return (
    <div className="flex flex-col md:flex-row-reverse gap-4 w-full">
      {/* Main Image */}
      <div className="relative h-[60vh] md:h-[70vh] flex-1 bg-outline-muted overflow-hidden">
        <Image
          src={images[activeIdx].url}
          alt={images[activeIdx].alt_text ?? "Product Image"}
          fill
          className="object-cover"
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>

      {/* Thumbnails Rail (Desktop side, Mobile bottom) */}
      <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible">
        {images.map((img, index) => (
          <button
            key={img.id}
            onClick={() => setActiveIdx(index)}
            className={`relative w-20 h-20 flex-shrink-0 bg-outline-muted border transition-colors ${
              index === activeIdx ? "border-antique-bronze" : "border-outline-muted hover:border-outline-default"
            }`}
          >
            <Image
              src={img.url}
              alt={img.alt_text ?? `Thumbnail ${index + 1}`}
              fill
              className="object-cover"
              sizes="80px"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
