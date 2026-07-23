import React from "react";
import Link from "next/link";

type Props = {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{
    total?: string;
    name?: string;
  }>;
};

export const metadata = {
  title: "Order Confirmed | MODAIRA",
  description: "Thank you for shopping with MODAIRA.",
};

export default async function OrderConfirmationPage({ params, searchParams }: Props) {
  const { orderId } = await params;
  const sParams = await searchParams;

  const total = sParams.total ? parseFloat(sParams.total) : 0;
  const customerName = sParams.name ? decodeURIComponent(sParams.name) : "Valued Client";

  return (
    <div className="mx-auto max-w-2xl px-6 py-20 text-center flex flex-col items-center gap-8">
      <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-700 text-2xl font-bold mb-2">
        &#10003;
      </div>

      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand">
          Thank you for your order, {customerName}
        </h1>
        <p className="font-body text-xs uppercase tracking-widest text-outline-default">
          Your request has been received by our atelier
        </p>
      </div>

      <div className="border border-outline-muted p-6 w-full bg-secondary-stone/5 flex flex-col gap-4 text-xs text-left">
        <div className="flex justify-between border-b border-outline-muted pb-3">
          <span className="uppercase text-outline-default font-semibold">Order Reference</span>
          <span className="font-mono text-primary-brand uppercase tracking-wider">{orderId.slice(0, 8)}...</span>
        </div>
        <div className="flex justify-between border-b border-outline-muted pb-3">
          <span className="uppercase text-outline-default font-semibold">Estimated Total</span>
          <span className="font-semibold text-primary-brand">PKR {total}</span>
        </div>
        <p className="text-outline-variant leading-relaxed">
          A representative from the MODAIRA atelier will contact you on your phone number within 24 hours to confirm your dispatch schedule. If you selected Easypaisa or JazzCash, your payment receipt is currently being verified.
        </p>
      </div>

      <Link
        href="/"
        className="bg-primary-brand text-secondary-stone px-8 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors w-full md:w-auto"
      >
        Return to Storefront
      </Link>
    </div>
  );
}
