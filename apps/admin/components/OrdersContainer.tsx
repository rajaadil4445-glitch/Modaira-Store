"use client";

import React, { useState } from "react";
import OrderDetailsDrawer from "./OrderDetailsDrawer";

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

export default function OrdersContainer({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Filter orders local list
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.phone.includes(searchTerm) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" ? true : order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Search and Filters toolbar */}
      <div className="flex flex-wrap gap-4 items-center justify-between border-b border-outline-muted pb-4">
        <div className="flex gap-2 flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by customer name, phone, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-surface-base border border-outline-default py-2 px-3 text-xs outline-none focus:border-antique-bronze tracking-wide uppercase"
          />
        </div>
        <div className="flex gap-2">
          {["all", "pending", "confirmed", "shipped", "delivered"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`border px-3 py-1.5 text-[10px] uppercase tracking-wider font-semibold transition-colors ${
                statusFilter === status
                  ? "bg-primary-brand text-secondary-stone border-primary-brand"
                  : "border-outline-default text-primary-charcoal hover:border-antique-bronze bg-surface-base"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto w-full border border-outline-muted">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-secondary-stone/5 border-b border-outline-muted text-outline-default uppercase tracking-wider font-semibold">
              <th className="py-3 px-3">Order ID</th>
              <th className="py-3 px-3">Client</th>
              <th className="py-3 px-3">Phone</th>
              <th className="py-3 px-3">Payment</th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-outline-default">
                  No orders found.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const date = order.created_at ? new Date(order.created_at).toLocaleDateString() : "-";
                return (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="border-b border-outline-muted hover:bg-secondary-stone/5 cursor-pointer transition-colors"
                  >
                    <td className="py-4 px-3 font-mono text-[10px] text-outline-default">
                      {order.id.slice(0, 8).toUpperCase()}...
                    </td>
                    <td className="py-4 px-3 font-semibold text-primary-brand">
                      {order.customer_name}
                    </td>
                    <td className="py-4 px-3">{order.phone}</td>
                    <td className="py-4 px-3 uppercase text-[10px] font-mono">{order.payment_method}</td>
                    <td className="py-4 px-3 text-outline-default">{date}</td>
                    <td className="py-4 px-3">
                      <span
                        className={`text-[9px] uppercase tracking-wider px-2 py-1 font-bold ${
                          order.status === "pending"
                            ? "bg-antique-bronze/10 text-antique-bronze"
                            : order.status === "confirmed"
                            ? "bg-blue-50 text-blue-800"
                            : order.status === "shipped"
                            ? "bg-purple-50 text-purple-800"
                            : "bg-green-50 text-green-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-right font-bold text-primary-brand">
                      PKR {Number(order.total).toLocaleString()}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Drawer */}
      {selectedOrder && (
        <OrderDetailsDrawer
          order={selectedOrder}
          onClose={() => {
            setSelectedOrder(null);
            // Refresh order status list locally by querying updated statuses or simple reload
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
