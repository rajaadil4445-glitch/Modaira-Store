"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useCart } from "../../lib/cart-context";
import { submitOrder } from "../../app/actions/checkout";

export default function CheckoutForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { cart, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "easypaisa" | "jazzcash">("cod");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [discountCode, setDiscountCode] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    const code = searchParams.get("code");
    if (code) {
      setDiscountCode(code);
    }
  }, [searchParams]);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // Simulated upload to Cloudinary
  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsUploading(true);
    setErrorMsg("");

    setTimeout(() => {
      // Simulate successful upload returning a mockup URL
      setPaymentProofUrl("https://res.cloudinary.com/demo/image/upload/v1574716183/sample.jpg");
      setIsUploading(false);
    }, 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phone || !address || !city) {
      setErrorMsg("All shipping details are required.");
      return;
    }

    if ((paymentMethod === "easypaisa" || paymentMethod === "jazzcash") && !paymentProofUrl) {
      setErrorMsg("Please upload proof of payment to complete checkout.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    const orderItems = cart.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      price: item.price,
      quantity: item.quantity,
      name: item.name,
    }));

    try {
      const result = await submitOrder({
        customerName,
        phone,
        address,
        city,
        paymentMethod,
        paymentProofUrl,
        discountCode: discountCode || undefined,
        items: orderItems,
      });

      if (!result.success) {
        setErrorMsg(result.error || "Order submission failed.");
      } else {
        clearCart();
        router.push(
          `/order-confirmation/${result.orderId}?total=${result.total}&name=${encodeURIComponent(
            customerName
          )}`
        );
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 flex flex-col lg:flex-row gap-10">
      {/* Mobile Collapsible Order Summary Accordion */}
      <div className="w-full lg:hidden border border-outline-muted p-4 bg-secondary-stone/10">
        <button
          onClick={() => setSummaryOpen(!summaryOpen)}
          className="flex justify-between items-center w-full font-display text-sm font-semibold tracking-wide uppercase text-primary-brand"
        >
          <span>{summaryOpen ? "Hide Order Summary" : "Show Order Summary"}</span>
          <span>PKR {subtotal}</span>
        </button>

        {summaryOpen && (
          <div className="mt-4 flex flex-col gap-4 divide-y divide-outline-muted">
            {cart.map((item) => (
              <div key={`${item.productId}-${item.variantId}`} className="pt-4 flex gap-4 items-center">
                <div className="relative w-12 h-16 bg-outline-muted flex-shrink-0">
                  <Image src={item.image ?? "/placeholder-fashion.jpg"} alt={item.name} fill className="object-cover" sizes="48px" />
                </div>
                <div className="flex-1 flex justify-between text-xs">
                  <div>
                    <p className="font-semibold text-primary-brand">{item.name}</p>
                    <p className="text-outline-default uppercase">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-medium">PKR {item.price * item.quantity}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Shipping / Payment Form */}
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-8">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand mb-2">
            Checkout
          </h1>
          <p className="font-body text-xs text-outline-default uppercase tracking-widest">
            Guest checkout details
          </p>
        </div>

        {errorMsg && (
          <div className="border border-deep-wine/50 bg-deep-wine/5 p-4 text-xs text-deep-wine uppercase tracking-wide">
            {errorMsg}
          </div>
        )}

        {/* Shipping Form Fields */}
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-sm font-semibold tracking-wider uppercase text-primary-brand border-b border-outline-muted pb-2">
            1. Shipping Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
                Customer Name
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="ADIL ZIA"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="0300-1234567"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
              Shipping Address
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
              placeholder="House #123, Street 5, Phase 6"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
              City
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
              placeholder="Lahore"
            />
          </div>
        </div>

        {/* Payment Selection */}
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-sm font-semibold tracking-wider uppercase text-primary-brand border-b border-outline-muted pb-2">
            2. Payment Method
          </h2>

          <div className="flex flex-col gap-3">
            {[
              { id: "cod", name: "Cash on Delivery (COD)" },
              { id: "easypaisa", name: "Easypaisa Mobile Account" },
              { id: "jazzcash", name: "JazzCash Mobile Account" },
            ].map((method) => (
              <label key={method.id} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={paymentMethod === method.id}
                  onChange={() => {
                    setPaymentMethod(method.id as any);
                    setErrorMsg("");
                  }}
                  className="accent-antique-bronze"
                />
                <span className="font-body text-xs tracking-wide text-primary-charcoal">
                  {method.name}
                </span>
              </label>
            ))}
          </div>

          {/* Payment proof upload */}
          {(paymentMethod === "easypaisa" || paymentMethod === "jazzcash") && (
            <div className="mt-4 border border-dashed border-outline-default p-6 flex flex-col gap-4 bg-secondary-stone/5">
              <p className="font-body text-xs text-outline-default">
                Please transfer the total amount to our mobile wallet account (**0300-1234567**) and upload your transaction receipt/screenshot below.
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handleProofUpload}
                className="text-xs"
              />
              {isUploading && (
                <span className="text-[10px] text-antique-bronze uppercase tracking-widest animate-pulse">
                  Uploading proof...
                </span>
              )}
              {paymentProofUrl && (
                <span className="text-[10px] text-green-700 uppercase tracking-widest font-semibold">
                  Receipt Uploaded Successfully
                </span>
              )}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="bg-primary-brand text-secondary-stone py-4 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors disabled:opacity-40"
        >
          {isSubmitting ? "Submitting Order..." : "Place Order"}
        </button>
      </form>

      {/* Desktop Sidebar Order Summary */}
      <aside className="hidden lg:flex flex-col gap-6 w-96 border border-outline-muted p-6 bg-secondary-stone/5">
        <h2 className="font-display text-sm font-semibold tracking-wider uppercase text-primary-brand border-b border-outline-muted pb-2">
          Order Summary
        </h2>

        <div className="flex flex-col gap-4 divide-y divide-outline-muted max-h-96 overflow-y-auto pr-2">
          {cart.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="pt-4 flex gap-4 items-center">
              <div className="relative w-16 h-24 bg-outline-muted flex-shrink-0">
                <Image src={item.image ?? "/placeholder-fashion.jpg"} alt={item.name} fill className="object-cover" sizes="64px" />
              </div>
              <div className="flex-1 flex justify-between text-xs">
                <div>
                  <p className="font-semibold text-primary-brand">{item.name}</p>
                  {item.color && <p className="text-outline-variant uppercase">Color: {item.color}</p>}
                  {item.size && <p className="text-outline-variant uppercase">Size: {item.size}</p>}
                  <p className="text-outline-default uppercase">Qty: {item.quantity}</p>
                </div>
                <span className="font-medium">PKR {item.price * item.quantity}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-outline-muted pt-4 flex flex-col gap-2">
          <div className="flex justify-between text-xs">
            <span className="text-outline-default uppercase">Subtotal</span>
            <span>PKR {subtotal}</span>
          </div>
          {discountCode && (
            <div className="flex justify-between text-xs text-antique-bronze">
              <span className="uppercase">Discount ({discountCode})</span>
              <span>Validating...</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-semibold text-primary-brand border-t border-outline-muted pt-2 mt-2">
            <span>Total Estimate</span>
            <span>PKR {subtotal}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
