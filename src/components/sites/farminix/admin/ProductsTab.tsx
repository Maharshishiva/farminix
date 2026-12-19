"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Copy,
  Download,
  Eye,
  EyeOff,
  Package,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import type { SiteConfigState } from "@/lib/farminix/siteConfigTypes";
import type { Product } from "@/types/farminix";
import { FallbackImage } from "../FallbackImage";
import { downloadCsv, formatMoney } from "./adminUtils";

interface ProductsTabProps {
  config: SiteConfigState;
  initialProductId?: string;
  startAdding?: boolean;
  isSaving: boolean;
  onConfigChange: (patch: Partial<SiteConfigState>) => void;
  onPublish: () => Promise<void>;
}

function createEmptyProduct(defaultCategory: string): Product {
  return {
    id: `prod-${Date.now().toString(36)}`,
    name: "",
    brand: "Farminix",
    category: defaultCategory,
    image: "/sites/farminix/pack-rice-studio.webp",
    galleryImages: [],
    price: 0,
    oldPrice: 0,
    discountPercentage: 0,
    weight: "1 Kg",
    weightOptions: ["1 Kg"],
    badges: [],
    enabled: true,
    inStock: true,
    stockCount: 0,
    catalogOnly: false,
    description: "",
    ingredients: [],
    highlights: [],
    benefits: [],
    specifications: [],
    howToUse: [],
    faqs: [],
    reviewsList: [],
    nutritionalInfo: {},
    storageInstructions:
      "Keep in a clean, cool, dry place away from direct sunlight.",
    origin: "Guntur, Andhra Pradesh",
    shelfLife: "12 months",
    deliveryTime: "Scheduled Delivery",
  };
}

