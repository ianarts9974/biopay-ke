"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  LayoutDashboard,
  Loader2,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createBrowserSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabaseEnabled = isSupabaseConfigured();

  const handleDemoMode = async (slug = "kicks-nairobi") => {
    setDemoLoading(slug);
    setError(null);
    try {
      const res = await fetch("/api/demo/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      if (!res.ok) {
        setError("Could not start demo session.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error starting demo mode.");
    } finally {
      setDemoLoading(null);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!supabaseEnabled) {
      setError(
        "Supabase environment keys are not configured yet. Use 1-click Enter Demo Mode above to explore the full dashboard."
      );
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase client unavailable.");
      return;
    }

    setLoading(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      // Ensure any old demo cookie is cleared on real login
      await fetch("/api/demo/session", { method: "DELETE" });
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <Link href="/">
          <BrandLogo theme="dark" size="md" />
        </Link>
        <Link
          href="/signup"
          className="text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors"
        >
          Create shop &rarr;
        </Link>
      </div>

      <main className="max-w-md w-full mx-auto my-8 space-y-5">
        {/* 1-Click Demo Mode Panel */}
        <div className="rounded-2xl border border-[#27272A] bg-[#111113] p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
              <Sparkles className="w-3.5 h-3.5 text-[#00A859]" />
              Instant Walkthrough
            </span>
            <span className="font-mono text-[11px] text-[#71717A]">
              No password needed
            </span>
          </div>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            Explore the live Merchant Command Center with pre-seeded M-Pesa
            orders, stock toggles, and QR kit.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleDemoMode("kicks-nairobi")}
              disabled={demoLoading !== null}
              className="min-h-[46px] px-4 rounded-xl bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {demoLoading === "kicks-nairobi" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LayoutDashboard className="w-4 h-4" strokeWidth={1.75} />
              )}
              Enter Demo Mode
            </button>
            <button
              type="button"
              onClick={() => handleDemoMode("glow-ke")}
              disabled={demoLoading !== null}
              className="min-h-[46px] px-4 rounded-xl border border-[#27272A] bg-[#09090B] hover:border-[#52525B] text-[#FAFAFA] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {demoLoading === "glow-ke" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : null}
              Demo: Glow KE
            </button>
          </div>
        </div>

        {/* Standard Merchant Auth Card */}
        <div className="rounded-2xl border border-[#27272A] bg-[#111113] p-6 sm:p-7 space-y-5">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Merchant Sign In
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Sign in to manage your storefront and M-Pesa orders.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl border border-red-900/60 bg-red-950/40 text-red-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourbrand.co.ke"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-xl border border-[#3F3F46] bg-[#18181B] hover:bg-[#27272A] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-[#71717A]">
            New Kenyan seller?{" "}
            <Link
              href="/signup"
              className="text-white font-semibold hover:underline"
            >
              Set up your shop in 60s
            </Link>
          </p>
        </div>
      </main>

      <p className="text-center text-xs text-[#52525B]">
        BioPay KE • Direct Safaricom Lipa Na M-Pesa
      </p>
    </div>
  );
}
