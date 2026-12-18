export interface ProductHighlight {
  icon: string;
  title: string;
  desc: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface ProductReview {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  source: string;
  enabled?: boolean;
  verified?: boolean;
  helpfulCount?: number;
}

export interface ProductNutrition {
  energy?: string;
  protein?: string;
  carbs?: string;
  fat?: string;
  fiber?: string;
  sugar?: string;
  sodium?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  image: string;
  galleryImages?: string[];
  price: number;
  oldPrice: number;
  discountPercentage: number;
  weight: string;
  weightOptions: string[];
  badges: string[];
  enabled: boolean;
  inStock: boolean;
  stockCount: number;
  catalogOnly: boolean;
  description: string;
  ingredients: string[];
  highlights: ProductHighlight[];
  benefits: string[];
  specifications: ProductSpec[];
  howToUse: string[];
  faqs: ProductFaq[];
  reviewsList: ProductReview[];
  nutritionalInfo: ProductNutrition;
  nutritionBasis?: string;
  storageInstructions: string;
  origin?: string;
  shelfLife?: string;
  dietaryType?: string;
  deliveryTime?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  image: string;
  items: string[];
  enabled: boolean;
  itemCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedWeight: string;
}

export interface CouponConfig {
  code: string;
  enabled: boolean;
  description: string;
  minimumSpend: number;
  discountPercentage: number;
  expiresAt?: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface DeliveryAddress {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
  deliveryLocation?: {
    lat: number;
    lng: number;
  };
}

export interface OrderItem {
  id: string;
  createdAt: string;
  status: "Confirmed" | "Packed" | "Out for Delivery" | "Delivered" | "Cancelled";
  items: CartItem[];
  totalAmount: number;
  discount: number;
  deliveryFee: number;
  handlingFee: number;
  finalAmount: number;
  paymentMethod: string;
  deliveryAddress: DeliveryAddress;
  deliverySlot?: string;
}

export interface SupportRequest {
  id: string;
  name: string;
  mobile: string;
  email: string;
  kind: "complaint" | "query" | "compliance";
  orderId?: string;
  message: string;
  createdAt: string;
  status: "Received";
}

export interface PolicySection {
  title: string;
  text: string;
}

export interface PolicyDoc {
  id: "refund" | "privacy" | "terms";
  title: string;
  path: string;
  aliases: string[];
  description: string;
  sections: PolicySection[];
}

export type SocialPlatformKey =
  | "facebook"
  | "instagram"
  | "twitter"
  | "youtube";

export type SocialFeedUrls = Record<SocialPlatformKey, string>;

export interface SocialEntry {
  id: string;
  order: number;
  title: string;
  caption: string;
  enabled: boolean;
  mediaUrl: string;
  sourceUrl: string;
}

export interface FooterLink {
  id: string;
  label: string;
  url: string;
  enabled?: boolean;
  actionType?: "url" | "cart" | "whatsapp" | "support";
}

export interface LocationEntry {
  id: string;
  name: string;
  email: string;
  label: string;
  phone: string;
  address: string;
  enabled: boolean;
}
