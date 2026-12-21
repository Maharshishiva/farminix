"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type {
  CartItem,
  CategoryItem,
  CouponConfig,
  CustomerUser,
  DeliveryAddress,
  OrderItem,
  Product,
  SocialFeedUrls,
  SocialPlatformKey,
  SupportRequest,
} from "@/types/farminix";
import {
  CART_CONFIG,
  CATEGORIES,
  PRODUCTS,
  SOCIAL_FEED_DEFAULTS,
} from "@/lib/farminix/data";
import {
  mergeSiteConfig,
  type SiteConfigState,
} from "@/lib/farminix/siteConfigTypes";
import { customerApi, CustomerApiError } from "@/lib/farminix/customerApi";
import { computePackPricing, toWebpAssetPath } from "@/lib/farminix/utils";

export interface StoreCartConfig {
  couponsEnabled: boolean;
  handlingFee: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  coupons: CouponConfig[];
}

const DEFAULT_CART_CONFIG: StoreCartConfig = {
  couponsEnabled: CART_CONFIG.couponsEnabled,
  handlingFee: CART_CONFIG.handlingFee,
  deliveryFee: CART_CONFIG.deliveryFee,
  freeDeliveryThreshold: CART_CONFIG.freeDeliveryThreshold,
  coupons: CART_CONFIG.coupons,
};

export type AuthPromptReason = "account" | "checkout" | "orders" | "support";

interface PersistedStoreState {
  cart: CartItem[];
  wishlist: string[];
  appliedCoupon: string;
  recentIds: string[];
  socialUrls: SocialFeedUrls;
}

interface PlaceOrderPayment {
  method: "COD" | "RAZORPAY";
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

interface StoreContextValue {
  allProducts: Product[];
  allCategories: CategoryItem[];
  siteConfig: SiteConfigState;
  cartConfig: StoreCartConfig;
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  appliedCoupon: string;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  addToCart: (
    product: Product,
    selectedWeight?: string,
    quantity?: number
  ) => void;
  updateQuantity: (
    productId: string,
    delta: number,
    selectedWeight?: string
  ) => void;
  removeFromCart: (productId: string, selectedWeight?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  user: CustomerUser | null;
  authReady: boolean;
  authModalReason: AuthPromptReason | null;
  openAuthModal: (reason: AuthPromptReason) => void;
  closeAuthModal: () => void;
  loginCustomer: (email: string, password: string) => Promise<void>;
  registerCustomer: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  logoutCustomer: () => Promise<void>;
  isSupportOpen: boolean;
  setIsSupportOpen: (open: boolean) => void;
  supportRequests: SupportRequest[];
  supportLoading: boolean;
  supportError: string;
  refreshSupportRequests: () => Promise<void>;
  submitSupportRequest: (data: {
    requestId: string;
    name: string;
    mobile: string;
    email: string;
    kind: "complaint" | "query" | "compliance";
    orderId?: string;
    message: string;
  }) => Promise<{ id: string }>;
  addresses: DeliveryAddress[];
  saveAddress: (
    address: Omit<DeliveryAddress, "id">,
    existingId?: string
  ) => Promise<DeliveryAddress>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  orders: OrderItem[];
  ordersLoading: boolean;
  ordersError: string;
  ordersNextCursor: number | null;
  refreshOrders: (cursor?: number) => Promise<void>;
  placeOrder: (params: {
    requestId: string;
    address: DeliveryAddress;
    payment: PlaceOrderPayment;
    deliverySlot: string;
    expectedAmount: number;
  }) => Promise<OrderItem>;
  recentIds: string[];
  recordRecentlyViewed: (productId: string) => void;
  socialUrls: SocialFeedUrls;
  refreshSiteConfig: () => Promise<void>;
  updateSocialUrl: (platform: SocialPlatformKey, url: string) => void;
  resetSocialUrls: () => void;
  beginCheckout: () => void;
  cartSubtotal: number;
  cartDiscount: number;
  cartTotal: number;
  totalCartCount: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  cart: "farminix_clone_cart_v1",
  wishlist: "farminix_clone_wishlist_v1",
  coupon: "farminix_clone_coupon_v1",
  recent: "farminix_recently_viewed",
  socialUrls: "farminix_clone_social_urls_v1",
};

const EMPTY_SNAPSHOT: PersistedStoreState = {
  cart: [],
  wishlist: [],
  appliedCoupon: "",
  recentIds: [],
  socialUrls: SOCIAL_FEED_DEFAULTS,
};

let cachedClientSnapshot: PersistedStoreState | null = null;
const listeners = new Set<() => void>();

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota or privacy mode errors
  }
}

