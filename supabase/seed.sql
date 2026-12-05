-- =============================================================================
-- BioPay KE — Seed Data (2 Kenyan Social Sellers + Products + Sample Orders)
-- =============================================================================

-- Clear existing demo slugs cleanly if re-seeding
delete from public.shops where slug in ('kicks-nairobi', 'glow-ke');

with inserted_shops as (
  insert into public.shops (
    id,
    slug,
    name,
    tagline,
    category,
    instagram_handle,
    tiktok_handle,
    whatsapp_number,
    mpesa_shortcode,
    mpesa_type,
    logo_url,
    is_verified
  ) values
  (
    '11111111-1111-4111-8111-111111111101',
    'kicks-nairobi',
    'Kicks Nairobi',
    'Curated Nairobi sneakers & heavyweight streetwear. Same-day CBD & Westlands dispatch.',
    'Sneakers & Streetwear',
    'kicks.nairobi',
    'kicksnairobi',
    '254712345678',
    '5428910',
    'till',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=400&q=80',
    true
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'glow-ke',
    'Glow KE',
    'Authentic dermatology skincare & Dubai signature fragrances. Kilimani & countrywide delivery.',
    'Skincare & Fragrance',
    'glowke.official',
    'glowke',
    '254722987654',
    '4091820',
    'paybill',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80',
    true
  )
  returning id, slug
)
insert into public.products (
  id,
  shop_id,
  name,
  description,
  price_kes,
  category,
  image_url,
  stock_count,
  in_stock
) values
-- Kicks Nairobi Products
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa101',
  '11111111-1111-4111-8111-111111111101',
  'Jordan 4 Retro Military Black',
  'Smooth white leather upper with suede toe wrap. Comes boxed with extra laces. Sizes EU 40–45.',
  4500,
  'Sneakers',
  'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=900&q=85',
  14,
  true
),
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa102',
  '11111111-1111-4111-8111-111111111101',
  'New Balance 9060 Sea Salt',
  'Sculpted dual-density ABZORB midsole with breathable mesh and suede overlays. Sizes EU 38–44.',
  5200,
  'Sneakers',
  'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=85',
  9,
  true
),
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa103',
  '11111111-1111-4111-8111-111111111101',
  'Essentials Heavyweight Hoodie',
  '480gsm brushed fleece drop-shoulder fit in washed charcoal. Sizes S, M, L, XL.',
  3200,
  'Hoodies',
  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85',
  18,
  true
),
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa104',
  '11111111-1111-4111-8111-111111111101',
  'Nike Dunk Low Panda',
  'Crisp black-and-white leather daily rotation staple. Sizes EU 37–45.',
  3800,
  'Sneakers',
  'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85',
  22,
  true
),
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa105',
  '11111111-1111-4111-8111-111111111101',
  'Nairobi Utility Cargo Pant',
  'Ripstop cotton relaxed cargo with articulated knees and drawcord cuffs.',
  2800,
  'Streetwear',
  'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=85',
  11,
  true
),
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa106',
  '11111111-1111-4111-8111-111111111101',
  'Carhartt WIP Acrylic Beanie',
  'Rib-knit stretch cuff beanie in obsidian black with woven square label.',
  1400,
  'Accessories',
  'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=900&q=85',
  0,
  false
),

-- Glow KE Products
(
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb201',
  '22222222-2222-4222-8222-222222222202',
  'CeraVe Foaming Cleanser 236ml',
  'Gentle gel cleanser with 3 essential ceramides, niacinamide & hyaluronic acid for normal to oily skin.',
  2400,
  'Cleansers',
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85',
  25,
  true
),
(
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb202',
  '22222222-2222-4222-8222-222222222202',
  'Lattafa Yara EDP 100ml',
  'Creamy tropical vanilla, heliotrope & warm sandalwood long-wear Eau de Parfum.',
  3800,
  'Fragrance',
  'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85',
  12,
  true
),
(
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb203',
  '22222222-2222-4222-8222-222222222202',
  'La Roche-Posay Anthelios SPF 50+',
  'Ultra-light invisible fluid sunscreen with zero white cast on melanin-rich skin. 50ml.',
  2900,
  'Sunscreen',
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85',
  16,
  true
),
(
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb204',
  '22222222-2222-4222-8222-222222222202',
  'The Ordinary Niacinamide 10% + Zinc',
  'High-strength vitamin & mineral blemish serum to refine pores and balance excess oil. 30ml.',
  1850,
  'Serums',
  'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85',
  20,
  true
),
(
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb205',
  '22222222-2222-4222-8222-222222222202',
  'Lattafa Khamrah Qahwa EDP 100ml',
  'Spiced roasted coffee, praline, cinnamon & cardamom unisex signature scent.',
  4400,
  'Fragrance',
  'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85',
  8,
  true
);

-- Sample Orders for Dashboard Demo
insert into public.orders (
  order_code,
  shop_id,
  product_id,
  quantity,
  customer_name,
  customer_phone,
  delivery_zone,
  delivery_notes,
  amount_kes,
  checkout_request_id,
  mpesa_receipt,
  status
) values
(
  'BP-4821',
  '11111111-1111-4111-8111-111111111101',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa101',
  1,
  'Brian Kamau',
  '254712849302',
  'Nairobi CBD - Pick-up Mtaani',
  'Size EU 43 please, Bazaar shop.',
  4500,
  'ws_CO_04122026112001_seed1',
  'SL48K92P1X',
  'paid'
),
(
  'BP-4822',
  '11111111-1111-4111-8111-111111111101',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa103',
  2,
  'Faith Wanjiku',
  '254723910442',
  'Westlands / Kilimani',
  '1x Size M, 1x Size L. Ring gate at Sarit.',
  6400,
  'ws_CO_04122026114502_seed2',
  'SL48M10R8Q',
  'paid'
),
(
  'BP-4823',
  '11111111-1111-4111-8111-111111111101',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa102',
  1,
  'Kevin Ochieng',
  '254701554890',
  'Nakuru',
  'Size EU 42 via EasyCoach.',
  5200,
  'ws_CO_04122026121003_seed3',
  null,
  'pending'
),
(
  'BP-4824',
  '22222222-2222-4222-8222-222222222202',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb202',
  1,
  'Amina Hassan',
  '254790331209',
  'Mombasa',
  'Wrap securely, Nyali pickup.',
  3800,
  'ws_CO_04122026123004_seed4',
  'SL48Q77V2N',
  'paid'
);
