import type { Banner, Category, Offer, Product, Review, StorefrontData } from '../types';

export const BRAND_DP_LOGO = '/assets/aistudio/image_83b0abe8.png';
export const BOUTIQUE_SHOP_PHOTO = '/assets/aistudio/image_83bdf244.png';

export const DEFAULT_SETTINGS: Record<string, string> = {
  brand_name: 'NAHID FASHION DESIGNER',
  business_address: 'Kasba Kandhala, District Shamli, Uttar Pradesh, India',
  whatsapp_number: '+91 7500491429',
  contact_email: 'atelier@nahidfashiondesigner.com',
  opening_hours: 'Monday – Saturday, 10:30 AM – 8:00 PM IST',
  announcement_text:
    'Bespoke Bridal & Festive Couture — Complimentary Domestic Shipping Above ₹4,999',
  about_headline: 'Handcrafted Heritage from Kasba Kandhala',
  about_story:
    'Rooted in the artisanal craft traditions of Uttar Pradesh, Nahid Fashion Designer unites intricate hand zardozi, fine Banarasi silks, and architectural contemporary silhouettes for discerning patrons across India and worldwide.',
  instagram_handle: '@nahidfashiondesigner',
  map_embed_url: '',
  map_lat: '',
  map_lng: '',
  free_shipping_threshold: '4999',
  standard_delivery_fee: '199',
  cod_enabled: 'true',
  cod_max_amount: '50000',
};

export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 1,
    name: "Women's Fashion",
    slug: 'womens-fashion',
    description: "Contemporary luxury silhouettes, draped gowns, and tailored women's couture.",
    sort_order: 1,
    is_active: 1,
  },
  {
    id: 2,
    name: "Men's Fashion",
    slug: 'mens-fashion',
    description: 'Bespoke sherwanis, bandhgalas, and ceremonial menswear.',
    sort_order: 2,
    is_active: 1,
  },
  {
    id: 3,
    name: 'Ethnic Wear',
    slug: 'ethnic-wear',
    description: 'Handwoven sarees, embroidered kurtas, and festive separates.',
    sort_order: 3,
    is_active: 1,
  },
  {
    id: 4,
    name: 'Traditional Wear',
    slug: 'traditional-wear',
    description: 'Heirloom weaves and timeless ceremonial attire.',
    sort_order: 4,
    is_active: 1,
  },
  {
    id: 5,
    name: 'Designer Outfits',
    slug: 'designer-outfits',
    description: 'Runway-inspired statement ensembles crafted in small batches.',
    sort_order: 5,
    is_active: 1,
  },
  {
    id: 6,
    name: 'Party Wear',
    slug: 'party-wear',
    description: 'Evening velvet anarkalis, cocktail drapes, and reception attire.',
    sort_order: 6,
    is_active: 1,
  },
  {
    id: 7,
    name: 'Bridal Collection',
    slug: 'bridal-collection',
    description: 'Hand-embroidered bridal lehengas and trousseau couture.',
    sort_order: 7,
    is_active: 1,
  },
  {
    id: 8,
    name: 'New Arrivals',
    slug: 'new-arrivals',
    description: 'Latest seasonal releases from the Nahid Fashion Designer atelier.',
    sort_order: 8,
    is_active: 1,
  },
  {
    id: 9,
    name: 'Accessories',
    slug: 'accessories',
    description: 'Zardozi potli clutches, handcrafted jewellery, and silk stoles.',
    sort_order: 9,
    is_active: 1,
  },
];