function normalizeCartItemMedia(item: CartItem): CartItem {
  return {
    ...item,
    product: {
      ...item.product,
      image: toWebpAssetPath(item.product.image),
      galleryImages: item.product.galleryImages?.map(toWebpAssetPath),
    },
  };
}

function normalizeOrder(raw: OrderItem): OrderItem {
  return {
    ...raw,
    createdAt: raw.createdAt || raw.date || new Date().toISOString(),
    items: (raw.items || []).map(normalizeCartItemMedia),
  };
}

function getClientSnapshot(): PersistedStoreState {
  if (!cachedClientSnapshot) {
    cachedClientSnapshot = {
      cart: readJson<CartItem[]>(STORAGE_KEYS.cart, []).map(
        normalizeCartItemMedia
      ),
      wishlist: readJson<string[]>(STORAGE_KEYS.wishlist, []),
      appliedCoupon: readJson<string>(STORAGE_KEYS.coupon, ""),
      recentIds: readJson<string[]>(STORAGE_KEYS.recent, []),
      socialUrls: {
        ...SOCIAL_FEED_DEFAULTS,
        ...readJson<Partial<SocialFeedUrls>>(STORAGE_KEYS.socialUrls, {}),
      },
    };
  }
  return cachedClientSnapshot;
}

function getServerSnapshot(): PersistedStoreState {
  return EMPTY_SNAPSHOT;
}

