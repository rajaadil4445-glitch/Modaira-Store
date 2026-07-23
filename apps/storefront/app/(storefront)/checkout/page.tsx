import React, { Suspense } from "react";
import CheckoutForm from "../../../components/storefront/CheckoutForm";

export const metadata = {
  title: "Secure Checkout | MODAIRA",
  description: "Secure your order of premium modesty collections.",
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="mx-auto max-w-7xl px-6 py-20 text-center uppercase tracking-widest text-xs text-outline-default animate-pulse">
        Loading Checkout Atelier...
      </div>
    }>
      <CheckoutForm />
    </Suspense>
  );
}
