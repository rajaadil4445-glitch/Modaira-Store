import React from "react";
import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-surface-base text-primary-charcoal">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-outline-muted bg-surface-base flex flex-col">
        <div className="p-6 border-b border-outline-muted">
          <div className="font-display text-xl font-bold tracking-wider text-primary-brand">
            MODAIRA ADMIN
          </div>
        </div>
        <nav className="flex-1 p-6 flex flex-col gap-4 text-sm font-medium tracking-wide">
          <Link href="/dashboard" className="hover:text-antique-bronze cursor-pointer">
            Dashboard
          </Link>
          <Link href="/orders" className="hover:text-antique-bronze cursor-pointer">
            Orders
          </Link>
          <Link href="/products" className="hover:text-antique-bronze cursor-pointer">
            Products
          </Link>
          <Link href="/moderation" className="hover:text-antique-bronze cursor-pointer">
            Moderation
          </Link>
          <Link href="/discounts" className="hover:text-antique-bronze cursor-pointer">
            Discounts
          </Link>
        </nav>
        <div className="p-6 border-t border-outline-muted text-xs text-outline-default flex items-center justify-between">
          <span>Modaira Admin Panel</span>
          <Link href="/" className="hover:underline text-deep-wine cursor-pointer">
            Logout
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