function subscribeStore(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function updatePersistedState(
  updater: (prev: PersistedStoreState) => PersistedStoreState
) {
  const prev = getClientSnapshot();
  const next = updater(prev);
  cachedClientSnapshot = next;

  if (next.cart !== prev.cart) writeJson(STORAGE_KEYS.cart, next.cart);
  if (next.wishlist !== prev.wishlist) {
    writeJson(STORAGE_KEYS.wishlist, next.wishlist);
  }
  if (next.appliedCoupon !== prev.appliedCoupon) {
    writeJson(STORAGE_KEYS.coupon, next.appliedCoupon);
  }
  if (next.recentIds !== prev.recentIds) {
    writeJson(STORAGE_KEYS.recent, next.recentIds);
  }
  if (next.socialUrls !== prev.socialUrls) {
    writeJson(STORAGE_KEYS.socialUrls, next.socialUrls);
  }

  listeners.forEach((cb) => cb());
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const siteConfigInFlightRef = useRef<Promise<void> | null>(null);
  const state = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [authModalReason, setAuthModalReason] =
    useState<AuthPromptReason | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const [user, setUser] = useState<CustomerUser | null>(null);
  const [authReady, setAuthReady] = useState(() => isAdminRoute);
  const [serverProducts, setServerProducts] = useState<Product[] | null>(null);
  const [serverCategories, setServerCategories] = useState<CategoryItem[] | null>(
    null
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigState>(() =>
    mergeSiteConfig(null)
  );
  const [cartConfig, setCartConfig] =
    useState<StoreCartConfig>(DEFAULT_CART_CONFIG);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersNextCursor, setOrdersNextCursor] = useState<number | null>(null);
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>([]);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportError, setSupportError] = useState("");

  const { cart, wishlist, appliedCoupon, recentIds, socialUrls } = state;
  const allProducts = serverProducts ?? PRODUCTS;
  const allCategories = serverCategories ?? CATEGORIES;
  const addresses = useMemo(() => user?.addresses || [], [user]);

  const applyConfigPayload = useCallback(
    (cfg?: Partial<SiteConfigState> | null) => {
      if (!cfg) return;
      const merged = mergeSiteConfig(cfg);
      setSiteConfig(merged);
      if (Array.isArray(cfg.products) && cfg.products.length > 0) {
        setServerProducts(cfg.products);
      }
      if (Array.isArray(cfg.categories) && cfg.categories.length > 0) {
        setServerCategories(cfg.categories);
      }
      if (cfg.cart) {
        setCartConfig({
          couponsEnabled:
            cfg.cart.couponsEnabled ?? DEFAULT_CART_CONFIG.couponsEnabled,
          handlingFee: Number(
            cfg.cart.handlingFee ?? DEFAULT_CART_CONFIG.handlingFee
          ),
          deliveryFee: Number(
            cfg.cart.deliveryFee ?? DEFAULT_CART_CONFIG.deliveryFee
          ),
          freeDeliveryThreshold: Number(
            cfg.cart.freeDeliveryThreshold ??
              DEFAULT_CART_CONFIG.freeDeliveryThreshold
          ),
          coupons: Array.isArray(cfg.cart.coupons)
            ? cfg.cart.coupons
            : DEFAULT_CART_CONFIG.coupons,
        });
      }
      if (cfg.socialUrls) {
        updatePersistedState((prev) => ({
          ...prev,
          socialUrls: {
            ...SOCIAL_FEED_DEFAULTS,
            ...cfg.socialUrls,
          },
        }));
      }
    },
    []
  );

  const refreshSiteConfig = useCallback(async () => {
    if (siteConfigInFlightRef.current) {
      return siteConfigInFlightRef.current;
    }
    const promise = customerApi<{
      config?: Partial<SiteConfigState> | null;
    }>("/api/site-config", { cache: "no-cache" })
      .then((data) => {
        applyConfigPayload(data.config);
      })
      .catch(() => {
        // Keep local defaults if config fetch fails
      })
      .finally(() => {
        siteConfigInFlightRef.current = null;
      });
    siteConfigInFlightRef.current = promise;
    return promise;
  }, [applyConfigPayload]);

  useEffect(() => {
    if (isAdminRoute) return;
    const controller = new AbortController();
    let active = true;

    customerApi<{
      authenticated: boolean;
      user: CustomerUser | null;
    }>("/api/customer-auth", { signal: controller.signal })
      .then((data) => {
        if (active) setUser(data.authenticated ? data.user : null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    customerApi<{
      config?: Partial<SiteConfigState> | null;
    }>("/api/site-config", { signal: controller.signal, cache: "no-cache" })
      .then((data) => {
        if (active) applyConfigPayload(data.config);
      })
      .catch(() => {
        // Keep local defaults if config fetch fails
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [applyConfigPayload, isAdminRoute]);

  const refreshOrders = useCallback(async (cursor = 0) => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const data = await customerApi<{
        orders: OrderItem[];
        nextCursor: number | null;
      }>(`/api/customer-orders?cursor=${cursor}`);
      const normalized = data.orders.map(normalizeOrder);
      setOrders((prev) => (cursor > 0 ? [...prev, ...normalized] : normalized));
      setOrdersNextCursor(data.nextCursor);
    } catch (err) {
      if (err instanceof CustomerApiError && err.status === 401) {
        setUser(null);
        setOrders([]);
        setOrdersNextCursor(null);
        setOrdersError("Your session expired. Please log in again.");
      } else {
        setOrdersError(
          err instanceof Error
            ? err.message
            : "Unable to load your order history. Please try again."
        );
      }
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const refreshSupportRequests = useCallback(async () => {
    setSupportLoading(true);
    setSupportError("");
    try {
      const data = await customerApi<{ enquiries: SupportRequest[] }>(
        "/api/site-config/queries?mine=1"
      );
      setSupportRequests(data.enquiries || []);
    } catch (err) {
      if (err instanceof CustomerApiError && err.status === 401) {
        setUser(null);
        setSupportRequests([]);
      }
      setSupportError(
        err instanceof Error
          ? err.message
          : "Unable to load your support requests."
      );
    } finally {
      setSupportLoading(false);
    }
  }, []);

  const addToCart = (
    product: Product,
    selectedWeight?: string,
    quantity = 1
  ) => {
    const weight = selectedWeight || product.weight;
    updatePersistedState((prev) => {
      const idx = prev.cart.findIndex(
        (item) =>
          item.product.id === product.id && item.selectedWeight === weight
      );
      if (idx >= 0) {
        const nextCart = [...prev.cart];
        nextCart[idx] = {
          ...nextCart[idx],
          quantity: Math.min(
            product.stockCount || 99,
            nextCart[idx].quantity + quantity
          ),
        };
        return { ...prev, cart: nextCart };
      }
      return {
        ...prev,
        cart: [...prev.cart, { product, selectedWeight: weight, quantity }],
      };
    });
  };

  const updateQuantity = (
    productId: string,
    delta: number,
    selectedWeight?: string
  ) => {
    updatePersistedState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((item) => {
          const matchesWeight =
            !selectedWeight || item.selectedWeight === selectedWeight;
          if (item.product.id !== productId || !matchesWeight) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return {
            ...item,
            quantity: Math.min(item.product.stockCount || 99, nextQty),
          };
        })
        .filter((x): x is CartItem => x !== null),
    }));
  };

  const removeFromCart = (productId: string, selectedWeight?: string) => {
    updatePersistedState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => {
        if (item.product.id !== productId) return true;
        if (selectedWeight && item.selectedWeight !== selectedWeight) return true;
        return false;
      }),
    }));
  };

  const clearCart = () => {
    updatePersistedState((prev) => ({
      ...prev,
      cart: [],
      appliedCoupon: "",
    }));
  };

  const toggleWishlist = (productId: string) => {
    updatePersistedState((prev) => ({
      ...prev,
      wishlist: prev.wishlist.includes(productId)
        ? prev.wishlist.filter((id) => id !== productId)
        : [...prev.wishlist, productId],
    }));
  };

  const recordRecentlyViewed = (productId: string) => {
    updatePersistedState((prev) => {
      const updated = [
        productId,
        ...prev.recentIds.filter((id) => id !== productId),
      ].slice(0, 8);
      if (
        updated.length === prev.recentIds.length &&
        updated.every((id, i) => id === prev.recentIds[i])
      ) {
        return prev;
      }
      return { ...prev, recentIds: updated };
    });
  };

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const cartSubtotal = useMemo(
    () =>
      Math.round(
        cart.reduce(
          (sum, item) =>
            sum + computePackPricing(item.product, item.selectedWeight).price * item.quantity,
          0
        ) * 100
      ) / 100,
    [cart]
  );

  const activeCouponObj = useMemo(
    () =>
      cartConfig.couponsEnabled
        ? cartConfig.coupons.find(
            (c) =>
              c.enabled &&
              appliedCoupon &&
              c.code.toUpperCase() === appliedCoupon.toUpperCase() &&
              (!c.expiresAt || Date.parse(c.expiresAt) > nowMs)
          )
        : undefined,
    [appliedCoupon, cartConfig, nowMs]
  );

  const cartDiscount = useMemo(() => {
    if (!activeCouponObj || cartSubtotal < activeCouponObj.minimumSpend) {
      return 0;
    }
    const restrictedIds =
      Array.isArray(activeCouponObj.productIds) &&
      activeCouponObj.productIds.length > 0
        ? new Set(activeCouponObj.productIds)
        : null;
    const eligibleSubtotal = restrictedIds
      ? cart.reduce(
          (sum, item) =>
            restrictedIds.has(item.product.id)
              ? sum + computePackPricing(item.product, item.selectedWeight).price * item.quantity
              : sum,
          0
        )
      : cartSubtotal;
    if (eligibleSubtotal <= 0) return 0;
    return Math.round(
      (eligibleSubtotal *
        Math.min(100, Math.max(0, activeCouponObj.discountPercentage))) /
        100
    );
  }, [activeCouponObj, cart, cartSubtotal]);

  const cartTotal = Math.max(0, cartSubtotal - cartDiscount);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const applyCouponCode = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      return { ok: false, message: "Please enter a coupon code." };
    }
    if (!cartConfig.couponsEnabled) {
      return { ok: false, message: "Coupons are currently disabled." };
    }
    const currentMs = Date.now();
    setNowMs(currentMs);
    const found = cartConfig.coupons.find(
      (c) =>
        c.enabled &&
        c.code.toUpperCase() === code &&
        (!c.expiresAt || Date.parse(c.expiresAt) > currentMs)
    );
    if (!found) {
      return { ok: false, message: "Invalid or expired coupon code." };
    }
    if (cartSubtotal < found.minimumSpend) {
      return {
        ok: false,
        message: `Minimum spend of ₹${found.minimumSpend} required for ${found.code}.`,
      };
    }
    if (Array.isArray(found.productIds) && found.productIds.length > 0) {
      const restrictedIds = new Set(found.productIds);
      const hasEligible = cart.some((item) => restrictedIds.has(item.product.id));
      if (!hasEligible) {
        return {
          ok: false,
          message: `Coupon ${found.code} does not apply to the items in your cart.`,
        };
      }
    }
    updatePersistedState((prev) => ({ ...prev, appliedCoupon: found.code }));
    return {
      ok: true,
      message: `Coupon ${found.code} applied (${found.discountPercentage}% OFF)!`,
    };
  };

  const removeCoupon = () =>
    updatePersistedState((prev) => ({ ...prev, appliedCoupon: "" }));

  const openAuthModal = (reason: AuthPromptReason) => {
    setAuthModalReason(reason);
  };

  const closeAuthModal = () => {
    setAuthModalReason(null);
  };

  const loginCustomer = async (email: string, password: string) => {
    const data = await customerApi<{
      authenticated: boolean;
      user: CustomerUser;
    }>("/api/customer-auth", {
      method: "POST",
      body: JSON.stringify({
        action: "login",
        email: email.trim().toLowerCase(),
        password,
      }),
    });
    setUser(data.user);
    setAuthReady(true);
    setAuthModalReason(null);
  };

  const registerCustomer = async (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const data = await customerApi<{
      authenticated: boolean;
      user: CustomerUser;
    }>("/api/customer-auth", {
      method: "POST",
      body: JSON.stringify({
        action: "register",
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone.replace(/\D/g, ""),
        password: payload.password,
      }),
    });
    setUser(data.user);
    setAuthReady(true);
    setAuthModalReason(null);
  };

  const logoutCustomer = async () => {
    await customerApi("/api/customer-auth", { method: "DELETE" });
    setUser(null);
    setOrders([]);
    setOrdersNextCursor(null);
    setSupportRequests([]);
    setAuthModalReason(null);
  };

  const submitSupportRequest = async (data: {
    requestId: string;
    name: string;
    mobile: string;
    email: string;
    kind: "complaint" | "query" | "compliance";
    orderId?: string;
    message: string;
  }) => {
    const res = await customerApi<{ id: string }>("/api/site-config/queries", {
      method: "POST",
      body: JSON.stringify({
        requestId: data.requestId,
        source: "support",
        name: data.name.trim(),
        mobile: data.mobile.trim(),
        email: data.email.trim(),
        kind: data.kind,
        orderId: data.orderId?.trim() || undefined,
        message: data.message.trim(),
      }),
    });
    if (user) {
      void refreshSupportRequests();
    }
    return res;
  };

  const persistAddresses = async (nextAddresses: DeliveryAddress[]) => {
    const data = await customerApi<{ user: CustomerUser }>(
      "/api/customer-auth",
      {
        method: "PUT",
        body: JSON.stringify({ addresses: nextAddresses }),
      }
    );
    setUser(data.user);
    return data.user.addresses || nextAddresses;
  };

  const saveAddress = async (
    address: Omit<DeliveryAddress, "id">,
    existingId?: string
  ) => {
    let saved: DeliveryAddress = {
      ...address,
      id: existingId || `addr-${Date.now().toString(36)}`,
    };
    let nextAddresses: DeliveryAddress[];
    if (existingId) {
      nextAddresses = addresses.map((a) => {
        if (a.id === existingId) {
          saved = { ...a, ...address, id: existingId };
          return saved;
        }
        return address.isDefault ? { ...a, isDefault: false } : a;
      });
    } else {
      const created: DeliveryAddress = {
        ...address,
        id: saved.id,
        isDefault:
          addresses.length === 0 ? true : Boolean(address.isDefault),
      };
      saved = created;
      nextAddresses = created.isDefault
        ? [...addresses.map((a) => ({ ...a, isDefault: false })), created]
        : [...addresses, created];
    }
    await persistAddresses(nextAddresses);
    return saved;
  };

  const deleteAddress = async (id: string) => {
    const filtered = addresses.filter((a) => a.id !== id);
    if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
      filtered[0] = { ...filtered[0], isDefault: true };
    }
    await persistAddresses(filtered);
  };

  const setDefaultAddress = async (id: string) => {
    const updated = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    await persistAddresses(updated);
  };

  const placeOrder = async (params: {
    requestId: string;
    address: DeliveryAddress;
    payment: PlaceOrderPayment;
    deliverySlot: string;
    expectedAmount: number;
  }) => {
    const data = await customerApi<{ order: OrderItem }>(
      "/api/site-config/orders",
      {
        method: "POST",
        body: JSON.stringify({
          requestId: params.requestId,
          items: cart.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            selectedWeight: item.selectedWeight,
          })),
          address: params.address,
          payment: params.payment,
          couponCode: appliedCoupon || undefined,
          deliverySlot: params.deliverySlot,
          expectedAmount: params.expectedAmount,
        }),
      }
    );
    const created = normalizeOrder(data.order);
    setOrders((prev) => [
      created,
      ...prev.filter((o) => o.id !== created.id),
    ]);
    updatePersistedState((prev) => ({
      ...prev,
      cart: [],
      appliedCoupon: "",
    }));
    void refreshSiteConfig();
    return created;
  };

  const updateSocialUrl = (platform: SocialPlatformKey, url: string) => {
    updatePersistedState((prev) => ({
      ...prev,
      socialUrls: {
        ...prev.socialUrls,
        [platform]: url.trim(),
      },
    }));
  };

  const resetSocialUrls = () => {
    updatePersistedState((prev) => ({
      ...prev,
      socialUrls: SOCIAL_FEED_DEFAULTS,
    }));
  };

  const beginCheckout = () => {
    setIsCartOpen(false);
    router.push("/checkout");
  };

  return (
    <StoreContext.Provider
      value={{
        allProducts,
        allCategories,
        siteConfig,
        cartConfig,
        cart,
        wishlist,
        isCartOpen,
        setIsCartOpen,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        user,
        authReady,
        authModalReason,
        openAuthModal,
        closeAuthModal,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        isSupportOpen,
        setIsSupportOpen,
        supportRequests,
        supportLoading,
        supportError,
        refreshSupportRequests,
        submitSupportRequest,
        addresses,
        saveAddress,
        deleteAddress,
        setDefaultAddress,
        orders,
        ordersLoading,
        ordersError,
        ordersNextCursor,
        refreshOrders,
        placeOrder,
        recentIds,
        recordRecentlyViewed,
        socialUrls,
        refreshSiteConfig,
        updateSocialUrl,
        resetSocialUrls,
        beginCheckout,
        cartSubtotal,
        cartDiscount,
        cartTotal,
        totalCartCount,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
