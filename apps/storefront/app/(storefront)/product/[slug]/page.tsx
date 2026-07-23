import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "../../../../lib/supabase/server";
import ProductGallery from "../../../../components/storefront/ProductGallery";
import ProductInteraction from "../../../../components/storefront/ProductInteraction";
import ProductAccordion from "../../../../components/storefront/ProductAccordion";

type Props = {
  params: Promise<{ slug: string }>;
};

// Dynamic SEO and Open Graph metadata per product
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("*, product_images(url)")
    .eq("slug", slug)
    .single();

  if (!product) {
    return {
      title: "Product Not Found | MODAIRA",
    };
  }

  const imageUrl = product.product_images?.[0]?.url ?? "/og-placeholder.jpg";

  return {
    title: `${product.name} | MODAIRA`,
    description: product.description ?? "Elevated modest fashion by MODAIRA.",
    openGraph: {
      title: `${product.name} | MODAIRA`,
      description: product.description ?? "Elevated modest fashion by MODAIRA.",
      images: [{ url: imageUrl }],
    },
    alternates: {
      canonical: `/product/${slug}`,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  // Fetch product details
  const { data: product } = await supabase
    .from("products")
    .select("*, product_images(*), product_variants(*)")
    .eq("slug", slug)
    .single();

  if (!product) {
    notFound();
  }

  // Fetch approved reviews
  const { data: reviews } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", product.id)
    .eq("status", "approved");

  // Fetch cross-sell products
  const { data: crossSells } = await supabase
    .from("products")
    .select("*, product_images(url, alt_text)")
    .eq("category", product.category)
    .neq("id", product.id)
    .limit(4);

  // Compute average rating
  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : null;

  const accordionItems = [
    {
      title: "Fabric & Fit",
      content: `Fabric: ${product.fabric_type ?? "Premium Blend"}\n\nFit Description:\nDesigned for a clean, architectural flow. Relaxes gracefully and suits standard sizing. Custom length customization available by contacting the atelier.`,
    },
    {
      title: "Shipping & Delivery",
      content: "Nationwide trackable delivery takes 3-5 business days. Free shipping applied automatically on all orders above PKR 5,000.",
    },
    {
      title: "Exchanges & Returns",
      content: "We accept size or color exchanges within 7 days of delivery. Items must be unworn, with all tags and original parchment packaging intact.",
    },
  ];

  const firstImg = product.product_images?.[0]?.url;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 flex flex-col gap-20">
      {/* Product Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Gallery */}
        <ProductGallery images={product.product_images ?? []} />

        {/* Interaction Panel */}
        <div className="flex flex-col gap-6 w-full lg:max-w-md">
          <div>
            <nav className="text-xs uppercase tracking-widest text-outline-default mb-2">
              Shop / {product.category}
            </nav>
            <h1 className="font-display text-3xl font-medium tracking-tight text-primary-brand">
              {product.name}
            </h1>
            {avgRating !== null && (
              <div className="flex items-center gap-2 mt-2">
                <div className="flex text-antique-bronze text-sm">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i}>{i < Math.round(avgRating) ? "\u2605" : "\u2606"}</span>
                  ))}
                </div>
                <span className="text-xs text-outline-default">
                  ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
                </span>
              </div>
            )}
          </div>

          <p className="font-body text-body-md text-primary-charcoal/80 leading-relaxed">
            {product.description}
          </p>

          <ProductInteraction
            product={product}
            variants={product.product_variants ?? []}
            firstImage={firstImg}
          />

          <ProductAccordion items={accordionItems} />
        </div>
      </div>

      {/* Cross Sells (Complete the Look) */}
      {crossSells && crossSells.length > 0 && (
        <section className="flex flex-col gap-8 border-t border-outline-muted pt-16">
          <div className="text-center md:text-left">
            <h2 className="font-display text-2xl font-medium tracking-tight text-primary-brand">
              Complete The Look
            </h2>
            <p className="text-xs uppercase tracking-widest text-outline-default mt-1">
              Perfectly paired styles
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {crossSells.map((prod) => {
              const csImg = prod.product_images?.[0]?.url ?? "/placeholder-fashion.jpg";
              return (
                <Link
                  key={prod.id}
                  href={`/product/${prod.slug}`}
                  className="group flex flex-col gap-4"
                >
                  <div className="relative h-80 w-full overflow-hidden bg-outline-muted">
                    <Image
                      src={csImg}
                      alt={prod.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-102"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  </div>
                  <div className="text-center flex flex-col gap-1">
                    <h3 className="font-body text-xs font-semibold tracking-wide text-primary-brand group-hover:text-antique-bronze transition-colors">
                      {prod.name}
                    </h3>
                    <span className="text-xs text-outline-default">PKR {prod.price}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <section className="flex flex-col gap-8 border-t border-outline-muted pt-16">
        <div>
          <h2 className="font-display text-2xl font-medium tracking-tight text-primary-brand">
            Customer Reviews
          </h2>
          <p className="text-xs uppercase tracking-widest text-outline-default mt-1">
            Verified buyers feedback
          </p>
        </div>

        {reviews && reviews.length > 0 ? (
          <div className="flex flex-col gap-6 max-w-2xl">
            {reviews.map((rev) => (
              <div key={rev.id} className="border-b border-outline-muted pb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-body text-xs uppercase tracking-wider text-primary-brand font-semibold">
                    {rev.customer_name}
                  </span>
                  <div className="flex text-antique-bronze text-sm">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i}>{i < rev.rating ? "\u2605" : "\u2606"}</span>
                    ))}
                  </div>
                </div>
                <p className="font-body text-sm text-primary-charcoal/80 leading-relaxed italic">
                  &ldquo;{rev.review_text}&rdquo;
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="font-body text-xs text-outline-default">
            No reviews yet. Be the first to share your experience with this piece.
          </p>
        )}
      </section>
    </div>
  );
}
