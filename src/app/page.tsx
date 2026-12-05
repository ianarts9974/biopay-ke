import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Link2,
  MessageSquareCheck,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { DemoDashboardButton } from "@/components/DemoDashboardButton";
import { LandingPhoneSimulator } from "@/components/LandingPhoneSimulator";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="focus:outline-none">
            <BrandLogo theme="dark" size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[#A1A1AA]">
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How it works
            </a>
            <a href="#demos" className="hover:text-white transition-colors">
              Live shops
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-3.5 py-2 text-sm font-medium text-[#D4D4D8] hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-sm font-semibold transition-colors"
            >
              Create Shop
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="border-b border-[#27272A]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#27272A] bg-[#111113] text-xs font-medium text-[#D4D4D8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00A859]" />
                Built for Kenyan Instagram, TikTok & WhatsApp Sellers
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.06] text-[#FAFAFA]">
                Turn &ldquo;How Much?&rdquo; DMs into Instant M-Pesa Sales.
              </h1>

              <p className="text-base sm:text-lg text-[#A1A1AA] max-w-xl leading-relaxed">
                Drop one clean{" "}
                <span className="font-mono text-[#FAFAFA] text-[15px]">
                  biopay.co.ke/your-shop
                </span>{" "}
                link in your bio. Buyers pick an item, select their delivery
                zone, enter their Safaricom PIN on STK Push, and send you a
                verified WhatsApp receipt automatically.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#00A859] hover:bg-[#008F4C] text-white text-sm font-semibold transition-colors"
                >
                  Launch Your BioPay Store
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>
                <Link
                  href="/kicks-nairobi"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl border border-[#27272A] bg-[#111113] hover:border-[#3F3F46] text-[#FAFAFA] text-sm font-semibold transition-colors"
                >
                  Preview Live Storefront
                  <ArrowUpRight className="w-4 h-4 text-[#A1A1AA]" strokeWidth={1.75} />
                </Link>
              </div>

              {/* Grounded Fintech Trust Metrics */}
              <div className="pt-6 border-t border-[#27272A] grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <p className="font-mono text-lg sm:text-xl font-bold tabular-nums text-white">
                    &lt; 15s
                  </p>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Tap-to-STK Push checkout
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg sm:text-xl font-bold tabular-nums text-white">
                    0%
                  </p>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Transaction cut on your Till
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg sm:text-xl font-bold tabular-nums text-white">
                    60s
                  </p>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Shop setup to first link
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Phone Mockup */}
            <div className="lg:col-span-5">
              <LandingPhoneSimulator />
            </div>
          </div>
        </section>

        {/* Live Demo Strip */}
        <section id="demos" className="border-b border-[#27272A] bg-[#111113]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#71717A]">
                  Interactive Sandboxes
                </p>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
                  Test real storefronts &amp; the merchant command center
                </h2>
              </div>
              <p className="text-xs font-mono text-[#71717A]">
                Simulated Safaricom Daraja STK Push active
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/kicks-nairobi"
                className="group rounded-xl border border-[#27272A] bg-[#09090B] hover:border-[#52525B] p-5 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-white">
                        Kicks Nairobi
                      </span>
                      <CheckCircle2
                        className="w-4 h-4 text-[#00A859]"
                        strokeWidth={2}
                      />
                    </div>
                    <p className="font-mono text-xs text-[#71717A] mt-0.5">
                      /kicks-nairobi
                    </p>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#71717A] group-hover:text-white transition-colors"
                    strokeWidth={1.75}
                  />
                </div>
                <p className="text-sm text-[#A1A1AA]">
                  Sneakers &amp; heavyweight streetwear storefront. Jordan 4s, NB
                  9060, Essentials hoodies.
                </p>
              </Link>

              <Link
                href="/glow-ke"
                className="group rounded-xl border border-[#27272A] bg-[#09090B] hover:border-[#52525B] p-5 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-white">Glow KE</span>
                      <CheckCircle2
                        className="w-4 h-4 text-[#00A859]"
                        strokeWidth={2}
                      />
                    </div>
                    <p className="font-mono text-xs text-[#71717A] mt-0.5">
                      /glow-ke
                    </p>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#71717A] group-hover:text-white transition-colors"
                    strokeWidth={1.75}
                  />
                </div>
                <p className="text-sm text-[#A1A1AA]">
                  Dermatology skincare &amp; Dubai fragrance boutique. CeraVe,
                  Lattafa Yara, La Roche-Posay.
                </p>
              </Link>

              <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-5 flex flex-col justify-between gap-4">
                <div>
                  <span className="font-semibold text-white">
                    Merchant Command Center
                  </span>
                  <p className="font-mono text-xs text-[#71717A] mt-0.5">
                    /dashboard
                  </p>
                  <p className="text-sm text-[#A1A1AA] mt-3">
                    Manage paid M-Pesa orders, toggle stock, add drops, and
                    download your packaging QR code.
                  </p>
                </div>
                <DemoDashboardButton
                  label="Enter Demo Dashboard"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-xs font-semibold transition-colors cursor-pointer"
                />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-b border-[#27272A]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-2xl mb-12">
              <p className="font-mono text-xs uppercase tracking-wider text-[#71717A]">
                Zero DM Friction
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-2">
                Built for how Nairobi actually buys on social media.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  icon: Link2,
                  title: "1. One Link in Your Bio",
                  desc: "Replace messy Google Forms and unanswered price DMs with a crisp, fast catalog on your own slug.",
                },
                {
                  icon: Smartphone,
                  title: "2. Slide-Up STK Push",
                  desc: "Buyers enter their delivery zone and 07XX/01XX number. Their phone buzzes with the M-Pesa PIN prompt.",
                },
                {
                  icon: MessageSquareCheck,
                  title: "3. Structured WhatsApp Receipt",
                  desc: "Once paid, buyers tap once to send you a pre-filled WhatsApp message with order code and M-Pesa ref.",
                },
                {
                  icon: QrCode,
                  title: "4. Print QR for Parcels",
                  desc: "Generate a print-ready QR card from your dashboard for rider bags, market pop-ups, and IG Stories.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#27272A] bg-[#111113] p-5 space-y-3"
                >
                  <div className="w-9 h-9 rounded-lg border border-[#27272A] bg-[#09090B] flex items-center justify-center">
                    <item.icon
                      className="w-4 h-4 text-[#FAFAFA]"
                      strokeWidth={1.75}
                    />
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Simple Pricing Section */}
        <section id="pricing" className="border-b border-[#27272A]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
            <div className="max-w-xl mb-12">
              <p className="font-mono text-xs uppercase tracking-wider text-[#71717A]">
                Transparent Pricing
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-2">
                Flat monthly KES. Zero cuts per M-Pesa sale.
              </h2>
              <p className="text-sm text-[#A1A1AA] mt-2">
                Money settles directly to your Safaricom Buy Goods Till or
                Paybill.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
              {/* Starter */}
              <div className="rounded-2xl border border-[#27272A] bg-[#111113] p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Starter</h3>
                    <span className="font-mono text-xs text-[#A1A1AA] border border-[#27272A] px-2.5 py-1 rounded-md">
                      Solo Hustle
                    </span>
                  </div>
                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-bold tabular-nums text-white">
                      KES 2,000
                    </span>
                    <span className="text-sm text-[#71717A]">/ month</span>
                  </div>
                  <p className="text-sm text-[#A1A1AA] mt-2">
                    Everything you need to start selling directly from your IG
                    or TikTok bio.
                  </p>

                  <ul className="mt-6 space-y-3 text-sm text-[#D4D4D8]">
                    {[
                      "Custom biopay.co.ke/{your-shop} storefront",
                      "Up to 25 active products with stock tracking",
                      "Direct M-Pesa STK Push to your Till or Paybill",
                      "Pre-filled WhatsApp order & receipt confirmation",
                      "Kenya delivery zone selector (CBD, Kilimani, Upcountry)",
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#A1A1AA] shrink-0 mt-0.5"
                          strokeWidth={2}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/signup"
                  className="mt-8 inline-flex items-center justify-center min-h-[48px] rounded-xl border border-[#27272A] bg-[#09090B] hover:border-[#52525B] text-white text-sm font-semibold transition-colors"
                >
                  Start with Starter
                </Link>
              </div>

              {/* Pro */}
              <div className="rounded-2xl border border-[#52525B] bg-[#111113] p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Pro</h3>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#FAFAFA] bg-[#27272A] px-2.5 py-1 rounded-md">
                      <ShieldCheck
                        className="w-3.5 h-3.5 text-[#00A859]"
                        strokeWidth={2}
                      />
                      Verified Badge
                    </span>
                  </div>
                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-bold tabular-nums text-white">
                      KES 3,500
                    </span>
                    <span className="text-sm text-[#71717A]">/ month</span>
                  </div>
                  <p className="text-sm text-[#A1A1AA] mt-2">
                    For high-volume Nairobi boutiques running daily TikTok Live
                    and IG story drops.
                  </p>

                  <ul className="mt-6 space-y-3 text-sm text-[#D4D4D8]">
                    {[
                      "Unlimited products & category collections",
                      "Verified Seller badge on your storefront header",
                      "Real-time Merchant Dashboard & CSV order exports",
                      "Printable QR code kit for packaging & pop-ups",
                      "Priority Daraja STK callback monitoring",
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#FAFAFA] shrink-0 mt-0.5"
                          strokeWidth={2}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/signup"
                  className="mt-8 inline-flex items-center justify-center min-h-[48px] rounded-xl bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-sm font-semibold transition-colors"
                >
                  Launch Pro Store
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#09090B] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo theme="dark" size="sm" />
            <span className="text-xs text-[#71717A]">
              Nairobi, Kenya • Built for social commerce
            </span>
          </div>
          <div className="flex items-center gap-5 text-xs text-[#71717A]">
            <Link href="/kicks-nairobi" className="hover:text-white">
              /kicks-nairobi
            </Link>
            <Link href="/glow-ke" className="hover:text-white">
              /glow-ke
            </Link>
            <Link href="/login" className="hover:text-white">
              Merchant Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
