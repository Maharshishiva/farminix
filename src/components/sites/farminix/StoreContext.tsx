"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import type {
  CartItem,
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
  PRODUCTS,
  SOCIAL_FEED_DEFAULTS,
} from "@/lib/farminix/data";
import { toWebpAssetPath } from "@/lib/farminix/utils";

export type AuthPromptReason = "account" | "checkout" | "orders" | "support";

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
}

interface PersistedStoreState {
  cart: CartItem[];
  wishlist: string[];
  appliedCoupon: string;
  user: CustomerUser | null;
  addresses: DeliveryAddress[];
  orders: OrderItem[];
  supportRequests: SupportRequest[];
  recentIds: string[];
  socialUrls: SocialFeedUrls;
}

interface StoreContextValue {
  allProducts: Product[];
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
  logoutCustomer: () => void;
  isSupportOpen: boolean;
  setIsSupportOpen: (open: boolean) => void;
  supportRequests: SupportRequest[];
  submitSupportRequest: (data: {
    name: string;
    mobile: string;
    email: string;
    kind: "complaint" | "query" | "compliance";
    orderId?: string;
    message: string;
  }) => SupportRequest;
  addresses: DeliveryAddress[];
  saveAddress: (
    address: Omit<DeliveryAddress, "id">,
    existingId?: string
  ) => DeliveryAddress;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  orders: OrderItem[];
  placeOrder: (params: {
    address: DeliveryAddress;
    paymentMethod: string;
    deliverySlot: string;
    deliveryFee: number;
  }) => OrderItem;
  recentIds: string[];
  recordRecentlyViewed: (productId: string) => void;
  socialUrls: SocialFeedUrls;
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
  accounts: "farminix_clone_accounts_v1",
  session: "farminix_clone_session_v1",
  addresses: "farminix_clone_addresses_v1",
  orders: "farminix_clone_orders_v1",
  support: "farminix_clone_support_v1",
  recent: "farminix_recently_viewed",
  socialUrls: "farminix_clone_social_urls_v1",
};

