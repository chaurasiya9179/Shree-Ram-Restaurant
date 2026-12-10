import React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";
import { formatInr } from "@/lib/format";
import { getGatewayCapabilities } from "@/lib/data";
import type { RestaurantSettings } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) return null;

  const [ordersRes, reservationsRes, itemsRes, settingsRes] = await Promise.all([
    auth.supabase
      .from("orders")
      .select("id, status, payment_status, total_inr"),
    auth.supabase.from("reservations").select("id, status"),
    auth.supabase.from("menu_items").select("id, is_available"),
    auth.supabase
      .from("restaurant_settings")
      .select("*")
      .eq("singleton_key", "primary")
      .maybeSingle(),
  ]);

  const orders = ordersRes.data ?? [];
  const reservations = reservationsRes.data ?? [];
  const items = itemsRes.data ?? [];
  const settings = settingsRes.data as RestaurantSettings | null;
  const gateway = getGatewayCapabilities();

  const activeOrders = orders.filter(
    (o) => o.status !== "completed" && o.status !== "cancelled"
  ).length;

  const paidRevenueInr = orders
    .filter((o) => o.payment_status === "paid" || o.status === "completed")
    .reduce((sum, o) => sum + Number(o.total_inr || 0), 0);

  const openReservations = reservations.filter(
    (r) => r.status === "pending" || r.status === "confirmed" || r.status === "seated"
  ).length;

  const publishedItems = items.filter((i) => i.is_available).length;

  const checklist = [
    {
      label: "Exact Street Address",
      done: Boolean(settings?.exact_address),
      href: "/admin/settings",
    },
    {
      label: "Verified Phone & WhatsApp",
      done: Boolean(settings?.phone && settings?.whatsapp),
      href: "/admin/settings",
    },
    {
      label: "Operating Hours",
      done: Boolean(settings?.opening_hours && settings.opening_hours.length > 0),
      href: "/admin/settings",
    },
    {
      label: "Verified Menu & INR Prices",
      done: publishedItems > 0,
      href: "/admin/menu",
    },
    {
      label: "Razorpay Online Gateway Credentials",
      done: gateway.razorpayConfigured && Boolean(settings?.online_payment_enabled),
      href: "/admin/settings",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Real metrics strictly computed from Supabase rows */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="royal-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Total Recorded Orders
          </p>
          <p className="mt-2 font-serif text-4xl font-bold text-burgundy-950">
            {orders.length}
          </p>
          <p className="mt-1 text-xs text-burgundy-700">
            {activeOrders} active in workflow
          </p>
        </div>

        <div className="royal-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Completed / Paid Total
          </p>
          <p className="mt-2 font-serif text-4xl font-bold text-burgundy-950">
            {formatInr(paidRevenueInr)}
          </p>
          <p className="mt-1 text-xs text-ink-600">
            Computed strictly from real database orders
          </p>
        </div>

        <div className="royal-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Active Reservations
          </p>
          <p className="mt-2 font-serif text-4xl font-bold text-burgundy-950">
            {openReservations}
          </p>
          <p className="mt-1 text-xs text-ink-600">
            {reservations.length} total bookings recorded
          </p>
        </div>

        <div className="royal-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Published Dishes
          </p>
          <p className="mt-2 font-serif text-4xl font-bold text-burgundy-950">
            {publishedItems}
          </p>
          <p className="mt-1 text-xs text-ink-600">
            {items.length} total items in catalog
          </p>
        </div>
      </div>

      {/* Onboarding & Verification Checklist */}
      <section className="royal-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
              Restaurant Verification Checklist
            </h2>
            <p className="mt-1 text-xs text-ink-600">
              Unverified items remain unset publicly until you publish them.
            </p>
          </div>
          <Link href="/admin/settings" className="btn-royal-outline text-xs">
            Configure Settings
          </Link>
        </div>

        <ul className="mt-5 divide-y divide-gold-400/20">
          {checklist.map((row) => (
            <li
              key={row.label}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
            >
              <span className="flex items-center gap-2.5">
                {row.done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                ) : (
                  <Clock className="h-4 w-4 text-amber-600" />
                )}
                <span className="font-medium text-burgundy-950">
                  {row.label}
                </span>
              </span>
              <Link
                href={row.href}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  row.done
                    ? "bg-emerald-50 text-emerald-900"
                    : "bg-amber-50 text-amber-900 hover:bg-amber-100"
                }`}
              >
                {row.done ? "Verified" : "Pending Setup →"}
              </Link>
            </li>
          ))}
        </ul>

        {!gateway.razorpayConfigured && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-gold-400/40 bg-ivory-50 p-3 text-xs text-ink-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" />
            <span>
              Online card/UPI checkout stays disabled until{" "}
              <code className="font-mono">RAZORPAY_KEY_ID</code>,{" "}
              <code className="font-mono">RAZORPAY_KEY_SECRET</code>, and{" "}
              <code className="font-mono">NEXT_PUBLIC_RAZORPAY_KEY_ID</code> are
              added in your deployment environment.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
