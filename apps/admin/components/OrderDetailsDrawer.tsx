"use client";

import React, { useState } from "react";
import Image from "next/image";
import { updateOrderStatus } from "../app/actions/admin";

type OrderItem = {
  id: string;
  quantity: number;
  price_at_purchase: number;
  products?: {
    name: string;
  } | null;
  product_variants?: {
    color: string | null;
    size: string | null;
  } | null;
};

type Order = {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  city: string;
  payment_method: string;
  payment_proof_url: string | null;
  status: "pending" | "confirmed" | "shipped" | "delivered";
  subtotal: number;
  discount_code: string | null;
  total: number;
  created_at: string | null;
  order_items?: OrderItem[];
};

export default function OrderDetailsDrawer({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const [status, setStatus] = useState(order.status);
  const [updating, setUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleStatusChange = async (newStatus: typeof status) => {
    setUpdating(true);
    setErrorMsg("");

    try {
      const result = await updateOrderStatus(order.id, newStatus);
      if (result.success) {
        setStatus(newStatus);
      } else {
        setErrorMsg(result.error || "Failed to update status.");
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      {/* Click outside backdrop to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Drawer Body */}
      <div className="w-full max-w-lg bg-surface-base h-full flex flex-col p-6 shadow-xl border-l border-outline-muted overflow-y-auto">
        <div className="flex justify-between items-center border-b border-outline-muted pb-4 mb-6">
          <div>
            <span className="text-[9px] font-mono text-outline-default uppercase tracking-wider block">
              Ref: {order.id}
            </span>
            <h3 className="font-display text-lg font-semibold text-primary-brand">
              Order Detail View
            </h3>
          </div>
          <button onClick={onClose} className="text-xl font-bold hover:text-deep-wine">
            &times;
          </button>
        </div>

        {errorMsg && (
          <div className="bg-deep-wine/5 border border-deep-wine/50 p-3 text-xs text-deep-wine uppercase mb-4">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col gap-6 flex-1 text-xs">
          {/* Status Updates */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
              Update Fulfillment Status
            </span>
            <div className="flex gap-2">
              {(["pending", "confirmed", "shipped", "delivered"] as const).map((s) => (
                <button
                  key={s}
                  disabled={updating}
                  onClick={() => handleStatusChange(s)}
                  className={`flex-1 py-2 uppercase tracking-wider border text-[10px] font-semibold transition-colors ${
                    status === s
                      ? "bg-primary-brand text-secondary-stone border-primary-brand"
                      : "border-outline-default hover:border-antique-bronze text-primary-charcoal"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Customer Info */}
          <div className="flex flex-col gap-2 border-t border-outline-muted pt-4">
            <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
              Client & Shipping Information
            </span>
            <div className="grid grid-cols-2 gap-2 bg-secondary-stone/5 p-3 font-mono">
              <span className="text-outline-default">Name:</span>
              <span className="text-primary-brand font-semibold">{order.customer_name}</span>
              <span className="text-outline-default">Phone:</span>
              <span>{order.phone}</span>
              <span className="text-outline-default">City:</span>
              <span>{order.city}</span>
              <span className="text-outline-default">Address:</span>
              <span className="col-span-2 mt-1 border-t border-outline-muted pt-1 text-[10px] normal-case leading-relaxed font-body">
                {order.address}
              </span>
            </div>
          </div>

          {/* Line Items */}
          <div className="flex flex-col gap-2 border-t border-outline-muted pt-4">
            <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
              Ordered Items
            </span>
            <div className="flex flex-col gap-2 border border-outline-muted p-3 bg-surface-base divide-y divide-outline-muted">
              {order.order_items?.map((item) => (
                <div key={item.id} className="pt-2 first:pt-0 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-primary-brand">
                      {item.products?.name ?? "Unknown Product"}
                    </p>
                    <p className="text-[10px] text-outline-default uppercase">
                      {item.product_variants?.color && `Color: ${item.product_variants.color}`}
                      {item.product_variants?.size && ` | Size: ${item.product_variants.size}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p>{item.quantity} x PKR {Number(item.price_at_purchase).toLocaleString()}</p>
                    <p className="font-semibold text-[10px] text-antique-bronze">
                      PKR {(item.quantity * Number(item.price_at_purchase)).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Details */}
          <div className="flex flex-col gap-2 border-t border-outline-muted pt-4">
            <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
              Payment Details
            </span>
            <div className="grid grid-cols-2 gap-2 bg-secondary-stone/5 p-3 font-mono">
              <span className="text-outline-default">Method:</span>
              <span className="uppercase font-semibold">{order.payment_method}</span>
              <span className="text-outline-default">Subtotal:</span>
              <span>PKR {Number(order.subtotal).toLocaleString()}</span>
              {order.discount_code && (
                <>
                  <span className="text-outline-default">Promo Code:</span>
                  <span className="text-antique-bronze uppercase">{order.discount_code}</span>
                </>
              )}
              <span className="text-outline-default border-t border-outline-muted pt-1 font-semibold">Total:</span>
              <span className="border-t border-outline-muted pt-1 font-bold text-primary-brand">
                PKR {Number(order.total).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Payment Proof Screenshot */}
          {order.payment_proof_url && (
            <div className="flex flex-col gap-2 border-t border-outline-muted pt-4">
              <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
                Uploaded Receipt Proof
              </span>
              <div className="relative w-full h-48 bg-outline-muted border border-outline-muted overflow-hidden">
                <Image
                  src={order.payment_proof_url}
                  alt="Receipt payment proof"
                  fill
                  className="object-contain"
                  sizes="400px"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
