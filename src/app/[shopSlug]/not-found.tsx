import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function ShopNotFound() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md w-full bg-white border border-[#E4E4E7] rounded-2xl p-8 space-y-5">
        <div className="flex justify-center">
          <BrandLogo theme="light" size="md" />
        </div>
        <div className="w-12 h-12 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mx-auto">
          <Store className="w-5 h-5 text-[#52525B]" strokeWidth={1.75} />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold tracking-tight">Shop not found</h1>
          <p className="text-sm text-[#71717A]">
            This BioPay link doesn&apos;t belong to an active storefront yet.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <Link
            href="/kicks-nairobi"
            className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#09090B] text-white text-xs font-semibold hover:bg-[#27272A] transition-colors"
          >
            Visit /kicks-nairobi
          </Link>
          <Link
            href="/"
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white text-[#09090B] text-xs font-semibold hover:bg-[#F4F4F5] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
