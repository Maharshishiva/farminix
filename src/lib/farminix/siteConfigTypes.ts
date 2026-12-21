import {
  ABOUT_PAGE_DATA,
  CAREERS_PAGE_DATA,
  CART_CONFIG,
  CATEGORIES,
  CATEGORY_SECTION_CONFIG,
  CHECKOUT_CONFIG,
  FEATURED_OFFER_CONFIG,
  FOOTER_CONFIG,
  HERO_CONFIG,
  MANUFACTURER_DATA,
  OFFERS_PAGE_DATA,
  POPULAR_PRODUCTS_CONFIG,
  PRODUCTS,
  QUERIES_PAGE_DATA,
  REACH_OUT_PAGE_DATA,
  SITE_HEADER_CONFIG,
  SOCIAL_FEED_DEFAULTS,
} from "./data";
import type {
  CategoryItem,
  CouponConfig,
  FooterLink,
  LocationEntry,
  Product,
  SocialFeedUrls,
} from "@/types/farminix";

export interface DeliveryAreaSettings {
  hubName: string;
  hubLatitude: number;
  hubLongitude: number;
  perKmRate: number | null;
  pricingMode: "fixed" | "per-km";
  fixedAmount: number | null;
}

export interface PaymentMethodSetting {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  enabled: boolean;
}

export interface DeliveryInstructionSetting {
  id: string;
  icon: string;
  label: string;
  enabled: boolean;
}

export interface AdminRiceReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  enabled: boolean;
}

export interface SiteConfigState {
  theme: Record<string, string>;
  header: {
    logoUrl: string;
    logoAlt: string;
    cartButtonText: string;
  };
  hero: {
    enabled: boolean;
    altText: string;
    bannerImage: string;
    shopNowUrl: string;
    buttonText: string;
  };
  featuredOffer: {
    enabled: boolean;
    productId: string;
    eyebrow: string;
    title: string;
    description: string;
    ctaText: string;
    image: string;
    backgroundStart: string;
    backgroundEnd: string;
    accentColor: string;
  };
  categorySection: {
    enabled: boolean;
    title: string;
    subtitle: string;
    seeAllText: string;
    seeAllUrl: string;
  };
  popularProducts: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAllUrl: string;
    featuredProductIds: string[];
  };
  sectionOrder: Array<{
    id: string;
    label: string;
    enabled: boolean;
  }>;
  riceReviews: AdminRiceReview[];
  products: Product[];
  categories: CategoryItem[];
  cart: {
    couponsEnabled: boolean;
    handlingFee: number;
    deliveryFee: number;
    freeDeliveryThreshold: number;
    emptyCartTitle: string;
    emptyCartSubtitle: string;
    emptyCartButtonText: string;
    deliveryTimeText: string;
    coupons: CouponConfig[];
  };
  checkoutPayment: {
    paymentMethods: PaymentMethodSetting[];
    deliveryArea: DeliveryAreaSettings;
    scheduledSlotLabel: string;
    scheduledSlotSublabel: string;
    deliveryInstructions: DeliveryInstructionSetting[];
    razorpayKeyId?: string;
    razorpayMerchantName?: string;
    razorpayThemeColor?: string;
    razorpayKeySecret?: string;
  };
  offersPage: {
    badge: string;
    title: string;
    subtitle: string;
    countdownHours: number;
    couponCode: string;
  };
  aboutPage: {
    headline: string;
    subheadline: string;
    featuredImage: string;
    tags: string[];
    founderLetter: string;
    steps: Array<{ title: string; description: string }>;
  };
  manufacturerPage: {
    manufacturedBy: string;
    marketedBy: string;
    fssaiLicense: string;
    contactPhone: string;
    contactEmail: string;
    address: string;
    supportHours: string;
  };
  reachOutPage: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    locations: LocationEntry[];
  };
  queriesPage: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    formHeading: string;
    submitLabel: string;
    successMessage: string;
    privacyNote: string;
    complianceTitle: string;
    complianceBody: string;
  };
  careersPage: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    formHeading: string;
    submitLabel: string;
    successMessage: string;
  };
  footer: {
    bio: string;
    copyright: string;
    whatsappNumber: string;
    whatsappMessage: string;
    companyLinks: FooterLink[];
    helpLinks: FooterLink[];
  };
  socialUrls: SocialFeedUrls;
  inventoryRevision: number;
  orders?: unknown[];
  users?: unknown[];
}

