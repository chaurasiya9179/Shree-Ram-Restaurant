"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Flame,
  Info,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ILLUSTRATIVE_SHOWCASE_ITEMS, SPICE_LEVEL_LABELS } from "@/lib/constants";
import { formatInr } from "@/lib/format";
import type {
  MenuCategory,
  MenuItem,
  RestaurantSettings,
  ServiceMode,
  SpiceLevel,
} from "@/types/domain";

interface MenuExplorerProps {
  supabaseConfigured: boolean;
  settings: RestaurantSettings;
  categories: MenuCategory[];
  items: MenuItem[];
  initialMode?: string;
}

export function MenuExplorer({
  supabaseConfigured,
  settings,
  categories,
  items,
  initialMode,
}: MenuExplorerProps) {
  const { addItem, serviceMode, setServiceMode } = useCart();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [spiceFilter, setSpiceFilter] = useState<"all" | SpiceLevel>("all");
  const [jainOnly, setJainOnly] = useState(false);
  const [veganOnly, setVeganOnly] = useState(false);
  const [glutenFreeOnly, setGlutenFreeOnly] = useState(false);
  const [signatureOnly, setSignatureOnly] = useState(false);
  const [sortBy, setSortBy] = useState<
    "recommended" | "price_asc" | "price_desc" | "name_asc"
  >("recommended");

  useEffect(() => {
    if (
      initialMode === "dine_in" ||
      initialMode === "takeaway" ||
      initialMode === "delivery"
    ) {
      setServiceMode(initialMode);
    }
  }, [initialMode, setServiceMode]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const result = items.filter((item) => {
      if (selectedCategory !== "all" && item.category_id !== selectedCategory) {
        return false;
      }
      if (spiceFilter !== "all" && item.spice_level !== spiceFilter) {
        return false;
      }
      if (jainOnly && !item.is_jain_friendly) return false;
      if (veganOnly && !item.is_vegan) return false;
      if (glutenFreeOnly && !item.is_gluten_free) return false;
      if (signatureOnly && !item.is_signature) return false;
      if (query) {
        const haystack = `${item.name} ${item.description ?? ""} ${
          item.category?.name ?? ""
        }`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...result].sort((a, b) => Number(a.price_inr) - Number(b.price_inr));
    }
    if (sortBy === "price_desc") {
      return [...result].sort((a, b) => Number(b.price_inr) - Number(a.price_inr));
    }
    if (sortBy === "name_asc") {
      return [...result].sort((a, b) => a.name.localeCompare(b.name));
    }
    return result;
  }, [
    items,
    selectedCategory,
    spiceFilter,
    jainOnly,
    veganOnly,
    glutenFreeOnly,
    signatureOnly,
    searchQuery,
    sortBy,
  ]);

  const hasActiveFilters =
    selectedCategory !== "all" ||
    searchQuery.trim().length > 0 ||
    spiceFilter !== "all" ||
    jainOnly ||
    veganOnly ||
    glutenFreeOnly ||
    signatureOnly;

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSpiceFilter("all");
    setJainOnly(false);
    setVeganOnly(false);
    setGlutenFreeOnly(false);
    setSignatureOnly(false);
    setSortBy("recommended");
  };

  const serviceOptions: { value: ServiceMode; label: string; enabled: boolean }[] = [
    { value: "dine_in", label: "Dine-in", enabled: settings.dine_in_enabled },
    { value: "takeaway", label: "Takeaway", enabled: settings.takeaway_enabled },
    { value: "delivery", label: "Home Delivery", enabled: settings.delivery_enabled },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Service Mode Selector */}
      <div className="flex flex-col justify-between gap-6 border-b border-gold-400/30 pb-8 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-700/30 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            <span className="pure-veg-mark">
              <span className="h-2 w-2 rounded-full bg-emerald-700" />
            </span>
            100% Pure Vegetarian · Pricing in INR
          </div>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-burgundy-950 sm:text-5xl">
            Royal Vegetarian Menu
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-700">
            Filter by course, spice preference, Jain-friendly, vegan, or
            gluten-free preparations.
          </p>
        </div>

        <div className="rounded-2xl border border-gold-400/40 bg-white p-3 shadow-sm">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-burgundy-800">
            Ordering Mode
          </p>
          <div className="flex flex-wrap gap-2">
            {serviceOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                disabled={!option.enabled}
                onClick={() => setServiceMode(option.value)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  serviceMode === option.value
                    ? "bg-burgundy-700 text-gold-200"
                    : "border border-gold-400/40 bg-ivory-50 text-burgundy-800 hover:bg-gold-100/60"
                } disabled:cursor-not-allowed disabled:opacity-45`}
              >
                {option.label}
                {!option.enabled && " (Paused)"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-8 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, ingredients, or courses..."
              aria-label="Search menu dishes"
              className="royal-input pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={spiceFilter}
              onChange={(e) =>
                setSpiceFilter(e.target.value as "all" | SpiceLevel)
              }
              aria-label="Filter by spice level"
              className="royal-input"
            >
              <option value="all">All Spice Levels</option>
              <option value="mild">{SPICE_LEVEL_LABELS.mild}</option>
              <option value="medium">{SPICE_LEVEL_LABELS.medium}</option>
              <option value="royal_spicy">{SPICE_LEVEL_LABELS.royal_spicy}</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | "recommended"
                    | "price_asc"
                    | "price_desc"
                    | "name_asc"
                )
              }
              aria-label="Sort menu dishes"
              className="royal-input"
            >
              <option value="recommended">Sort: Curated Order</option>
              <option value="price_asc">Price: Low to High (INR)</option>
              <option value="price_desc">Price: High to Low (INR)</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Category Pills & Dietary Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-burgundy-800 text-gold-200"
                : "border border-gold-400/40 bg-white text-burgundy-800 hover:bg-gold-100/50"
            }`}
          >
            All Courses
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedCategory === category.id
                  ? "bg-burgundy-800 text-gold-200"
                  : "border border-gold-400/40 bg-white text-burgundy-800 hover:bg-gold-100/50"
              }`}
            >
              {category.name}
            </button>
          ))}

          <span className="mx-1 hidden h-4 w-px bg-gold-400/40 sm:inline-block" />

          <button
            type="button"
            onClick={() => setJainOnly((v) => !v)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              jainOnly
                ? "bg-emerald-700 text-white"
                : "border border-gold-400/40 bg-white text-ink-700 hover:bg-ivory-200"
            }`}
          >
            Jain Friendly
          </button>
          <button
            type="button"
            onClick={() => setVeganOnly((v) => !v)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              veganOnly
                ? "bg-emerald-700 text-white"
                : "border border-gold-400/40 bg-white text-ink-700 hover:bg-ivory-200"
            }`}
          >
            Vegan
          </button>
          <button
            type="button"
            onClick={() => setGlutenFreeOnly((v) => !v)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              glutenFreeOnly
                ? "bg-emerald-700 text-white"
                : "border border-gold-400/40 bg-white text-ink-700 hover:bg-ivory-200"
            }`}
          >
            Gluten-Free
          </button>
          <button
            type="button"
            onClick={() => setSignatureOnly((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              signatureOnly
                ? "bg-gold-500 text-burgundy-950"
                : "border border-gold-400/40 bg-white text-ink-700 hover:bg-ivory-200"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            Signature
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-burgundy-700 underline underline-offset-4 hover:text-burgundy-900"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Menu Results or Honest Empty States */}
      {items.length === 0 ? (
        <div className="mt-10 space-y-10">
          <div className="royal-card p-8 sm:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-burgundy-800 text-gold-300">
                  <UtensilsCrossed className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-gold-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-900">
                    {supabaseConfigured
                      ? "Menu Pending Verification"
                      : "Database Setup Required"}
                  </span>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-burgundy-950">
                    Verified Menu & INR Prices Not Published Yet
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-700">
                    {supabaseConfigured
                      ? "Shree Ram Restaurant has not published verified dish prices yet. In accordance with our zero-fabrication policy, no placeholder dishes or synthetic INR pricing are shown."
                      : "Connect Supabase and run the SQL migration, then add verified pure vegetarian categories and dishes from the Owner Portal."}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/reservations" className="btn-royal-outline">
                  Reserve a Table
                </Link>
                <Link href="/admin/menu" className="btn-royal-burgundy">
                  Manage Menu (Owner)
                </Link>
              </div>
            </div>
          </div>

          {/* Illustrative Visuals Gallery */}
          <div>
            <div className="mb-4 flex items-center gap-2 text-xs font-medium text-burgundy-800">
              <Info className="h-4 w-4 text-gold-600" />
              <span>
                Temporary Illustrative Culinary Visuals (non-orderable until
                verified menu items are published)
              </span>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {ILLUSTRATIVE_SHOWCASE_ITEMS.map((visual) => (
                <div
                  key={visual.id}
                  className="royal-card overflow-hidden opacity-95"
                >
                  <div className="relative aspect-[4/3] w-full bg-burgundy-950">
                    <Image
                      src={visual.imagePath}
                      alt={visual.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-burgundy-950/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-200">
                      Illustrative Visual
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-700">
                      {visual.categoryLabel}
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-burgundy-950">
                      {visual.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-600">{visual.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="royal-card mt-10 p-10 text-center">
          <SlidersHorizontal
            className="mx-auto h-10 w-10 text-burgundy-600"
            aria-hidden="true"
          />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-burgundy-950">
            No Dishes Match Your Filters
          </h2>
          <p className="mt-2 text-sm text-ink-700">
            Try clearing one or more dietary filters or searching with another term.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-royal-burgundy mt-5"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const imgSrc = item.image_url || "/images/dish-paneer-royal.svg";
            return (
              <article
                key={item.id}
                className="royal-card flex flex-col overflow-hidden transition hover:border-gold-500"
              >
                <Link
                  href={`/menu/${item.slug}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-burgundy-950"
                >
                  <Image
                    src={imgSrc}
                    alt={item.name}
                    fill
                    className="object-cover transition duration-300 hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {item.is_illustrative_image && (
                    <span className="absolute left-3 top-3 rounded-full bg-burgundy-950/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-200">
                      Illustrative Visual
                    </span>
                  )}
                  {item.is_signature && (
                    <span className="absolute right-3 top-3 rounded-full bg-gold-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-burgundy-950">
                      Signature
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                        <span className="pure-veg-mark">
                          <span className="h-2 w-2 rounded-full bg-emerald-700" />
                        </span>
                        {item.category?.name ?? "Pure Veg"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-burgundy-700">
                        <Flame className="h-3.5 w-3.5 text-gold-600" />
                        {SPICE_LEVEL_LABELS[item.spice_level]}
                      </span>
                    </div>

                    <Link href={`/menu/${item.slug}`}>
                      <h2 className="mt-2 font-serif text-2xl font-semibold text-burgundy-950 hover:text-burgundy-700">
                        {item.name}
                      </h2>
                    </Link>

                    {item.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-ink-700">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.is_jain_friendly && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-900 ring-1 ring-emerald-200">
                          Jain Option
                        </span>
                      )}
                      {item.is_vegan && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-900 ring-1 ring-emerald-200">
                          Vegan
                        </span>
                      )}
                      {item.is_gluten_free && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-900 ring-1 ring-amber-200">
                          Gluten-Free
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-gold-400/25 pt-4">
                    <div>
                      <span className="font-serif text-2xl font-bold text-burgundy-950">
                        {formatInr(item.price_inr)}
                      </span>
                      {item.serving_size && (
                        <span className="ml-2 text-xs text-ink-500">
                          · {item.serving_size}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!settings.accepting_orders}
                      onClick={() => addItem(item, 1)}
                      className="btn-royal-burgundy px-4 py-2 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
