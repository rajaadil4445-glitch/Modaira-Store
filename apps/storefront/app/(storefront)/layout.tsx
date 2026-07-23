import React from "react";
import Header from "../../components/storefront/Header";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">{children}</main>

      <footer className="border-t border-outline-muted bg-surface-base py-12 px-6">
        <div className="mx-auto max-w-7xl text-center text-xs tracking-wider text-outline-default">
          &copy; {new Date().getFullYear()} MODAIRA. ALL RIGHTS RESERVED.
        </div>
      </footer>
    </div>
  );
}
