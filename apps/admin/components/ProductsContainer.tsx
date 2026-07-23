"use client";

import React, { useState } from "react";
import ProductFormDrawer from "./ProductFormDrawer";
import { deleteProduct } from "../app/actions/admin";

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

export default function ProductsContainer({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const handleDelete = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product? All image and variant associations will be deleted.")) return;
    setDeletingId(productId);
    try {
      const res = await deleteProduct(productId);
      if (res.success) {
        setProducts(products.filter((p) => p.id !== productId));
      } else {
        alert(res.error || "Failed to delete product.");
      }
    } catch (e) {
      alert("Unexpected error occurred.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center border-b border-outline-muted pb-4">
        <span className="font-display text-sm font-semibold uppercase tracking-wider text-outline-default">
          Total Catalog items ({products.length})
        </span>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="bg-primary-brand text-secondary-stone px-4 py-2 text-[10px] uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors"
        >
          + Add New Product
        </button>
      </div>

      {/* Products Grid/Table */}
      <div className="overflow-x-auto w-full border border-outline-muted bg-surface-base">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-secondary-stone/5 border-b border-outline-muted text-outline-default uppercase tracking-wider font-semibold">
              <th className="py-3 px-3 w-16">Thumbnail</th>
              <th className="py-3 px-3">Name</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3 text-right">Price</th>
              <th className="py-3 px-3 text-right">Stock</th>
              <th className="py-3 px-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-outline-default">
                  No catalog products found.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const img = p.product_images?.[0]?.url ?? "/placeholder-fashion.jpg";
                return (
                  <tr key={p.id} className="border-b border-outline-muted hover:bg-secondary-stone/5">
                    <td className="py-2 px-3">
                      <div className="relative w-10 h-14 bg-outline-muted overflow-hidden">
                        <img src={img} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="py-4 px-3 font-semibold text-primary-brand">
                      {p.name}
                      <span className="block font-mono text-[9px] text-outline-default font-normal">
                        slug: {p.slug}
                      </span>
                    </td>
                    <td className="py-4 px-3 uppercase text-[10px] tracking-wider text-outline-default">
                      {p.category}
                    </td>
                    <td className="py-4 px-3 text-right font-medium">
                      {p.sale_price ? (
                        <div className="flex flex-col text-right">
                          <span className="text-antique-bronze">PKR {p.sale_price}</span>
                          <span className="text-[10px] text-outline-default line-through">PKR {p.price}</span>
                        </div>
                      ) : (
                        <span>PKR {p.price}</span>
                      )}
                    </td>
                    <td className="py-4 px-3 text-right font-medium">{p.stock_count} units</td>
                    <td className="py-4 px-3">
                      <div className="flex gap-3 justify-center">
                        <button
                          onClick={() => setSelectedProduct(p)}
                          className="text-[10px] uppercase font-bold text-antique-bronze hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          disabled={deletingId === p.id}
                          onClick={() => handleDelete(p.id)}
                          className="text-[10px] uppercase font-bold text-deep-wine hover:underline disabled:opacity-40"
                        >
                          {deletingId === p.id ? "..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create Product Drawer */}
      {isCreateOpen && (
        <ProductFormDrawer
          product={null}
          onClose={() => {
            setIsCreateOpen(false);
            window.location.reload();
          }}
        />
      )}

      {/* Edit Product Drawer */}
      {selectedProduct && (
        <ProductFormDrawer
          product={selectedProduct}
          onClose={() => {
            setSelectedProduct(null);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
