"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Flame, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { SPICE_LEVEL_LABELS } from "@/lib/constants";
import { formatInr } from "@/lib/format";
import type { MenuItem, RestaurantSettings } from "@/types/domain";

export function ProductDetailClient({
  item,
  settings,
  relatedItems,
}: {
  item: MenuItem;
  settings: RestaurantSettings;
  relatedItems: MenuItem[];
}) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState("");

  const imgSrc = item.image_url || "/images/dish-paneer-royal.svg";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="inline-flex items-center gap-2 text-sm font-medium text-burgundy-800 hover:text-burgundy-600"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Menu</span>
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-gold-400/40 bg-burgundy-950 shadow-royal">
            <Image
              src={imgSrc}
              alt={item.name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            {item.is_illustrative_image && (
              <span className="absolute left-4 top-4 rounded-full bg-burgundy-950/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-200">
                Illustrative Visual
              </span>
            )}
            {item.is_signature && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-gold-400 px-3 py-1 text-xs font-bold uppercase tracking-wider text-burgundy-950">
                <Sparkles className="h-3.5 w-3.5" />
                Royal Signature
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200">
              <span className="pure-veg-mark">
                <span className="h-2 w-2 rounded-full bg-emerald-700" />
              </span>
              100% Pure Vegetarian
            </span>
            {item.category?.name && (
              <span className="rounded-full bg-ivory-200 px-3 py-1 text-xs font-semibold text-burgundy-800">
                {item.category.name}
              </span>
            )}
          </div>

          <h1 className="mt-4 font-serif text-4xl font-semibold text-burgundy-950 sm:text-5xl">
            {item.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-burgundy-900">
              {formatInr(item.price_inr)}
            </span>
            {item.serving_size && (
              <span className="text-sm text-ink-600">
                Serving: {item.serving_size}
              </span>
            )}
          </div>

          {item.description && (
            <p className="mt-4 text-base leading-relaxed text-ink-700">
              {item.description}
            </p>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-gold-400/30 bg-white p-4 text-xs">
            <div className="flex items-center gap-2 text-burgundy-900">
              <Flame className="h-4 w-4 text-gold-600" />
              <span>{SPICE_LEVEL_LABELS[item.spice_level]}</span>
            </div>
            <div className="flex items-center gap-2 text-burgundy-900">
              <Clock className="h-4 w-4 text-gold-600" />
              <span>
                {item.prep_time_mins
                  ? `Prep ~${item.prep_time_mins} mins`
                  : "Freshly prepared to order"}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {item.is_jain_friendly && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-900 ring-1 ring-emerald-200">
                Jain Friendly Available
              </span>
            )}
            {item.is_vegan && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-900 ring-1 ring-emerald-200">
                Vegan
              </span>
            )}
            {item.is_gluten_free && (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
                Gluten-Free
              </span>
            )}
          </div>

          {item.allergens && (
            <p className="mt-4 text-xs text-ink-600">
              <strong className="font-semibold text-burgundy-900">
                Allergen note:
              </strong>{" "}
              {item.allergens}
            </p>
          )}

          <div className="mt-6">
            <label htmlFor="dish-instructions" className="royal-label">
              Kitchen Preference (Optional)
            </label>
            <input
              id="dish-instructions"
              type="text"
              maxLength={200}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g., Less oil, Jain preparation, mild spice"
              className="royal-input"
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-full border border-gold-400/50 bg-white px-2 py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-burgundy-800"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-10 text-center text-base font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                className="p-2 text-burgundy-800"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!settings.accepting_orders || !item.is_available}
              onClick={() =>
                addItem(item, quantity, instructions.trim() || undefined)
              }
              className="btn-royal-gold flex-1"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                {settings.accepting_orders
                  ? `Add to Thali · ${formatInr(Number(item.price_inr) * quantity)}`
                  : "Ordering Currently Paused"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {relatedItems.length > 0 && (
        <section className="mt-16 border-t border-gold-400/30 pt-10">
          <h2 className="font-serif text-3xl font-semibold text-burgundy-950">
            Pair With Other Dishes
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {relatedItems.map((rel) => (
              <Link
                key={rel.id}
                href={`/menu/${rel.slug}`}
                className="royal-card p-5 transition hover:border-gold-500"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-800">
                    Pure Veg
                  </span>
                  <span className="font-serif text-lg font-bold text-burgundy-900">
                    {formatInr(rel.price_inr)}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-semibold text-burgundy-950">
                  {rel.name}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
