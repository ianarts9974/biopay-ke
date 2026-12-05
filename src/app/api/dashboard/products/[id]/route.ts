import { NextResponse } from "next/server";
import { z } from "zod";
import { getDemoStore } from "@/lib/demo-data";
import { getMerchantContext } from "@/lib/merchant-session";
import { createServerSupabaseClient } from "@/lib/supabase-server";

const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(400).optional(),
  price_kes: z.number().int().min(10).max(1000000).optional(),
  category: z.string().trim().min(2).max(40).optional(),
  image_url: z.string().trim().url().optional(),
  stock_count: z.number().int().min(0).max(9999).optional(),
  in_stock: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getMerchantContext();
    if (!ctx.shop) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    if (ctx.mode === "supabase") {
      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: "Supabase unavailable" }, { status: 500 });
      }
      const { data: updated, error } = await supabase
        .from("products")
        .update(parsed.data)
        .eq("id", id)
        .eq("shop_id", ctx.shop.id)
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ product: updated });
    }

    const demoStore = getDemoStore();
    const product = demoStore.products.find(
      (p) => p.id === id && p.shop_id === ctx.shop!.id
    );
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    Object.assign(product, parsed.data);
    return NextResponse.json({ product });
  } catch (err) {
    console.error("Update product error:", err);
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getMerchantContext();
    if (!ctx.shop) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    if (ctx.mode === "supabase") {
      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: "Supabase unavailable" }, { status: 500 });
      }
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id)
        .eq("shop_id", ctx.shop.id);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    const demoStore = getDemoStore();
    const index = demoStore.products.findIndex(
      (p) => p.id === id && p.shop_id === ctx.shop!.id
    );
    if (index === -1) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    demoStore.products.splice(index, 1);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete product error:", err);
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
