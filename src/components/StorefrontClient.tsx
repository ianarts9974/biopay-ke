"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandLogo";
import { CheckoutSheet } from "@/components/CheckoutSheet";
import { formatKES } from "@/lib/demo-data";
import type { Product, Shop } from "@/types/database";

interface StorefrontClientProps {
  shop: Shop;
  initialProducts: Product[];
}

export function StorefrontClient({
  shop,
  initialProducts,
}: StorefrontClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ["All", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const handleOrderPaid = (productId: string, qty: number) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const nextStock = Math.max(0, item.stock_count - qty);
        return {
          ...item,
          stock_count: nextStock,
          in_stock: nextStock > 0 ? item.in_stock : false,
        };
      })
    );
  };

  const whatsappDirectUrl = `https://wa.me/${shop.whatsapp_number.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hi ${shop.name}, I'm browsing your BioPay storefront.`
  )}`;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] flex flex-col">
      {/* Compact Sticky Storefront Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E4E7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5] shrink-0 flex items-center justify-center">
              {shop.logo_url ? (
                <img
                  src={shop.logo_url}
                  alt={shop.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-bold text-sm text-[#09090B]">
                  {shop.name.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#09090B] truncate">
                  {shop.name}
                </h1>
                {shop.is_verified && (
                  <CheckCircle2
                    className="w-4 h-4 text-[#00A859] shrink-0"
                    strokeWidth={2.2}
                    aria-label="Verified Seller"
                  />
                )}
              </div>
              <p className="font-mono text-[11px] text-[#71717A] truncate">
                {shop.mpesa_type === "till" ? "Buy Goods Till" : "Paybill"}{" "}
                {shop.mpesa_shortcode}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {shop.instagram_handle && (
              <a
                href={`https://instagram.com/${shop.instagram_handle}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] flex items-center justify-center text-[#09090B] transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            )}
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Seller"
              className="w-9 h-9 rounded-full border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] flex items-center justify-center text-[#09090B] transition-colors"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
            </a>
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-[11px] font-medium text-[#52525B] transition-colors"
            >
              <BrandMark size={16} theme="light" />
              <span>Powered by BioPay</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Shop Intro + Search & Category Filter */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div className="space-y-1.5 max-w-xl">
            <span className="inline-block font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
              {shop.category}
            </span>
            <p className="text-sm sm:text-base text-[#3F3F46] leading-relaxed">
              {shop.tagline}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items..."
              className="w-full min-h-[44px] pl-10 pr-9 rounded-xl border border-[#E4E4E7] bg-white text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#09090B] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[#71717A] hover:text-[#09090B]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 min-h-[38px] px-4 rounded-full text-xs font-semibold transition-colors border cursor-pointer ${
                  active
                    ? "bg-[#09090B] text-white border-[#09090B]"
                    : "bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#A1A1AA] hover:text-[#09090B]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-10 text-center space-y-3">
            <ShoppingBag
              className="w-8 h-8 text-[#A1A1AA] mx-auto"
              strokeWidth={1.5}
            />
            <p className="text-sm font-semibold text-[#09090B]">
              No matching products found
            </p>
            <p className="text-xs text-[#71717A]">
              Try another search term or switch back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-xs font-semibold text-[#09090B]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredProducts.map((product) => {
              const available = product.in_stock && product.stock_count > 0;
              return (
                <article
                  key={product.id}
                  className="group rounded-2xl border border-[#E4E4E7] bg-white overflow-hidden flex flex-col justify-between transition-colors hover:border-[#A1A1AA]"
                >
                  <div>
                    <div
                      onClick={() => available && setSelectedProduct(product)}
                      className={`aspect-square w-full overflow-hidden bg-[#F4F4F5] relative ${
                        available ? "cursor-pointer" : "opacity-75"
                      }`}
                    >
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      {!available ? (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#09090B]/85 text-white text-[10px] font-semibold uppercase tracking-wider">
                          Sold Out
                        </span>
                      ) : product.stock_count <= 5 ? (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/95 border border-[#E4E4E7] text-[#09090B] font-mono text-[10px] font-semibold">
                          {product.stock_count} left
                        </span>
                      ) : null}
                    </div>

                    <div className="p-3 sm:p-4 space-y-1.5">
                      <p className="text-[11px] font-mono text-[#71717A] uppercase tracking-wider">
                        {product.category}
                      </p>
                      <h2 className="text-sm font-semibold text-[#09090B] leading-snug line-clamp-2">
                        {product.name}
                      </h2>
                      <p className="text-xs text-[#71717A] line-clamp-2 hidden sm:block">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm sm:text-[15px] font-bold tabular-nums text-[#09090B]">
                      {formatKES(product.price_kes)}
                    </span>
                    <button
                      type="button"
                      disabled={!available}
                      onClick={() => setSelectedProduct(product)}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-colors ${
                        available
                          ? "bg-[#00A859] hover:bg-[#008F4C] text-white cursor-pointer"
                          : "bg-[#F4F4F5] text-[#A1A1AA] cursor-not-allowed"
                      }`}
                    >
                      {available ? "Order" : "Sold Out"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Mobile Footer Powered By BioPay */}
      <footer className="border-t border-[#E4E4E7] bg-white py-5 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#71717A]">
          <span>
            &copy; {new Date().getFullYear()} {shop.name}. Instant M-Pesa
            checkout.
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-[#52525B] hover:text-[#09090B]"
          >
            <BrandMark size={16} theme="light" />
            <span>Create your own BioPay link</span>
          </Link>
        </div>
      </footer>

      {/* Slide-Up Checkout Sheet */}
      {selectedProduct && (
        <CheckoutSheet
          key={selectedProduct.id}
          shop={shop}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onOrderPaid={handleOrderPaid}
        />
      )}
    </div>
  );
}
