"use client";

import React, { useState, useEffect } from "react";
import { upsertProduct } from "../app/actions/admin";

type ProductVariant = {
  id?: string;
  color: string;
  size: string;
  stock_count: number;
};

type ProductImage = {
  url: string;
  alt_text?: string;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: "abaya" | "hijab" | "accessory" | "set";
  price: number;
  sale_price: number | null;
  fabric_type: string | null;
  stock_count: number;
  product_variants?: ProductVariant[];
  product_images?: ProductImage[];
};

export default function ProductFormDrawer({
  product,
  onClose,
}: {
  product: Product | null; // Null means create new
  onClose: () => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState<Product["category"]>(product?.category ?? "abaya");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [salePrice, setSalePrice] = useState(product?.sale_price?.toString() ?? "");
  const [fabricType, setFabricType] = useState(product?.fabric_type ?? "");
  const [stockCount, setStockCount] = useState(product?.stock_count?.toString() ?? "0");

  const [variants, setVariants] = useState<ProductVariant[]>(product?.product_variants ?? []);
  const [images, setImages] = useState<ProductImage[]>(product?.product_images ?? []);

  const [imageUrlInput, setImageUrlInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Auto-generate slug from name
  useEffect(() => {
    if (!product) {
      const generated = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setSlug(generated);
    }
  }, [name, product]);

  const addVariantRow = () => {
    setVariants([...variants, { color: "", size: "", stock_count: 5 }]);
  };

  const removeVariantRow = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariantRow = (index: number, key: keyof ProductVariant, val: any) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [key]: val };
    setVariants(updated);
  };

  const addImage = () => {
    if (!imageUrlInput) return;
    setImages([...images, { url: imageUrlInput }]);
    setImageUrlInput("");
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  // Mock Cloudinary upload
  const handleMockUpload = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setImages([...images, { url: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600", alt_text: name }]);
      setIsSubmitting(false);
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug || !price) {
      setErrorMsg("Name, Slug, and Price are required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const result = await upsertProduct(
        product?.id ?? null,
        {
          name,
          slug,
          description,
          category,
          price: parseFloat(price),
          sale_price: salePrice ? parseFloat(salePrice) : null,
          fabric_type: fabricType,
          stock_count: parseInt(stockCount),
        },
        variants,
        images
      );

      if (result.success) {
        onClose();
      } else {
        setErrorMsg(result.error || "Upsert failed.");
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="flex-1" onClick={onClose} />

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl bg-surface-base h-full flex flex-col p-6 shadow-xl border-l border-outline-muted overflow-y-auto"
      >
        <div className="flex justify-between items-center border-b border-outline-muted pb-4 mb-6">
          <h3 className="font-display text-lg font-semibold text-primary-brand">
            {product ? "Edit Product" : "Add New Product"}
          </h3>
          <button type="button" onClick={onClose} className="text-xl font-bold hover:text-deep-wine">
            &times;
          </button>
        </div>

        {errorMsg && (
          <div className="bg-deep-wine/5 border border-deep-wine/50 p-3 text-xs text-deep-wine uppercase mb-4">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col gap-6 flex-1 text-xs">
          {/* Main Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="Signature Linen Tunic"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Slug (URL Path)</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="signature-linen-tunic"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border border-outline-default p-2 text-xs outline-none focus:border-antique-bronze"
              placeholder="Enter product story and dimensions..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze bg-transparent"
              >
                <option value="abaya">Abaya</option>
                <option value="hijab">Hijab</option>
                <option value="accessory">Accessory</option>
                <option value="set">Set</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Fabric Type</label>
              <input
                type="text"
                value={fabricType}
                onChange={(e) => setFabricType(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="Organic Linen Blend"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Price (PKR)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="12000"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Sale Price (PKR)</label>
              <input
                type="number"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="9500 (optional)"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Global Stock</label>
              <input
                type="number"
                required
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="20"
              />
            </div>
          </div>

          {/* Variants Management */}
          <div className="flex flex-col gap-3 border-t border-outline-muted pt-4">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
                Sizes & Colors Variants
              </span>
              <button
                type="button"
                onClick={addVariantRow}
                className="text-[10px] text-antique-bronze border border-antique-bronze px-2 py-1 hover:bg-antique-bronze/5 uppercase font-semibold"
              >
                + Add Variant
              </button>
            </div>

            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
              {variants.map((v, index) => (
                <div key={index} className="flex gap-2 items-center bg-secondary-stone/5 p-2">
                  <input
                    type="text"
                    required
                    placeholder="COLOR"
                    value={v.color}
                    onChange={(e) => updateVariantRow(index, "color", e.target.value)}
                    className="flex-1 bg-transparent border-b border-outline-default py-1 outline-none text-[10px] uppercase"
                  />
                  <input
                    type="text"
                    required
                    placeholder="SIZE"
                    value={v.size}
                    onChange={(e) => updateVariantRow(index, "size", e.target.value)}
                    className="w-16 bg-transparent border-b border-outline-default py-1 outline-none text-[10px] uppercase"
                  />
                  <input
                    type="number"
                    required
                    placeholder="STOCK"
                    value={v.stock_count}
                    onChange={(e) => updateVariantRow(index, "stock_count", parseInt(e.target.value))}
                    className="w-16 bg-transparent border-b border-outline-default py-1 outline-none text-[10px]"
                  />
                  <button
                    type="button"
                    onClick={() => removeVariantRow(index)}
                    className="text-deep-wine font-bold px-1 hover:text-red-700"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Image Management */}
          <div className="flex flex-col gap-3 border-t border-outline-muted pt-4">
            <span className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">
              Product Images
            </span>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="https://example.com/image.jpg"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="flex-1 border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
              />
              <button
                type="button"
                onClick={addImage}
                className="border border-primary-brand text-primary-brand px-3 py-1.5 font-semibold text-[10px] uppercase hover:bg-secondary-stone/5"
              >
                Add Link
              </button>
              <button
                type="button"
                onClick={handleMockUpload}
                className="border border-antique-bronze text-antique-bronze px-3 py-1.5 font-semibold text-[10px] uppercase hover:bg-antique-bronze/5"
              >
                Mock Upload
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-2">
              {images.map((img, idx) => (
                <div key={idx} className="relative w-full h-20 bg-outline-muted border border-outline-muted group">
                  <img src={img.url} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute inset-0 bg-black/60 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity font-bold"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-primary-brand text-secondary-stone py-4 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors disabled:opacity-40 mt-8"
        >
          {isSubmitting ? "Saving Product..." : "Save Product Details"}
        </button>
      </form>
    </div>
  );
}
