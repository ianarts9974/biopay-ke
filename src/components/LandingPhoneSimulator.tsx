"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { formatKES } from "@/lib/demo-data";

interface SimProduct {
  id: string;
  name: string;
  subtitle: string;
  priceKes: number;
  image: string;
}

const SIM_PRODUCTS: SimProduct[] = [
  {
    id: "j4",
    name: "Jordan 4 Military Black",
    subtitle: "EU 40–45 • Boxed",
    priceKes: 4500,
    image:
      "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "nb",
    name: "New Balance 9060 Sea Salt",
    subtitle: "EU 38–44 • Suede",
    priceKes: 5200,
    image:
      "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "eh",
    name: "Essentials Heavy Hoodie",
    subtitle: "480gsm • Charcoal",
    priceKes: 3200,
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80",
  },
];

type SimStep = "browse" | "stk_prompt" | "paid";

export function LandingPhoneSimulator() {
  const [selected, setSelected] = useState<SimProduct>(SIM_PRODUCTS[0]);
  const [step, setStep] = useState<SimStep>("browse");
  const [receiptCode, setReceiptCode] = useState("SL48K92P1X");

  useEffect(() => {
    if (step !== "stk_prompt") return;
    const timer = setTimeout(() => {
      const codes = ["SL48K92P1X", "SL49M10R8Q", "SL50T74V3W"];
      setReceiptCode(codes[Math.floor(Math.random() * codes.length)]);
      setStep("paid");
    }, 2600);
    return () => clearTimeout(timer);
  }, [step]);

  const handlePayClick = (product: SimProduct) => {
    setSelected(product);
    setStep("stk_prompt");
  };

  const reset = () => {
    setStep("browse");
  };

  return (
    <div className="w-full max-w-[360px] mx-auto lg:ml-auto">
      {/* Device Bezel */}
      <div className="rounded-[34px] border border-[#27272A] bg-[#111113] p-2.5 shadow-2xl">
        <div className="rounded-[26px] border border-[#27272A] bg-[#FAFAFA] text-[#09090B] overflow-hidden relative min-h-[540px] flex flex-col">
          {/* Status Bar */}
          <div className="px-5 pt-3 pb-2 flex items-center justify-between text-[11px] font-mono text-[#52525B] border-b border-[#E4E4E7] bg-white">
            <span>biopay.co.ke/kicks-nairobi</span>
            <span className="inline-flex items-center gap-1 text-[#00A859] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              Verified
            </span>
          </div>

          {/* Storefront Header inside phone */}
          <div className="px-4 py-3 bg-white border-b border-[#E4E4E7] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5]">
                <img
                  src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=200&q=80"
                  alt="Kicks Nairobi"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-bold tracking-tight text-[#09090B]">
                    Kicks Nairobi
                  </span>
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-[#00A859]"
                    strokeWidth={2}
                  />
                </div>
                <p className="text-[11px] text-[#71717A] font-mono">
                  Till 5428910 • CBD & Westlands
                </p>
              </div>
            </div>
            {step !== "browse" && (
              <button
                type="button"
                onClick={reset}
                className="text-[11px] font-medium text-[#52525B] hover:text-[#09090B] inline-flex items-center gap-1 px-2 py-1 rounded border border-[#E4E4E7]"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
                Reset
              </button>
            )}
          </div>

          {/* Interactive Body */}
          <div className="p-4 flex-1 flex flex-col justify-between bg-[#FAFAFA]">
            {step === "browse" && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Tap an item to test STK Push
                  </span>
                  <span className="text-[11px] font-mono text-[#71717A]">
                    3 drops
                  </span>
                </div>

                {SIM_PRODUCTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePayClick(item)}
                    className="w-full text-left bg-white border border-[#E4E4E7] hover:border-[#09090B] rounded-xl p-2.5 flex items-center gap-3 transition-colors group"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover bg-[#F4F4F5] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#09090B] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#71717A] mt-0.5">
                        {item.subtitle}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="font-mono text-xs font-bold tabular-nums text-[#09090B]">
                          {formatKES(item.priceKes)}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#00A859] group-hover:translate-x-0.5 transition-transform">
                          Pay M-Pesa
                          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
                        </span>
                      </div>
                    </div>
                  </button>
                ))}

                <div className="pt-2 border-t border-[#E4E4E7] flex items-center justify-between text-[11px] text-[#71717A]">
                  <span>Delivery: Nairobi CBD / Pick-up Mtaani</span>
                  <span className="font-mono text-[#09090B]">0712 *** 678</span>
                </div>
              </div>
            )}

            {step === "stk_prompt" && (
              <div className="my-auto space-y-4">
                {/* Simulated Safaricom SIM Toolkit STK Overlay */}
                <div className="rounded-2xl bg-[#111113] text-[#FAFAFA] border border-[#27272A] p-4 shadow-xl">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#27272A]">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA]">
                      M-PESA STK PUSH
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#00A859]">
                      <span className="w-2 h-2 rounded-full bg-[#00A859] animate-ping" />
                      Live Prompt
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#E4E4E7]">
                    Do you want to pay{" "}
                    <span className="font-mono font-bold text-white tabular-nums">
                      {formatKES(selected.priceKes)}
                    </span>{" "}
                    to <span className="font-semibold text-white">Kicks Nairobi</span>{" "}
                    (Till <span className="font-mono">5428910</span>)?
                  </p>
                  <div className="mt-3 rounded-lg bg-[#09090B] border border-[#27272A] px-3 py-2.5 flex items-center justify-between">
                    <span className="text-xs text-[#71717A] font-mono">
                      Enter M-Pesa PIN:
                    </span>
                    <span className="font-mono tracking-[0.35em] text-sm text-white">
                      ••••
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-[#A1A1AA]">
                    <Smartphone className="w-3.5 h-3.5 text-[#00A859]" />
                    <span>Confirming Safaricom callback...</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep("paid")}
                  className="w-full min-h-[44px] rounded-xl bg-[#00A859] hover:bg-[#008F4C] text-white text-xs font-semibold transition-colors"
                >
                  Confirm PIN Now
                </button>
              </div>
            )}

            {step === "paid" && (
              <div className="my-auto space-y-3">
                <div className="rounded-2xl bg-white border border-[#E4E4E7] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#00A859]/10 text-[#00A859] text-[11px] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                      Paid via M-Pesa
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#09090B]">
                      BP-4829
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-[#71717A]">M-Pesa Receipt Code</p>
                    <p className="font-mono text-lg font-bold tracking-wide text-[#09090B]">
                      {receiptCode}
                    </p>
                  </div>

                  <div className="border-t border-[#E4E4E7] pt-2.5 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#71717A]">Item</span>
                      <span className="font-medium text-[#09090B] truncate max-w-[170px]">
                        {selected.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#71717A]">Amount</span>
                      <span className="font-mono font-bold tabular-nums text-[#09090B]">
                        {formatKES(selected.priceKes)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#71717A]">Pickup / Delivery</span>
                      <span className="text-[#09090B]">CBD - Pick-up Mtaani</span>
                    </div>
                  </div>
                </div>

                {/* WhatsApp Pre-filled Receipt Preview */}
                <div className="rounded-xl bg-[#09090B] text-[#FAFAFA] p-3 text-[11px] space-y-2">
                  <div className="flex items-center gap-1.5 text-[#A1A1AA] font-medium">
                    <MessageCircle className="w-3.5 h-3.5 text-[#00A859]" />
                    Pre-filled WhatsApp Confirmation
                  </div>
                  <p className="font-mono text-[10px] text-[#D4D4D8] leading-relaxed">
                    &ldquo;Hi Kicks Nairobi, paid {formatKES(selected.priceKes)} for{" "}
                    {selected.name}. Receipt: {receiptCode}.&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={reset}
                  className="w-full min-h-[44px] rounded-xl border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#09090B] text-xs font-semibold transition-colors"
                >
                  Try Another Item
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
