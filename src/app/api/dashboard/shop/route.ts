import { NextResponse } from "next/server";
import { z } from "zod";
import { kenyanPhoneSchema } from "@/lib/daraja";
import { getDemoStore } from "@/lib/demo-data";
import { DEMO_COOKIE_NAME, getMerchantContext } from "@/lib/merchant-session";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase-server";

const shopSchema = z.object({
  name: z.string().trim().min(2, "Shop name must be at least 2 characters").max(60),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/,
      "Slug must be 3–50 lowercase letters, numbers, or hyphens"
    ),
  tagline: z.string().trim().max(180).default(""),
  category: z.string().trim().min(2).max(50).default("General"),
  whatsapp_number: kenyanPhoneSchema,
  mpesa_shortcode: z
    .string()
    .trim()
    .regex(/^\d{5,8}$/, "Till or Paybill number must be 5–8 digits"),
  mpesa_type: z.enum(["till", "paybill"]).default("till"),
  instagram_handle: z.string().trim().max(60).optional().nullable(),
  tiktok_handle: z.string().trim().max(60).optional().nullable(),
  logo_url: z.string().trim().url().optional().or(z.literal("")).nullable(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = shopSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid shop details." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { data: created, error } = await supabase
          .from("shops")
          .insert({
            owner_id: user.id,
            name: data.name,
            slug: data.slug,
            tagline: data.tagline,
            category: data.category,
            whatsapp_number: data.whatsapp_number,
            mpesa_shortcode: data.mpesa_shortcode,
            mpesa_type: data.mpesa_type,
            instagram_handle: data.instagram_handle?.replace(/^@/, "") || null,
            tiktok_handle: data.tiktok_handle?.replace(/^@/, "") || null,
            logo_url: data.logo_url || null,
            is_verified: true,
          })
          .select("*")
          .single();

        if (error) {
          return NextResponse.json(
            {
              error:
                error.code === "23505"
                  ? "That shop link is already taken. Try another slug."
                  : error.message,
            },
            { status: 400 }
          );
        }

        return NextResponse.json({ shop: created });
      }
    }

    // Demo fallback: create shop in memory and set demo cookie
    const demoStore = getDemoStore();
    if (demoStore.shops.some((s) => s.slug === data.slug)) {
      return NextResponse.json(
        { error: "That shop link is already taken. Try another slug." },
        { status: 409 }
      );
    }

    const newShop = {
      id: `shop_${crypto.randomUUID()}`,
      owner_id: `demo-owner-${Date.now()}`,
      slug: data.slug,
      name: data.name,
      tagline: data.tagline,
      category: data.category,
      instagram_handle: data.instagram_handle?.replace(/^@/, "") || null,
      tiktok_handle: data.tiktok_handle?.replace(/^@/, "") || null,
      whatsapp_number: data.whatsapp_number,
      mpesa_shortcode: data.mpesa_shortcode,
      mpesa_type: data.mpesa_type,
      logo_url: data.logo_url || null,
      is_verified: true,
      created_at: new Date().toISOString(),
    };

    demoStore.shops.push(newShop);

    const response = NextResponse.json({ shop: newShop });
    response.cookies.set(DEMO_COOKIE_NAME, newShop.slug, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error("Create shop error:", err);
    return NextResponse.json({ error: "Failed to create shop." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const ctx = await getMerchantContext();
    if (!ctx.shop) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const updateSchema = shopSchema.omit({ slug: true }).partial();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid shop settings." },
        { status: 400 }
      );
    }

    const updates = parsed.data;

    if (ctx.mode === "supabase") {
      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: "Supabase unavailable" }, { status: 500 });
      }
      const { data: updated, error } = await supabase
        .from("shops")
        .update({
          ...(updates.name !== undefined ? { name: updates.name } : {}),
          ...(updates.tagline !== undefined ? { tagline: updates.tagline } : {}),
          ...(updates.category !== undefined ? { category: updates.category } : {}),
          ...(updates.whatsapp_number !== undefined
            ? { whatsapp_number: updates.whatsapp_number }
            : {}),
          ...(updates.mpesa_shortcode !== undefined
            ? { mpesa_shortcode: updates.mpesa_shortcode }
            : {}),
          ...(updates.mpesa_type !== undefined
            ? { mpesa_type: updates.mpesa_type }
            : {}),
          ...(updates.instagram_handle !== undefined
            ? {
                instagram_handle:
                  updates.instagram_handle?.replace(/^@/, "") || null,
              }
            : {}),
          ...(updates.tiktok_handle !== undefined
            ? {
                tiktok_handle: updates.tiktok_handle?.replace(/^@/, "") || null,
              }
            : {}),
          ...(updates.logo_url !== undefined
            ? { logo_url: updates.logo_url || null }
            : {}),
        })
        .eq("id", ctx.shop.id)
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ shop: updated });
    }

    const demoStore = getDemoStore();
    const shop = demoStore.shops.find((s) => s.id === ctx.shop!.id);
    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    Object.assign(shop, {
      ...(updates.name !== undefined ? { name: updates.name } : {}),
      ...(updates.tagline !== undefined ? { tagline: updates.tagline } : {}),
      ...(updates.category !== undefined ? { category: updates.category } : {}),
      ...(updates.whatsapp_number !== undefined
        ? { whatsapp_number: updates.whatsapp_number }
        : {}),
      ...(updates.mpesa_shortcode !== undefined
        ? { mpesa_shortcode: updates.mpesa_shortcode }
        : {}),
      ...(updates.mpesa_type !== undefined
        ? { mpesa_type: updates.mpesa_type }
        : {}),
      ...(updates.instagram_handle !== undefined
        ? {
            instagram_handle:
              updates.instagram_handle?.replace(/^@/, "") || null,
          }
        : {}),
      ...(updates.tiktok_handle !== undefined
        ? { tiktok_handle: updates.tiktok_handle?.replace(/^@/, "") || null }
        : {}),
      ...(updates.logo_url !== undefined
        ? { logo_url: updates.logo_url || null }
        : {}),
    });

    return NextResponse.json({ shop });
  } catch (err) {
    console.error("Update shop error:", err);
    return NextResponse.json(
      { error: "Failed to update shop settings." },
      { status: 500 }
    );
  }
}