export const DEFAULT_SECTION_ORDER = [
  { id: "hero", label: "Hero Banner", enabled: true },
  { id: "categorySection", label: "Find Your Staple", enabled: true },
  { id: "popularProducts", label: "Popular Today", enabled: true },
  { id: "featuredOffer", label: "Featured Rice Offer", enabled: true },
  { id: "farmProcess", label: "Humans of Farminix & Cooking", enabled: true },
  { id: "pantrySpotlight", label: "Quick Pantry Picks", enabled: true },
  { id: "chefRecipes", label: "Cook with Farminix", enabled: true },
  { id: "pantryRituals", label: "Everyday Comfort Rituals", enabled: true },
  { id: "riceReviews", label: "Word from the Kitchen", enabled: true },
  { id: "brandPromise", label: "Lift the Lid (Brand Promise)", enabled: true },
  { id: "gunturStory", label: "Built in Guntur", enabled: true },
  { id: "kitchenNotes", label: "Kitchen Notes Academy", enabled: true },
  { id: "socialFeeds", label: "Instagram & Social", enabled: true },
];

export const DEFAULT_GORANTLA_AREA: DeliveryAreaSettings = {
  hubName: CHECKOUT_CONFIG.hubName,
  hubLatitude: CHECKOUT_CONFIG.hubLatitude,
  hubLongitude: CHECKOUT_CONFIG.hubLongitude,
  perKmRate: null,
  pricingMode: "per-km",
  fixedAmount: null,
};

