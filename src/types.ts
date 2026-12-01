export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_slug: string;
  categories: string[];
  description: string;
  fabric_care: string;
  regular_price: number;
  discounted_price: number | null;
  effective_price: number;
  sizes: string[];
  colors: string[];
  images: string[];
  stock: number;
  is_new_arrival: boolean;
  is_trending: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Offer {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  offer_type: 'special_discount' | 'flat_percentage' | 'limited_time' | 'bogo' | 'festival' | 'combo' | string;
  discount_type: 'percentage' | 'flat' | 'bogo' | string;
  discount_value: number;
  min_order_amount: number;
  coupon_code: string | null;
  applicable_category: string | null;
  banner_image: string | null;
  starts_at: string;
  expires_at: string;
  is_active: number;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_link: string;
  image_url: string;
  sort_order: number;
  is_active: number;
}

export interface Review {
  id: number;
  product_id: number;
  product_name?: string;
  product_slug?: string;
  author_name: string;
  author_city: string;
  rating: number;
  title: string;
  comment: string;
  is_verified_purchase: number;
  is_approved: number;
  show_on_home: number;
  created_at: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
}

export interface Address {
  id: number;
  label: string;
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  district: string;
  state: string;
  pin_code: string;
  is_default: number;
}

export interface OrderItem {
  productId: number;
  name: string;
  sku: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line: string;
  city: string;
  district: string;
  state: string;
  pin_code: string;
  items: OrderItem[];
  subtotal: number;
  discount_amount: number;
  coupon_code: string;
  delivery_fee: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  order_status: 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  sku: string;
  image: string;
  price: number;
  regularPrice: number;
  size: string;
  color: string;
  quantity: number;
  maxStock: number;
}

export type SiteSettings = Record<string, string>;

export interface StorefrontData {
  settings: SiteSettings;
  categories: Category[];
  banners: Banner[];
  offers: Offer[];
  newArrivals: Product[];
  trending: Product[];
  bestSellers: Product[];
  products: Product[];
  reviews: Review[];
}
