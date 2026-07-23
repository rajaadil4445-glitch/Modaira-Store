"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-surface-base px-6">
      <div className="w-full max-w-md border border-outline-muted bg-surface-base p-8 md:p-12">
        <div className="mb-8 text-center">
          <span className="font-display text-xs uppercase tracking-widest text-outline-default">
            Internal Access
          </span>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-brand mt-2">
            MODAIRA ADMIN
          </h1>
        </div>

        {errorMsg && (
          <div className="mb-6 border-l-2 border-deep-wine bg-surface-base p-4 text-xs text-deep-wine tracking-wide">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSignIn} className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <label className="font-body text-xs uppercase tracking-wider text-outline-default">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-b border-outline-default py-2 text-sm text-primary-charcoal outline-none focus:border-antique-bronze transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-body text-xs uppercase tracking-wider text-outline-default">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border-b border-outline-default py-2 text-sm text-primary-charcoal outline-none focus:border-antique-bronze transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 bg-primary-brand text-secondary-stone py-3 text-xs uppercase tracking-widest font-semibold hover:bg-primary-charcoal transition-colors disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
