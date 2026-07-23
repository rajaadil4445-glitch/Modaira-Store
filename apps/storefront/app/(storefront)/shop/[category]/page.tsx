import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "../../../../lib/supabase/server";
import PriceSlider from "../../../../components/storefront/PriceSlider";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{
    color?: string;
    size?: string;
    price?: string;
  }>;
};

// Dynamic SEO metadata
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const capitalized = category.charAt(0).toUpperCase() + category.slice(1);
  return {
    title: `${capitalized} Collection | MODAIRA`,
    description: `Shop the premium collection of MODAIRA ${category}. Crafted with editorial precision, clean lines, and luxurious fabrics.`,
    alternates: {
      canonical: `/shop/${category}`,
    },
  };
}

// Known categories for ISR static generation
export async function generateStaticParams() {
  return [
    { category: "abaya" },
    { category: "hijab" },
    { category: "accessory" },
    { category: "set" },
  ];
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  const sParams = await searchParams;
  const supabase = await createClient();

  // Query distinct colors and sizes for this category to build filters
  const { data: variantsData } = await supabase
    .from("product_variants")
    .select("color, size, products!inner(category)")
    .eq("products.category", category);

  const colors = Array.from(new Set(variantsData?.map((v) => v.color).filter(Boolean)));
  const sizes = Array.from(new Set(variantsData?.map((v) => v.size).filter(Boolean)));

  // Build the product query
  let query = supabase
    .from("products")
    .select("*, product_images(url, alt_text), product_variants(color, size)")
    .eq("category", category);

  if (sParams.color) {
    query = query.eq("product_variants.color", sParams.color);
  }
  if (sParams.size) {
    query = query.eq("product_variants.size", sParams.size);
  }

  const { data: products } = await query;

  // Filter products by price range client/server side if needed
  let filteredProducts = products ?? [];
  if (sParams.price) {
    const maxPrice = parseFloat(sParams.price);
    filteredProducts = filteredProducts.filter((p) => {
      const activePrice = p.sale_price ?? p.price;
      return activePrice <= maxPrice;
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 flex flex-col gap-10">
      {/* Title */}
      <div>
        <nav className="text-xs uppercase tracking-widest text-outline-default mb-2">
          Shop / {category}
        </nav>
        <h1 className="font-display text-4xl font-medium tracking-tight text-primary-brand capitalize">
          {category}s
        </h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-10 items-start">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 border-r border-b lg:border-b-0 border-outline-muted pb-6 lg:pb-0 lg:pr-8 flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-semibold tracking-wider uppercase text-primary-brand">
              Filter By
            </span>
            {(sParams.color || sParams.size || sParams.price) && (
              <Link href={`/shop/${category}`} className="text-xs text-deep-wine hover:underline uppercase tracking-wide">
                Clear All
              </Link>
            )}
          </div>

          {/* Color Filter */}
          {colors.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="font-body text-xs uppercase tracking-wider text-outline-default font-semibold">
                Color
              </span>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => {
                  const isActive = sParams.color === c;
                  const newParams = new URLSearchParams(sParams as any);
                  if (isActive) newParams.delete("color");
                  else newParams.set("color", c as string);

                  return (
                    <Link
                      key={c}
                      href={`/shop/${category}?${newParams.toString()}`}
                      className={`border px-3 py-1.5 text-xs uppercase tracking-wider transition-colors ${
                        isActive
                          ? "bg-primary-brand text-secondary-stone border-primary-brand"
                          : "border-outline-default text-primary-charcoal hover:border-antique-bronze"
                      }`}
                    >
                      {c}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Filter */}
          {sizes.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="font-body text-xs uppercase tracking-wider text-outline-default font-semibold">
                Size
              </span>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const isActive = sParams.size === s;
                  const newParams = new URLSearchParams(sParams as any);
                  if (isActive) newParams.delete("size");
                  else newParams.set("size", s as string);

                  return (
                    <Link
                      key={s}
                      href={`/shop/${category}?${newParams.toString()}`}
                      className={`border px-3 py-1.5 text-xs uppercase tracking-wider transition-colors ${
                        isActive
                          ? "bg-primary-brand text-secondary-stone border-primary-brand"
                          : "border-outline-default text-primary-charcoal hover:border-antique-bronze"
                      }`}
                    >
                      {s}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price Filter */}
          <div className="flex flex-col gap-3">
            <span className="font-body text-xs uppercase tracking-wider text-outline-default font-semibold">
              Max Price (PKR)
            </span>
            <div className="flex flex-col gap-2">
              <PriceSlider currentPrice={sParams.price ?? "25000"} />
              <div className="flex flex-wrap gap-2">
                {["5000", "10000", "15000", "20000"].map((p) => {
                  const isActive = sParams.price === p;
                  const newParams = new URLSearchParams(sParams as any);
                  if (isActive) newParams.delete("price");
                  else newParams.set("price", p);

                  return (
                    <Link
                      key={p}
                      href={`/shop/${category}?${newParams.toString()}`}
                      className={`border px-2.5 py-1 text-xs transition-colors ${
                        isActive
                          ? "bg-primary-brand text-secondary-stone border-primary-brand"
                          : "border-outline-default text-primary-charcoal hover:border-antique-bronze"
                      }`}
                    >
                      Under {parseInt(p) / 1000}k
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1 w-full">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 border border-outline-muted">
              <p className="font-body text-body-md text-outline-default">
                No products found matching the criteria.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((prod) => {
                const firstImg = prod.product_images?.[0]?.url ?? "/placeholder-fashion.jpg";
                return (
                  <Link
                    key={prod.id}
                    href={`/product/${prod.slug}`}
                    className="group flex flex-col gap-4"
                  >
                    <div className="relative h-96 w-full overflow-hidden bg-outline-muted">
                      <Image
                        src={firstImg}
                        alt={prod.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-102"
                        sizes="(max-width: 768px) 50vw, 33vw"
                      />
                      {prod.sale_price && (
                        <span className="absolute top-4 left-4 bg-deep-wine text-secondary-stone text-[10px] uppercase tracking-widest px-2 py-1 z-10">
                          Sale
                        </span>
                      )}
                    </div>
                    <div className="text-center flex flex-col gap-1">
                      <h3 className="font-body text-sm font-medium tracking-wide text-primary-brand group-hover:text-antique-bronze transition-colors">
                        {prod.name}
                      </h3>
                      <div className="flex justify-center gap-2 text-xs font-semibold">
                        {prod.sale_price ? (
                          <>
                            <span className="text-outline-default line-through">
                              PKR {prod.price}
                            </span>
                            <span className="text-antique-bronze">
                              PKR {prod.sale_price}
                            </span>
                          </>
                        ) : (
                          <span className="text-primary-charcoal">PKR {prod.price}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
