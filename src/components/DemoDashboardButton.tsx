"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LayoutDashboard, Loader2 } from "lucide-react";

export function DemoDashboardButton({
  className = "",
  label = "Merchant Dashboard",
}: {
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const enterDemo = async () => {
    setLoading(true);
    try {
      await fetch("/api/demo/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: "kicks-nairobi" }),
      });
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={enterDemo}
      disabled={loading}
      className={className}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <LayoutDashboard className="w-4 h-4" strokeWidth={1.75} />
      )}
      <span>{label}</span>
      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
    </button>
  );
}
