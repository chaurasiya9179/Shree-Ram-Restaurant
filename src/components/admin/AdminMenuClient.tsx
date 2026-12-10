"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { ILLUSTRATIVE_SHOWCASE_ITEMS } from "@/lib/constants";
import { formatInr, slugify } from "@/lib/format";
import type { MenuCategory, MenuItem, SpiceLevel } from "@/types/domain";

export function AdminMenuClient({
  initialCategories,
  initialItems,
}: {
  initialCategories: MenuCategory[];
  initialItems: MenuItem[];
}) {
  const [categories, setCategories] =
    useState<MenuCategory[]>(initialCategories);
  const [items, setItems] = useState<MenuItem[]>(initialItems);

  // Category form state
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catOrder, setCatOrder] = useState(0);

  // Menu item form state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemCategoryId, setItemCategoryId] = useState(
    initialCategories[0]?.id ?? ""
  );
  const [itemName, setItemName] = useState("");
  const [itemSlug, setItemSlug] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemImage, setItemImage] = useState("/images/dish-paneer-royal.svg");
  const [isIllustrative, setIsIllustrative] = useState(true);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>("medium");
  const [isJain, setIsJain] = useState(false);
  const [isVegan, setIsVegan] = useState(false);
  const [isGlutenFree, setIsGlutenFree] = useState(false);
  const [isSignature, setIsSignature] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [servingSize, setServingSize] = useState("");
  const [prepMins, setPrepMins] = useState("");

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSaveCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "category",
          payload: {
            name: catName,
            slug: catSlug || slugify(catName),
            description: catDesc,
            sortOrder: Number(catOrder),
            isActive: true,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create category.");
        return;
      }
      setCategories((prev) => [...prev, data.category]);
      if (!itemCategoryId) {
        setItemCategoryId(data.category.id);
      }
      setCatName("");
      setCatSlug("");
      setCatDesc("");
      setFeedback(`Category "${data.category.name}" saved.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error saving category."
      );
    } finally {
      setSaving(false);
    }
  };

  const resetItemForm = () => {
    setEditingItemId(null);
    setItemName("");
    setItemSlug("");
    setItemDesc("");
    setItemPrice("");
    setItemImage("/images/dish-paneer-royal.svg");
    setIsIllustrative(true);
    setSpiceLevel("medium");
    setIsJain(false);
    setIsVegan(false);
    setIsGlutenFree(false);
    setIsSignature(false);
    setIsAvailable(true);
    setServingSize("");
    setPrepMins("");
  };

  const populateForEdit = (item: MenuItem) => {
    setEditingItemId(item.id);
    setItemCategoryId(item.category_id);
    setItemName(item.name);
    setItemSlug(item.slug);
    setItemDesc(item.description ?? "");
    setItemPrice(String(item.price_inr));
    setItemImage(item.image_url ?? "");
    setIsIllustrative(item.is_illustrative_image);
    setSpiceLevel(item.spice_level);
    setIsJain(item.is_jain_friendly);
    setIsVegan(item.is_vegan);
    setIsGlutenFree(item.is_gluten_free);
    setIsSignature(item.is_signature);
    setIsAvailable(item.is_available);
    setServingSize(item.serving_size ?? "");
    setPrepMins(item.prep_time_mins ? String(item.prep_time_mins) : "");
  };

  const handleSaveItem = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    setSaving(true);

    try {
      const res = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "item",
          payload: {
            id: editingItemId || undefined,
            categoryId: itemCategoryId,
            name: itemName,
            slug: itemSlug || slugify(itemName),
            description: itemDesc,
            priceInr: Number(itemPrice),
            imageUrl: itemImage,
            isIllustrativeImage: isIllustrative,
            spiceLevel,
            isJainFriendly: isJain,
            isVegan,
            isGlutenFree,
            isSignature,
            isAvailable,
            servingSize,
            prepTimeMins: prepMins ? Number(prepMins) : null,
            sortOrder: 0,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save menu item.");
        return;
      }

      setItems((prev) => {
        const exists = prev.some((entry) => entry.id === data.item.id);
        return exists
          ? prev.map((entry) =>
              entry.id === data.item.id ? data.item : entry
            )
          : [...prev, data.item];
      });
      setFeedback(`Dish "${data.item.name}" saved.`);
      resetItemForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error saving dish.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (kind: "category" | "item", id: string) => {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/admin/menu", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to delete record.");
      return;
    }
    if (kind === "category") {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } else {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
    setFeedback("Deleted successfully.");
  };

  return (
    <div className="space-y-8">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Category Manager */}
        <section className="royal-card p-6 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
            1. Menu Categories
          </h2>
          <form onSubmit={handleSaveCategory} className="mt-4 space-y-3">
            <div>
              <label htmlFor="cat-name" className="royal-label">
                Category Name *
              </label>
              <input
                id="cat-name"
                required
                value={catName}
                onChange={(e) => {
                  setCatName(e.target.value);
                  setCatSlug(slugify(e.target.value));
                }}
                placeholder="e.g., Royal Thalis"
                className="royal-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cat-slug" className="royal-label">
                  Slug *
                </label>
                <input
                  id="cat-slug"
                  required
                  value={catSlug}
                  onChange={(e) => setCatSlug(slugify(e.target.value))}
                  className="royal-input font-mono text-xs"
                />
              </div>
              <div>
                <label htmlFor="cat-order" className="royal-label">
                  Sort Order
                </label>
                <input
                  id="cat-order"
                  type="number"
                  value={catOrder}
                  onChange={(e) => setCatOrder(Number(e.target.value))}
                  className="royal-input"
                />
              </div>
            </div>
            <div>
              <label htmlFor="cat-desc" className="royal-label">
                Description
              </label>
              <input
                id="cat-desc"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="royal-input"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="btn-royal-burgundy w-full"
            >
              <Plus className="h-4 w-4" />
              <span>Add Category</span>
            </button>
          </form>

          <ul className="mt-6 divide-y divide-gold-400/20 text-sm">
            {categories.length === 0 ? (
              <li className="py-3 text-xs text-ink-600">
                No categories created yet. Add your first category above before
                adding dishes.
              </li>
            ) : (
              categories.map((cat) => (
                <li
                  key={cat.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-semibold text-burgundy-950">{cat.name}</p>
                    <p className="font-mono text-[11px] text-ink-500">
                      /{cat.slug}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete("category", cat.id)}
                    className="rounded-lg p-1.5 text-ink-500 hover:bg-rose-50 hover:text-rose-700"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>

        {/* Dish Form */}
        <section className="royal-card p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
              {editingItemId ? "Edit Pure Veg Dish" : "2. Publish Verified Dish"}
            </h2>
            {editingItemId && (
              <button
                type="button"
                onClick={resetItemForm}
                className="text-xs font-semibold text-burgundy-700 underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSaveItem} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="item-cat" className="royal-label">
                  Category *
                </label>
                <select
                  id="item-cat"
                  required
                  value={itemCategoryId}
                  onChange={(e) => setItemCategoryId(e.target.value)}
                  className="royal-input"
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="item-price" className="royal-label">
                  Verified Price (INR) *
                </label>
                <input
                  id="item-price"
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  placeholder="e.g., 320"
                  className="royal-input"
                />
              </div>
              <div>
                <label htmlFor="item-name" className="royal-label">
                  Dish Name *
                </label>
                <input
                  id="item-name"
                  required
                  value={itemName}
                  onChange={(e) => {
                    setItemName(e.target.value);
                    if (!editingItemId) {
                      setItemSlug(slugify(e.target.value));
                    }
                  }}
                  className="royal-input"
                />
              </div>
              <div>
                <label htmlFor="item-slug" className="royal-label">
                  URL Slug *
                </label>
                <input
                  id="item-slug"
                  required
                  value={itemSlug}
                  onChange={(e) => setItemSlug(slugify(e.target.value))}
                  className="royal-input font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="item-desc" className="royal-label">
                Description
              </label>
              <textarea
                id="item-desc"
                rows={2}
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                className="royal-input"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="item-spice" className="royal-label">
                  Spice Level
                </label>
                <select
                  id="item-spice"
                  value={spiceLevel}
                  onChange={(e) => setSpiceLevel(e.target.value as SpiceLevel)}
                  className="royal-input"
                >
                  <option value="mild">Gentle & Aromatic</option>
                  <option value="medium">Balanced Spices</option>
                  <option value="royal_spicy">Robust & Fiery</option>
                </select>
              </div>
              <div>
                <label htmlFor="item-serving" className="royal-label">
                  Serving Size
                </label>
                <input
                  id="item-serving"
                  value={servingSize}
                  onChange={(e) => setServingSize(e.target.value)}
                  placeholder="e.g., 350g / Serves 2"
                  className="royal-input"
                />
              </div>
              <div>
                <label htmlFor="item-prep" className="royal-label">
                  Prep Time (mins)
                </label>
                <input
                  id="item-prep"
                  type="number"
                  min={1}
                  value={prepMins}
                  onChange={(e) => setPrepMins(e.target.value)}
                  className="royal-input"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="item-image" className="royal-label">
                  Visual Asset URL / Illustrative Preset
                </label>
                <input
                  id="item-image"
                  value={itemImage}
                  onChange={(e) => setItemImage(e.target.value)}
                  className="royal-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="preset-select" className="royal-label">
                  Quick Illustrative Visual
                </label>
                <select
                  id="preset-select"
                  value={itemImage}
                  onChange={(e) => {
                    setItemImage(e.target.value);
                    setIsIllustrative(true);
                  }}
                  className="royal-input text-xs"
                >
                  {ILLUSTRATIVE_SHOWCASE_ITEMS.map((v) => (
                    <option key={v.id} value={v.imagePath}>
                      {v.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-medium text-burgundy-900">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                />
                Available for Order
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isJain}
                  onChange={(e) => setIsJain(e.target.checked)}
                />
                Jain Friendly
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isVegan}
                  onChange={(e) => setIsVegan(e.target.checked)}
                />
                Vegan
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isGlutenFree}
                  onChange={(e) => setIsGlutenFree(e.target.checked)}
                />
                Gluten-Free
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isSignature}
                  onChange={(e) => setIsSignature(e.target.checked)}
                />
                Signature Dish
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isIllustrative}
                  onChange={(e) => setIsIllustrative(e.target.checked)}
                />
                Mark Image as Illustrative
              </label>
            </div>

            <button
              type="submit"
              disabled={saving || categories.length === 0}
              className="btn-royal-gold w-full"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving Dish...</span>
                </>
              ) : (
                <span>{editingItemId ? "Update Dish" : "Publish Dish"}</span>
              )}
            </button>
          </form>
        </section>
      </div>

      {/* Existing Items List */}
      <section className="royal-card p-6">
        <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
          Catalog Items ({items.length})
        </h2>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-ink-600">
            No dishes published yet. Add a category and publish your verified
            dishes above.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-gold-400/20">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-burgundy-950">
                    {item.name}{" "}
                    <span className="ml-2 font-serif text-lg text-burgundy-800">
                      {formatInr(item.price_inr)}
                    </span>
                  </p>
                  <p className="text-xs text-ink-600">
                    {item.category?.name ?? "Uncategorized"} ·{" "}
                    {item.is_available ? "Available" : "Hidden"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => populateForEdit(item)}
                    className="btn-royal-outline px-3 py-1 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete("item", item.id)}
                    className="rounded-lg p-1.5 text-ink-500 hover:bg-rose-50 hover:text-rose-700"
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
