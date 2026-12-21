"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bell,
  BriefcaseBusiness,
  Camera,
  ChevronDown,
  CreditCard,
  ExternalLink,
  Factory,
  Heart,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Leaf,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Save,
  Search,
  Settings,
  ShoppingCart,
  Tag,
  Users,
  X,
} from "lucide-react";
import { customerApi } from "@/lib/farminix/customerApi";
import { SITE_HEADER_CONFIG } from "@/lib/farminix/data";
import {
  mergeSiteConfig,
  type SiteConfigState,
} from "@/lib/farminix/siteConfigTypes";
import type { OrderItem, OrderStatus, SupportRequest } from "@/types/farminix";
import { AdminAuthScreen } from "./admin/AdminAuthScreen";
import { DashboardTab, type AdminPageId } from "./admin/DashboardTab";
import { OrdersTab } from "./admin/OrdersTab";
import { UsersTab, type AdminUserRow } from "./admin/UsersTab";
import { EnquiriesTab } from "./admin/EnquiriesTab";
import { ProductsTab } from "./admin/ProductsTab";
import { CategoriesTab } from "./admin/CategoriesTab";
import {
  CartCouponsTab,
  PaymentsDeliveryTab,
} from "./admin/CommerceSettingsTab";
import {
  ContentSectionEditor,
  GeneralSettingsEditor,
  HeroBannerEditor,
  HomePageTab,
  OffersPageEditor,
  SocialFeedsEditor,
} from "./admin/CmsPagesTab";
import { isPendingOrderStatus } from "./admin/adminUtils";
import "./admin/admin.css";

interface NavItem {
  id: AdminPageId;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Store Management",
    items: [
      { id: "home", label: "Home Page", icon: Home },
      { id: "products", label: "Products", icon: Package },
      { id: "categories", label: "Categories", icon: Layers },
      { id: "offers", label: "Offers & Banners", icon: Tag },
      { id: "orders", label: "Orders", icon: ShoppingCart },
      { id: "users", label: "Users", icon: Users },
    ],
  },
  {
    label: "Content Management",
    items: [
      { id: "about", label: "About Farminix", icon: Heart },
      { id: "reach-out", label: "Reach Out Page", icon: MapPin },
      { id: "queries", label: "Support & Enquiries", icon: MessageCircle },
      { id: "careers", label: "Careers Page", icon: BriefcaseBusiness },
      { id: "manufacturer", label: "Manufacturer", icon: Factory },
      { id: "social", label: "Blog / Instagram", icon: Camera },
      { id: "footer", label: "Store Footer", icon: Layers },
    ],
  },
  {
    label: "Settings",
    items: [
      { id: "settings", label: "General Settings", icon: Settings },
      { id: "checkout", label: "Payments & Delivery", icon: CreditCard },
      { id: "cart", label: "Cart & Coupons", icon: ShoppingCart },
      { id: "hero", label: "Homepage Banners", icon: ImageIcon },
    ],
  },
];