const EMPTY_SNAPSHOT: PersistedStoreState = {
  cart: [],
  wishlist: [],
  appliedCoupon: "",
  user: null,
  addresses: [],
  orders: [],
  supportRequests: [],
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

function getClientSnapshot(): PersistedStoreState {
  if (!cachedClientSnapshot) {
    cachedClientSnapshot = {
      cart: readJson<CartItem[]>(STORAGE_KEYS.cart, []).map(
        normalizeCartItemMedia
      ),
      wishlist: readJson<string[]>(STORAGE_KEYS.wishlist, []),
      appliedCoupon: readJson<string>(STORAGE_KEYS.coupon, ""),
      user: readJson<CustomerUser | null>(STORAGE_KEYS.session, null),
      addresses: readJson<DeliveryAddress[]>(STORAGE_KEYS.addresses, []),
      orders: readJson<OrderItem[]>(STORAGE_KEYS.orders, []).map((order) => ({
        ...order,
        items: order.items.map(normalizeCartItemMedia),
      })),
      supportRequests: readJson<SupportRequest[]>(STORAGE_KEYS.support, []),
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
  if (next.user !== prev.user) writeJson(STORAGE_KEYS.session, next.user);
  if (next.addresses !== prev.addresses) {
    writeJson(STORAGE_KEYS.addresses, next.addresses);
  }
  if (next.orders !== prev.orders) writeJson(STORAGE_KEYS.orders, next.orders);
  if (next.supportRequests !== prev.supportRequests) {
    writeJson(STORAGE_KEYS.support, next.supportRequests);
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
  const state = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [authModalReason, setAuthModalReason] =
    useState<AuthPromptReason | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const {
    cart,
    wishlist,
    appliedCoupon,
    user,
    addresses,
    orders,
    supportRequests,
    recentIds,
    socialUrls,
  } = state;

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

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    [cart]
  );

  const activeCouponObj = useMemo(
    () =>
      CART_CONFIG.coupons.find(
        (c) =>
          c.enabled &&
          appliedCoupon &&
          c.code.toUpperCase() === appliedCoupon.toUpperCase()
      ),
    [appliedCoupon]
  );

  const cartDiscount = useMemo(() => {
    if (!activeCouponObj || cartSubtotal < activeCouponObj.minimumSpend) {
      return 0;
    }
    return Math.round((cartSubtotal * activeCouponObj.discountPercentage) / 100);
  }, [activeCouponObj, cartSubtotal]);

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
    const found = CART_CONFIG.coupons.find(
      (c) => c.enabled && c.code.toUpperCase() === code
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
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readJson<StoredAccount[]>(STORAGE_KEYS.accounts, []);
    const match = accounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail
    );
    if (!match) {
      const err = new Error(
        "No Farminix account exists with this email address."
      ) as Error & { code?: string };
      err.code = "ACCOUNT_NOT_FOUND";
      throw err;
    }
    if (match.password !== password) {
      throw new Error("Incorrect email or password. Please try again.");
    }
    updatePersistedState((prev) => ({
      ...prev,
      user: {
        id: match.id,
        name: match.name,
        email: match.email,
        phone: match.phone,
      },
    }));
    setAuthModalReason(null);
  };

  const registerCustomer = async (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const accounts = readJson<StoredAccount[]>(STORAGE_KEYS.accounts, []);
    const normalizedEmail = data.email.trim().toLowerCase();
    if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
      throw new Error("An account with this email already exists.");
    }
    const created: StoredAccount = {
      id: `cust-${Date.now().toString(36)}`,
      name: data.name.trim(),
      email: normalizedEmail,
      phone: data.phone.trim(),
      password: data.password,
    };
    writeJson(STORAGE_KEYS.accounts, [...accounts, created]);
    updatePersistedState((prev) => ({
      ...prev,
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        phone: created.phone,
      },
    }));
    setAuthModalReason(null);
  };

  const logoutCustomer = () => {
    updatePersistedState((prev) => ({ ...prev, user: null }));
    setAuthModalReason(null);
  };

  const submitSupportRequest = (data: {
    name: string;
    mobile: string;
    email: string;
    kind: "complaint" | "query" | "compliance";
    orderId?: string;
    message: string;
  }) => {
    const req: SupportRequest = {
      id: `SUP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      name: data.name.trim(),
      mobile: data.mobile.trim(),
      email: data.email.trim(),
      kind: data.kind,
      orderId: data.orderId?.trim() || undefined,
      message: data.message.trim(),
      createdAt: new Date().toISOString(),
      status: "Received",
    };
    updatePersistedState((prev) => ({
      ...prev,
      supportRequests: [req, ...prev.supportRequests],
    }));
    return req;
  };

  const saveAddress = (
    address: Omit<DeliveryAddress, "id">,
    existingId?: string
  ) => {
    let saved: DeliveryAddress = {
      ...address,
      id: existingId || `addr-${Date.now().toString(36)}`,
    };
    updatePersistedState((prev) => {
      if (existingId) {
        const nextAddresses = prev.addresses.map((a) => {
          if (a.id === existingId) {
            saved = { ...a, ...address, id: existingId };
            return saved;
          }
          return address.isDefault ? { ...a, isDefault: false } : a;
        });
        return { ...prev, addresses: nextAddresses };
      }
      const created: DeliveryAddress = {
        ...address,
        id: saved.id,
        isDefault:
          prev.addresses.length === 0 ? true : Boolean(address.isDefault),
      };
      saved = created;
      return {
        ...prev,
        addresses: created.isDefault
          ? [
              ...prev.addresses.map((a) => ({ ...a, isDefault: false })),
              created,
            ]
          : [...prev.addresses, created],
      };
    });
    return saved;
  };

  const deleteAddress = (id: string) => {
    updatePersistedState((prev) => {
      const filtered = prev.addresses.filter((a) => a.id !== id);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return { ...prev, addresses: filtered };
    });
  };

  const setDefaultAddress = (id: string) => {
    updatePersistedState((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
  };

  const placeOrder = (params: {
    address: DeliveryAddress;
    paymentMethod: string;
    deliverySlot: string;
    deliveryFee: number;
  }) => {
    const handlingFee = CART_CONFIG.handlingFee;
    const finalAmount = Math.max(
      0,
      cartSubtotal - cartDiscount + params.deliveryFee + handlingFee
    );
    const newOrder: OrderItem = {
      id: `FMX-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: "Confirmed",
      items: [...cart],
      totalAmount: cartSubtotal,
      discount: cartDiscount,
      deliveryFee: params.deliveryFee,
      handlingFee,
      finalAmount,
      paymentMethod: params.paymentMethod,
      deliveryAddress: params.address,
      deliverySlot: params.deliverySlot,
    };
    updatePersistedState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      cart: [],
      appliedCoupon: "",
    }));
    return newOrder;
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
        allProducts: PRODUCTS,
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
        authModalReason,
        openAuthModal,
        closeAuthModal,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        isSupportOpen,
        setIsSupportOpen,
        supportRequests,
        submitSupportRequest,
        addresses,
        saveAddress,
        deleteAddress,
        setDefaultAddress,
        orders,
        placeOrder,
        recentIds,
        recordRecentlyViewed,
        socialUrls,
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
