"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, UtensilsCrossed, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/format";
import type { ServiceMode } from "@/types/domain";

const SERVICE_MODE_OPTIONS: { value: ServiceMode; label: string }[] = [
  { value: "dine_in", label: "Dine-in" },
  { value: "takeaway", label: "Takeaway" },
  { value: "delivery", label: "Delivery" },
];

export function CartDrawer() {
  const {
    items,
    serviceMode,
    isDrawerOpen,
    subtotalInr,
    setServiceMode,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-burgundy-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Your Thali Cart"
    >
      <div
        className="fixed inset-0"
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-gold-400/40 bg-ivory-100 text-ink-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gold-400/30 bg-burgundy-950 px-6 py-4 text-ivory-100">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-300" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-gold-200">
              Your Royal Order
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-full p-1.5 text-ivory-200 transition hover:bg-burgundy-800"
            aria-label="Close cart drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-gold-400/30 bg-ivory-200/70 px-6 py-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-burgundy-800">
            Preferred Service Mode
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SERVICE_MODE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setServiceMode(option.value)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  serviceMode === option.value
                    ? "bg-burgundy-700 text-gold-200 shadow-sm"
                    : "border border-gold-400/40 bg-white text-burgundy-800 hover:bg-gold-100/60"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/40 bg-ivory-200 text-burgundy-700">
                <UtensilsCrossed className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-burgundy-900">
                Your Thali Is Empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-ink-700">
                Browse our pure vegetarian offerings once published by the kitchen
                and add dishes to continue.
              </p>
              <Link
                href="/menu"
                onClick={closeDrawer}
                className="btn-royal-burgundy mt-6"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.menuItemId}
                  className="rounded-2xl border border-gold-400/35 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="pure-veg-mark">
                          <span className="h-2 w-2 rounded-full bg-emerald-700" />
                        </span>
                        <Link
                          href={`/menu/${item.slug}`}
                          onClick={closeDrawer}
                          className="font-serif text-lg font-semibold text-burgundy-900 hover:underline"
                        >
                          {item.name}
                        </Link>
                      </div>
                      <p className="mt-1 text-xs text-ink-500">
                        {formatInr(item.priceInr)} each
                      </p>
                      {item.specialInstructions && (
                        <p className="mt-1 text-xs italic text-burgundy-700">
                          Note: {item.specialInstructions}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.menuItemId)}
                      className="rounded-lg p-1.5 text-ink-500 transition hover:bg-rose-50 hover:text-rose-700"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-gold-400/45 bg-ivory-50">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.menuItemId, item.quantity - 1)
                        }
                        className="p-2 text-burgundy-800 hover:text-burgundy-600"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.menuItemId, item.quantity + 1)
                        }
                        className="p-2 text-burgundy-800 hover:text-burgundy-600"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="font-semibold text-burgundy-900">
                      {formatInr(item.priceInr * item.quantity)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-gold-400/35 bg-white px-6 py-4">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-ink-700">Items Subtotal</span>
              <span className="font-serif text-xl font-bold text-burgundy-900">
                {formatInr(subtotalInr)}
              </span>
            </div>
            <p className="mb-4 text-xs text-ink-500">
              Applicable delivery fees and taxes are calculated transparently at
              checkout from verified restaurant settings.
            </p>
            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="btn-royal-gold w-full"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
