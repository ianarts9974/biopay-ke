import { NextResponse } from "next/server";
import { z } from "zod";
import { initiateStkPush, isDarajaDemoMode, kenyanPhoneSchema } from "@/lib/daraja";
import { getProductById, getShopById } from "@/lib/data";
import {
  DELIVERY_ZONES,
  generateOrderCode,
  getDemoStore,
} from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createAdminSupabaseClient } from "@/lib/supabase-server";
import type { Order } from "@/types/database";

const stkPushSchema = z.object({
  shopId: z.string().min(1, "Missing shop identifier"),
  productId: z.string().min(1, "Missing product identifier"),
  quantity: z.number().int().min(1).max(20),
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(80, "Name is too long"),
  customerPhone: kenyanPhoneSchema,
  deliveryZone: z
    .string()
    .trim()
    .refine(
      (val) => (DELIVERY_ZONES as readonly string[]).includes(val) || val.length >= 2,
      "Please select a delivery zone"
    ),
  deliveryNotes: z.string().trim().max(240).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = stkPushSchema.safeParse(rawBody);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    const {
      shopId,
      productId,
      quantity,
      customerName,
      customerPhone,
      deliveryZone,
      deliveryNotes,
    } = parsed.data;

    const [shop, product] = await Promise.all([
      getShopById(shopId),
      getProductById(productId),
    ]);

    if (!shop) {
      return NextResponse.json({ error: "Shop not found." }, { status: 404 });
    }

    if (!product || product.shop_id !== shop.id) {
      return NextResponse.json(
        { error: "Product not found in this shop." },
        { status: 404 }
      );
    }

    if (!product.in_stock || product.stock_count < 1) {
      return NextResponse.json(
        { error: "Sorry, this item is currently out of stock." },
        { status: 409 }
      );
    }

    if (quantity > product.stock_count) {
      return NextResponse.json(
        {
          error: `Only ${product.stock_count} unit(s) left in stock.`,
        },
        { status: 409 }
      );
    }

    // Never trust client price: compute authoritative KES total from DB
    const amountKes = product.price_kes * quantity;
    const orderCode = generateOrderCode();

    const stkResult = await initiateStkPush({
      phone: customerPhone,
      amountKes,
      orderCode,
      shopName: shop.name,
      shortcode: shop.mpesa_shortcode,
      mpesaType: shop.mpesa_type,
    });

    const admin = isSupabaseConfigured() ? createAdminSupabaseClient() : null;

    if (admin) {
      const { data: inserted, error: insertError } = await admin
        .from("orders")
        .insert({
          order_code: orderCode,
          shop_id: shop.id,
          product_id: product.id,
          quantity,
          customer_name: customerName,
          customer_phone: customerPhone,
          delivery_zone: deliveryZone,
          delivery_notes: deliveryNotes || null,
          amount_kes: amountKes,
          checkout_request_id: stkResult.CheckoutRequestID,
          mpesa_receipt: null,
          status: "pending",
        })
        .select("id, order_code, checkout_request_id, amount_kes, status")
        .single();

      if (insertError || !inserted) {
        console.error("Supabase order insert failed:", insertError);
        return NextResponse.json(
          { error: "Failed to create order record." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        orderId: inserted.id,
        orderCode: inserted.order_code,
        checkoutRequestId: inserted.checkout_request_id,
        amountKes: inserted.amount_kes,
        status: inserted.status,
        demoMode: stkResult.isDemo || isDarajaDemoMode(),
        customerMessage: stkResult.CustomerMessage,
      });
    }

    // Fallback to in-memory demo store when Supabase service role is not configured
    const demoStore = getDemoStore();
    const orderId = `ord_${crypto.randomUUID()}`;
    const newOrder: Order = {
      id: orderId,
      order_code: orderCode,
      shop_id: shop.id,
      product_id: product.id,
      quantity,
      customer_name: customerName,
      customer_phone: customerPhone,
      delivery_zone: deliveryZone,
      delivery_notes: deliveryNotes || null,
      amount_kes: amountKes,
      checkout_request_id: stkResult.CheckoutRequestID,
      mpesa_receipt: null,
      status: "pending",
      created_at: new Date().toISOString(),
    };

    demoStore.orders.unshift(newOrder);

    return NextResponse.json({
      orderId: newOrder.id,
      orderCode: newOrder.order_code,
      checkoutRequestId: newOrder.checkout_request_id,
      amountKes: newOrder.amount_kes,
      status: newOrder.status,
      demoMode: true,
      customerMessage: stkResult.CustomerMessage,
    });
  } catch (err) {
    console.error("STK push error:", err);
    const message =
      err instanceof Error
        ? err.message
        : "Unable to initiate M-Pesa STK Push.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