export const FALLBACK_BANNERS: Banner[] = [
  {
    id: 1,
    title: 'Discover Your Style. Define Your Elegance.',
    subtitle:
      'Bespoke bridal lehengas, pearl-embroidered designer suits, and contemporary heirloom silhouettes crafted in Kasba Kandhala.',
    cta_label: 'Shop Collection',
    cta_link: '/shop',
    image_url: BOUTIQUE_SHOP_PHOTO,
    sort_order: 1,
    is_active: 1,
  },
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Gulbahar Violet & Mint Zardozi Peplum Lehenga',
    slug: 'gulbahar-violet-mint-zardozi-peplum-lehenga',
    sku: 'NFD-BR-001',
    category_slug: 'bridal-collection',
    categories: ['bridal-collection', 'womens-fashion', 'designer-outfits', 'new-arrivals'],
    description:
      'Hand-embroidered paneled peplum choli and flared bridal lehenga crafted in plush royal violet velvet and mint silk panels, adorned with intricate silver-gold zardozi floral motifs and a scalloped net dupatta.',
    fabric_care:
      '100% Pure Mulberry Silk, Velvet & Net Organza. Dry clean only. Store wrapped in breathable muslin.',
    regular_price: 42500,
    discounted_price: 36900,
    effective_price: 36900,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Tailored'],
    colors: ['Royal Violet & Mint', 'Deep Plum & Sage'],
    images: ['/assets/aistudio/image_a88367ab.png', '/assets/aistudio/image_df681c08.png'],
    stock: 6,
    is_new_arrival: true,
    is_trending: true,
    is_best_seller: true,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 2,
    name: 'Aab-e-Ruh Royal Teal Pearl Embroidered Suit',
    slug: 'aab-e-ruh-royal-teal-pearl-embroidered-suit',
    sku: 'NFD-WF-002',
    category_slug: 'womens-fashion',
    categories: ['womens-fashion', 'ethnic-wear', 'designer-outfits', 'new-arrivals'],
    description:
      'Tailored royal teal straight-cut silk kurta ensemble accented with delicate pearl-drop floral neckline embroidery, scalloped organza trouser cuffs, and a matching sheer net dupatta.',
    fabric_care: 'Pure Silk Crepe & Organza Net. Specialist dry clean only.',
    regular_price: 12900,
    discounted_price: 10499,
    effective_price: 10499,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Royal Teal Blue', 'Deep Sapphire'],
    images: ['/assets/aistudio/image_063fc534.png'],
    stock: 14,
    is_new_arrival: true,
    is_trending: true,
    is_best_seller: true,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 3,
    name: 'Shahi Crimson Velvet Gold Zardozi Gown',
    slug: 'shahi-crimson-velvet-gold-zardozi-gown',
    sku: 'NFD-BR-003',
    category_slug: 'bridal-collection',
    categories: ['bridal-collection', 'traditional-wear', 'designer-outfits', 'party-wear'],
    description:
      'Regal floor-length crimson velvet bridal Anarkali lehenga gown richly embellished with architectural gold zari arches, floral motifs, and an ornate bordered tulle dupatta.',
    fabric_care: 'Pure Micro-Velvet with Silk Lining. Dry clean only; steam lightly inside-out.',
    regular_price: 48900,
    discounted_price: 41900,
    effective_price: 41900,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Tailored'],
    colors: ['Crimson Maroon', 'Royal Ruby'],
    images: ['/assets/aistudio/image_df681c08.png', '/assets/aistudio/image_a88367ab.png'],
    stock: 5,
    is_new_arrival: true,
    is_trending: true,
    is_best_seller: true,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 4,
    name: 'Noorani Lilac 3D Floral & Pearl Designer Suit',
    slug: 'noorani-lilac-3d-floral-pearl-suit',
    sku: 'NFD-PW-004',
    category_slug: 'party-wear',
    categories: ['party-wear', 'womens-fashion', 'designer-outfits', 'new-arrivals'],
    description:
      'Lavender net and crepe designer ensemble featuring handcrafted 3D floral applique, cascading pearl-beaded bell sleeves, scalloped hem detailing, and lattice-cutwork trousers.',
    fabric_care: 'Embroidered Organza Net & Crepe. Specialist dry clean only.',
    regular_price: 14500,
    discounted_price: 11800,
    effective_price: 11800,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Lavender Lilac', 'Soft Violet'],
    images: ['/assets/aistudio/image_6b1546be.png', '/assets/aistudio/image_9904ef48.png'],
    stock: 10,
    is_new_arrival: true,
    is_trending: true,
    is_best_seller: false,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 5,
    name: 'Gulistan Rose Pink Pearl & Floral Suit',
    slug: 'gulistan-rose-pink-pearl-floral-suit',
    sku: 'NFD-DO-005',
    category_slug: 'designer-outfits',
    categories: ['designer-outfits', 'party-wear', 'womens-fashion', 'new-arrivals'],
    description:
      'Rose-pink georgette and embroidered net three-piece couture suit showcasing pearl-tassel neckline work, tiered scalloped sleeves, and criss-cross pearl-trimmed trousers.',
    fabric_care: 'Pure Georgette & Silk Organza. Dry clean only.',
    regular_price: 14500,
    discounted_price: 11999,
    effective_price: 11999,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Rose Pink', 'Blush Rose'],
    images: ['/assets/aistudio/image_9904ef48.png', '/assets/aistudio/image_6b1546be.png'],
    stock: 12,
    is_new_arrival: true,
    is_trending: true,
    is_best_seller: true,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 6,
    name: 'Nazneen Butterfly Embroidered Designer Suit',
    slug: 'nazneen-butterfly-embroidered-suit',
    sku: 'NFD-ET-006',
    category_slug: 'ethnic-wear',
    categories: ['ethnic-wear', 'womens-fashion', 'traditional-wear', 'designer-outfits'],
    description:
      'Signature straight silhouette ensemble finished with resham butterfly and floral vine embroidery, front-slit tailored trousers, and a scalloped embroidered chiffon dupatta across eight shades.',
    fabric_care: 'Pure Viscose Georgette & Chiffon. Dry clean only.',
    regular_price: 9800,
    discounted_price: 7999,
    effective_price: 7999,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      'Midnight Navy',
      'Royal Teal',
      'Burgundy',
      'Emerald',
      'Chocolate',
      'Olive',
      'Plum',
      'Ruby',
    ],
    images: ['/assets/aistudio/image_4b41fa3a.png'],
    stock: 18,
    is_new_arrival: false,
    is_trending: true,
    is_best_seller: true,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 7,
    name: 'Zeenat Festive Velvet & Pearl Sharara Set',
    slug: 'zeenat-festive-velvet-pearl-sharara-set',
    sku: 'NFD-TR-007',
    category_slug: 'traditional-wear',
    categories: ['traditional-wear', 'ethnic-wear', 'party-wear'],
    description:
      'Festive heirloom kids ensemble pairing a plush maroon velvet kurti edged with pearl trims and sheer starry sleeves alongside a lustrous ivory flared sharara and embroidered dupatta.',
    fabric_care: 'Soft Micro-Velvet & Satin Silk. Gentle dry clean only.',
    regular_price: 6800,
    discounted_price: 5499,
    effective_price: 5499,
    sizes: ['4-5 Yrs', '6-7 Yrs', '8-9 Yrs', '10-11 Yrs', '12-13 Yrs'],
    colors: ['Maroon & Pearl White'],
    images: ['/assets/aistudio/image_76beea54.png'],
    stock: 15,
    is_new_arrival: false,
    is_trending: true,
    is_best_seller: false,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 8,
    name: 'Zoya Tiered Ruffle Gharara Couture Set',
    slug: 'zoya-tiered-ruffle-gharara-couture-set',
    sku: 'NFD-NA-008',
    category_slug: 'new-arrivals',
    categories: ['new-arrivals', 'party-wear', 'designer-outfits'],
    description:
      'Festive tiered ruffle peplum kurti with metallic ribbon edging and matching layered flared gharara crafted in lightweight organza georgette for weddings and celebrations.',
    fabric_care: 'Silk Organza & Crepe Lining. Dry clean only.',
    regular_price: 6400,
    discounted_price: 5199,
    effective_price: 5199,
    sizes: ['4-5 Yrs', '6-7 Yrs', '8-9 Yrs', '10-11 Yrs', '12-13 Yrs'],
    colors: ['Navy Blue', 'Lilac', 'Olive', 'Maroon', 'Rose Pink', 'Pearl Cream'],
    images: ['/assets/aistudio/image_5abdea55.png'],
    stock: 20,
    is_new_arrival: true,
    is_trending: false,
    is_best_seller: true,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 9,
    name: 'Nahid Floral Ivory & Ombre Rose Gharara Suit',
    slug: 'nahid-floral-ivory-ombre-rose-gharara-suit',
    sku: 'NFD-ET-009',
    category_slug: 'ethnic-wear',
    categories: ['ethnic-wear', 'womens-fashion', 'new-arrivals', 'traditional-wear'],
    description:
      'Exclusive Nahid Collection digitally floral-printed ivory organza kurta embellished with zari lace borders, paired with a flowing pink-ombre gharara and matching bordered dupatta.',
    fabric_care: 'Pure Organza & Chiffon. Dry clean only.',
    regular_price: 11500,
    discounted_price: 9499,
    effective_price: 9499,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Ivory & Ombre Rose'],
    images: ['/assets/aistudio/image_0b2e374c.png'],
    stock: 11,
    is_new_arrival: true,
    is_trending: true,
    is_best_seller: false,
    is_active: true,
    created_at: '2026-11-30T10:00:00.000Z',
  },
];

