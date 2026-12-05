"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  MailCheck,
  RefreshCw,
  Store,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { isValidKenyanPhone, normalizeKenyanPhone } from "@/lib/daraja";
import { createBrowserSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const CATEGORIES = [
  "Sneakers & Streetwear",
  "Skincare & Fragrance",
  "Thrift & Vintage",
  "Electronics & Gadgets",
  "Food & Bakery",
  "General",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
}

function generateDemoOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function SignupClient({
  initialStep = 1,
}: {
  initialStep?: 1 | 2;
}) {
  const router = useRouter();
  const supabaseEnabled = isSupabaseConfigured();

  const [step, setStep] = useState<1 | "otp" | 2>(initialStep);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // OTP state
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [demoOtpCode, setDemoOtpCode] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Step 2: Shop onboarding
  const [shopName, setShopName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [tagline, setTagline] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [mpesaType, setMpesaType] = useState<"till" | "paybill">("till");
  const [mpesaShortcode, setMpesaShortcode] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleAccountStep = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (supabaseEnabled) {
      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        setLoading(true);
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        setLoading(false);

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        // If Supabase issued an active session immediately (email confirm off), go straight to Shop Setup
        if (data.session) {
          setStep(2);
          return;
        }

        // Otherwise require 6-digit OTP verification sent to email
        setOtpDigits(["", "", "", "", "", ""]);
        setResendCooldown(30);
        setStep("otp");
        return;
      }
    }

    // Demo mode OTP simulation so local testing exercises full OTP verification
    const code = generateDemoOtp();
    setDemoOtpCode(code);
    setOtpDigits(["", "", "", "", "", ""]);
    setResendCooldown(30);
    setStep("otp");
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }

    // Handle multi-digit paste inside a single box
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((char, idx) => {
        next[idx] = char;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(5, pasted.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (error) setError(null);

    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const token = otpDigits.join("");
    if (token.length !== 6) {
      setError("Enter the 6-digit verification code sent to your email.");
      return;
    }

    if (supabaseEnabled) {
      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        setLoading(true);
        const { data, error: verifyError } = await supabase.auth.verifyOtp({
          email: email.trim(),
          token,
          type: "signup",
        });
        setLoading(false);

        if (verifyError) {
          setError(verifyError.message || "Invalid or expired OTP code.");
          return;
        }

        if (!data.session) {
          setError("Verification succeeded, please sign in to continue.");
          return;
        }

        setStep(2);
        return;
      }
    }

    // Demo mode check
    if (token !== demoOtpCode) {
      setError("Invalid demo OTP code. Check the 6-digit sandbox code above.");
      return;
    }

    setStep(2);
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return;
    setError(null);
    setInfoMsg(null);
    setResending(true);

    try {
      if (supabaseEnabled) {
        const supabase = createBrowserSupabaseClient();
        if (supabase) {
          const { error: resendError } = await supabase.auth.resend({
            type: "signup",
            email: email.trim(),
          });
          if (resendError) {
            setError(resendError.message);
            return;
          }
          setResendCooldown(30);
          setInfoMsg(`A fresh 6-digit code was sent to ${email.trim()}.`);
          return;
        }
      }

      const nextCode = generateDemoOtp();
      setDemoOtpCode(nextCode);
      setResendCooldown(30);
      setInfoMsg("Generated a fresh 6-digit sandbox OTP code.");
    } finally {
      setResending(false);
    }
  };

  const handleShopNameChange = (value: string) => {
    setShopName(value);
    if (!slugEdited) {
      setSlug(slugify(value));
    }
  };

  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (shopName.trim().length < 2) {
      setError("Enter your business or IG page name.");
      return;
    }

    const cleanSlug = slugify(slug);
    if (!/^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/.test(cleanSlug)) {
      setError("Shop link must be 3–50 lowercase letters, numbers, or hyphens.");
      return;
    }

    if (!isValidKenyanPhone(whatsappNumber)) {
      setError("Enter a valid Kenyan WhatsApp number (e.g. 0712 345 678).");
      return;
    }

    if (!/^\d{5,8}$/.test(mpesaShortcode.trim())) {
      setError("Enter a valid 5–8 digit M-Pesa Till or Paybill number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/dashboard/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: shopName.trim(),
          slug: cleanSlug,
          tagline:
            tagline.trim() ||
            `${shopName.trim()} — Order online & pay via M-Pesa.`,
          category,
          whatsapp_number: normalizeKenyanPhone(whatsappNumber),
          mpesa_shortcode: mpesaShortcode.trim(),
          mpesa_type: mpesaType,
          instagram_handle: instagramHandle.trim() || null,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not create shop.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while setting up your shop.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex flex-col justify-between px-4 py-8">
      <div className="max-w-lg w-full mx-auto flex items-center justify-between">
        <Link href="/">
          <BrandLogo theme="dark" size="md" />
        </Link>
        <Link
          href="/login"
          className="text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors"
        >
          Already have a shop? Sign in
        </Link>
      </div>

      <main className="max-w-lg w-full mx-auto my-8">
        <div className="rounded-2xl border border-[#27272A] bg-[#111113] p-6 sm:p-8 space-y-6">
          {/* Progress indicator */}
          <div className="flex items-center justify-between pb-4 border-b border-[#27272A]">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-mono">
              <span
                className={`px-2 py-0.5 rounded ${
                  step === 1
                    ? "bg-[#FAFAFA] text-[#09090B] font-bold"
                    : "bg-[#27272A] text-[#A1A1AA]"
                }`}
              >
                01 Account
              </span>
              <span className="text-[#52525B]">/</span>
              <span
                className={`px-2 py-0.5 rounded ${
                  step === "otp"
                    ? "bg-[#FAFAFA] text-[#09090B] font-bold"
                    : "bg-[#27272A] text-[#A1A1AA]"
                }`}
              >
                02 Verify OTP
              </span>
              <span className="text-[#52525B]">/</span>
              <span
                className={`px-2 py-0.5 rounded ${
                  step === 2
                    ? "bg-[#FAFAFA] text-[#09090B] font-bold"
                    : "bg-[#27272A] text-[#A1A1AA]"
                }`}
              >
                03 Shop &amp; Till
              </span>
            </div>
            <span className="text-xs text-[#71717A] hidden sm:inline">
              ~60s setup
            </span>
          </div>

          {error && (
            <div className="p-3 rounded-xl border border-red-900/60 bg-red-950/40 text-red-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-3 rounded-xl border border-[#27272A] bg-[#09090B] text-[#D4D4D8] text-xs flex items-start gap-2">
              <MailCheck className="w-4 h-4 text-[#00A859] shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* STEP 1: EMAIL & PASSWORD */}
          {step === 1 && (
            <form onSubmit={handleAccountStep} className="space-y-4">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                  Create your seller account
                </h1>
                <p className="text-sm text-[#A1A1AA] mt-1">
                  We&apos;ll send a 6-digit OTP code to verify your email
                  before claiming your BioPay link.
                </p>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="founder@kicksnairobi.co.ke"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A]"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending verification code...
                  </>
                ) : (
                  <>
                    Send OTP Verification Code
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP OTP: 6-DIGIT EMAIL VERIFICATION */}
          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-white">
                    Verify your email
                  </h1>
                  <p className="text-sm text-[#A1A1AA] mt-1">
                    Enter the 6-digit code sent to{" "}
                    <span className="font-mono text-white text-xs">
                      {email.trim()}
                    </span>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setInfoMsg(null);
                    setStep(1);
                  }}
                  className="text-xs text-[#71717A] hover:text-white inline-flex items-center gap-1 shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Edit email
                </button>
              </div>

              {!supabaseEnabled && demoOtpCode && (
                <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-3.5 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#71717A]">
                      Demo Mode OTP Code
                    </p>
                    <p className="text-xs text-[#A1A1AA]">
                      Supabase keys not set — use this code to test:
                    </p>
                  </div>
                  <span className="font-mono text-lg font-bold tracking-widest text-[#00A859] bg-[#00A859]/10 px-3 py-1 rounded-lg border border-[#00A859]/30">
                    {demoOtpCode}
                  </span>
                </div>
              )}

              {/* 6-digit OTP Boxes */}
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-2">
                  6-Digit Verification Code
                </label>
                <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={idx === 0 ? "one-time-code" : "off"}
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`OTP digit ${idx + 1}`}
                      className="w-full h-12 sm:h-14 text-center font-mono text-lg sm:text-xl font-bold rounded-xl border border-[#27272A] bg-[#09090B] text-white focus:outline-none focus:border-[#FAFAFA] transition-colors"
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otpDigits.join("").length < 6}
                className="w-full min-h-[48px] rounded-xl bg-[#FAFAFA] hover:bg-[#E4E4E7] disabled:opacity-60 text-[#09090B] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying code...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    Verify &amp; Continue
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-[#71717A]">
                  Didn&apos;t receive the code?
                </span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || resending}
                  className="inline-flex items-center gap-1.5 font-semibold text-white disabled:text-[#52525B] hover:underline cursor-pointer disabled:cursor-not-allowed"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`}
                  />
                  {resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: SHOP & TILL SETUP */}
          {step === 2 && (
            <form onSubmit={handleCreateShop} className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-white">
                    Claim your bio link &amp; Till
                  </h1>
                  <p className="text-sm text-[#A1A1AA] mt-1">
                    Buyers will pay directly to this M-Pesa shortcode.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-[#71717A] hover:text-white inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="shop-name"
                    className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                  >
                    Shop Name
                  </label>
                  <input
                    id="shop-name"
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => handleShopNameChange(e.target.value)}
                    placeholder="e.g. Thrift Westlands"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="shop-category"
                    className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="shop-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="shop-slug"
                  className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                >
                  Your BioPay Link
                </label>
                <div className="flex items-center rounded-xl border border-[#27272A] bg-[#09090B] overflow-hidden focus-within:border-[#71717A]">
                  <span className="px-3 text-xs font-mono text-[#71717A] border-r border-[#27272A] bg-[#111113] min-h-[48px] flex items-center">
                    biopay.co.ke/
                  </span>
                  <input
                    id="shop-slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="thrift-westlands"
                    className="flex-1 min-h-[48px] px-3 bg-transparent font-mono text-sm text-white placeholder:text-[#52525B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="whatsapp-number"
                    className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                  >
                    WhatsApp Number (Orders)
                  </label>
                  <input
                    id="whatsapp-number"
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="0712 345 678"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] font-mono text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ig-handle"
                    className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                  >
                    Instagram Handle{" "}
                    <span className="font-normal text-[#71717A]">(Opt.)</span>
                  </label>
                  <input
                    id="ig-handle"
                    type="text"
                    value={instagramHandle}
                    onChange={(e) => setInstagramHandle(e.target.value)}
                    placeholder="@thrift.westlands"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label
                    htmlFor="mpesa-type"
                    className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                  >
                    M-Pesa Type
                  </label>
                  <select
                    id="mpesa-type"
                    value={mpesaType}
                    onChange={(e) =>
                      setMpesaType(e.target.value as "till" | "paybill")
                    }
                    className="w-full min-h-[48px] px-3 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                  >
                    <option value="till">Till</option>
                    <option value="paybill">Paybill</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label
                    htmlFor="mpesa-shortcode"
                    className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                  >
                    Till / Paybill Number
                  </label>
                  <input
                    id="mpesa-shortcode"
                    type="text"
                    inputMode="numeric"
                    required
                    value={mpesaShortcode}
                    onChange={(e) => setMpesaShortcode(e.target.value)}
                    placeholder="e.g. 5428910"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] font-mono text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="shop-tagline"
                  className="block text-xs font-semibold text-[#D4D4D8] mb-1.5"
                >
                  Short Store Bio
                </label>
                <input
                  id="shop-tagline"
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Same-day Nairobi CBD & Westlands delivery."
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#71717A]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[50px] rounded-xl bg-[#00A859] hover:bg-[#008F4C] text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Launching storefront...
                  </>
                ) : (
                  <>
                    <Store className="w-4 h-4" />
                    Launch My Storefront
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </main>

      <p className="text-center text-xs text-[#52525B]">
        BioPay KE • Kenyan Social Commerce Infrastructure
      </p>
    </div>
  );
}
