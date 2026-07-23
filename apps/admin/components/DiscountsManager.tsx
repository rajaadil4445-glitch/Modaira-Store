"use client";

import React, { useState } from "react";
import { toggleDiscountActive, createDiscountCode } from "../app/actions/admin";

type DiscountCode = {
  id: string;
  code: string;
  type: "percent" | "flat";
  value: number;
  min_order_value: number;
  expires_at: string;
  active: boolean;
};

export default function DiscountsManager({ initialCodes }: { initialCodes: DiscountCode[] }) {
  const [codes, setCodes] = useState<DiscountCode[]>(initialCodes);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // New Code Form State
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "flat">("percent");
  const [value, setValue] = useState("");
  const [minOrderValue, setMinOrderValue] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [active, setActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleToggleActive = async (codeId: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    // Optimistic Update
    setCodes(codes.map((c) => (c.id === codeId ? { ...c, active: nextStatus } : c)));

    try {
      const res = await toggleDiscountActive(codeId, nextStatus);
      if (!res.success) {
        // Revert
        setCodes(codes.map((c) => (c.id === codeId ? { ...c, active: currentStatus } : c)));
        alert(res.error || "Failed to update active state.");
      }
    } catch (e) {
      setCodes(codes.map((c) => (c.id === codeId ? { ...c, active: currentStatus } : c)));
      alert("Unexpected error occurred.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !value || !expiresAt) {
      setErrorMsg("Code, Value, and Expiry Date are required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const res = await createDiscountCode({
        code,
        type,
        value: parseFloat(value),
        minOrderValue: minOrderValue ? parseFloat(minOrderValue) : 0,
        expiresAt: new Date(expiresAt).toISOString(),
        active,
      });

      if (res.success) {
        setIsFormOpen(false);
        // Clear
        setCode("");
        setValue("");
        setMinOrderValue("");
        setExpiresAt("");
        // Reload list
        window.location.reload();
      } else {
        setErrorMsg(res.error || "Failed to create code.");
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center border-b border-outline-muted pb-4">
        <span className="font-display text-sm font-semibold uppercase tracking-wider text-outline-default">
          Total active promos ({codes.filter((c) => c.active).length})
        </span>
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="bg-primary-brand text-secondary-stone px-4 py-2 text-[10px] uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors"
        >
          {isFormOpen ? "Close Form" : "+ Create Code"}
        </button>
      </div>

      {/* Create Code Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="border border-outline-muted p-6 bg-surface-base flex flex-col gap-4 max-w-lg"
        >
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-primary-brand border-b border-outline-muted pb-2">
            Create Discount Code
          </h3>

          {errorMsg && (
            <div className="bg-deep-wine/5 border border-deep-wine/50 p-3 text-xs text-deep-wine uppercase">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze uppercase font-mono tracking-wider"
                placeholder="ATELIER15"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Discount Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze bg-transparent"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (PKR)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-xs">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Value</label>
              <input
                type="number"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="15"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Min Order (PKR)</label>
              <input
                type="number"
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                className="border-b border-outline-default py-2 text-xs outline-none focus:border-antique-bronze"
                placeholder="5000"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-widest text-outline-default font-semibold">Expiry Date</label>
              <input
                type="date"
                required
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="border-b border-outline-default py-1.5 text-xs outline-none focus:border-antique-bronze bg-transparent"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 mt-2 text-xs">
            <input
              type="checkbox"
              id="active"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-antique-bronze"
            />
            <label htmlFor="active" className="font-semibold text-primary-charcoal uppercase tracking-wider">
              Mark as Active Immediately
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary-brand text-secondary-stone py-3 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors disabled:opacity-40 mt-4"
          >
            {isSubmitting ? "Creating..." : "Save Voucher"}
          </button>
        </form>
      )}

      {/* Codes Table */}
      <div className="overflow-x-auto w-full border border-outline-muted bg-surface-base">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-secondary-stone/5 border-b border-outline-muted text-outline-default uppercase tracking-wider font-semibold">
              <th className="py-3 px-3">Voucher Code</th>
              <th className="py-3 px-3">Type</th>
              <th className="py-3 px-3 text-right">Value</th>
              <th className="py-3 px-3 text-right">Min Order</th>
              <th className="py-3 px-3">Expires At</th>
              <th className="py-3 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {codes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-outline-default">
                  No discount codes found.
                </td>
              </tr>
            ) : (
              codes.map((c) => {
                const isExpired = new Date(c.expires_at) < new Date();
                return (
                  <tr key={c.id} className="border-b border-outline-muted hover:bg-secondary-stone/5">
                    <td className="py-4 px-3 font-mono font-bold text-primary-brand uppercase tracking-wider">
                      {c.code}
                    </td>
                    <td className="py-4 px-3 uppercase text-[10px] text-outline-default">
                      {c.type === "percent" ? "Percentage" : "Flat Amount"}
                    </td>
                    <td className="py-4 px-3 text-right font-medium">
                      {c.type === "percent" ? `${c.value}%` : `PKR ${c.value}`}
                    </td>
                    <td className="py-4 px-3 text-right font-medium">
                      PKR {Number(c.min_order_value).toLocaleString()}
                    </td>
                    <td className="py-4 px-3 text-outline-default font-mono">
                      {new Date(c.expires_at).toLocaleDateString()}
                      {isExpired && (
                        <span className="text-deep-wine text-[9px] uppercase font-bold ml-2 font-body">Expired</span>
                      )}
                    </td>
                    <td className="py-4 px-3">
                      <div className="flex justify-center items-center">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(c.id, c.active)}
                          className={`text-[9px] uppercase tracking-wider px-2 py-1 font-bold rounded-none ${
                            c.active
                              ? "bg-green-50 text-green-800 border border-green-200"
                              : "bg-outline-muted/30 text-outline-default border border-outline-muted"
                          }`}
                        >
                          {c.active ? "Active" : "Inactive"}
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
    </div>
  );
}