export function getFallbackOffers(): Offer[] {
  const now = Date.now();
  const daysFromNow = (days: number) => new Date(now + days * 86400000).toISOString();
  const yesterday = new Date(now - 86400000).toISOString();

  return [
    {
      id: 1,
      title: 'Royal Bridal Trousseau Privilege',
      subtitle: 'Flat 15% Off Bridal & Designer Couture',
      description:
        'Enjoy a flat 15% privilege on bespoke bridal lehengas and designer ensembles ordered online or reserved with our atelier.',
      offer_type: 'flat_percentage',
      discount_type: 'percentage',
      discount_value: 15,
      min_order_amount: 15000,
      coupon_code: 'NAHID15',
      applicable_category: 'bridal-collection',
      banner_image: '/assets/aistudio/image_a88367ab.png',
      starts_at: yesterday,
      expires_at: daysFromNow(45),
      is_active: 1,
    },
    {
      id: 2,
      title: 'Festive Season Atelier Celebration',
      subtitle: '₹2,500 Instant Savings on Ethnic & Party Wear',
      description:
        'Celebrate upcoming weddings and festive gatherings with ₹2,500 instant savings on orders of ₹12,000 or more.',
      offer_type: 'festival',
      discount_type: 'flat',
      discount_value: 2500,
      min_order_amount: 12000,
      coupon_code: 'FESTIVE2500',
      applicable_category: 'all',
      banner_image: '/assets/aistudio/image_063fc534.png',
      starts_at: yesterday,
      expires_at: daysFromNow(30),
      is_active: 1,
    },
    {
      id: 3,
      title: 'Buy One Get One — Festive Designer Suits',
      subtitle: '25% Savings on Paired Designer Outfits',
      description:
        'Select any two eligible designer ensembles and enjoy 25% savings automatically at checkout with code BOGOCOUTURE.',
      offer_type: 'bogo',
      discount_type: 'percentage',
      discount_value: 25,
      min_order_amount: 10000,
      coupon_code: 'BOGOCOUTURE',
      applicable_category: 'designer-outfits',
      banner_image: '/assets/aistudio/image_6b1546be.png',
      starts_at: yesterday,
      expires_at: daysFromNow(21),
      is_active: 1,
    },
    {
      id: 4,
      title: '72-Hour Limited Couture Flash Privilege',
      subtitle: 'Extra 10% Off New Arrivals',
      description:
        'Limited-time atelier release offer valid across all newly launched bridal, ethnic, and festive silhouettes.',
      offer_type: 'limited_time',
      discount_type: 'percentage',
      discount_value: 10,
      min_order_amount: 5000,
      coupon_code: 'NEWCOUTURE10',
      applicable_category: 'new-arrivals',
      banner_image: '/assets/aistudio/image_9904ef48.png',
      starts_at: yesterday,
      expires_at: daysFromNow(3),
      is_active: 1,
    },
    {
      id: 5,
      title: 'Bridal & Family Trousseau Combo Deal',
      subtitle: '₹5,000 Off Paired Wedding Ensembles',
      description:
        'Curate bridal lehenga and festive family outfits together and unlock ₹5,000 off orders above ₹45,000.',
      offer_type: 'combo',
      discount_type: 'flat',
      discount_value: 5000,
      min_order_amount: 45000,
      coupon_code: 'COUPLE5000',
      applicable_category: 'all',
      banner_image: '/assets/aistudio/image_df681c08.png',
      starts_at: yesterday,
      expires_at: daysFromNow(60),
      is_active: 1,
    },
    {
      id: 6,
      title: 'Atelier Welcome Special Discount',
      subtitle: '₹1,000 Off Your First Online Order',
      description:
        'First-time online patrons receive ₹1,000 off any couture or ethnic wear order above ₹6,000.',
      offer_type: 'special_discount',
      discount_type: 'flat',
      discount_value: 1000,
      min_order_amount: 6000,
      coupon_code: 'WELCOME1000',
      applicable_category: 'all',
      banner_image: '/assets/aistudio/image_0b2e374c.png',
      starts_at: yesterday,
      expires_at: daysFromNow(90),
      is_active: 1,
    },
  ];
}