export function ProductsTab({
  config,
  initialProductId,
  startAdding = false,
  isSaving,
  onConfigChange,
  onPublish,
}: ProductsTabProps) {
  const products = config.products;
  const categoryNames = useMemo(
    () =>
      Array.from(
        new Set([
          ...config.categories.map((c) => c.name),
          ...products.map((p) => p.category),
        ])
      ).filter(Boolean),
    [config.categories, products]
  );

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "in" | "low" | "out">(
    "all"
  );
  const [editing, setEditing] = useState<Product | null>(() => {
    if (startAdding) {
      return createEmptyProduct(categoryNames[0] || "Rice");
    }
    if (initialProductId) {
      const found = products.find((p) => p.id === initialProductId);
      return found ? structuredClone(found) : null;
    }
    return null;
  });
  const [editTab, setEditTab] = useState<"details" | "story" | "images">(
    "details"
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesText =
        !q ||
        `${p.name} ${p.id} ${p.brand} ${p.category}`.toLowerCase().includes(q);
      const matchesCat =
        categoryFilter === "all" || p.category === categoryFilter;
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in"
          ? p.stockCount > 10
          : stockFilter === "low"
            ? p.stockCount > 0 && p.stockCount <= 10
            : p.stockCount <= 0);
      return matchesText && matchesCat && matchesStock;
    });
  }, [products, query, categoryFilter, stockFilter]);

  const updateProductList = (nextProducts: Product[]) => {
    onConfigChange({ products: nextProducts });
  };

  const adjustStock = (id: string, delta: number) => {
    updateProductList(
      products.map((p) => {
        if (p.id !== id) return p;
        const nextStock = Math.max(0, (p.stockCount || 0) + delta);
        return { ...p, stockCount: nextStock, inStock: nextStock > 0 };
      })
    );
  };

  const toggleVisibility = (id: string) => {
    updateProductList(
      products.map((p) =>
        p.id === id ? { ...p, enabled: p.enabled === false } : p
      )
    );
  };

  const duplicateProduct = (product: Product) => {
    const copy: Product = {
      ...structuredClone(product),
      id: `${product.id}-copy-${Date.now().toString(36).slice(-4)}`,
      name: `${product.name} (Copy)`,
    };
    updateProductList([...products, copy]);
  };

  const deleteProduct = (id: string) => {
    if (!window.confirm("Remove this product from the store draft?")) return;
    updateProductList(products.filter((p) => p.id !== id));
    if (editing?.id === id) setEditing(null);
  };

  const commitEditor = () => {
    if (!editing || !editing.name.trim()) return;
    const oldPrice = Number(editing.oldPrice) || 0;
    const price = Number(editing.price) || 0;
    const autoDiscount =
      oldPrice > price && oldPrice > 0
        ? Math.round(((oldPrice - price) / oldPrice) * 100)
        : Number(editing.discountPercentage) || 0;
    const normalized: Product = {
      ...editing,
      name: editing.name.trim(),
      price,
      oldPrice,
      discountPercentage: autoDiscount,
      stockCount: Math.max(0, Math.floor(Number(editing.stockCount) || 0)),
      inStock: (Number(editing.stockCount) || 0) > 0 && editing.inStock,
      catalogOnly: price <= 0,
    };

    const exists = products.some((p) => p.id === normalized.id);
    updateProductList(
      exists
        ? products.map((p) => (p.id === normalized.id ? normalized : p))
        : [normalized, ...products]
    );
    setEditing(null);
  };

  const handleExport = () => {
    downloadCsv(
      `farminix-products-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "ID",
        "Name",
        "Brand",
        "Category",
        "Weight",
        "Price",
        "MRP",
        "Discount %",
        "Stock",
        "Visible",
      ],
      filtered.map((p) => [
        p.id,
        p.name,
        p.brand,
        p.category,
        p.weight,
        p.price,
        p.oldPrice,
        p.discountPercentage,
        p.stockCount,
        p.enabled !== false,
      ])
    );
  };

  if (editing) {
    return (
      <div className="space-y-5 mt-6">
        <div className="admin-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4f1891] bg-transparent border-0 mb-2"
              >
                <ArrowLeft size={14} /> Back to products
              </button>
              <h1 className="text-2xl font-bold text-[#141210]">
                {products.some((p) => p.id === editing.id)
                  ? `Edit: ${editing.name || editing.id}`
                  : "Add New Product"}
              </h1>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="admin-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={commitEditor}
                className="admin-btn-primary"
              >
                <Save size={14} /> Apply to draft
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-[#e4dcc9] pb-3">
            {(
              [
                ["details", "Details & Pricing"],
                ["images", "Images & Badges"],
                ["story", "Ingredients, Benefits & FAQs"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setEditTab(id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                  editTab === id
                    ? "bg-[#4f1891] text-white"
                    : "bg-[#f5efe4] text-[#4a4640]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {editTab === "details" && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <label className="font-semibold text-[#3d3833] lg:col-span-2">
                Product name *
                <input
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Brand
                <input
                  value={editing.brand}
                  onChange={(e) =>
                    setEditing({ ...editing, brand: e.target.value })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Category
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  className="admin-input mt-1"
                >
                  {categoryNames.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="font-semibold text-[#3d3833]">
                Default pack / weight
                <input
                  value={editing.weight}
                  onChange={(e) =>
                    setEditing({ ...editing, weight: e.target.value })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Delivery label
                <input
                  value={editing.deliveryTime || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, deliveryTime: e.target.value })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Selling price (₹)
                <input
                  type="number"
                  min={0}
                  value={editing.price}
                  onChange={(e) =>
                    setEditing({ ...editing, price: Number(e.target.value) })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Original MRP (₹)
                <input
                  type="number"
                  min={0}
                  value={editing.oldPrice}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      oldPrice: Number(e.target.value),
                    })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Stock quantity
                <input
                  type="number"
                  min={0}
                  value={editing.stockCount}
                  onChange={(e) => {
                    const qty = Number(e.target.value);
                    setEditing({
                      ...editing,
                      stockCount: qty,
                      inStock: qty > 0,
                    });
                  }}
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Origin
                <input
                  value={editing.origin || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, origin: e.target.value })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Shelf life
                <input
                  value={editing.shelfLife || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, shelfLife: e.target.value })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="flex items-center gap-2 font-semibold text-[#3d3833] pt-6">
                <input
                  type="checkbox"
                  checked={editing.enabled !== false}
                  onChange={(e) =>
                    setEditing({ ...editing, enabled: e.target.checked })
                  }
                />
                Visible in the store
              </label>
              <label className="font-semibold text-[#3d3833] md:col-span-2 lg:col-span-3">
                Description
                <textarea
                  rows={4}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833] md:col-span-2 lg:col-span-3">
                Available pack options (one per line)
                <textarea
                  rows={2}
                  value={editing.weightOptions.join("\n")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      weightOptions: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="admin-input mt-1"
                />
              </label>
            </div>
          )}

          {editTab === "images" && (
            <div className="grid md:grid-cols-2 gap-5 text-xs">
              <div className="space-y-3">
                <label className="block font-semibold text-[#3d3833]">
                  Primary image URL
                  <input
                    value={editing.image}
                    onChange={(e) =>
                      setEditing({ ...editing, image: e.target.value })
                    }
                    className="admin-input mt-1"
                  />
                </label>
                <div className="rounded-2xl border border-[#e4dcc9] bg-[#fbf7ee] p-4 flex items-center justify-center h-52">
                  {editing.image ? (
                    <FallbackImage
                      src={editing.image}
                      alt={editing.name}
                      width={400}
                      height={400}
                      className="max-h-full max-w-full w-auto h-auto object-contain"
                    />
                  ) : (
                    <Package size={32} className="text-[#6b645c]" />
                  )}
                </div>
              </div>
              <div className="space-y-3">
                <label className="block font-semibold text-[#3d3833]">
                  Gallery image URLs (one per line)
                  <textarea
                    rows={4}
                    value={(editing.galleryImages || []).join("\n")}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        galleryImages: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="admin-input mt-1"
                  />
                </label>
                <label className="block font-semibold text-[#3d3833]">
                  Product badges (one per line)
                  <textarea
                    rows={4}
                    value={editing.badges.join("\n")}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        badges: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="admin-input mt-1"
                  />
                </label>
              </div>
            </div>
          )}

          {editTab === "story" && (
            <div className="grid md:grid-cols-2 gap-4 text-xs">
              <label className="font-semibold text-[#3d3833]">
                Ingredients (one per line)
                <textarea
                  rows={4}
                  value={editing.ingredients.join("\n")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      ingredients: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833]">
                Benefits (one per line)
                <textarea
                  rows={4}
                  value={editing.benefits.join("\n")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      benefits: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833] md:col-span-2">
                How to use / preparation (one step per line)
                <textarea
                  rows={4}
                  value={editing.howToUse.join("\n")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      howToUse: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="admin-input mt-1"
                />
              </label>
              <label className="font-semibold text-[#3d3833] md:col-span-2">
                Storage instructions
                <textarea
                  rows={2}
                  value={editing.storageInstructions}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      storageInstructions: e.target.value,
                    })
                  }
                  className="admin-input mt-1"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> STORE INVENTORY DATABASE
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              Product Catalog Management
            </h1>
            <p className="text-xs text-[#4a4640]">
              Add, edit, price, adjust stock, hide/show, or remove products.
              Click Save Changes in the top bar to publish live.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="admin-btn-secondary"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => void onPublish()}
              disabled={isSaving}
              className="admin-btn-secondary"
            >
              <Save size={14} /> {isSaving ? "Saving…" : "Save & Publish"}
            </button>
            <button
              type="button"
              onClick={() =>
                setEditing(createEmptyProduct(categoryNames[0] || "Rice"))
              }
              className="admin-btn-primary"
            >
              <Plus size={15} /> Add New Product
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <label className="admin-search flex-1 min-w-[200px]">
            <Search size={15} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products by name, ID, brand…"
            />
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-input w-auto"
          >
            <option value="all">All Categories ({products.length})</option>
            {categoryNames.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={stockFilter}
            onChange={(e) =>
              setStockFilter(e.target.value as "all" | "in" | "low" | "out")
            }
            className="admin-input w-auto"
          >
            <option value="all">All stock</option>
            <option value="in">In stock (&gt;10)</option>
            <option value="low">Low stock (1–10)</option>
            <option value="out">Out of stock</option>
          </select>
        </div>

        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock (Quick Adjust)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-3 min-w-[190px]">
                      <FallbackImage
                        src={p.image}
                        alt=""
                        width={88}
                        height={88}
                        className="w-11 h-11 rounded-lg border border-[#e4dcc9] bg-[#fbf7ee] object-contain p-1 shrink-0"
                      />
                      <div>
                        <strong className="block text-[#141210]">
                          {p.name}
                        </strong>
                        <small className="text-[10.5px] text-[#4a4640]">
                          {p.id} · {p.weight || "No pack"}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td>
                    <strong className="text-[#141210]">
                      {p.price > 0 ? formatMoney(p.price) : "Catalog only"}
                    </strong>
                    {p.oldPrice > p.price && (
                      <small className="block text-[10px] text-[#138a44]">
                        MRP {formatMoney(p.oldPrice)} ({p.discountPercentage}%
                        off)
                      </small>
                    )}
                  </td>
                  <td>
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustStock(p.id, -1)}
                        className="w-6 h-6 rounded border border-[#e4dcc9] bg-white font-bold text-xs"
                        aria-label={`Decrease stock for ${p.name}`}
                      >
                        −
                      </button>
                      <span className="min-w-[36px] text-center font-bold tabular-nums">
                        {p.stockCount}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustStock(p.id, 10)}
                        className="px-1.5 h-6 rounded border border-[#e4dcc9] bg-white font-bold text-[10px]"
                        aria-label={`Add 10 stock for ${p.name}`}
                      >
                        +10
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`admin-badge ${
                        p.catalogOnly
                          ? "tone-purple"
                          : p.stockCount <= 0
                            ? "tone-rose"
                            : p.stockCount <= 10
                              ? "tone-amber"
                              : "tone-green"
                      }`}
                    >
                      {p.catalogOnly
                        ? "Upcoming"
                        : p.stockCount <= 0
                          ? "Out of stock"
                          : p.stockCount <= 10
                            ? "Low stock"
                            : "In stock"}
                    </span>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleVisibility(p.id)}
                        className="admin-btn-secondary py-1 px-2.5 text-[11px]"
                        title={
                          p.enabled === false
                            ? "Show in store"
                            : "Hide from store"
                        }
                      >
                        {p.enabled === false ? (
                          <EyeOff size={12} />
                        ) : (
                          <Eye size={12} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(structuredClone(p))}
                        className="admin-btn-secondary py-1 px-2.5 text-[11px]"
                      >
                        <Pencil size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateProduct(p)}
                        className="admin-btn-secondary py-1 px-2.5 text-[11px]"
                        aria-label={`Duplicate ${p.name}`}
                      >
                        <Copy size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="admin-btn-danger py-1 px-2.5 text-[11px]"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
