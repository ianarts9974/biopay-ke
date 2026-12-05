import { NextResponse } from "next/server";
import { z } from "zod";
import { getDemoStore } from "@/lib/demo-data";
import { getMerchantContext } from "@/lib/merchant-session";
import { createServerSupabaseClient } from "@/lib/supabase-server";

const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(100),
  description: z.string().trim().max(400).default(""),
  price_kes: z.number().int().min(10, "Price must be at least KES 10").max(1000000),
  category: z.string().trim().min(2).max(40).default("General"),
  image_url: z.string().trim().url("Enter a valid image URL"),
  stock_count: z.number().int().min(0).max(9999).default(10),
  in_stock: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const ctx = await getMerchantContext();
    if (!ctx.shop) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = productSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (ctx.mode === "supabase") {
      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: "Supabase unavailable" }, { status: 500 });
      }
      const { data: created, error } = await supabase
        .from("products")
        .insert({
          shop_id: ctx.shop.id,
          ...data,
        })
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ product: created });
    }

    const demoStore = getDemoStore();
    const newProduct = {
      id: `prod_${crypto.randomUUID()}`,
      shop_id: ctx.shop.id,
      ...data,
      created_at: new Date().toISOString(),
    };
    demoStore.products.unshift(newProduct);

    return NextResponse.json({ product: newProduct });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
