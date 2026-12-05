"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { isValidKenyanPhone, normalizeKenyanPhone } from "@/lib/daraja";
import {
  buildWhatsappReceiptUrl,
  DELIVERY_ZONES,
  formatKES,
  maskKenyanPhone,
} from "@/lib/demo-data";
import type { Product, Shop } from "@/types/database";

interface CheckoutSheetProps {
  shop: Shop;
  product: Product | null;
  onClose: () => void;
  onOrderPaid?: (productId: string, quantity: number) => void;
}

type CheckoutState = "form" | "submitting" | "waiting_pin" | "paid" | "failed";

interface PaidOrderResult {
  id: string;
  order_code: string;
  amount_kes: number;
  mpesa_receipt: string;
  customer_name: string;
  delivery_zone: string;
  delivery_notes: string | null;
}

export function CheckoutSheet({
  shop,
  product,
  onClose,
  onOrderPaid,
}: CheckoutSheetProps) {
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<string>(DELIVERY_ZONES[0]);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [state, setState] = useState<CheckoutState>("form");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [maskedPhone, setMaskedPhone] = useState("");
  const [paidResult, setPaidResult] = useState<PaidOrderResult | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  // Close on Escape
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && state !== "submitting") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, state, onClose]);

  // Poll /api/orders/[id]/status every 2s during waiting_pin
  useEffect(() => {
    if (state !== "waiting_pin" || !orderId || !product) return;

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 45; // 90 seconds max

    const poll = async () => {
      if (cancelled) return;
      attempts += 1;
      try {
        const res = await fetch(`/api/orders/${orderId}/status`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          id: string;
          order_code: string;
          amount_kes: number;
          status: "pending" | "paid" | "failed";
          mpesa_receipt: string | null;
          customer_name: string;
          delivery_zone: string;
          delivery_notes: string | null;
        };

        if (cancelled) return;

        if (data.status === "paid") {
          setPaidResult({
            id: data.id,
            order_code: data.order_code,
            amount_kes: data.amount_kes,
            mpesa_receipt: data.mpesa_receipt || "SL48DEMO99",
            customer_name: data.customer_name,
            delivery_zone: data.delivery_zone,
            delivery_notes: data.delivery_notes,
          });
          setState("paid");
          onOrderPaid?.(product.id, quantity);
          return;
        }

        if (data.status === "failed") {
          setErrorMsg("M-Pesa transaction was cancelled or timed out.");
          setState("failed");
          return;
        }

        if (attempts >= maxAttempts) {
          setErrorMsg(
            "Timed out waiting for M-Pesa PIN confirmation. You can retry safely."
          );
          setState("failed");
        }
      } catch {
        // Keep polling on transient network blip
      }
    };

    const interval = setInterval(poll, 2000);
    // Run an immediate check at 1.8s as well
    const quickTimer = setTimeout(poll, 1800);

    return () => {
      cancelled = true;
      clearInterval(interval);
      clearTimeout(quickTimer);
    };
  }, [state, orderId, product, quantity, onOrderPaid]);

  if (!product) return null;

  const maxQty = Math.max(1, product.stock_count);
  const totalKes = product.price_kes * quantity;

  const handlePhoneChange = (value: string) => {
    // Allow user-friendly typing of 07XX / 01XX / +254 / spaces
    const cleaned = value.replace(/[^\d+\s-]/g, "");
    setCustomerPhone(cleaned);
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      setErrorMsg("Please enter your full name for delivery.");
      return;
    }

    if (!isValidKenyanPhone(customerPhone)) {
      setErrorMsg(
        "Enter a valid Kenyan M-Pesa number (e.g. 0712 345 678 or 0110 123 456)."
      );
      return;
    }

    const normalizedPhone = normalizeKenyanPhone(customerPhone);
    setMaskedPhone(maskKenyanPhone(normalizedPhone));
    setState("submitting");

    try {
      const res = await fetch("/api/mpesa/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopId: shop.id,
          productId: product.id,
          quantity,
          customerName: customerName.trim(),
          customerPhone: normalizedPhone,
          deliveryZone,
          deliveryNotes: deliveryNotes.trim(),
        }),
      });

      const data = (await res.json()) as {
        orderId?: string;
        orderCode?: string;
        error?: string;
      };

      if (!res.ok || !data.orderId) {
        setErrorMsg(data.error || "Could not send STK Push. Please retry.");
        setState("failed");
        return;
      }

      setOrderId(data.orderId);
      setOrderCode(data.orderCode || null);
      setState("waiting_pin");
    } catch {
      setErrorMsg("Network error reaching M-Pesa gateway. Please retry.");
      setState("failed");
    }
  };

  const handleCopyReceipt = async () => {
    if (!paidResult) return;
    const text = `Order ${paidResult.order_code} | M-Pesa ${paidResult.mpesa_receipt} | ${product.name} x${quantity} | ${formatKES(paidResult.amount_kes)}`;
    await navigator.clipboard.writeText(text);
    setCopiedReceipt(true);
    setTimeout(() => setCopiedReceipt(false), 2000);
  };

  const whatsappUrl = paidResult
    ? buildWhatsappReceiptUrl({
        shopWhatsapp: shop.whatsapp_number,
        shopName: shop.name,
        orderCode: paidResult.order_code,
        mpesaReceipt: paidResult.mpesa_receipt,
        productName: product.name,
        quantity,
        amountKes: paidResult.amount_kes,
        customerName: paidResult.customer_name,
        deliveryZone: paidResult.delivery_zone,
        deliveryNotes: paidResult.delivery_notes,
      })
    : "#";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Checkout ${product.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && state !== "submitting") {
          onClose();
        }
      }}
    >
      <div className="w-full sm:max-w-[460px] bg-white text-[#09090B] rounded-t-2xl sm:rounded-2xl border border-[#E4E4E7] shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden animate-sheet-up">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <span className="w-10 h-1 rounded-full bg-[#D4D4D8]" />
        </div>

        {/* Sheet Header */}
        <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#71717A]">
              {shop.name} • {shop.mpesa_type === "till" ? "Till" : "Paybill"}{" "}
              {shop.mpesa_shortcode}
            </p>
            <h3 className="text-base font-bold tracking-tight text-[#09090B]">
              {state === "paid"
                ? "Payment Confirmed"
                : state === "waiting_pin"
                ? "Confirm on Your Phone"
                : "Instant M-Pesa Checkout"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#52525B] hover:text-[#09090B] hover:bg-[#F4F4F5] transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {/* Item summary */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7]">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-16 h-16 rounded-lg object-cover bg-[#F4F4F5] border border-[#E4E4E7] shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#09090B] truncate">
                {product.name}
              </p>
              <p className="font-mono text-xs text-[#52525B] tabular-nums mt-0.5">
                {formatKES(product.price_kes)} each
              </p>
            </div>
            {(state === "form" || state === "failed") && (
              <div className="flex items-center border border-[#E4E4E7] bg-white rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#09090B] disabled:opacity-35 hover:bg-[#F4F4F5] transition-colors"
                >
                  <Minus className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  disabled={quantity >= maxQty}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#09090B] disabled:opacity-35 hover:bg-[#F4F4F5] transition-colors"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>

          {/* STATE: FORM or SUBMITTING */}
          {(state === "form" || state === "submitting") && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="buyer-name"
                  className="block text-xs font-semibold text-[#09090B] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="buyer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Brian Kamau"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#E4E4E7] bg-white text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#09090B] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="delivery-zone"
                  className="block text-xs font-semibold text-[#09090B] mb-1.5"
                >
                  Delivery Zone
                </label>
                <select
                  id="delivery-zone"
                  value={deliveryZone}
                  onChange={(e) => setDeliveryZone(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#E4E4E7] bg-white text-sm text-[#09090B] focus:outline-none focus:border-[#09090B] transition-colors"
                >
                  {DELIVERY_ZONES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="delivery-notes"
                  className="block text-xs font-semibold text-[#09090B] mb-1.5"
                >
                  Size / Estate / Delivery Note{" "}
                  <span className="font-normal text-[#71717A]">(Optional)</span>
                </label>
                <input
                  id="delivery-notes"
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="e.g. Size EU 43, drop at Kilimani gate"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#E4E4E7] bg-white text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#09090B] transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="mpesa-phone"
                    className="block text-xs font-semibold text-[#09090B]"
                  >
                    Safaricom M-Pesa Number
                  </label>
                  <span className="font-mono text-[11px] text-[#71717A]">
                    07XX / 01XX / 2547XX
                  </span>
                </div>
                <input
                  id="mpesa-phone"
                  type="tel"
                  inputMode="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="0712 345 678"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#E4E4E7] bg-white font-mono text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#09090B] transition-colors"
                />
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={state === "submitting"}
                  className="w-full min-h-[52px] rounded-xl bg-[#00A859] hover:bg-[#008F4C] disabled:opacity-70 text-white text-sm font-bold tracking-tight transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {state === "submitting" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending STK Push...</span>
                    </>
                  ) : (
                    <span>
                      Pay{" "}
                      <span className="font-mono tabular-nums">
                        {formatKES(totalKes)}
                      </span>{" "}
                      via M-Pesa
                    </span>
                  )}
                </button>
                <p className="mt-2.5 text-center text-[11px] text-[#71717A] flex items-center justify-center gap-1.5">
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-[#00A859]"
                    strokeWidth={2}
                  />
                  Direct Safaricom Lipa Na M-Pesa prompt to your phone
                </p>
              </div>
            </form>
          )}

          {/* STATE: WAITING FOR PIN */}
          {state === "waiting_pin" && (
            <div className="py-5 text-center space-y-5">
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                <span className="absolute inset-0 rounded-full border-2 border-[#00A859]/30 animate-pulse-ring" />
                <div className="w-12 h-12 rounded-full bg-[#00A859]/10 border border-[#00A859]/30 flex items-center justify-center">
                  <Smartphone
                    className="w-6 h-6 text-[#00A859]"
                    strokeWidth={1.75}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-base font-bold text-[#09090B]">
                  Check your phone ({maskedPhone})
                </p>
                <p className="text-sm text-[#52525B] max-w-xs mx-auto leading-relaxed">
                  Enter your M-Pesa PIN on the Safaricom pop-up to pay{" "}
                  <span className="font-mono font-semibold text-[#09090B] tabular-nums">
                    {formatKES(totalKes)}
                  </span>
                  .
                </p>
              </div>

              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 flex items-center justify-between text-xs">
                <span className="text-[#71717A]">Order Reference</span>
                <span className="font-mono font-bold text-[#09090B]">
                  {orderCode || "BP-PENDING"}
                </span>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-[#71717A]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00A859]" />
                <span>Waiting for Safaricom confirmation...</span>
              </div>
            </div>
          )}

          {/* STATE: PAID RECEIPT */}
          {state === "paid" && paidResult && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00A859]/10 text-[#00A859] text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                    Paid
                  </span>
                  <span className="font-mono text-xs font-bold text-[#09090B]">
                    {paidResult.order_code}
                  </span>
                </div>

                <div className="flex items-end justify-between pt-1">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#71717A] font-medium">
                      M-Pesa Receipt Code
                    </p>
                    <p className="font-mono text-xl font-bold tracking-wide text-[#09090B] mt-0.5">
                      {paidResult.mpesa_receipt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyReceipt}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#09090B] transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {copiedReceipt ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="border-t border-[#E4E4E7] pt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#71717A]">Item</span>
                    <span className="font-medium text-[#09090B] text-right">
                      {product.name} × {quantity}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#71717A]">Total Paid</span>
                    <span className="font-mono font-bold tabular-nums text-[#09090B]">
                      {formatKES(paidResult.amount_kes)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#71717A]">Delivery Zone</span>
                    <span className="text-[#09090B] text-right">
                      {paidResult.delivery_zone}
                    </span>
                  </div>
                  {paidResult.delivery_notes && (
                    <div className="flex justify-between gap-4">
                      <span className="text-[#71717A]">Notes</span>
                      <span className="text-[#09090B] text-right">
                        {paidResult.delivery_notes}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[52px] rounded-xl bg-[#00A859] hover:bg-[#008F4C] text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={2} />
                Send Receipt to Seller on WhatsApp
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[48px] rounded-xl border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#09090B] text-sm font-semibold transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          )}

          {/* STATE: FAILED */}
          {state === "failed" && (
            <div className="py-4 space-y-4">
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-900">
                    Payment Not Completed
                  </p>
                  <p className="text-xs text-red-700 mt-1 leading-relaxed">
                    {errorMsg ||
                      "The M-Pesa prompt was not confirmed. Your details are saved below—tap retry to send a fresh prompt."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setState("form")}
                className="w-full min-h-[48px] rounded-xl bg-[#09090B] hover:bg-[#27272A] text-white text-sm font-semibold transition-colors"
              >
                Retry M-Pesa Payment
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
