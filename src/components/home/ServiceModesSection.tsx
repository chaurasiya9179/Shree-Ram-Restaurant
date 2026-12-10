import React from "react";
import Link from "next/link";
import { ShoppingBag, Truck, Utensils } from "lucide-react";
import { formatInr } from "@/lib/format";
import type { RestaurantSettings } from "@/types/domain";

export function ServiceModesSection({
  settings,
}: {
  settings: RestaurantSettings;
}) {
  const cards = [
    {
      title: "Royal Dine-in",
      enabled: settings.dine_in_enabled,
      icon: Utensils,
      description:
        "Reserve a table in advance or order seamlessly from your table with pure vegetarian hospitality in Sector 38, Gurugram.",
      detail: settings.accepting_reservations
        ? "Table reservations open"
        : "Reservations currently paused",
      ctaLabel: "Book a Table",
      href: "/reservations",
    },
    {
      title: "Graceful Takeaway",
      enabled: settings.takeaway_enabled,
      icon: ShoppingBag,
      description:
        "Order ahead for freshly packed royal vegetarian courses ready at your preferred pickup window.",
      detail: "Zero delivery charges on counter pickup",
      ctaLabel: "Order Takeaway",
      href: "/menu?mode=takeaway",
    },
    {
      title: "Home Delivery",
      enabled: settings.delivery_enabled,
      icon: Truck,
      description:
        "Carefully sealed packaging delivered across eligible Sector 38 & nearby Gurugram localities.",
      detail:
        settings.delivery_fee_inr !== null
          ? `Delivery fee: ${formatInr(settings.delivery_fee_inr)}${
              settings.min_order_inr !== null
                ? ` · Min order ${formatInr(settings.min_order_inr)}`
                : ""
            }`
          : "Delivery fee & radius configurable in Admin Settings",
      ctaLabel: "Order Delivery",
      href: "/menu?mode=delivery",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-burgundy-700">
          Three Distinct Ways To Experience
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-burgundy-950 sm:text-4xl">
          Tailored Pure Vegetarian Service
        </h2>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.title}
              className="royal-card flex flex-col justify-between p-6 transition hover:-translate-y-0.5 hover:border-gold-500/70"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-burgundy-800 text-gold-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      card.enabled
                        ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                        : "bg-ivory-200 text-ink-500"
                    }`}
                  >
                    {card.enabled ? "Available" : "Paused"}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-burgundy-950">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-700">
                  {card.description}
                </p>
              </div>

              <div className="mt-6 border-t border-gold-400/25 pt-4">
                <p className="text-xs font-medium text-burgundy-700">
                  {card.detail}
                </p>
                <Link
                  href={card.href}
                  className="btn-royal-outline mt-4 w-full"
                >
                  {card.ctaLabel}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