export const FALLBACK_REVIEWS: Review[] = [
  {
    id: 1,
    product_id: 1,
    author_name: 'Ayesha Siddiqui',
    author_city: 'New Delhi',
    rating: 5,
    title: 'Exquisite Zardozi Craftsmanship',
    comment:
      'The hand embroidery on my Gulbahar violet & mint lehenga exceeded every expectation. The fitting arrived exact to measurements and the silk dupatta felt weightless.',
    is_verified_purchase: 1,
    is_approved: 1,
    show_on_home: 1,
    created_at: '2026-11-30T10:00:00.000Z',
    product_name: 'Gulbahar Violet & Mint Zardozi Peplum Lehenga',
    product_slug: 'gulbahar-violet-mint-zardozi-peplum-lehenga',
  },
  {
    id: 2,
    product_id: 2,
    author_name: 'Sana Parveen',
    author_city: 'Lucknow',
    rating: 5,
    title: 'Graceful Royal Teal Detailing',
    comment:
      'Ordered the Aab-e-Ruh Royal Teal Pearl Suit for a family reception. The pearl neckline and scalloped trouser cuffs drew compliments all evening.',
    is_verified_purchase: 1,
    is_approved: 1,
    show_on_home: 1,
    created_at: '2026-11-30T10:00:00.000Z',
    product_name: 'Aab-e-Ruh Royal Teal Pearl Embroidered Suit',
    product_slug: 'aab-e-ruh-royal-teal-pearl-embroidered-suit',
  },
  {
    id: 3,
    product_id: 3,
    author_name: 'Meera Chauhan',
    author_city: 'Dehradun',
    rating: 5,
    title: 'Regal Crimson Velvet Bridal Gown',
    comment:
      'True heirloom quality velvet and zari work. Delivery to Dehradun was prompt and neatly packaged in breathable garment bags.',
    is_verified_purchase: 1,
    is_approved: 1,
    show_on_home: 1,
    created_at: '2026-11-30T10:00:00.000Z',
    product_name: 'Shahi Crimson Velvet Gold Zardozi Gown',
    product_slug: 'shahi-crimson-velvet-gold-zardozi-gown',
  },
  {
    id: 4,
    product_id: 4,
    author_name: 'Farah Naqvi',
    author_city: 'Shamli',
    rating: 5,
    title: 'Dreamy Lilac 3D Floral Finish',
    comment:
      'Visited Nahid Fashion Designer in Kasba Kandhala and ordered online for my sister as well. Delicate pearl finishing and attentive WhatsApp styling support.',
    is_verified_purchase: 1,
    is_approved: 1,
    show_on_home: 1,
    created_at: '2026-11-30T10:00:00.000Z',
    product_name: 'Noorani Lilac 3D Floral & Pearl Designer Suit',
    product_slug: 'noorani-lilac-3d-floral-pearl-suit',
  },
];

