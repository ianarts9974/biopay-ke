import type { Order, Product, Shop } from "@/types/database";

export const DELIVERY_ZONES = [
  "Nairobi CBD - Pick-up Mtaani",
  "Westlands / Kilimani",
  "Thika Road / Kiambu",
  "Nakuru",
  "Mombasa",
  "Upcountry Parcel / Wells Fargo",
] as const;

export function formatKES(amount: number): string {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

export function maskKenyanPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  let local = digits;
  if (digits.startsWith("254") && digits.length === 12) {
    local = `0${digits.slice(3)}`;
  }
  if (local.length === 10) {
    return `${local.slice(0, 4)} *** ${local.slice(7)}`;
  }
  return phone;
}

export function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BP-${num}`;
}

export function generateMpesaReceipt(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SL48${suffix}`;
}

export function buildWhatsappReceiptUrl(params: {
  shopWhatsapp: string;
  shopName: string;
  orderCode: string;
  mpesaReceipt: string;
  productName: string;
  quantity: number;
  amountKes: number;
  customerName: string;
  deliveryZone: string;
  deliveryNotes?: string | null;
}): string {
  const cleanNumber = params.shopWhatsapp.replace(/\D/g, "");
  const lines = [
    `Hi ${params.shopName}, I just paid via BioPay KE!`,
    ``,
    `*Order Code:* ${params.orderCode}`,
    `*M-Pesa Receipt:* ${params.mpesaReceipt}`,
    `*Item:* ${params.productName} (x${params.quantity})`,
    `*Amount Paid:* ${formatKES(params.amountKes)}`,
    `*Name:* ${params.customerName}`,
    `*Delivery Zone:* ${params.deliveryZone}`,
    params.deliveryNotes ? `*Note:* ${params.deliveryNotes}` : null,
  ].filter(Boolean);

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildWhatsappDispatchUrl(params: {
  customerPhone: string;
  customerName: string;
  shopName: string;
  orderCode: string;
  productName: string;
  deliveryZone: string;
}): string {
  const cleanNumber = params.customerPhone.replace(/\D/g, "");
  const msg = [
    `Hi ${params.customerName}, your order ${params.orderCode} from ${params.shopName} (${params.productName}) is confirmed and being dispatched to ${params.deliveryZone}.`,
    `Thank you for shopping with us!`,
  ].join(" ");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
}

export const DEMO_SHOPS: Shop[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    owner_id: "demo-owner-1",
    slug: "kicks-nairobi",
    name: "Kicks Nairobi",
    tagline:
      "Curated Nairobi sneakers & heavyweight streetwear. Same-day CBD & Westlands dispatch.",
    category: "Sneakers & Streetwear",
    instagram_handle: "kicks.nairobi",
    tiktok_handle: "kicksnairobi",
    whatsapp_number: "254712345678",
    mpesa_shortcode: "5428910",
    mpesa_type: "till",
    logo_url:
      "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=400&q=80",
    is_verified: true,
    created_at: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    owner_id: "demo-owner-2",
    slug: "glow-ke",
    name: "Glow KE",
    tagline:
      "Authentic dermatology skincare & Dubai signature fragrances. Kilimani & countrywide delivery.",
    category: "Skincare & Fragrance",
    instagram_handle: "glowke.official",
    tiktok_handle: "glowke",
    whatsapp_number: "254722987654",
    mpesa_shortcode: "4091820",
    mpesa_type: "paybill",
    logo_url:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80",
    is_verified: true,
    created_at: "2026-12-01T09:00:00.000Z",
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa101",
    shop_id: "11111111-1111-4111-8111-111111111101",
    name: "Jordan 4 Retro Military Black",
    description:
      "Smooth white leather upper with suede toe wrap. Boxed with extra laces. Sizes EU 40–45.",
    price_kes: 4500,
    category: "Sneakers",
    image_url:
      "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=900&q=85",
    stock_count: 14,
    in_stock: true,
    created_at: "2026-12-01T08:10:00.000Z",
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa102",
    shop_id: "11111111-1111-4111-8111-111111111101",
    name: "New Balance 9060 Sea Salt",
    description:
      "Sculpted dual-density ABZORB midsole with breathable mesh and suede overlays. Sizes EU 38–44.",
    price_kes: 5200,
    category: "Sneakers",
    image_url:
      "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=85",
    stock_count: 9,
    in_stock: true,
    created_at: "2026-12-01T08:15:00.000Z",
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa103",
    shop_id: "11111111-1111-4111-8111-111111111101",
    name: "Essentials Heavyweight Hoodie",
    description:
      "480gsm brushed fleece drop-shoulder fit in washed charcoal. Sizes S, M, L, XL.",
    price_kes: 3200,
    category: "Hoodies",
    image_url:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85",
    stock_count: 18,
    in_stock: true,
    created_at: "2026-12-01T08:20:00.000Z",
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa104",
    shop_id: "11111111-1111-4111-8111-111111111101",
    name: "Nike Dunk Low Panda",
    description:
      "Crisp black-and-white leather daily rotation staple. Sizes EU 37–45.",
    price_kes: 3800,
    category: "Sneakers",
    image_url:
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85",
    stock_count: 22,
    in_stock: true,
    created_at: "2026-12-01T08:25:00.000Z",
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa105",
    shop_id: "11111111-1111-4111-8111-111111111101",
    name: "Nairobi Utility Cargo Pant",
    description:
      "Ripstop cotton relaxed cargo with articulated knees and drawcord cuffs.",
    price_kes: 2800,
    category: "Streetwear",
    image_url:
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=85",
    stock_count: 11,
    in_stock: true,
    created_at: "2026-12-01T08:30:00.000Z",
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa106",
    shop_id: "11111111-1111-4111-8111-111111111101",
    name: "Carhartt WIP Acrylic Beanie",
    description:
      "Rib-knit stretch cuff beanie in obsidian black with woven square label.",
    price_kes: 1400,
    category: "Accessories",
    image_url:
      "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=900&q=85",
    stock_count: 0,
    in_stock: false,
    created_at: "2026-12-01T08:35:00.000Z",
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb201",
    shop_id: "22222222-2222-4222-8222-222222222202",
    name: "CeraVe Foaming Cleanser 236ml",
    description:
      "Gentle gel cleanser with 3 essential ceramides, niacinamide & hyaluronic acid for normal to oily skin.",
    price_kes: 2400,
    category: "Cleansers",
    image_url:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85",
    stock_count: 25,
    in_stock: true,
    created_at: "2026-12-01T09:10:00.000Z",
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb202",
    shop_id: "22222222-2222-4222-8222-222222222202",
    name: "Lattafa Yara EDP 100ml",
    description:
      "Creamy tropical vanilla, heliotrope & warm sandalwood long-wear Eau de Parfum.",
    price_kes: 3800,
    category: "Fragrance",
    image_url:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85",
    stock_count: 12,
    in_stock: true,
    created_at: "2026-12-01T09:15:00.000Z",
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb203",
    shop_id: "22222222-2222-4222-8222-222222222202",
    name: "La Roche-Posay Anthelios SPF 50+",
    description:
      "Ultra-light invisible fluid sunscreen with zero white cast on melanin-rich skin. 50ml.",
    price_kes: 2900,
    category: "Sunscreen",
    image_url:
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85",
    stock_count: 16,
    in_stock: true,
    created_at: "2026-12-01T09:20:00.000Z",
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb204",
    shop_id: "22222222-2222-4222-8222-222222222202",
    name: "The Ordinary Niacinamide 10% + Zinc",
    description:
      "High-strength vitamin & mineral blemish serum to refine pores and balance excess oil. 30ml.",
    price_kes: 1850,
    category: "Serums",
    image_url:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85",
    stock_count: 20,
    in_stock: true,
    created_at: "2026-12-01T09:25:00.000Z",
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb205",
    shop_id: "22222222-2222-4222-8222-222222222202",
    name: "Lattafa Khamrah Qahwa EDP 100ml",
    description:
      "Spiced roasted coffee, praline, cinnamon & cardamom unisex signature scent.",
    price_kes: 4400,
    category: "Fragrance",
    image_url:
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85",
    stock_count: 8,
    in_stock: true,
    created_at: "2026-12-01T09:30:00.000Z",
  },
];