export function buildDefaultSiteConfig(): SiteConfigState {
  return {
    theme: {
      colorPrimary: "#4F1891",
      colorPrimaryHover: "#370F6B",
      colorSecondary: "#138A44",
      colorSecondaryHover: "#134427",
      colorAccent: "#FFDF23",
      colorBackground: "#FBF7EE",
      colorSurface: "#FFFFFF",
      colorTextPrimary: "#141210",
      colorTextMuted: "#4A4640",
      colorBorder: "#E4DCC9",
    },
    header: { ...SITE_HEADER_CONFIG },
    hero: { ...HERO_CONFIG },
    featuredOffer: { ...FEATURED_OFFER_CONFIG },
    categorySection: { ...CATEGORY_SECTION_CONFIG },
    popularProducts: {
      eyebrow: POPULAR_PRODUCTS_CONFIG.eyebrow,
      title: POPULAR_PRODUCTS_CONFIG.title,
      subtitle: POPULAR_PRODUCTS_CONFIG.subtitle,
      viewAllUrl: POPULAR_PRODUCTS_CONFIG.viewAllUrl,
      enabled: POPULAR_PRODUCTS_CONFIG.enabled,
      featuredProductIds: [...POPULAR_PRODUCTS_CONFIG.featuredProductIds],
    },
    sectionOrder: DEFAULT_SECTION_ORDER.map((s) => ({ ...s })),
    riceReviews: (PRODUCTS[0]?.reviewsList || []).map((r) => ({
      id: r.id,
      author: r.userName,
      rating: r.rating,
      date: r.date,
      text: r.comment,
      enabled: r.enabled !== false,
    })),
    products: PRODUCTS.map((p) => structuredClone(p)),
    categories: CATEGORIES.map((c) => structuredClone(c)),
    cart: {
      couponsEnabled: CART_CONFIG.couponsEnabled,
      handlingFee: CART_CONFIG.handlingFee,
      deliveryFee: CART_CONFIG.deliveryFee,
      freeDeliveryThreshold: CART_CONFIG.freeDeliveryThreshold,
      emptyCartTitle: CART_CONFIG.emptyCartTitle,
      emptyCartSubtitle: CART_CONFIG.emptyCartSubtitle,
      emptyCartButtonText: CART_CONFIG.emptyCartButtonText,
      deliveryTimeText: CART_CONFIG.deliveryTimeText,
      coupons: CART_CONFIG.coupons.map((c) => ({ ...c })),
    },
    checkoutPayment: {
      paymentMethods: [
        {
          id: "cod",
          name: "Cash on Delivery (COD)",
          subtitle: "Pay in cash or UPI when your bag arrives",
          icon: "Banknote",
          enabled: true,
        },
        {
          id: "online",
          name: "Instant Online Payment",
          subtitle: "UPI Apps, Credit/Debit Cards, Net Banking",
          icon: "ShieldCheck",
          enabled: true,
        },
      ],
      deliveryArea: { ...DEFAULT_GORANTLA_AREA },
      scheduledSlotLabel: CHECKOUT_CONFIG.scheduledSlotLabel,
      scheduledSlotSublabel: CHECKOUT_CONFIG.scheduledSlotSublabel,
      deliveryInstructions: CHECKOUT_CONFIG.deliveryInstructions.map((d) => ({
        ...d,
      })),
      razorpayMerchantName: "Farminix",
      razorpayThemeColor: "#4F1891",
    },
    offersPage: {
      badge: OFFERS_PAGE_DATA.heroBadge,
      title: OFFERS_PAGE_DATA.heroTitle,
      subtitle: OFFERS_PAGE_DATA.heroSubtitle,
      countdownHours: OFFERS_PAGE_DATA.countdownHours,
      couponCode: OFFERS_PAGE_DATA.promoCode,
    },
    aboutPage: {
      headline: ABOUT_PAGE_DATA.headline,
      subheadline: ABOUT_PAGE_DATA.subheadline,
      featuredImage: ABOUT_PAGE_DATA.heroImage,
      tags: [...ABOUT_PAGE_DATA.tags],
      founderLetter: ABOUT_PAGE_DATA.founderLetter,
      steps: ABOUT_PAGE_DATA.processSteps.map((s) => ({
        title: s.title,
        description: s.desc,
      })),
    },
    manufacturerPage: {
      manufacturedBy: MANUFACTURER_DATA.manufacturedBy.name,
      marketedBy: MANUFACTURER_DATA.marketedBy.name,
      fssaiLicense: "20126142000933",
      contactPhone: MANUFACTURER_DATA.contactPhone,
      contactEmail: MANUFACTURER_DATA.contactEmail,
      address: MANUFACTURER_DATA.marketedBy.address,
      supportHours: MANUFACTURER_DATA.supportHours,
    },
    reachOutPage: {
      enabled: true,
      badge: REACH_OUT_PAGE_DATA.badge,
      title: REACH_OUT_PAGE_DATA.title,
      subtitle: REACH_OUT_PAGE_DATA.subtitle,
      locations: REACH_OUT_PAGE_DATA.locations.map((l) => ({ ...l })),
    },
    queriesPage: {
      enabled: true,
      badge: QUERIES_PAGE_DATA.badge,
      title: QUERIES_PAGE_DATA.title,
      subtitle: QUERIES_PAGE_DATA.subtitle,
      formHeading: QUERIES_PAGE_DATA.formHeading,
      submitLabel: QUERIES_PAGE_DATA.submitLabel,
      successMessage: QUERIES_PAGE_DATA.successMessage,
      privacyNote: QUERIES_PAGE_DATA.privacyNote,
      complianceTitle: QUERIES_PAGE_DATA.complianceTitle,
      complianceBody: QUERIES_PAGE_DATA.complianceBody,
    },
    careersPage: {
      enabled: true,
      badge: CAREERS_PAGE_DATA.eyebrow,
      title: CAREERS_PAGE_DATA.title,
      subtitle: CAREERS_PAGE_DATA.subtitle,
      formHeading: CAREERS_PAGE_DATA.formTitle,
      submitLabel: CAREERS_PAGE_DATA.submitButtonText,
      successMessage: CAREERS_PAGE_DATA.successMessage,
    },
    footer: {
      bio: FOOTER_CONFIG.bioText,
      copyright: FOOTER_CONFIG.copyrightText,
      whatsappNumber: FOOTER_CONFIG.whatsappPhone,
      whatsappMessage: FOOTER_CONFIG.whatsappMessage,
      companyLinks: FOOTER_CONFIG.companyLinks.map((l) => ({ ...l })),
      helpLinks: FOOTER_CONFIG.helpLinks.map((l) => ({ ...l })),
    },
    socialUrls: { ...SOCIAL_FEED_DEFAULTS },
    inventoryRevision: 0,
  };
}

