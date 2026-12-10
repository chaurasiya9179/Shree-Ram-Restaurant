import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldAlert, UtensilsCrossed } from "lucide-react";
import { HomepageHero3D } from "@/components/home/HomepageHero3D";
import { ServiceModesSection } from "@/components/home/ServiceModesSection";
import { IllustrativeShowcase } from "@/components/home/IllustrativeShowcase";
import { getPublicStorefrontData } from "@/lib/data";
import { formatInr } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { supabaseConfigured, settings, items, loadError } =
    await getPublicStorefrontData();

  const signatureItems = items
    .filter((item) => item.is_signature)
    .slice(0, 3);
  const featuredItems =
    signatureItems.length > 0 ? signatureItems : items.slice(0, 3);

  return (
    <div>
      <HomepageHero3D settings={settings} />

      {!supabaseConfigured && (
        <div className="border-b border-gold-400/40 bg-gold-100/80 px-4 py-3 text-center text-xs text-burgundy-900">
          <span className="font-semibold">Setup Notice:</span> Connect your
          Supabase project in <code className="font-mono">.env.local</code> and
          run <code className="font-mono">supabase/migrations/001_initial_schema.sql</code>{" "}
          to enable live menu, orders, reservations, and admin controls.
        </div>
      )}

      {loadError && (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Database notice: {loadError}</span>
          </div>
        </div>
      )}

      <ServiceModesSection settings={settings} />

      {/* Live Menu Highlights or Verified Pending State */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-burgundy-700">
              Verified Catalog
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-burgundy-950 sm:text-4xl">
              {featuredItems.length > 0
                ? "From Our Pure Vegetarian Kitchen"
                : "Verified Menu Coming Soon"}
            </h2>
          </div>
          <Link href="/menu" className="btn-royal-outline self-start">
            <span>Go to Full Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredItems.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredItems.map((dish) => (
              <Link
                key={dish.id}
                href={`/menu/${dish.slug}`}
                className="royal-card group overflow-hidden p-5 transition hover:border-gold-500"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <span className="pure-veg-mark">
                      <span className="h-2 w-2 rounded-full bg-emerald-700" />
                    </span>
                    Pure Veg
                  </span>
                  <span className="font-serif text-xl font-bold text-burgundy-900">
                    {formatInr(dish.price_inr)}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-burgundy-950 group-hover:text-burgundy-700">
                  {dish.name}
                </h3>
                {dish.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-ink-700">
                    {dish.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <div className="royal-card mt-8 flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-burgundy-100 text-burgundy-800">
                <UtensilsCrossed className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold text-burgundy-950">
                  Dishes & INR Prices Await Owner Verification
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm text-ink-700">
                  To preserve accuracy, no placeholder dishes or unverified prices
                  are displayed. Once the owner publishes verified items inside
                  the Owner Admin Dashboard, they appear here automatically.
                </p>
              </div>
            </div>
            <Link href="/admin" className="btn-royal-burgundy shrink-0">
              Owner Portal
            </Link>
          </div>
        )}
      </section>

      <IllustrativeShowcase />

      {/* Transparency & Trust Band */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="royal-card-dark grid gap-8 p-8 sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-300">
              Verified Business Transparency
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ivory-50 sm:text-4xl">
              Confirmed Details Only — Always Honest
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory-200/90">
              {settings.business_name} is located in {settings.city_area}. Exact
              street address, phone, WhatsApp, operating hours, and menu prices
              are managed live by the owner and never fabricated.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-ivory-100">
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-400" />
              <span>100% Pure Vegetarian kitchen & INR billing</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-400" />
              <span>Dine-in table reservations, Takeaway & Home Delivery</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-400" />
              <span>
                Online gateway activates only after verified Razorpay credentials
                are configured
              </span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