export const DEMO_ORDERS: Order[] = [
  {
    id: "ord-demo-4821",
    order_code: "BP-4821",
    shop_id: "11111111-1111-4111-8111-111111111101",
    product_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa101",
    quantity: 1,
    customer_name: "Brian Kamau",
    customer_phone: "254712849302",
    delivery_zone: "Nairobi CBD - Pick-up Mtaani",
    delivery_notes: "Size EU 43 please, Bazaar shop.",
    amount_kes: 4500,
    checkout_request_id: "ws_CO_04122026112001_seed1",
    mpesa_receipt: "SL48K92P1X",
    status: "paid",
    created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-demo-4822",
    order_code: "BP-4822",
    shop_id: "11111111-1111-4111-8111-111111111101",
    product_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa103",
    quantity: 2,
    customer_name: "Faith Wanjiku",
    customer_phone: "254723910442",
    delivery_zone: "Westlands / Kilimani",
    delivery_notes: "1x Size M, 1x Size L. Ring gate at Sarit.",
    amount_kes: 6400,
    checkout_request_id: "ws_CO_04122026114502_seed2",
    mpesa_receipt: "SL48M10R8Q",
    status: "paid",
    created_at: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-demo-4823",
    order_code: "BP-4823",
    shop_id: "11111111-1111-4111-8111-111111111101",
    product_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa102",
    quantity: 1,
    customer_name: "Kevin Ochieng",
    customer_phone: "254701554890",
    delivery_zone: "Nakuru",
    delivery_notes: "Size EU 42 via EasyCoach.",
    amount_kes: 5200,
    checkout_request_id: "ws_CO_04122026121003_seed3",
    mpesa_receipt: null,
    status: "pending",
    created_at: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-demo-4824",
    order_code: "BP-4824",
    shop_id: "22222222-2222-4222-8222-222222222202",
    product_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb202",
    quantity: 1,
    customer_name: "Amina Hassan",
    customer_phone: "254790331209",
    delivery_zone: "Mombasa",
    delivery_notes: "Wrap securely, Nyali pickup.",
    amount_kes: 3800,
    checkout_request_id: "ws_CO_04122026123004_seed4",
    mpesa_receipt: "SL48Q77V2N",
    status: "paid",
    created_at: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
];

interface DemoStore {
  shops: Shop[];
  products: Product[];
  orders: Order[];
}

const globalForDemo = globalThis as unknown as {
  __biopayDemoStore?: DemoStore;
};

export function getDemoStore(): DemoStore {
  if (!globalForDemo.__biopayDemoStore) {
    globalForDemo.__biopayDemoStore = {
      shops: structuredClone(DEMO_SHOPS),
      products: structuredClone(DEMO_PRODUCTS),
      orders: structuredClone(DEMO_ORDERS),
    };
  }
  return globalForDemo.__biopayDemoStore;
}