export function mergeSiteConfig(
  incoming?: Partial<SiteConfigState> | null
): SiteConfigState {
  const base = buildDefaultSiteConfig();
  if (!incoming || typeof incoming !== "object") return base;
  return {
    ...base,
    ...incoming,
    theme: { ...base.theme, ...(incoming.theme || {}) },
    header: { ...base.header, ...(incoming.header || {}) },
    hero: { ...base.hero, ...(incoming.hero || {}) },
    featuredOffer: { ...base.featuredOffer, ...(incoming.featuredOffer || {}) },
    categorySection: {
      ...base.categorySection,
      ...(incoming.categorySection || {}),
    },
    popularProducts: {
      ...base.popularProducts,
      ...(incoming.popularProducts || {}),
    },
    sectionOrder: Array.isArray(incoming.sectionOrder)
      ? incoming.sectionOrder
      : base.sectionOrder,
    riceReviews: Array.isArray(incoming.riceReviews)
      ? incoming.riceReviews
      : base.riceReviews,
    products: Array.isArray(incoming.products)
      ? incoming.products
      : base.products,
    categories: Array.isArray(incoming.categories)
      ? incoming.categories
      : base.categories,
    cart: {
      ...base.cart,
      ...(incoming.cart || {}),
      coupons: Array.isArray(incoming.cart?.coupons)
        ? incoming.cart.coupons
        : base.cart.coupons,
    },
    checkoutPayment: {
      ...base.checkoutPayment,
      ...(incoming.checkoutPayment || {}),
      paymentMethods: Array.isArray(incoming.checkoutPayment?.paymentMethods)
        ? incoming.checkoutPayment.paymentMethods
        : base.checkoutPayment.paymentMethods,
      deliveryArea: {
        ...base.checkoutPayment.deliveryArea,
        ...(incoming.checkoutPayment?.deliveryArea || {}),
      },
      deliveryInstructions: Array.isArray(
        incoming.checkoutPayment?.deliveryInstructions
      )
        ? incoming.checkoutPayment.deliveryInstructions
        : base.checkoutPayment.deliveryInstructions,
    },
    offersPage: { ...base.offersPage, ...(incoming.offersPage || {}) },
    aboutPage: { ...base.aboutPage, ...(incoming.aboutPage || {}) },
    manufacturerPage: {
      ...base.manufacturerPage,
      ...(incoming.manufacturerPage || {}),
    },
    reachOutPage: {
      ...base.reachOutPage,
      ...(incoming.reachOutPage || {}),
      locations: Array.isArray(incoming.reachOutPage?.locations)
        ? incoming.reachOutPage.locations
        : base.reachOutPage.locations,
    },
    queriesPage: { ...base.queriesPage, ...(incoming.queriesPage || {}) },
    careersPage: { ...base.careersPage, ...(incoming.careersPage || {}) },
    footer: {
      ...base.footer,
      ...(incoming.footer || {}),
      companyLinks: Array.isArray(incoming.footer?.companyLinks)
        ? incoming.footer.companyLinks
        : base.footer.companyLinks,
      helpLinks: Array.isArray(incoming.footer?.helpLinks)
        ? incoming.footer.helpLinks
        : base.footer.helpLinks,
    },
    socialUrls: { ...base.socialUrls, ...(incoming.socialUrls || {}) },
    inventoryRevision: Number(incoming.inventoryRevision || 0),
  };
}
