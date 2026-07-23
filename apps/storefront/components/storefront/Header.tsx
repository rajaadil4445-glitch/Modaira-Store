"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "../../lib/cart-context";

export default function Header() {
  const { cartCount } = useCart();

  return (
    <header className="border-b border-outline-muted bg-surface-base px-6 py-4">
      <div className="mx-auto max-w-7xl flex items-center justify-between">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-primary-brand">
          MODAIRA
        </Link>
        <nav className="flex gap-8 text-sm font-medium tracking-wide">
          <Link href="/shop/abaya" className="hover:text-antique-bronze cursor-pointer uppercase">
            Abayas
          </Link>
          <Link href="/shop/hijab" className="hover:text-antique-bronze cursor-pointer uppercase">
            Hijabs
          </Link>
          <Link href="/shop/accessory" className="hover:text-antique-bronze cursor-pointer uppercase">
            Accessories
          </Link>
          <Link href="/shop/set" className="hover:text-antique-bronze cursor-pointer uppercase">
            Sets
          </Link>
        </nav>
        <div className="flex gap-4 text-sm font-medium">
          <span className="hover:text-antique-bronze cursor-pointer">Search</span>
          <Link href="/cart" className="hover:text-antique-bronze cursor-pointer flex items-center gap-1">
            Cart ({cartCount})
          </Link>
        </div>
      </div>
    </header>
  );
}
