import React from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";

export const metadata = {
  title: "Atelier Dashboard | MODAIRA",
};

export default async function DashboardPage() {
  const supabase = await createClient();

  // 1. Fetch KPI statistics
  // Total Revenue
  const { data: allOrders } = await supabase
    .from("orders")
    .select("total, created_at, status");

  const totalRevenue = (allOrders ?? []).reduce((sum, order) => sum + Number(order.total), 0);

  // Orders Today
  const todayStr = new Date().toISOString().split("T")[0];
  const ordersToday = (allOrders ?? []).filter((order) => {
    if (!order.created_at) return false;
    return order.created_at.startsWith(todayStr);
  }).length;

  // Pending Orders
  const pendingOrders = (allOrders ?? []).filter((order) => order.status === "pending").length;

  // Low Stock Count
  const { data: products } = await supabase
    .from("products")
    .select("id, name, stock_count");

  const lowStockCount = (products ?? []).filter((p) => p.stock_count < 5).length;

  // 2. Recent Orders Table (Last 10)
  const { data: recentOrders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  // 3. Simple Sales Trend for last 14 days
  const dailySalesMap: { [date: string]: number } = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().split("T")[0];
    dailySalesMap[dateKey] = 0;
  }

  (allOrders ?? []).forEach((order) => {
    if (!order.created_at) return;
    const dateKey = order.created_at.split("T")[0];
    if (dateKey in dailySalesMap) {
      dailySalesMap[dateKey] += Number(order.total);
    }
  });

  const dailyTrendData = Object.keys(dailySalesMap).map((date) => ({
    date: date.slice(5), // Keep MM-DD format
    total: dailySalesMap[date],
  }));

  const maxDailySale = Math.max(...dailyTrendData.map((d) => d.total), 1);

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand mb-1">
          Atelier Overview
        </h1>
        <p className="text-xs uppercase tracking-widest text-outline-default">
          MODAIRA Brand Performance Dashboard
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="border border-outline-muted p-6 bg-surface-base flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
            Total Revenue
          </span>
          <span className="font-display text-2xl font-bold text-primary-brand">
            PKR {totalRevenue.toLocaleString()}
          </span>
        </div>

        <div className="border border-outline-muted p-6 bg-surface-base flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
            Orders Today
          </span>
          <span className="font-display text-2xl font-bold text-primary-brand">
            {ordersToday}
          </span>
        </div>

        <div className="border border-outline-muted p-6 bg-surface-base flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
            Pending Orders
          </span>
          <span className="font-display text-2xl font-bold text-deep-wine animate-pulse">
            {pendingOrders}
          </span>
        </div>

        <div className="border border-outline-muted p-6 bg-surface-base flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
            Low Stock Alerts
          </span>
          <span className="font-display text-2xl font-bold text-antique-bronze">
            {lowStockCount}
          </span>
        </div>
      </div>

      {/* Sales Trend Chart (Utilitarian HTML representation) */}
      <div className="border border-outline-muted p-6 bg-surface-base flex flex-col gap-4">
        <div>
          <h2 className="font-display text-base font-semibold tracking-wide uppercase text-primary-brand">
            14-Day Sales Trend
          </h2>
          <p className="text-[10px] text-outline-default uppercase tracking-wider">
            Daily total revenue performance
          </p>
        </div>
        <div className="h-48 flex items-end gap-2 border-b border-l border-outline-muted p-2 pt-6">
          {dailyTrendData.map((day, idx) => {
            const heightPercent = (day.total / maxDailySale) * 100;
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                {day.total > 0 && (
                  <div className="text-[9px] font-mono text-antique-bronze scale-90 opacity-0 group-hover:opacity-100 transition-opacity">
                    {Math.round(day.total / 1000)}k
                  </div>
                )}
                <div
                  style={{ height: `${Math.max(4, heightPercent)}%` }}
                  className={`w-full transition-all duration-500 ${
                    day.total > 0 ? "bg-antique-bronze hover:bg-primary-charcoal" : "bg-outline-muted"
                  }`}
                />
                <span className="text-[9px] text-outline-default scale-90 mt-1 select-none">
                  {day.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="border border-outline-muted p-6 bg-surface-base flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold tracking-wide uppercase text-primary-brand">
              Recent Activity
            </h2>
            <p className="text-[10px] text-outline-default uppercase tracking-wider">
              Last 10 transactions
            </p>
          </div>
          <Link href="/orders" className="text-xs text-antique-bronze hover:underline font-semibold uppercase tracking-wider">
            View All Orders
          </Link>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-outline-muted text-outline-default uppercase tracking-wider font-semibold">
                <th className="py-3 px-2">Order ID</th>
                <th className="py-3 px-2">Client Name</th>
                <th className="py-3 px-2">Date</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders?.map((order) => {
                const date = order.created_at ? new Date(order.created_at).toLocaleDateString() : "-";
                return (
                  <tr key={order.id} className="border-b border-outline-muted hover:bg-secondary-stone/5">
                    <td className="py-4 px-2 font-mono text-[10px] text-outline-default">
                      {order.id.slice(0, 8).toUpperCase()}...
                    </td>
                    <td className="py-4 px-2 font-medium text-primary-brand">
                      {order.customer_name}
                    </td>
                    <td className="py-4 px-2 text-outline-default">{date}</td>
                    <td className="py-4 px-2">
                      <span
                        className={`text-[9px] uppercase tracking-wider px-2 py-1 font-semibold rounded-none ${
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
                    <td className="py-4 px-2 text-right font-semibold">
                      PKR {Number(order.total).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
