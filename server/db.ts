import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const defaultDbPath = path.resolve(process.cwd(), 'data', 'nahid_fashion.db');
const dbFilePath = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : defaultDbPath;

fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });

export const db = new DatabaseSync(dbFilePath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      email TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Atelier Administrator',
      password_hash TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      label TEXT NOT NULL DEFAULT 'Home',
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address_line TEXT NOT NULL,
      city TEXT NOT NULL,
      district TEXT NOT NULL,
      state TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      categories_json TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL,
      fabric_care TEXT NOT NULL DEFAULT '',
      regular_price REAL NOT NULL,
      discounted_price REAL,
      sizes_json TEXT NOT NULL DEFAULT '[]',
      colors_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      stock INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_trending INTEGER NOT NULL DEFAULT 0,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL,
      offer_type TEXT NOT NULL,
      discount_type TEXT NOT NULL DEFAULT 'percentage',
      discount_value REAL NOT NULL DEFAULT 0,
      min_order_amount REAL NOT NULL DEFAULT 0,
      coupon_code TEXT,
      applicable_category TEXT DEFAULT 'all',
      banner_image TEXT DEFAULT '',
      starts_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      customer_phone TEXT NOT NULL,
      address_line TEXT NOT NULL,
      city TEXT NOT NULL,
      district TEXT NOT NULL,
      state TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      discount_amount REAL NOT NULL DEFAULT 0,
      coupon_code TEXT DEFAULT '',
      delivery_fee REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      gateway_order_id TEXT DEFAULT '',
      gateway_payment_id TEXT DEFAULT '',
      order_status TEXT NOT NULL DEFAULT 'Pending',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      user_id INTEGER,
      author_name TEXT NOT NULL,
      author_city TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      title TEXT NOT NULL DEFAULT '',
      comment TEXT NOT NULL,
      is_verified_purchase INTEGER NOT NULL DEFAULT 0,
      is_approved INTEGER NOT NULL DEFAULT 1,
      show_on_home INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      cta_label TEXT NOT NULL DEFAULT 'Shop Now',
      cta_link TEXT NOT NULL DEFAULT '/shop',
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData(): void {
  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM site_settings').get() as { count: number };
  if (settingsCount.count === 0) {
    const defaultSettings: Array<[string, string]> = [
      ['brand_name', 'NAHID FASHION DESIGNER'],
      ['business_address', 'Kasba Kandhala, District Shamli, Uttar Pradesh, India'],
      ['whatsapp_number', '+91 7500491429'],
      ['contact_email', 'atelier@nahidfashiondesigner.com'],
      ['opening_hours', 'Monday – Saturday, 10:30 AM – 8:00 PM IST'],
      ['announcement_text', 'Bespoke Bridal & Festive Couture — Complimentary Domestic Shipping Above ₹4,999'],
      ['about_headline', 'Handcrafted Heritage from Kasba Kandhala'],
      [
        'about_story',
        'Rooted in the artisanal craft traditions of Uttar Pradesh, Nahid Fashion Designer unites intricate hand zardozi, fine Banarasi silks, and architectural contemporary silhouettes for discerning patrons across India and worldwide.',
      ],
      ['instagram_handle', '@nahidfashiondesigner'],
      ['map_embed_url', ''],
      ['map_lat', ''],
      ['map_lng', ''],
      ['free_shipping_threshold', '4999'],
      ['standard_delivery_fee', '199'],
      ['cod_enabled', 'true'],
      ['cod_max_amount', '50000'],
    ];
    const insertSetting = db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of defaultSettings) {
      insertSetting.run(k, v);
    }
  }

  const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
  if (catCount.count === 0) {
    const starterCategories = [
      ['Women\'s Fashion', 'womens-fashion', 'Contemporary luxury silhouettes, draped gowns, and tailored women\'s couture.', 1],
      ['Men\'s Fashion', 'mens-fashion', 'Bespoke sherwanis, bandhgalas, and ceremonial menswear.', 2],
      ['Ethnic Wear', 'ethnic-wear', 'Handwoven sarees, embroidered kurtas, and festive separates.', 3],
      ['Traditional Wear', 'traditional-wear', 'Heirloom weaves and timeless ceremonial attire.', 4],
      ['Designer Outfits', 'designer-outfits', 'Runway-inspired statement ensembles crafted in small batches.', 5],
      ['Party Wear', 'party-wear', 'Evening velvet anarkalis, cocktail drapes, and reception attire.', 6],
      ['Bridal Collection', 'bridal-collection', 'Hand-embroidered bridal lehengas and trousseau couture.', 7],
      ['New Arrivals', 'new-arrivals', 'Latest seasonal releases from the Nahid Fashion Designer atelier.', 8],
      ['Accessories', 'accessories', 'Zardozi potli clutches, handcrafted jewellery, and silk stoles.', 9],
    ];
    const insertCat = db.prepare(
      'INSERT INTO categories (name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, 1)'
    );
    for (const [name, slug, desc, order] of starterCategories) {
      insertCat.run(name, slug, desc, order);
    }
  }

  // Migrate legacy generated image paths if an earlier database seed is still active
  const legacyProductImages = db
    .prepare("SELECT COUNT(*) as count FROM products WHERE images_json LIKE '%/src/assets/images/%'")
    .get() as { count: number };
  if (legacyProductImages.count > 0) {
    db.exec('DELETE FROM reviews; DELETE FROM products; DELETE FROM offers; DELETE FROM banners;');
  }

  const bannerCount = db.prepare('SELECT COUNT(*) as count FROM banners').get() as { count: number };
  if (bannerCount.count === 0) {
    db.prepare(
      `INSERT INTO banners (title, subtitle, cta_label, cta_link, image_url, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    ).run(
      'Discover Your Style. Define Your Elegance.',
      'Bespoke bridal lehengas, pearl-embroidered designer suits, and contemporary heirloom silhouettes crafted in Kasba Kandhala.',
      'Shop Collection',
      '/shop',
      '/assets/aistudio/image_063fc534.png',
      1
    );
  }

  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  if (productCount.count === 0) {
    const imgPurpleLehenga = '/assets/aistudio/image_a88367ab.png';
    const imgTealSuit = '/assets/aistudio/image_063fc534.png';
    const imgMaroonBridal = '/assets/aistudio/image_df681c08.png';
    const imgMultiSuit = '/assets/aistudio/image_4b41fa3a.png';
    const imgLilacSuit = '/assets/aistudio/image_6b1546be.png';
    const imgPinkSuit = '/assets/aistudio/image_9904ef48.png';
    const imgKidsSharara = '/assets/aistudio/image_76beea54.png';
    const imgKidsGharara = '/assets/aistudio/image_5abdea55.png';
    const imgFloralGharara = '/assets/aistudio/image_0b2e374c.png';

    const starterProducts = [
      {
        name: 'Gulbahar Violet & Mint Zardozi Peplum Lehenga',
        slug: 'gulbahar-violet-mint-zardozi-peplum-lehenga',
        sku: 'NFD-BR-001',
        category_slug: 'bridal-collection',
        categories: ['bridal-collection', 'womens-fashion', 'designer-outfits', 'new-arrivals'],
        description:
          'Hand-embroidered paneled peplum choli and flared bridal lehenga crafted in plush royal violet velvet and mint silk panels, adorned with intricate silver-gold zardozi floral motifs and a scalloped net dupatta.',
        fabric_care: '100% Pure Mulberry Silk, Velvet & Net Organza. Dry clean only. Store wrapped in breathable muslin.',
        regular_price: 42500,
        discounted_price: 36900,
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Tailored'],
        colors: ['Royal Violet & Mint', 'Deep Plum & Sage'],
        images: [imgPurpleLehenga, imgMaroonBridal],
        stock: 6,
        is_new_arrival: 1,
        is_trending: 1,
        is_best_seller: 1,
      },
      {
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
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Royal Teal Blue', 'Deep Sapphire'],
        images: [imgTealSuit],
        stock: 14,
        is_new_arrival: 1,
        is_trending: 1,
        is_best_seller: 1,
      },
      {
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
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Tailored'],
        colors: ['Crimson Maroon', 'Royal Ruby'],
        images: [imgMaroonBridal, imgPurpleLehenga],
        stock: 5,
        is_new_arrival: 1,
        is_trending: 1,
        is_best_seller: 1,
      },
      {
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
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Lavender Lilac', 'Soft Violet'],
        images: [imgLilacSuit, imgPinkSuit],
        stock: 10,
        is_new_arrival: 1,
        is_trending: 1,
        is_best_seller: 0,
      },
      {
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
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Rose Pink', 'Blush Rose'],
        images: [imgPinkSuit, imgLilacSuit],
        stock: 12,
        is_new_arrival: 1,
        is_trending: 1,
        is_best_seller: 1,
      },
      {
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
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Midnight Navy', 'Royal Teal', 'Burgundy', 'Emerald', 'Chocolate', 'Olive', 'Plum', 'Ruby'],
        images: [imgMultiSuit],
        stock: 18,
        is_new_arrival: 0,
        is_trending: 1,
        is_best_seller: 1,
      },
      {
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
        sizes: ['4-5 Yrs', '6-7 Yrs', '8-9 Yrs', '10-11 Yrs', '12-13 Yrs'],
        colors: ['Maroon & Pearl White'],
        images: [imgKidsSharara],
        stock: 15,
        is_new_arrival: 0,
        is_trending: 1,
        is_best_seller: 0,
      },
      {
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
        sizes: ['4-5 Yrs', '6-7 Yrs', '8-9 Yrs', '10-11 Yrs', '12-13 Yrs'],
        colors: ['Navy Blue', 'Lilac', 'Olive', 'Maroon', 'Rose Pink', 'Pearl Cream'],
        images: [imgKidsGharara],
        stock: 20,
        is_new_arrival: 1,
        is_trending: 0,
        is_best_seller: 1,
      },
      {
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
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Ivory & Ombre Rose'],
        images: [imgFloralGharara],
        stock: 11,
        is_new_arrival: 1,
        is_trending: 1,
        is_best_seller: 0,
      },
    ];

    const insertProd = db.prepare(`
      INSERT INTO products (
        name, slug, sku, category_slug, categories_json, description, fabric_care,
        regular_price, discounted_price, sizes_json, colors_json, images_json,
        stock, is_new_arrival, is_trending, is_best_seller, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    for (const p of starterProducts) {
      insertProd.run(
        p.name,
        p.slug,
        p.sku,
        p.category_slug,
        JSON.stringify(p.categories),
        p.description,
        p.fabric_care,
        p.regular_price,
        p.discounted_price,
        JSON.stringify(p.sizes),
        JSON.stringify(p.colors),
        JSON.stringify(p.images),
        p.stock,
        p.is_new_arrival,
        p.is_trending,
        p.is_best_seller
      );
    }
  }

  const offerCount = db.prepare('SELECT COUNT(*) as count FROM offers').get() as { count: number };
  if (offerCount.count === 0) {
    const now = Date.now();
    const daysFromNow = (days: number) => new Date(now + days * 86400000).toISOString();
    const yesterday = new Date(now - 86400000).toISOString();

    const starterOffers = [
      {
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
      },
      {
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
      },
      {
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
      },
      {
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
      },
      {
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
      },
      {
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
      },
    ];

    const insertOffer = db.prepare(`
      INSERT INTO offers (
        title, subtitle, description, offer_type, discount_type, discount_value,
        min_order_amount, coupon_code, applicable_category, banner_image,
        starts_at, expires_at, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    for (const o of starterOffers) {
      insertOffer.run(
        o.title,
        o.subtitle,
        o.description,
        o.offer_type,
        o.discount_type,
        o.discount_value,
        o.min_order_amount,
        o.coupon_code,
        o.applicable_category,
        o.banner_image,
        o.starts_at,
        o.expires_at
      );
    }
  }

  const reviewCount = db.prepare('SELECT COUNT(*) as count FROM reviews').get() as { count: number };
  if (reviewCount.count === 0) {
    const firstProducts = db.prepare('SELECT id FROM products ORDER BY id ASC LIMIT 4').all() as Array<{ id: number }>;
    if (firstProducts.length >= 4) {
      const insertReview = db.prepare(`
        INSERT INTO reviews (product_id, author_name, author_city, rating, title, comment, is_verified_purchase, is_approved, show_on_home)
        VALUES (?, ?, ?, ?, ?, ?, 1, 1, 1)
      `);
      insertReview.run(
        firstProducts[0].id,
        'Ayesha Siddiqui',
        'New Delhi',
        5,
        'Exquisite Zardozi Craftsmanship',
        'The hand embroidery on my Gulbahar violet & mint lehenga exceeded every expectation. The fitting arrived exact to measurements and the silk dupatta felt weightless.'
      );
      insertReview.run(
        firstProducts[1].id,
        'Sana Parveen',
        'Lucknow',
        5,
        'Graceful Royal Teal Detailing',
        'Ordered the Aab-e-Ruh Royal Teal Pearl Suit for a family reception. The pearl neckline and scalloped trouser cuffs drew compliments all evening.'
      );
      insertReview.run(
        firstProducts[2].id,
        'Meera Chauhan',
        'Dehradun',
        5,
        'Regal Crimson Velvet Bridal Gown',
        'True heirloom quality velvet and zari work. Delivery to Dehradun was prompt and neatly packaged in breathable garment bags.'
      );
      insertReview.run(
        firstProducts[3].id,
        'Farah Naqvi',
        'Shamli',
        5,
        'Dreamy Lilac 3D Floral Finish',
        'Visited Nahid Fashion Designer in Kasba Kandhala and ordered online for my sister as well. Delicate pearl finishing and attentive WhatsApp styling support.'
      );
    }
  }
}
