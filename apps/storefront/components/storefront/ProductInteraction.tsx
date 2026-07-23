"use client";

import React, { useState } from "react";
import { useCart } from "../../lib/cart-context";

type Variant = {
  id: string;
  color: string | null;
  size: string | null;
  stock_count: number;
  sku: string | null;
};

type Product = {
  id: string;
  name: string;
  price: number;
  sale_price: number | null;
  category: string;
};

export default function ProductInteraction({
  product,
  variants,
  firstImage,
}: {
  product: Product;
  variants: Variant[];
  firstImage?: string;
}) {
  const { addToCart } = useCart();

  // Extract unique colors and sizes
  const colors = Array.from(new Set(variants.map((v) => v.color).filter(Boolean))) as string[];
  const sizes = Array.from(new Set(variants.map((v) => v.size).filter(Boolean))) as string[];

  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "");
  const [selectedSize, setSelectedSize] = useState(sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Find active variant
  const activeVariant = variants.find(
    (v) =>
      (selectedColor ? v.color === selectedColor : true) &&
      (selectedSize ? v.size === selectedSize : true)
  );

  const activePrice = product.sale_price ?? product.price;

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      variantId: activeVariant?.id,
      name: product.name,
      price: activePrice,
      quantity,
      color: selectedColor || undefined,
      size: selectedSize || undefined,
      image: firstImage,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const isOutOfStock = activeVariant ? activeVariant.stock_count <= 0 : true;

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Price section */}
      <div className="flex flex-col gap-1 border-b border-outline-muted pb-4">
        <div className="flex items-baseline gap-3">
          {product.sale_price ? (
            <>
              <span className="font-display text-2xl font-medium text-antique-bronze">
                PKR {product.sale_price}
              </span>
              <span className="text-sm text-outline-default line-through">
                PKR {product.price}
              </span>
            </>
          ) : (
            <span className="font-display text-2xl font-medium text-primary-charcoal">
              PKR {product.price}
            </span>
          )}
        </div>
        <p className="text-xs text-outline-default tracking-wide">
          Tax included. Shipping computed at checkout.
        </p>
      </div>

      {/* Variant Selectors */}
      <div className="flex flex-col gap-6">
        {/* Colors */}
        {colors.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="font-body text-xs uppercase tracking-widest text-outline-default font-semibold">
              Color: {selectedColor}
            </span>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`border px-4 py-2 text-xs uppercase tracking-wider transition-colors ${
                    selectedColor === c
                      ? "bg-primary-brand text-secondary-stone border-primary-brand"
                      : "border-outline-muted text-primary-charcoal hover:border-antique-bronze"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sizes */}
        {sizes.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="font-body text-xs uppercase tracking-widest text-outline-default font-semibold">
              Size: {selectedSize}
            </span>
            <div className="flex gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`border w-12 h-12 flex items-center justify-center text-xs uppercase tracking-wider transition-colors ${
                    selectedSize === s
                      ? "bg-primary-brand text-secondary-stone border-primary-brand"
                      : "border-outline-muted text-primary-charcoal hover:border-antique-bronze"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity Stepper */}
        <div className="flex flex-col gap-2">
          <span className="font-body text-xs uppercase tracking-widest text-outline-default font-semibold">
            Quantity
          </span>
          <div className="flex items-center border border-outline-default w-32 justify-between">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 py-2 text-sm hover:bg-outline-muted"
            >
              &minus;
            </button>
            <span className="font-body text-sm font-semibold">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="px-3 py-2 text-sm hover:bg-outline-muted"
            >
              &#43;
            </button>
          </div>
        </div>
      </div>

      {/* Add To Cart Inline Buttons (Desktop) */}
      <div className="hidden md:flex flex-col gap-3">
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="bg-primary-brand text-secondary-stone py-4 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors disabled:opacity-40"
        >
          {isOutOfStock ? "Out of Stock" : added ? "Added to Cart" : "Add to Cart"}
        </button>
      </div>

      {/* Mobile Sticky Bottom Bar (Stitch Screen specification) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-base border-t border-outline-muted p-4 flex gap-4 items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-outline-default font-medium">Total</span>
          <span className="font-display text-lg font-semibold text-primary-brand">
            PKR {activePrice * quantity}
          </span>
        </div>
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1 max-w-[240px] bg-primary-brand text-secondary-stone py-3 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors disabled:opacity-40 text-center"
        >
          {isOutOfStock ? "Out of Stock" : added ? "Added!" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
