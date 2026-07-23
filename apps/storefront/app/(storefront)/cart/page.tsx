"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "../../../lib/cart-context";

export default function CartPage() {
  const { cart, addToCart, removeFromCart, cartCount } = useCart();
  const [discountCode, setDiscountCode] = useState("");

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleQtyChange = (item: typeof cart[0], delta: number) => {
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeFromCart(item.productId, item.variantId);
    } else {
      addToCart({
        ...item,
        quantity: delta,
      });
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center flex flex-col items-center gap-6">
        <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand">
          Your Cart is Empty
        </h1>
        <p className="font-body text-xs text-outline-default uppercase tracking-wider">
          Add some premium modest fashion pieces to begin.
        </p>
        <Link
          href="/shop/abaya"
          className="bg-primary-brand text-secondary-stone px-8 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors"
        >
          Browse Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 flex flex-col gap-10 pb-32 md:pb-12">
      <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand text-center md:text-left">
        Shopping Cart ({cartCount})
      </h1>

      <div className="flex flex-col gap-8">
        {/* Cart items list */}
        <div className="flex flex-col border-t border-b border-outline-muted divide-y divide-outline-muted">
          {cart.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="py-6 flex gap-4 items-center">
              <div className="relative w-20 h-28 bg-outline-muted overflow-hidden flex-shrink-0">
                <Image
                  src={item.image ?? "/placeholder-fashion.jpg"}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>

              <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-sm font-semibold tracking-wide text-primary-brand">
                    {item.name}
                  </h3>
                  <div className="flex flex-wrap gap-x-3 text-xs text-outline-default uppercase tracking-wider">
                    {item.color && <span>Color: {item.color}</span>}
                    {item.size && <span>Size: {item.size}</span>}
                  </div>
                </div>

                {/* Stepper & Remove */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-outline-default h-9">
                    <button
                      onClick={() => handleQtyChange(item, -1)}
                      className="px-2.5 text-sm hover:bg-outline-muted"
                    >
                      &minus;
                    </button>
                    <span className="font-body text-xs font-semibold px-2">{item.quantity}</span>
                    <button
                      onClick={() => handleQtyChange(item, 1)}
                      className="px-2.5 text-sm hover:bg-outline-muted"
                    >
                      &#43;
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.productId, item.variantId)}
                    className="text-xs text-deep-wine uppercase tracking-widest font-semibold hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="text-right">
                  <span className="font-display text-sm font-medium text-primary-charcoal">
                    PKR {item.price * item.quantity}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="flex flex-col md:flex-row gap-8 justify-between items-start">
          {/* Discount code input */}
          <div className="flex flex-col gap-2 w-full md:max-w-xs">
            <span className="font-body text-xs uppercase tracking-widest text-outline-default font-semibold">
              Discount Code
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                placeholder="ENTER CODE"
                className="flex-1 border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze tracking-wider uppercase"
              />
            </div>
            <p className="text-[10px] text-outline-variant">
              Code will be validated and applied at checkout.
            </p>
          </div>

          {/* Subtotal & Action */}
          <div className="flex flex-col gap-4 w-full md:max-w-xs text-right md:ml-auto">
            <div className="flex justify-between items-baseline border-b border-outline-muted pb-3">
              <span className="font-body text-xs uppercase tracking-widest text-outline-default">Subtotal</span>
              <span className="font-display text-xl font-semibold text-primary-brand">
                PKR {subtotal}
              </span>
            </div>

            {/* Checkout Action Button */}
            <Link
              href={`/checkout?code=${discountCode}`}
              className="hidden md:block bg-primary-brand text-secondary-stone py-4 text-xs uppercase tracking-widest font-semibold text-center hover:bg-primary-charcoal transition-colors"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Sticky CTA */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-base border-t border-outline-muted p-4 flex gap-4 items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-outline-default font-medium">Subtotal</span>
          <span className="font-display text-lg font-semibold text-primary-brand">
            PKR {subtotal}
          </span>
        </div>
        <Link
          href={`/checkout?code=${discountCode}`}
          className="flex-1 max-w-[240px] bg-primary-brand text-secondary-stone py-3 text-xs uppercase tracking-widest font-semibold text-center hover:bg-primary-charcoal transition-colors"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}
