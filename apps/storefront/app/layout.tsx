import type { Metadata } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { CartProvider } from "../lib/cart-context";

const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni-moda",
  subsets: ["latin"],
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MODAIRA | Premium Modest Fashion & Abayas",
  description: "Experience elevated minimalism and quiet luxury in modest fashion. Browse our signature silk abayas and modern, editorial streetwear.",
  metadataBase: new URL("https://modaira.vercel.app"),
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodoniModa.variable} ${hankenGrotesk.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-surface-base text-primary-charcoal">
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
