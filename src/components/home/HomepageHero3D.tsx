"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, MapPin, Sparkles, Utensils } from "lucide-react";
import type { RestaurantSettings } from "@/types/domain";
import { RoyalThaliScene } from "@/components/three/RoyalThaliScene";

export function HomepageHero3D({ settings }: { settings: RestaurantSettings }) {
  return (
    <section className="relative overflow-hidden bg-burgundy-950 text-ivory-100 royal-mandala-bg">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/45 bg-burgundy-900/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-200">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
            <span>{settings.cuisine_type} · Royal Indian Luxury</span>
          </div>

          <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-ivory-50 sm:text-5xl lg:text-6xl">
            <span className="block">{settings.business_name}</span>
            <span className="mt-1 block bg-gradient-to-r from-gold-200 via-gold-400 to-gold-200 bg-clip-text text-transparent">
              Sacred Vegetarian Hospitality
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory-200/90 sm:text-lg">
            Crafted for refined pure vegetarian dining, graceful takeaway, and
            thoughtful home delivery in{" "}
            <strong className="font-semibold text-gold-200">
              {settings.city_area}
            </strong>
            .
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link href="/menu" className="btn-royal-gold">
              <Utensils className="h-4 w-4" aria-hidden="true" />
              <span>Explore Royal Menu</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/reservations"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400/50 bg-burgundy-900/70 px-6 py-3 text-sm font-semibold text-gold-200 transition hover:bg-burgundy-800"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              <span>Reserve a Table</span>
            </Link>
          </div>

          <div className="mt-8 grid gap-3 rounded-2xl border border-gold-400/25 bg-burgundy-900/60 p-4 text-xs sm:grid-cols-3">
            <div>
              <p className="font-semibold uppercase tracking-wider text-gold-300">
                Location
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-ivory-200">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                <span>
                  {settings.exact_address
                    ? settings.exact_address
                    : "Sector 38, Gurugram (Exact street address pending)"}
                </span>
              </p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-wider text-gold-300">
                Services
              </p>
              <p className="mt-1 text-ivory-200">
                {[
                  settings.dine_in_enabled && "Dine-in",
                  settings.takeaway_enabled && "Takeaway",
                  settings.delivery_enabled && "Home Delivery",
                ]
                  .filter(Boolean)
                  .join(" · ") || "Configured via Admin"}
              </p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-wider text-gold-300">
                Kitchen Standard
              </p>
              <p className="mt-1 text-ivory-200">
                100% Pure Vegetarian · Pricing in INR
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <RoyalThaliScene />
        </div>
      </div>
    </section>
  );
}
