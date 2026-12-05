import { NextResponse } from "next/server";
import { DEMO_COOKIE_NAME } from "@/lib/merchant-session";
import { getDemoStore } from "@/lib/demo-data";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { slug?: string };
    const demoStore = getDemoStore();
    const targetSlug =
      body.slug && demoStore.shops.some((s) => s.slug === body.slug)
        ? body.slug
        : "kicks-nairobi";

    const response = NextResponse.json({ ok: true, slug: targetSlug });
    response.cookies.set(DEMO_COOKIE_NAME, targetSlug, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Failed to enter demo mode." }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(DEMO_COOKIE_NAME);
  return response;
}
