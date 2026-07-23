import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "../../lib/supabase/server";
import ReviewsCarousel from "../../components/storefront/ReviewsCarousel";

export const metadata: Metadata = {
  title: "MODAIRA | Premium Modest Fashion & Editorial Abayas",
  description: "Experience elevated modesty and quiet luxury. Discover our signature mulberry silk abayas, premium chiffon hijabs, and curated co-ord sets.",
};

export default async function HomePage() {
  const supabase = await createClient();

  // Fetch best sellers (recently added items)
  const { data: products } = await supabase
    .from("products")
    .select("*, product_images(url, alt_text)")
    .order("created_at", { ascending: false })
    .limit(4);

  // Fetch approved reviews, joining product names
  const { data: reviews } = await supabase
    .from("reviews")
    .select("id, customer_name, rating, review_text, products(name)")
    .eq("status", "approved")
    .limit(5);

  // Define static categories with their slugs and background images for the category grid
  const categoryGrid = [
    {
      name: "Abayas",
      slug: "abaya",
      image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=400",
    },
    {
      name: "Hijabs",
      slug: "hijab",
      image: "https://images.unsplash.com/photo-1573309463391-62b93a229c71?q=80&w=400",
    },
    {
      name: "Accessories",
      slug: "accessory",
      image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=400",
    },
    {
      name: "Sets",
      slug: "set",
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=400",
    },
  ];

  return (
    <div className="flex flex-col gap-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[80vh] w-full flex items-center justify-center bg-secondary-stone">
        <div className="absolute inset-0 bg-black/10 z-0" />
        <div className="relative z-10 text-center px-6 max-w-2xl flex flex-col items-center gap-6">
          <span className="font-body text-xs uppercase tracking-widest text-primary-charcoal font-medium">
            New Collection In
          </span>
          <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight text-primary-brand leading-none">
            ELEVATED MINIMALISM
          </h1>
          <p className="font-body text-body-md text-primary-charcoal/85 max-w-md">
            Architectural silhouettes, premium mulberry silk, and warm parchment tones crafted for the modern modesty connoisseur.
          </p>
          <Link
            href="/shop/abaya"
            className="bg-primary-brand text-secondary-stone px-8 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors"
          >
            Explore The Edit
          </Link>
        </div>
      </section>

      {/* Category Grid Section */}
      <section className="mx-auto max-w-7xl w-full px-6 flex flex-col gap-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-medium tracking-tight text-primary-brand">
            Shop by Category
          </h2>
          <p className="text-xs uppercase tracking-widest text-outline-default mt-1">
            Curated modesty collections
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categoryGrid.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop/${cat.slug}`}
              className="group relative h-80 flex items-end justify-center overflow-hidden bg-outline-muted"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent z-10" />
              <div className="relative z-20 mb-6 text-center">
                <span className="font-display text-lg font-medium text-secondary-stone group-hover:text-white transition-colors">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Sellers / Products Grid */}
      <section className="mx-auto max-w-7xl w-full px-6 flex flex-col gap-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-medium tracking-tight text-primary-brand">
            The Signature Edit
          </h2>
          <p className="text-xs uppercase tracking-widest text-outline-default mt-1">
            Our most coveted pieces
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {products?.map((prod) => {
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
                    sizes="(max-width: 768px) 50vw, 25vw"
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
      </section>

      {/* Editorial Section */}
      <section className="mx-auto max-w-7xl w-full px-6 grid md:grid-cols-2 gap-12 items-center bg-secondary-stone/20 py-16">
        <div className="relative h-96 md:h-[500px] w-full bg-outline-muted">
          <Image
            src="https://images.unsplash.com/photo-1608748010899-18f300247112?q=80&w=600"
            alt="Mulberry Silk detail"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
        <div className="flex flex-col gap-6 max-w-md">
          <span className="font-body text-xs uppercase tracking-widest text-antique-bronze font-semibold">
            Fabric Story
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-primary-brand leading-none">
            UNCOMPROMISING LUXURY
          </h2>
          <p className="font-body text-body-md text-primary-charcoal/80">
            We believe modesty is an expression of luxury. Every textile is ethically sourced, from raw organic cottons to fluid, premium mulberry silk that breathes and moves gracefully.
          </p>
          <p className="font-body text-xs text-outline-default italic">
            All abayas feature double-rolled seams and hidden stitching for architectural flow and lifetime durability.
          </p>
        </div>
      </section>

      {/* Reviews Carousel */}
      {reviews && reviews.length > 0 && (
        <section className="mx-auto max-w-7xl w-full px-6">
          <ReviewsCarousel reviews={reviews} />
        </section>
      )}

      {/* Trust Badges & Newsletter */}
      <section className="mx-auto max-w-7xl w-full px-6 flex flex-col gap-12 border-t border-outline-muted pt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <h4 className="font-display text-sm font-semibold tracking-wider text-primary-brand uppercase mb-2">
              Free Nationwide Shipping
            </h4>
            <p className="font-body text-xs text-outline-default">
              Complimentary trackable delivery across Pakistan for orders above PKR 5,000.
            </p>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold tracking-wider text-primary-brand uppercase mb-2">
              Easy 7-Day Exchange
            </h4>
            <p className="font-body text-xs text-outline-default">
              Exchange any size or color within 7 days of delivery, no questions asked.
            </p>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold tracking-wider text-primary-brand uppercase mb-2">
              Bespoke Tailoring
            </h4>
            <p className="font-body text-xs text-outline-default">
              Customize abaya length or sleeve dimensions to fit your height requirements.
            </p>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="max-w-md mx-auto w-full text-center mt-6 flex flex-col gap-4">
          <h3 className="font-display text-lg font-medium text-primary-brand">
            Join The Atelier List
          </h3>
          <p className="font-body text-xs text-outline-default">
            Receive private editorial releases, fabric histories, and invitations to custom fitting schedules.
          </p>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="YOUR EMAIL"
              className="flex-1 border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze tracking-wider uppercase text-center"
            />
            <button className="bg-primary-brand text-secondary-stone px-6 py-2 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
