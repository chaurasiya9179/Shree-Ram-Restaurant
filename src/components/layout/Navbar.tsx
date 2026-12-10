"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Crown,
  Menu as MenuIcon,
  ShieldCheck,
  ShoppingBag,
  X,
  Utensils,
  CalendarCheck,
  Truck,
  MapPin,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CONFIRMED_BUSINESS } from "@/lib/constants";
import { CustomerAuthNav } from "./CustomerAuthNav";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: null },
  { href: "/menu", label: "Royal Menu", icon: Utensils },
  { href: "/reservations", label: "Reserve Table", icon: CalendarCheck },
  { href: "/orders/track", label: "Track Order", icon: Truck },
];

const ADMIN_LINK = { href: "/admin", label: "Owner Portal", icon: ShieldCheck };

export function Navbar() {
  const pathname = usePathname();
  const { totalCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gold-400/20 bg-burgundy-950/95 text-ivory-100 backdrop-blur-md shadow-[0_4px_20px_-4px_rgba(0,0,0,0.3)]">
      {/* Top bar: Brand + Location */}
      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <Link
            href="/"
            className="group flex items-center gap-3 focus:outline-none"
            aria-label="Shree Ram Restaurant Home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/60 bg-burgundy-800 text-gold-300 shadow-gold-glow transition group-hover:scale-105">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="text-left">
              <span className="font-serif text-xl font-semibold tracking-wide text-gold-200 sm:text-2xl">
                {CONFIRMED_BUSINESS.name}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5 text-[10px] uppercase tracking-[0.15em] text-ivory-400">
                <span className="pure-veg-mark" title="100% Pure Vegetarian">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                </span>
                <span>Pure Vegetarian</span>
                <span className="hidden sm:inline">·</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Sector 38, Gurugram</span>
                </span>
              </div>
            </div>
          </Link>

          {/* Desktop: Quick action buttons */}
          <div className="hidden sm:flex items-center gap-2">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-burgundy-800/50 px-4 py-2 text-sm font-medium text-ivory-200 transition hover:bg-burgundy-700 hover:text-gold-200 hover:border-gold-400/50"
            >
              <Utensils className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </Link>
            <Link
              href="/reservations"
              className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-burgundy-800/50 px-4 py-2 text-sm font-medium text-ivory-200 transition hover:bg-burgundy-700 hover:text-gold-200 hover:border-gold-400/50"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              <span>Reserve</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main nav bar: Navigation + Cart + Auth */}
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Navigation links */}
          <nav aria-label="Primary navigation" className="flex flex-wrap items-center justify-center sm:justify-start gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-burgundy-700 text-gold-200 ring-1 ring-gold-400/40 shadow-[0_0_0_1px_rgba(212,175,55,0.4)]"
                      : "text-ivory-200/90 hover:bg-burgundy-800/70 hover:text-gold-200"
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                  <span className="hidden sm:inline">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right side: Cart + Auth + Admin + Mobile menu */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto sm:justify-end">
            {/* Cart Button */}
            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gradient-to-r from-burgundy-800 to-burgundy-900 px-4 py-2 text-sm font-semibold text-gold-200 transition hover:from-burgundy-700 hover:to-burgundy-800 hover:border-gold-400/60 shadow-[0_2px_8px_-2px_rgba(212,175,55,0.3)]"
              aria-label={`Open cart (${totalCount} items)`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-400 px-1.5 text-[10px] font-bold text-burgundy-950 animate-pulse">
                  {totalCount > 99 ? "99+" : totalCount}
                </span>
              )}
            </button>

            {/* Auth Navigation */}
            <CustomerAuthNav />

            {/* Admin Link */}
            <Link
              href="/admin"
              className="hidden rounded-full border border-gold-400/30 p-2 text-gold-300 transition hover:bg-burgundy-800 hover:border-gold-400/50 lg:inline-flex"
              aria-label="Owner Admin Portal"
              title="Owner Admin Portal"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex rounded-lg border border-gold-400/30 p-2 text-ivory-100 transition hover:bg-burgundy-800 md:hidden"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <nav
        aria-label="Mobile navigation"
        className={`border-t border-gold-400/10 bg-burgundy-950 px-4 transition-all duration-300 ease-in-out md:hidden overflow-hidden ${
          mobileOpen
            ? "pb-4 opacity-100 max-h-[500px] visible"
            : "pb-0 opacity-0 max-h-0 invisible"
        }`}
        style={{
          maxHeight: mobileOpen ? "500px" : "0",
        }}
      >
        <div className="flex flex-col gap-1 pt-3">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`inline-flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition ${
                  active
                    ? "bg-burgundy-800 text-gold-200"
                    : "text-ivory-200/90 hover:bg-burgundy-800/50 hover:text-gold-200"
                }`}
              >
                {Icon && <Icon className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />}
                <span>{link.label}</span>
              </Link>
            );
          })}

          {/* Admin link in mobile */}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium text-ivory-200/90 transition hover:bg-burgundy-800/50 hover:text-gold-200"
          >
            <ShieldCheck className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
                <span>Owner Portal</span>
          </Link>

          <div className="pt-2 border-t border-gold-400/10">
            <CustomerAuthNav />
          </div>
        </div>
      </nav>
    </header>
  );
}