export function getFallbackStorefront(): StorefrontData {
  return {
    settings: DEFAULT_SETTINGS,
    categories: FALLBACK_CATEGORIES,
    banners: FALLBACK_BANNERS,
    offers: getFallbackOffers(),
    products: FALLBACK_PRODUCTS,
    newArrivals: FALLBACK_PRODUCTS.filter((p) => p.is_new_arrival),
    trending: FALLBACK_PRODUCTS.filter((p) => p.is_trending),
    bestSellers: FALLBACK_PRODUCTS.filter((p) => p.is_best_seller),
    reviews: FALLBACK_REVIEWS,
  };
}

export function validateFallbackCoupon(
  couponCode: string,
  items: Array<{ productId: number; quantity: number }>,
  customOffers?: Offer[],
  customProducts?: Product[]
): {
  valid: boolean;
  couponCode?: string;
  discountAmount?: number;
  offerTitle?: string;
  error?: string;
} {
  const code = couponCode.trim().toUpperCase();
  const offers = customOffers?.length ? customOffers : getFallbackOffers();
  const catalogProducts = customProducts?.length ? customProducts : FALLBACK_PRODUCTS;
  const offer = offers.find((o) => o.is_active && o.coupon_code?.toUpperCase() === code);
  if (!offer) {
    return { valid: false, error: 'Coupon code is invalid or expired.' };
  }

  let eligibleSubtotal = 0;
  for (const item of items) {
    const product = catalogProducts.find((p) => p.id === item.productId);
    if (!product) continue;
    const lineTotal = product.effective_price * item.quantity;
    if (
      !offer.applicable_category ||
      offer.applicable_category === 'all' ||
      product.category_slug === offer.applicable_category ||
      product.categories.includes(offer.applicable_category)
    ) {
      eligibleSubtotal += lineTotal;
    }
  }

  if (eligibleSubtotal <= 0) {
    return {
      valid: false,
      error: `This code applies only to ${offer.applicable_category || 'eligible'} pieces.`,
    };
  }
  if (eligibleSubtotal < offer.min_order_amount) {
    return {
      valid: false,
      error: `Minimum eligible order of ₹${offer.min_order_amount.toLocaleString('en-IN')} required for ${offer.coupon_code}.`,
    };
  }

  const discountAmount =
    offer.discount_type === 'percentage'
      ? Math.round((eligibleSubtotal * offer.discount_value) / 100)
      : Math.min(eligibleSubtotal, offer.discount_value);

  return {
    valid: true,
    couponCode: offer.coupon_code || code,
    discountAmount,
    offerTitle: offer.title,
  };
}
