import { getDemoStore } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase-server";
import type { OrderWithProduct, Product, Shop } from "@/types/database";

export async function getShopBySlug(slug: string): Promise<Shop | null> {
  const normalized = slug.toLowerCase().trim();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .eq("slug", normalized)
        .maybeSingle();
      if (!error && data) {
        return data as Shop;
      }
    }
  }

  const demoStore = getDemoStore();
  return demoStore.shops.find((s) => s.slug === normalized) ?? null;
}

export async function getProductsByShopId(shopId: string): Promise<Product[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("shop_id", shopId)
        .order("created_at", { ascending: true });
      if (!error && data) {
        return data as Product[];
      }
    }
  }

  const demoStore = getDemoStore();
  return demoStore.products.filter((p) => p.shop_id === shopId);
}

export async function getProductById(productId: string): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    const admin = createAdminSupabaseClient();
    const client = admin ?? (await createServerSupabaseClient());
    if (client) {
      const { data, error } = await client
        .from("products")
        .select("*")
        .eq("id", productId)
        .maybeSingle();
      if (!error && data) {
        return data as Product;
      }
    }
  }

  const demoStore = getDemoStore();
  return demoStore.products.find((p) => p.id === productId) ?? null;
}

export async function getShopById(shopId: string): Promise<Shop | null> {
  if (isSupabaseConfigured()) {
    const admin = createAdminSupabaseClient();
    const client = admin ?? (await createServerSupabaseClient());
    if (client) {
      const { data, error } = await client
        .from("shops")
        .select("*")
        .eq("id", shopId)
        .maybeSingle();
      if (!error && data) {
        return data as Shop;
      }
    }
  }

  const demoStore = getDemoStore();
  return demoStore.shops.find((s) => s.id === shopId) ?? null;
}

export async function getOrdersWithProductsByShopId(
  shopId: string
): Promise<OrderWithProduct[]> {
  if (isSupabaseConfigured()) {
    const admin = createAdminSupabaseClient();
    const client = admin ?? (await createServerSupabaseClient());
    if (client) {
      const { data, error } = await client
        .from("orders")
        .select("*, products(name, image_url)")
        .eq("shop_id", shopId)
        .order("created_at", { ascending: false });

      if (!error && data) {
        return data.map((row: Record<string, unknown>) => {
          const prod = row.products as
            | { name?: string; image_url?: string }
            | null
            | undefined;
          return {
            ...(row as unknown as OrderWithProduct),
            product_name: prod?.name || "Item",
            product_image_url: prod?.image_url,
          };
        });
      }
    }
  }

  const demoStore = getDemoStore();
  return demoStore.orders
    .filter((o) => o.shop_id === shopId)
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .map((o) => {
      const prod = demoStore.products.find((p) => p.id === o.product_id);
      return {
        ...o,
        product_name: prod?.name || "Product",
        product_image_url: prod?.image_url,
      };
    });
}
