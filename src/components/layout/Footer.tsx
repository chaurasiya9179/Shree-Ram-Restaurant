import React from "react";
import Link from "next/link";
import { Clock, Crown, MapPin, MessageCircle, Phone } from "lucide-react";
import { CONFIRMED_BUSINESS } from "@/lib/constants";
import type { RestaurantSettings } from "@/types/domain";

export function Footer({ settings }: { settings: RestaurantSettings }) {
  const hasOpeningHours =
    Array.isArray(settings.opening_hours) && settings.opening_hours.length > 0;

  return (
    <footer className="border-t border-gold-400/35 bg-burgundy-950 text-ivory-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5 text-gold-300">
            <Crown className="h-5 w-5" aria-hidden="true" />
            <span className="font-serif text-2xl font-semibold tracking-wide">
              {settings.business_name}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ivory-300/90">
            {settings.cuisine_type} · {CONFIRMED_BUSINESS.designTheme}. Serving
            Dine-in, Takeaway, and Home Delivery in {settings.city_area}.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/50 px-3 py-1 text-xs font-medium text-emerald-200">
            <span className="pure-veg-mark">
              <span className="h-2 w-2 rounded-full bg-emerald-700" />
            </span>
            100% Pure Vegetarian Kitchen
          </div>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-gold-200">
            Location & Contact
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm text-ivory-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              <span>
                {settings.exact_address
                  ? `${settings.exact_address}, ${settings.city_area}`
                  : `${settings.city_area} (Exact street address pending verification)`}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              {settings.phone ? (
                <a
                  href={`tel:${settings.phone}`}
                  className="underline decoration-gold-400/50 underline-offset-4 hover:text-gold-200"
                >
                  {settings.phone}
                </a>
              ) : (
                <span className="text-ivory-300/75">
                  Phone: Not yet provided (pending verification)
                </span>
              )}
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              {settings.whatsapp ? (
                <span>WhatsApp: {settings.whatsapp}</span>
              ) : (
                <span className="text-ivory-300/75">
                  WhatsApp: Not yet provided (pending verification)
                </span>
              )}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-gold-200">
            Operating Hours
          </h3>
          <div className="mt-3 flex items-start gap-2.5 text-sm text-ivory-300">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
            {hasOpeningHours ? (
              <ul className="space-y-1">
                {settings.opening_hours!.map((row) => (
                  <li key={row.day} className="flex justify-between gap-4">
                    <span className="font-medium text-ivory-100">{row.day}</span>
                    <span>
                      {row.closed
                        ? "Closed"
                        : row.open && row.close
                        ? `${row.open} – ${row.close}`
                        : "Unset"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ivory-300/80">
                Operating hours are unset until verified by the restaurant owner in
                the Admin Portal.
              </p>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-gold-200">
            Explore & Manage
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/menu" className="hover:text-gold-300">
                Browse Royal Menu (INR)
              </Link>
            </li>
            <li>
              <Link href="/reservations" className="hover:text-gold-300">
                Reserve a Dine-in Table
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-gold-300">
                Checkout & Service Modes
              </Link>
            </li>
            <li>
              <Link href="/orders/track" className="hover:text-gold-300">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-gold-300 hover:text-gold-200">
                Owner Admin Dashboard
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gold-400/20 px-4 py-4 text-center text-xs text-ivory-300/75">
        © {new Date().getFullYear()} {settings.business_name} · Pure Vegetarian ·{" "}
        {settings.city_area} · All prices in {settings.currency}
      </div>
    </footer>
  );
}
