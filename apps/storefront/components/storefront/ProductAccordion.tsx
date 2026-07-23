"use client";

import React, { useState } from "react";

type AccordionItem = {
  title: string;
  content: string;
};

export default function ProductAccordion({ items }: { items: AccordionItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="flex flex-col border-t border-outline-muted w-full mt-6">
      {items.map((item, index) => {
        const isOpen = openIdx === index;
        return (
          <div key={index} className="border-b border-outline-muted">
            <button
              onClick={() => setOpenIdx(isOpen ? null : index)}
              className="flex items-center justify-between w-full py-4 text-left font-display text-sm tracking-wide text-primary-brand hover:text-antique-bronze transition-colors"
            >
              <span>{item.title}</span>
              <span className="text-xs transition-transform duration-200">
                {isOpen ? "\u2212" : "\u002B"}
              </span>
            </button>
            {isOpen && (
              <div className="pb-4 font-body text-xs leading-relaxed text-outline-default whitespace-pre-line">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
