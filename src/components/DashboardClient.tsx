"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  Loader2,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Printer,
  QrCode,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { isValidKenyanPhone, normalizeKenyanPhone } from "@/lib/daraja";
import {
  buildWhatsappDispatchUrl,
  formatKES,
  maskKenyanPhone,
} from "@/lib/demo-data";
import { createBrowserSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { OrderWithProduct, Product, Shop } from "@/types/database";

interface DashboardClientProps {
  initialShop: Shop;
  initialProducts: Product[];
  initialOrders: OrderWithProduct[];
  mode: "supabase" | "demo";
  userEmail: string | null;
}

type DashboardTab = "orders" | "products" | "settings";
type OrderFilter = "all" | "paid" | "pending" | "failed";

export function DashboardClient({
  initialShop,
  initialProducts,
  initialOrders,
  mode,
  userEmail,
}: DashboardClientProps) {
  const router = useRouter();
  const [shop, setShop] = useState<Shop>(initialShop);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders] = useState<OrderWithProduct[]>(initialOrders);

  const [activeTab, setActiveTab] = useState<DashboardTab>("orders");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("all");
  const [orderSearch, setOrderSearch] = useState("");

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pCategory, setPCategory] = useState("Sneakers");
  const [pStock, setPStock] = useState("10");
  const [pDesc, setPDesc] = useState("");
  const [pImageUrl, setPImageUrl] = useState("");
  const [pInStock, setPInStock] = useState(true);
  const [productSaving, setProductSaving] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Settings state
  const [sName, setSName] = useState(shop.name);
  const [sTagline, setSTagline] = useState(shop.tagline);
  const [sCategory, setSCategory] = useState(shop.category);
  const [sWhatsapp, setSWhatsapp] = useState(shop.whatsapp_number);
  const [sMpesaType, setSMpesaType] = useState<"till" | "paybill">(
    shop.mpesa_type
  );
  const [sShortcode, setSShortcode] = useState(shop.mpesa_shortcode);
  const [sInstagram, setSInstagram] = useState(shop.instagram_handle || "");
  const [sTiktok, setSTiktok] = useState(shop.tiktok_handle || "");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Share & QR state
  const [copiedBioLink, setCopiedBioLink] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const displayBioUrl = `biopay.co.ke/${shop.slug}`;

  useEffect(() => {
    const shopUrl = `${window.location.origin}/${shop.slug}`;
    QRCode.toDataURL(shopUrl, {
      width: 512,
      margin: 2,
      color: {
        dark: "#09090B",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [shop.slug]);

  // KPI calculations
  const kpis = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const paidOrders = orders.filter((o) => o.status === "paid");
    const todaysPaidOrders = paidOrders.filter(
      (o) => new Date(o.created_at).getTime() >= todayStart.getTime()
    );
    const todaysRevenue = todaysPaidOrders.reduce(
      (sum, o) => sum + o.amount_kes,
      0
    );
    const pendingCount = orders.filter((o) => o.status === "pending").length;
    const activeProducts = products.filter(
      (p) => p.in_stock && p.stock_count > 0
    ).length;

    return {
      todaysRevenue,
      paidCount: paidOrders.length,
      pendingCount,
      activeProducts,
      totalProducts: products.length,
    };
  }, [orders, products]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = orderFilter === "all" || o.status === orderFilter;
      const matchesSearch =
        !q ||
        o.order_code.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.product_name.toLowerCase().includes(q) ||
        (o.mpesa_receipt && o.mpesa_receipt.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [orders, orderFilter, orderSearch]);

  const handleSignOut = async () => {
    if (mode === "supabase" && isSupabaseConfigured()) {
      const supabase = createBrowserSupabaseClient();
      await supabase?.auth.signOut();
    }
    await fetch("/api/demo/session", { method: "DELETE" });
    router.push("/login");
    router.refresh();
  };

  const handleSwitchDemoShop = async (slug: string) => {
    await fetch("/api/demo/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    window.location.reload();
  };

  // Product CRUD
  const openNewProductModal = () => {
    setEditingProduct(null);
    setPName("");
    setPPrice("");
    setPCategory(shop.category.split("&")[0]?.trim() || "General");
    setPStock("10");
    setPDesc("");
    setPImageUrl("");
    setPInStock(true);
    setProductError(null);
    setProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setPName(product.name);
    setPPrice(String(product.price_kes));
    setPCategory(product.category);
    setPStock(String(product.stock_count));
    setPDesc(product.description);
    setPImageUrl(product.image_url);
    setPInStock(product.in_stock);
    setProductError(null);
    setProductModalOpen(true);
  };

  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setProductError(null);

    try {
      if (mode === "supabase" && isSupabaseConfigured()) {
        const supabase = createBrowserSupabaseClient();
        if (supabase) {
          const ext = file.name.split(".").pop() || "jpg";
          const filePath = `${shop.id}/${Date.now()}.${ext}`;
          const { error: uploadError } = await supabase.storage
            .from("product-images")
            .upload(filePath, file, { upsert: true });

          if (uploadError) {
            setProductError(uploadError.message);
            return;
          }

          const { data: urlData } = supabase.storage
            .from("product-images")
            .getPublicUrl(filePath);
          setPImageUrl(urlData.publicUrl);
          return;
        }
      }

      // Demo fallback: convert to compressed data URL
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setProductError("Failed to process image upload.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductError(null);

    const priceNum = Number(pPrice);
    const stockNum = Number(pStock);

    if (!pName.trim() || Number.isNaN(priceNum) || priceNum < 10) {
      setProductError("Enter a product name and valid price in KES.");
      return;
    }

    if (!pImageUrl.trim()) {
      setProductError("Provide a product image URL or upload a photo.");
      return;
    }

    setProductSaving(true);
    try {
      const payload = {
        name: pName.trim(),
        description: pDesc.trim(),
        price_kes: Math.round(priceNum),
        category: pCategory.trim() || "General",
        image_url: pImageUrl.trim(),
        stock_count: Math.max(0, Math.round(stockNum || 0)),
        in_stock: pInStock,
      };

      const url = editingProduct
        ? `/api/dashboard/products/${editingProduct.id}`
        : "/api/dashboard/products";
      const method = editingProduct ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setProductError(data.error || "Could not save product.");
        return;
      }

      if (editingProduct) {
        setProducts((prev) =>
          prev.map((p) => (p.id === data.product!.id ? data.product! : p))
        );
      } else {
        setProducts((prev) => [data.product!, ...prev]);
      }
      setProductModalOpen(false);
    } catch {
      setProductError("Network error while saving product.");
    } finally {
      setProductSaving(false);
    }
  };

  const handleToggleStock = async (product: Product) => {
    const nextInStock = !product.in_stock;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, in_stock: nextInStock } : p
      )
    );

    try {
      const res = await fetch(`/api/dashboard/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ in_stock: nextInStock }),
      });
      if (!res.ok) {
        // Revert on failure
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, in_stock: product.in_stock } : p
          )
        );
      }
    } catch {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, in_stock: product.in_stock } : p
        )
      );
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const prev = products;
    setProducts((list) => list.filter((p) => p.id !== productId));

    try {
      const res = await fetch(`/api/dashboard/products/${productId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setProducts(prev);
      }
    } catch {
      setProducts(prev);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsFeedback(null);

    if (!isValidKenyanPhone(sWhatsapp)) {
      setSettingsFeedback({
        type: "err",
        text: "Enter a valid Kenyan WhatsApp number (07XX, 01XX, or 2547XX).",
      });
      return;
    }

    setSettingsSaving(true);
    try {
      const res = await fetch("/api/dashboard/shop", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sName.trim(),
          tagline: sTagline.trim(),
          category: sCategory.trim(),
          whatsapp_number: normalizeKenyanPhone(sWhatsapp),
          mpesa_type: sMpesaType,
          mpesa_shortcode: sShortcode.trim(),
          instagram_handle: sInstagram.trim() || null,
          tiktok_handle: sTiktok.trim() || null,
        }),
      });

      const data = (await res.json()) as { shop?: Shop; error?: string };
      if (!res.ok || !data.shop) {
        setSettingsFeedback({
          type: "err",
          text: data.error || "Failed to update shop settings.",
        });
        return;
      }

      setShop(data.shop);
      setSettingsFeedback({
        type: "ok",
        text: "Shop settings saved and live on your storefront.",
      });
    } catch {
      setSettingsFeedback({
        type: "err",
        text: "Network error saving shop settings.",
      });
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleCopyBioLink = async () => {
    const url = `${window.location.origin}/${shop.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedBioLink(true);
    setTimeout(() => setCopiedBioLink(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `biopay-${shop.slug}-qr.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#27272A] bg-[#09090B]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="shrink-0">
              <BrandLogo theme="dark" size="sm" />
            </Link>
            <span className="text-[#27272A] hidden sm:inline">/</span>
            <div className="hidden sm:flex items-center gap-1.5 min-w-0">
              <span className="text-sm font-semibold text-white truncate">
                {shop.name}
              </span>
              {shop.is_verified && (
                <CheckCircle2
                  className="w-3.5 h-3.5 text-[#00A859] shrink-0"
                  strokeWidth={2}
                />
              )}
              <span className="font-mono text-xs text-[#71717A] ml-1">
                /{shop.slug}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === "demo" && (
              <div className="hidden md:flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#111113] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => handleSwitchDemoShop("kicks-nairobi")}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    shop.slug === "kicks-nairobi"
                      ? "bg-[#27272A] text-white"
                      : "text-[#71717A] hover:text-white"
                  }`}
                >
                  Kicks Nairobi
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchDemoShop("glow-ke")}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    shop.slug === "glow-ke"
                      ? "bg-[#27272A] text-white"
                      : "text-[#71717A] hover:text-white"
                  }`}
                >
                  Glow KE
                </button>
              </div>
            )}

            <Link
              href={`/${shop.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-[#27272A] bg-[#111113] hover:border-[#52525B] text-xs font-semibold text-white transition-colors"
            >
              <span>Live Store</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#A1A1AA]" />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              title={userEmail ? `Signed in as ${userEmail}` : "Sign out"}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-[#27272A] bg-[#09090B] hover:bg-[#18181B] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Exit</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-7">
        {/* Top KPI Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="rounded-xl border border-[#27272A] bg-[#111113] p-4 sm:p-5">
            <p className="text-xs font-medium text-[#A1A1AA]">
              Today&apos;s Revenue
            </p>
            <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-white mt-2">
              {formatKES(kpis.todaysRevenue)}
            </p>
            <p className="font-mono text-[11px] text-[#71717A] mt-1">
              {shop.mpesa_type === "till" ? "Till" : "Paybill"}{" "}
              {shop.mpesa_shortcode}
            </p>
          </div>

          <div className="rounded-xl border border-[#27272A] bg-[#111113] p-4 sm:p-5">
            <p className="text-xs font-medium text-[#A1A1AA]">Paid Orders</p>
            <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-white mt-2">
              {kpis.paidCount}
            </p>
            <p className="text-[11px] text-[#00A859] font-medium mt-1">
              M-Pesa confirmed
            </p>
          </div>

          <div className="rounded-xl border border-[#27272A] bg-[#111113] p-4 sm:p-5">
            <p className="text-xs font-medium text-[#A1A1AA]">Pending Orders</p>
            <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-white mt-2">
              {kpis.pendingCount}
            </p>
            <p className="text-[11px] text-[#71717A] mt-1">
              Awaiting PIN prompt
            </p>
          </div>

          <div className="rounded-xl border border-[#27272A] bg-[#111113] p-4 sm:p-5">
            <p className="text-xs font-medium text-[#A1A1AA]">
              Active Products
            </p>
            <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-white mt-2">
              {kpis.activeProducts}
              <span className="text-sm text-[#71717A] font-normal">
                {" "}
                / {kpis.totalProducts}
              </span>
            </p>
            <p className="text-[11px] text-[#71717A] mt-1">In stock online</p>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="border-b border-[#27272A] flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: "orders" as const, label: "Orders", icon: ShoppingBag },
            { id: "products" as const, label: "Products", icon: Package },
            {
              id: "settings" as const,
              label: "Settings & Share Kit",
              icon: Settings,
            },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-[#FAFAFA] text-white"
                    : "border-transparent text-[#71717A] hover:text-[#D4D4D8]"
                }`}
              >
                <tab.icon className="w-4 h-4" strokeWidth={1.75} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ORDERS MANAGER */}
        {activeTab === "orders" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(["all", "paid", "pending", "failed"] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderFilter(status)}
                      className={`px-3.5 min-h-[36px] rounded-lg text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                        orderFilter === status
                          ? "bg-[#FAFAFA] text-[#09090B] border-[#FAFAFA]"
                          : "bg-[#111113] text-[#A1A1AA] border-[#27272A] hover:text-white"
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search BP code, buyer, receipt..."
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-[#27272A] bg-[#111113] text-xs text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#52525B]"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-[#27272A] bg-[#111113] p-10 text-center space-y-2">
                <ShoppingBag
                  className="w-7 h-7 text-[#52525B] mx-auto"
                  strokeWidth={1.5}
                />
                <p className="text-sm font-semibold text-white">
                  No orders match this filter
                </p>
                <p className="text-xs text-[#71717A]">
                  Orders placed via your BioPay storefront appear here
                  instantly.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block rounded-xl border border-[#27272A] bg-[#111113] overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#27272A] text-[11px] font-mono uppercase tracking-wider text-[#71717A]">
                        <th className="py-3.5 px-4">Order</th>
                        <th className="py-3.5 px-4">Buyer</th>
                        <th className="py-3.5 px-4">Item &amp; Qty</th>
                        <th className="py-3.5 px-4">Delivery Zone</th>
                        <th className="py-3.5 px-4">Amount</th>
                        <th className="py-3.5 px-4">M-Pesa Ref</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Dispatch</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#27272A] text-xs">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-[#18181B]/60 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono font-semibold text-white">
                            {order.order_code}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-white">
                              {order.customer_name}
                            </p>
                            <p className="font-mono text-[11px] text-[#71717A]">
                              {maskKenyanPhone(order.customer_phone)}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-[#D4D4D8]">
                            {order.product_name}{" "}
                            <span className="font-mono text-[#71717A]">
                              ×{order.quantity}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-[#D4D4D8]">
                              {order.delivery_zone}
                            </p>
                            {order.delivery_notes && (
                              <p className="text-[11px] text-[#71717A] truncate max-w-[180px]">
                                {order.delivery_notes}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold tabular-nums text-white">
                            {formatKES(order.amount_kes)}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[#D4D4D8]">
                            {order.mpesa_receipt || "—"}
                          </td>
                          <td className="py-3.5 px-4">
                            <OrderStatusPill status={order.status} />
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <a
                              href={buildWhatsappDispatchUrl({
                                customerPhone: order.customer_phone,
                                customerName: order.customer_name,
                                shopName: shop.name,
                                orderCode: order.order_code,
                                productName: order.product_name,
                                deliveryZone: order.delivery_zone,
                              })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#27272A] bg-[#09090B] hover:border-[#52525B] text-xs font-medium text-white transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-[#00A859]" />
                              WhatsApp Buyer
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Order Cards */}
                <div className="md:hidden space-y-3">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-[#27272A] bg-[#111113] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-white">
                          {order.order_code}
                        </span>
                        <OrderStatusPill status={order.status} />
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {order.customer_name}
                          </p>
                          <p className="text-xs text-[#A1A1AA]">
                            {order.product_name} × {order.quantity}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-bold tabular-nums text-white">
                          {formatKES(order.amount_kes)}
                        </span>
                      </div>
                      <div className="text-xs text-[#71717A] space-y-1 pt-2 border-t border-[#27272A]">
                        <div className="flex justify-between">
                          <span>Zone</span>
                          <span className="text-[#D4D4D8]">
                            {order.delivery_zone}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>M-Pesa Ref</span>
                          <span className="font-mono text-[#D4D4D8]">
                            {order.mpesa_receipt || "Pending"}
                          </span>
                        </div>
                      </div>
                      <a
                        href={buildWhatsappDispatchUrl({
                          customerPhone: order.customer_phone,
                          customerName: order.customer_name,
                          shopName: shop.name,
                          orderCode: order.order_code,
                          productName: order.product_name,
                          deliveryZone: order.delivery_zone,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[42px] rounded-lg border border-[#27272A] bg-[#09090B] hover:border-[#52525B] text-xs font-semibold text-white flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4 text-[#00A859]" />
                        WhatsApp Buyer
                      </a>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {/* TAB 2: PRODUCTS MANAGER */}
        {activeTab === "products" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  Catalog ({products.length})
                </h2>
                <p className="text-xs text-[#71717A]">
                  Toggle availability instantly during TikTok Lives or drops.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewProductModal}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
                Add Product
              </button>
            </div>

            {products.length === 0 ? (
              <div className="rounded-xl border border-[#27272A] bg-[#111113] p-10 text-center space-y-3">
                <Package className="w-8 h-8 text-[#52525B] mx-auto" />
                <p className="text-sm font-semibold text-white">
                  No products in your catalog yet
                </p>
                <button
                  type="button"
                  onClick={openNewProductModal}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#FAFAFA] text-[#09090B] text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                  Add First Product
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-xl border border-[#27272A] bg-[#111113] p-4 flex items-center gap-4"
                  >
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-20 h-20 rounded-lg object-cover bg-[#09090B] border border-[#27272A] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {product.name}
                          </p>
                          <p className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                            {formatKES(product.price_kes)} • {product.stock_count}{" "}
                            in stock
                          </p>
                        </div>

                        {/* In-Stock Toggle Switch */}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={product.in_stock}
                          aria-label={`Toggle stock for ${product.name}`}
                          onClick={() => handleToggleStock(product)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                            product.in_stock
                              ? "bg-[#00A859] border-[#00A859]"
                              : "bg-[#27272A] border-[#3F3F46]"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                              product.in_stock
                                ? "translate-x-5"
                                : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono text-[11px] text-[#71717A]">
                          {product.category}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProductModal(product)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#27272A] bg-[#09090B] hover:border-[#52525B] text-xs text-[#D4D4D8] hover:text-white cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="p-1.5 rounded-lg border border-[#27272A] bg-[#09090B] hover:border-red-900 text-[#71717A] hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: SETTINGS & SHARE KIT */}
        {activeTab === "settings" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Share Kit & QR Code */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-[#27272A] bg-[#111113] p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Your BioPay Store Link
                  </h3>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Paste this link into your Instagram, TikTok, and WhatsApp
                    Business profile.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#27272A] bg-[#09090B] flex items-center justify-between overflow-hidden">
                    <span className="font-mono text-xs text-white truncate">
                      {displayBioUrl}
                    </span>
                    <Link
                      href={`/${shop.slug}`}
                      target="_blank"
                      className="text-[#71717A] hover:text-white ml-2 shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyBioLink}
                    className="min-h-[44px] px-4 rounded-xl bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedBioLink ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Packaging QR Code Card */}
              <div className="rounded-2xl border border-[#27272A] bg-[#111113] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-[#A1A1AA]" />
                      Packaging &amp; Pop-Up QR Code
                    </h3>
                    <p className="text-xs text-[#71717A] mt-0.5">
                      Buyers scan to open /{shop.slug} &amp; pay via M-Pesa.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-white p-5 flex flex-col items-center text-center text-[#09090B] space-y-2">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR Code for ${shop.name}`}
                      className="w-44 h-44"
                    />
                  ) : (
                    <div className="w-44 h-44 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-[#71717A]" />
                    </div>
                  )}
                  <p className="text-sm font-bold tracking-tight">{shop.name}</p>
                  <p className="font-mono text-[11px] text-[#52525B]">
                    Scan to order &amp; pay via M-Pesa
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    disabled={!qrDataUrl}
                    className="min-h-[44px] px-3 rounded-xl border border-[#27272A] bg-[#09090B] hover:border-[#52525B] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="min-h-[44px] px-3 rounded-xl border border-[#27272A] bg-[#09090B] hover:border-[#52525B] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Card
                  </button>
                </div>
              </div>
            </div>

            {/* Shop Settings Form */}
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-7 rounded-2xl border border-[#27272A] bg-[#111113] p-5 sm:p-6 space-y-4"
            >
              <div>
                <h3 className="text-base font-bold text-white">
                  Shop &amp; M-Pesa Settlement Settings
                </h3>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Changes reflect immediately on your buyer storefront.
                </p>
              </div>

              {settingsFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                    settingsFeedback.type === "ok"
                      ? "border-[#00A859]/40 bg-[#00A859]/10 text-[#4ADE80]"
                      : "border-red-900/60 bg-red-950/40 text-red-300"
                  }`}
                >
                  {settingsFeedback.type === "ok" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{settingsFeedback.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    Shop Name
                  </label>
                  <input
                    type="text"
                    required
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    required
                    value={sCategory}
                    onChange={(e) => setSCategory(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                  Store Bio / Tagline
                </label>
                <textarea
                  rows={2}
                  value={sTagline}
                  onChange={(e) => setSTagline(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    M-Pesa Type
                  </label>
                  <select
                    value={sMpesaType}
                    onChange={(e) =>
                      setSMpesaType(e.target.value as "till" | "paybill")
                    }
                    className="w-full min-h-[46px] px-3 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                  >
                    <option value="till">Buy Goods Till</option>
                    <option value="paybill">Paybill</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    Till / Paybill No.
                  </label>
                  <input
                    type="text"
                    required
                    value={sShortcode}
                    onChange={(e) => setSShortcode(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] font-mono text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    WhatsApp Orders No.
                  </label>
                  <input
                    type="tel"
                    required
                    value={sWhatsapp}
                    onChange={(e) => setSWhatsapp(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] font-mono text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    Instagram Handle
                  </label>
                  <input
                    type="text"
                    value={sInstagram}
                    onChange={(e) => setSInstagram(e.target.value)}
                    placeholder="kicks.nairobi"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    TikTok Handle
                  </label>
                  <input
                    type="text"
                    value={sTiktok}
                    onChange={(e) => setSTiktok(e.target.value)}
                    placeholder="kicksnairobi"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="min-h-[48px] px-6 rounded-xl bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-sm font-bold transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  {settingsSaving && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  Save Shop Settings
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProductModalOpen(false);
          }}
        >
          <div className="w-full sm:max-w-lg bg-[#111113] border border-[#27272A] rounded-t-2xl sm:rounded-2xl max-h-[92dvh] flex flex-col overflow-hidden animate-sheet-up">
            <div className="px-5 py-4 border-b border-[#27272A] flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-[#27272A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="p-5 overflow-y-auto space-y-4"
            >
              {productError && (
                <div className="p-3 rounded-xl border border-red-900/60 bg-red-950/40 text-red-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{productError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="e.g. Nike Dunk Low Panda"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    Price (KES)
                  </label>
                  <input
                    type="number"
                    required
                    min={10}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="4500"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-[#27272A] bg-[#09090B] font-mono text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full min-h-[46px] px-3 rounded-xl border border-[#27272A] bg-[#09090B] font-mono text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    required
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    placeholder="Sneakers"
                    className="w-full min-h-[46px] px-3 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                  Image URL or Upload Photo
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    value={pImageUrl}
                    onChange={(e) => setPImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] text-xs text-white focus:outline-none focus:border-[#71717A]"
                  />
                  <label className="min-h-[46px] px-3.5 rounded-xl border border-[#27272A] bg-[#09090B] hover:border-[#52525B] text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4" />
                    )}
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {pImageUrl && (
                  <div className="mt-2.5 flex items-center gap-3 p-2.5 rounded-xl border border-[#27272A] bg-[#09090B]">
                    <img
                      src={pImageUrl}
                      alt="Preview"
                      className="w-14 h-14 rounded-lg object-cover bg-[#18181B]"
                    />
                    <span className="text-xs text-[#A1A1AA]">
                      Live square thumbnail preview
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Sizes, colorways, or key ingredients..."
                  className="w-full p-3 rounded-xl border border-[#27272A] bg-[#09090B] text-sm text-white focus:outline-none focus:border-[#71717A]"
                />
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl border border-[#27272A] bg-[#09090B] cursor-pointer">
                <span className="text-xs font-semibold text-white">
                  Visible &amp; In Stock on Storefront
                </span>
                <input
                  type="checkbox"
                  checked={pInStock}
                  onChange={(e) => setPInStock(e.target.checked)}
                  className="w-4 h-4 accent-[#00A859]"
                />
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="flex-1 min-h-[46px] rounded-xl border border-[#27272A] bg-[#09090B] text-xs font-semibold text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={productSaving}
                  className="flex-1 min-h-[46px] rounded-xl bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {productSaving && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  {editingProduct ? "Save Changes" : "Publish Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderStatusPill({ status }: { status: "pending" | "paid" | "failed" }) {
  if (status === "paid") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#00A859]/15 text-[#00A859] font-mono text-[11px] font-semibold">
        <CheckCircle2 className="w-3 h-3" strokeWidth={2.2} />
        Paid
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-red-950/60 border border-red-900/50 text-red-400 font-mono text-[11px] font-semibold">
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#27272A] text-[#D4D4D8] font-mono text-[11px] font-semibold">
      Pending
    </span>
  );
}