export function AdminView() {
  const searchRef = useRef<HTMLInputElement>(null);

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const [activePage, setActivePage] = useState<AdminPageId>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [navOptions, setNavOptions] = useState<{
    productId?: string;
    orderId?: string;
    orderStatus?: string;
    startAdding?: boolean;
  }>({});

  const [serverConfig, setServerConfig] = useState<SiteConfigState>(() =>
    mergeSiteConfig(null)
  );
  const [draftConfig, setDraftConfig] = useState<SiteConfigState>(() =>
    mergeSiteConfig(null)
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [userSummary, setUserSummary] = useState({
    totalUsers: 0,
    usersWithOrders: 0,
    totalOrders: 0,
  });
  const [enquiries, setEnquiries] = useState<SupportRequest[]>([]);
  const [enquiriesTotal, setEnquiriesTotal] = useState(0);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const hasChangesRef = useRef(false);

  useEffect(() => {
    customerApi<{ authenticated: boolean }>("/api/site-config?session=1")
      .then((res) => setAuthenticated(res.authenticated))
      .catch(() => setAuthenticated(false))
      .finally(() => setCheckingAuth(false));
  }, []);

  const fetchAllAdminData = useCallback(async (syncDraftIfClean: boolean) => {
    const [cfgRes, ordRes, usrRes, enqRes] = await Promise.all([
      customerApi<{ config: Partial<SiteConfigState> }>("/api/site-config", {
        cache: "no-cache",
      }),
      customerApi<{ orders: OrderItem[] }>("/api/site-config/orders"),
      customerApi<{
        users: AdminUserRow[];
        totalUsers: number;
        usersWithOrders: number;
        totalOrders: number;
      }>("/api/site-config/users"),
      customerApi<{ enquiries: SupportRequest[]; total?: number }>(
        "/api/site-config/queries?page=0&trash=0"
      ),
    ]);

    const merged = mergeSiteConfig(cfgRes.config);
    setServerConfig(merged);
    if (syncDraftIfClean) {
      setDraftConfig(merged);
    }
    setOrders(ordRes.orders || []);
    setUsers(usrRes.users || []);
    setUserSummary({
      totalUsers: usrRes.totalUsers || 0,
      usersWithOrders: usrRes.usersWithOrders || 0,
      totalOrders: usrRes.totalOrders || 0,
    });
    setEnquiries(enqRes.enquiries || []);
    setEnquiriesTotal(
      typeof enqRes.total === "number"
        ? enqRes.total
        : (enqRes.enquiries || []).length
    );
    setLastUpdated(new Date());
    setSyncError("");
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    customerApi<{ razorpayConfigured: boolean }>("/api/health")
      .then((res) => {
        if (active) setRazorpayConfigured(Boolean(res.razorpayConfigured));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authenticated]);

  const manualRefresh = useCallback(async () => {
    setLoading(true);
    try {
      await fetchAllAdminData(!hasChanges);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : "Unable to refresh store data."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchAllAdminData, hasChanges]);

  useEffect(() => {
    hasChangesRef.current = hasChanges;
  }, [hasChanges]);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    const poll = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchAllAdminData(!hasChangesRef.current)
        .catch((err) => {
          if (active) {
            setSyncError(
              err instanceof Error
                ? err.message
                : "Connection needs attention."
            );
          }
        });
    };
    const onVisibility = () => {
      if (!document.hidden) poll();
    };
    poll();
    const timer = window.setInterval(poll, 30_000);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [authenticated, fetchAllAdminData]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLogin = async (email: string, password: string) => {
    await customerApi("/api/site-config", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthenticated(true);
  };

  const handleLogout = async () => {
    await customerApi("/api/site-config", { method: "DELETE" }).catch(() => {});
    setAuthenticated(false);
    setOrders([]);
    setUsers([]);
    setEnquiries([]);
    setEnquiriesTotal(0);
    setHasChanges(false);
  };

  const updateDraft = (patch: Partial<SiteConfigState>) => {
    setDraftConfig((prev) => ({ ...prev, ...patch }));
    setHasChanges(true);
    setSaveSuccess(false);
    setSaveError("");
  };

  const publishDraft = async () => {
    setIsSaving(true);
    setSaveError("");
    setSaveSuccess(false);
    try {
      const res = await customerApi<{ config: Partial<SiteConfigState> }>(
        "/api/site-config",
        {
          method: "PUT",
          body: JSON.stringify({ config: draftConfig }),
        }
      );
      const saved = mergeSiteConfig(res.config);
      setServerConfig(saved);
      setDraftConfig(saved);
      setHasChanges(false);
      setSaveSuccess(true);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save store changes."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const discardDraft = () => {
    setDraftConfig(serverConfig);
    setHasChanges(false);
    setSaveError("");
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatus
  ) => {
    const res = await customerApi<{ order?: OrderItem }>(
      "/api/site-config/orders",
      {
        method: "PATCH",
        body: JSON.stringify({ id: orderId, status }),
      }
    );
    if (res.order) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? res.order! : o))
      );
      setLastUpdated(new Date());
    } else {
      await fetchAllAdminData(!hasChanges);
    }
  };

  const go = (
    page: AdminPageId,
    opts?: {
      productId?: string;
      orderId?: string;
      orderStatus?: string;
      startAdding?: boolean;
    }
  ) => {
    setActivePage(page);
    setNavOptions(opts || {});
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const pendingCount = orders.filter((o) =>
    isPendingOrderStatus(o.status)
  ).length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === "new").length;

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf7ee]">
        <Loader2 className="animate-spin text-[#4f1891]" size={32} />
      </div>
    );
  }

  if (!authenticated) {
    return <AdminAuthScreen onLogin={handleLogin} />;
  }

  const sidebarContent = (
    <>
      <div className="admin-brand">
        <div className="admin-brand-logo-wrap">
          <Image
            src={SITE_HEADER_CONFIG.logoUrl}
            alt="Farminix"
            width={1141}
            height={325}
          />
        </div>
        <span className="admin-brand-tagline">From farms to your family</span>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="admin-mobile-only absolute right-4 top-4 text-white bg-transparent border-0"
        >
          <X size={20} />
        </button>
      </div>

      <nav aria-label="Admin navigation">
        <button
          type="button"
          className={`admin-nav-item ${activePage === "dashboard" ? "active" : ""}`}
          onClick={() => go("dashboard")}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </button>

        {NAV_GROUPS.map((group) => (
          <div className="admin-nav-section" key={group.label}>
            <p>{group.label}</p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const badge =
                item.id === "orders"
                  ? pendingCount
                  : item.id === "queries"
                    ? newEnquiriesCount
                    : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-item ${activePage === item.id ? "active" : ""}`}
                  onClick={() => go(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                  {badge > 0 && <span className="admin-nav-badge">{badge}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <span>
          <Leaf size={13} /> From farms to your family
        </span>
        <button type="button" onClick={() => void handleLogout()}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </>
  );

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <DashboardTab
            config={draftConfig}
            orders={orders}
            enquiries={enquiries}
            totalRegisteredUsers={userSummary.totalUsers}
            usersWithOrders={userSummary.usersWithOrders}
            globalSearch={globalSearch}
            loading={loading}
            lastUpdated={lastUpdated}
            onRefresh={() => void manualRefresh()}
            onNavigate={go}
          />
        );
      case "orders":
        return (
          <OrdersTab
            key={`${navOptions.orderStatus || "all"}-${navOptions.orderId || ""}`}
            orders={orders}
            loading={loading}
            globalSearch={globalSearch}
            initialStatusFilter={navOptions.orderStatus || "all"}
            initialOrderId={navOptions.orderId}
            onRefresh={() => void manualRefresh()}
            onUpdateStatus={handleUpdateOrderStatus}
          />
        );
      case "users":
        return (
          <UsersTab
            users={users}
            summary={userSummary}
            loading={loading}
            globalSearch={globalSearch}
            onRefresh={() => void manualRefresh()}
          />
        );
      case "products":
        return (
          <ProductsTab
            key={`${navOptions.productId || ""}-${navOptions.startAdding ? "new" : "list"}`}
            config={draftConfig}
            initialProductId={navOptions.productId}
            startAdding={navOptions.startAdding}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "categories":
        return (
          <CategoriesTab
            config={draftConfig}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "cart":
        return (
          <CartCouponsTab
            config={draftConfig}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "checkout":
        return (
          <PaymentsDeliveryTab
            config={draftConfig}
            razorpayConfigured={razorpayConfigured}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "queries":
        return (
          <EnquiriesTab
            config={draftConfig}
            initialEnquiries={enquiries}
            initialTotal={enquiriesTotal}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
            isSaving={isSaving}
            onSummaryRefresh={() => void manualRefresh()}
          />
        );
      case "social":
        return (
          <SocialFeedsEditor
            config={draftConfig}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "hero":
        return (
          <HeroBannerEditor
            config={draftConfig}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "home":
        return (
          <HomePageTab
            config={draftConfig}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "offers":
        return (
          <OffersPageEditor
            config={draftConfig}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "settings":
        return (
          <GeneralSettingsEditor
            config={draftConfig}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
      case "about":
      case "reach-out":
      case "careers":
      case "manufacturer":
      case "footer":
        return (
          <ContentSectionEditor
            section={activePage}
            config={draftConfig}
            isSaving={isSaving}
            onConfigChange={updateDraft}
            onPublish={publishDraft}
          />
        );
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar admin-desktop-sidebar">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <>
          <div
            className="admin-backdrop"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="admin-sidebar admin-drawer">{sidebarContent}</aside>
        </>
      )}

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="admin-mobile-only rounded-xl border border-[#e4dcc9] bg-white p-2 text-[#3d3833]"
            >
              <Menu size={20} />
            </button>

            <label className="admin-search admin-global-search">
              <Search size={16} />
              <input
                ref={searchRef}
                aria-label="Search products, orders and users"
                placeholder="Search products, orders, users…"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
              />
              {globalSearch ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setGlobalSearch("")}
                  className="bg-transparent border-0 text-[#4a4640]"
                >
                  <X size={14} />
                </button>
              ) : (
                <kbd>Ctrl + K</kbd>
              )}
            </label>
          </div>

          <div className="admin-topbar-actions">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                syncError
                  ? "bg-[#fef3c7] text-[#92400e] border-[#fde68a]"
                  : "bg-[#edf7f0] text-[#166534] border-[#cce7d4]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  syncError ? "bg-[#d97706]" : "bg-[#16a34a]"
                }`}
              />
              {syncError ? "Reconnecting…" : "Live Sync"}
            </span>

            <Link href="/" className="admin-view-store">
              <span className="hidden sm:inline">View Store</span>
              <span className="sm:hidden">Store</span>
              <ExternalLink size={14} />
            </Link>

            <button
              type="button"
              className="admin-save-btn"
              onClick={() => void publishDraft()}
              disabled={isSaving || !hasChanges}
            >
              <Save size={15} />
              <span className="hidden md:inline">
                {isSaving ? "Saving…" : "Save Changes"}
              </span>
            </button>

            <button
              type="button"
              className="admin-notifications"
              aria-label="View pending orders"
              onClick={() => go("orders", { orderStatus: "pending" })}
            >
              <Bell size={17} />
              {pendingCount > 0 && (
                <span>{pendingCount > 99 ? "99+" : pendingCount}</span>
              )}
            </button>

            <button
              type="button"
              className="admin-profile hidden sm:flex"
              onClick={() => go("settings")}
            >
              <span className="admin-avatar">A</span>
              <div className="hidden lg:block">
                <strong className="block text-xs text-[#141210]">
                  Farminix Admin
                </strong>
                <small className="block text-[10px] text-[#4a4640]">
                  Store administrator
                </small>
              </div>
              <ChevronDown size={14} className="text-[#4a4640]" />
            </button>
          </div>
        </header>

        {hasChanges && (
          <div className="admin-draft-notice">
            <span>You have unpublished changes to your store.</span>
            <button
              type="button"
              onClick={discardDraft}
              disabled={isSaving}
              className="font-bold underline bg-transparent border-0 text-[#141210]"
            >
              Discard draft
            </button>
          </div>
        )}

        <main className="admin-main">
          {saveError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#c0261a] bg-[#fef2f2] px-4 py-3 text-xs font-medium text-[#c0261a]"
            >
              {saveError}
            </div>
          )}
          {saveSuccess && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-[#cce7d4] bg-[#edf7f0] px-4 py-2.5 text-xs font-medium text-[#166534]"
            >
              Changes saved and published to the live store.
            </div>
          )}
          {syncError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#141210] bg-[#fff9dc] px-4 py-3 text-xs font-medium text-[#8a4b08]"
            >
              {syncError}
            </div>
          )}
          {renderPage()}
        </main>

        <footer className="admin-page-footer">
          <span>© {new Date().getFullYear()} Farminix</span>
          <span>Grown with care. Managed with purpose.</span>
        </footer>
      </div>
    </div>
  );
}
