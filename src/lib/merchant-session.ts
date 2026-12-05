import { cookies } from "next/headers";
import { getDemoStore } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import type { Shop } from "@/types/database";

export const DEMO_COOKIE_NAME = "biopay_demo_shop";

export interface MerchantContext {
  mode: "supabase" | "demo";
  userId: string | null;
  userEmail: string | null;
  shop: Shop | null;
}

export async function getMerchantContext(): Promise<MerchantContext> {
  const cookieStore = await cookies();
  const demoSlug = cookieStore.get(DEMO_COOKIE_NAME)?.value;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: shop } = await supabase
          .from("shops")
          .select("*")
          .eq("owner_id", user.id)
          .maybeSingle();

        return {
          mode: "supabase",
          userId: user.id,
          userEmail: user.email ?? null,
          shop: (shop as Shop) ?? null,
        };
      }
    }
  }

  if (demoSlug) {
    const demoStore = getDemoStore();
    const shop =
      demoStore.shops.find((s) => s.slug === demoSlug) ?? demoStore.shops[0];
    return {
      mode: "demo",
      userId: shop.owner_id,
      userEmail: "demo@biopay.co.ke",
      shop,
    };
  }

  return {
    mode: isSupabaseConfigured() ? "supabase" : "demo",
    userId: null,
    userEmail: null,
    shop: null,
  };
}
