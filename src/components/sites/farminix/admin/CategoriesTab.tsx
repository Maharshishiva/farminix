"use client";

import { useState } from "react";
import { Eye, EyeOff, Plus, Save, Trash2 } from "lucide-react";
import type { SiteConfigState } from "@/lib/farminix/siteConfigTypes";
import type { CategoryItem } from "@/types/farminix";
import { FallbackImage } from "../FallbackImage";

interface CategoriesTabProps {
  config: SiteConfigState;
  isSaving: boolean;
  onConfigChange: (patch: Partial<SiteConfigState>) => void;
  onPublish: () => Promise<void>;
}

export function CategoriesTab({
  config,
  isSaving,
  onConfigChange,
  onPublish,
}: CategoriesTabProps) {
  const [draft, setDraft] = useState({
    name: "",
    itemsText: "",
    image: "/sites/farminix/pack-rice-studio.webp",
    itemCount: 1,
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    const newCat: CategoryItem = {
      id: draft.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
      name: draft.name.trim(),
      image: draft.image.trim(),
      items: draft.itemsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      enabled: true,
      itemCount: Number(draft.itemCount) || 0,
    };
    onConfigChange({ categories: [...config.categories, newCat] });
    setDraft({
      name: "",
      itemsText: "",
      image: "/sites/farminix/pack-rice-studio.webp",
      itemCount: 1,
    });
  };

  const updateCategory = (id: string, patch: Partial<CategoryItem>) => {
    onConfigChange({
      categories: config.categories.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    });
  };

  const removeCategory = (id: string) => {
    if (!window.confirm("Remove this category from the draft?")) return;
    onConfigChange({
      categories: config.categories.filter((c) => c.id !== id),
    });
  };

  return (
    <div className="space-y-5 mt-6">
      <section className="admin-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="admin-eyebrow">
              <span /> SHOP BY CATEGORY MANAGEMENT
            </p>
            <h1 className="text-2xl font-bold text-[#141210] mt-1">
              Categories
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <label className="inline-flex items-center gap-2 text-xs font-semibold mr-2">
              <input
                type="checkbox"
                checked={config.categorySection.enabled}
                onChange={(e) =>
                  onConfigChange({
                    categorySection: {
                      ...config.categorySection,
                      enabled: e.target.checked,
                    },
                  })
                }
              />
              Section Visible
            </label>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void onPublish()}
              className="admin-btn-primary"
            >
              <Save size={14} /> {isSaving ? "Saving…" : "Save & Publish"}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <label className="font-semibold text-[#3d3833]">
            Section Title
            <input
              value={config.categorySection.title}
              onChange={(e) =>
                onConfigChange({
                  categorySection: {
                    ...config.categorySection,
                    title: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            See All Button Text
            <input
              value={config.categorySection.seeAllText}
              onChange={(e) =>
                onConfigChange({
                  categorySection: {
                    ...config.categorySection,
                    seeAllText: e.target.value,
                  },
                })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
      </section>

      <form onSubmit={handleAdd} className="admin-card space-y-4">
        <h2 className="text-base font-bold text-[#141210]">
          Add New Category
        </h2>
        <div className="grid md:grid-cols-3 gap-4 text-xs">
          <label className="font-semibold text-[#3d3833]">
            Category name *
            <input
              required
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Image URL
            <input
              value={draft.image}
              onChange={(e) => setDraft({ ...draft, image: e.target.value })}
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833]">
            Item count label
            <input
              type="number"
              min={0}
              value={draft.itemCount}
              onChange={(e) =>
                setDraft({ ...draft, itemCount: Number(e.target.value) })
              }
              className="admin-input mt-1"
            />
          </label>
          <label className="font-semibold text-[#3d3833] md:col-span-3">
            Highlighted items (one per line)
            <textarea
              rows={2}
              value={draft.itemsText}
              onChange={(e) =>
                setDraft({ ...draft, itemsText: e.target.value })
              }
              className="admin-input mt-1"
            />
          </label>
        </div>
        <button type="submit" className="admin-btn-primary">
          <Plus size={14} /> Add Category to Store
        </button>
      </form>

      <section className="admin-card space-y-4">
        <h2 className="text-base font-bold text-[#141210]">
          Manage All Categories ({config.categories.length})
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {config.categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl border border-[#e4dcc9] bg-[#fbf7ee] p-4 space-y-3 text-xs"
            >
              <div className="flex items-start gap-3">
                <FallbackImage
                  src={cat.image}
                  alt={cat.name}
                  width={128}
                  height={128}
                  className="w-16 h-16 rounded-xl border border-[#e4dcc9] bg-white object-contain p-1 shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    value={cat.name}
                    onChange={(e) =>
                      updateCategory(cat.id, { name: e.target.value })
                    }
                    className="admin-input py-1.5 font-bold"
                  />
                  <input
                    value={cat.image}
                    onChange={(e) =>
                      updateCategory(cat.id, { image: e.target.value })
                    }
                    placeholder="Image URL"
                    className="admin-input py-1.5 text-[11px]"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                value={(cat.items || []).join("\n")}
                onChange={(e) =>
                  updateCategory(cat.id, {
                    items: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Sub-items (one per line)"
                className="admin-input text-[11px]"
              />
              <div className="flex justify-between items-center pt-1">
                <button
                  type="button"
                  onClick={() =>
                    updateCategory(cat.id, { enabled: !cat.enabled })
                  }
                  className="admin-btn-secondary py-1 px-3 text-[11px]"
                >
                  {cat.enabled ? (
                    <>
                      <Eye size={12} /> Visible
                    </>
                  ) : (
                    <>
                      <EyeOff size={12} /> Hidden
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => removeCategory(cat.id)}
                  className="admin-btn-danger py-1 px-3 text-[11px]"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
