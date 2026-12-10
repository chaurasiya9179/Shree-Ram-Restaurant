"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Package, Calendar, User, Phone } from "lucide-react";
import { formatInr } from "@/lib/format";
import type { OrderRecord, ReservationRecord } from "@/types/domain";

interface AccountClientProps {
  user: {
    id: string;
    email: string | undefined;
    user_metadata: {
      full_name?: string;
      phone?: string;
    };
    created_at?: string;
  };
  orders: OrderRecord[];
  reservations: ReservationRecord[];
}

export function AccountClient({ user, orders, reservations }: AccountClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"orders" | "reservations" | "profile">("orders");
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      const { createSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
      confirmed: { label: "Confirmed", className: "bg-blue-100 text-blue-800" },
      preparing: { label: "Preparing", className: "bg-purple-100 text-purple-800" },
      ready: { label: "Ready", className: "bg-indigo-100 text-indigo-800" },
      out_for_delivery: { label: "Out for Delivery", className: "bg-orange-100 text-orange-800" },
      completed: { label: "Completed", className: "bg-emerald-100 text-emerald-800" },
      cancelled: { label: "Cancelled", className: "bg-rose-100 text-rose-800" },
      seated: { label: "Seated", className: "bg-sky-100 text-sky-800" },
    };
    const config = statusConfig[status] || { label: status, className: "bg-gray-100 text-gray-800" };
    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>{config.label}</span>;
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      pending_offline: { label: "Pending (Pay at Venue)", className: "bg-amber-100 text-amber-800" },
      awaiting_gateway: { label: "Awaiting Payment", className: "bg-blue-100 text-blue-800" },
      paid: { label: "Paid", className: "bg-emerald-100 text-emerald-800" },
      failed: { label: "Failed", className: "bg-rose-100 text-rose-800" },
      refunded: { label: "Refunded", className: "bg-gray-100 text-gray-800" },
    };
    const config = statusConfig[status] || { label: status, className: "bg-gray-100 text-gray-800" };
    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>{config.label}</span>;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-burgundy-950">My Account</h1>
            <p className="text-sm text-ink-600">Manage your orders, reservations, and profile</p>
          </div>
          <button
            onClick={handleSignOut}
            disabled={loading}
            className="btn-royal-outline flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Profile Card */}
        <div className="royal-card p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-burgundy-800 text-gold-300">
              <User className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h2 className="font-serif text-xl font-semibold text-burgundy-950">
                {user.user_metadata?.full_name || "Customer"}
              </h2>
              <p className="text-sm text-ink-600">{user.email}</p>
              {user.user_metadata?.phone && (
                <p className="text-sm text-ink-600 flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {user.user_metadata.phone}
                </p>
              )}
            </div>
            <button className="btn-royal-burgundy text-sm">
              Edit Profile
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="royal-card">
          <nav className="flex border-b border-gold-400/30" aria-label="Account sections">
            <button
              onClick={() => setActiveTab("orders")}
              className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "orders"
                  ? "border-burgundy-800 text-burgundy-950"
                  : "border-transparent text-ink-500 hover:text-burgundy-700"
              }`}
            >
              <Package className="h-4 w-4 inline mr-1.5" />
              Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab("reservations")}
              className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "reservations"
                  ? "border-burgundy-800 text-burgundy-950"
                  : "border-transparent text-ink-500 hover:text-burgundy-700"
              }`}
            >
              <Calendar className="h-4 w-4 inline mr-1.5" />
              Reservations ({reservations.length})
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "profile"
                  ? "border-burgundy-800 text-burgundy-950"
                  : "border-transparent text-ink-500 hover:text-burgundy-700"
              }`}
            >
              <User className="h-4 w-4 inline mr-1.5" />
              Profile
            </button>
          </nav>

          {/* Tab Panels */}
          <div className="p-6">
            {/* Orders Tab */}
            {activeTab === "orders" && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 mx-auto text-ink-300" />
                    <h3 className="mt-3 font-semibold text-burgundy-950">No orders yet</h3>
                    <p className="mt-1 text-sm text-ink-600">Your order history will appear here</p>
                    <Link href="/menu" className="mt-4 inline-block btn-royal-gold">
                      Browse Menu
                    </Link>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="royal-card p-4 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-burgundy-100">
                            <Package className="h-6 w-6 text-burgundy-700" />
                          </div>
                          <div>
                            <p className="font-mono text-sm text-burgundy-800">#{order.order_number}</p>
                            <p className="text-xs text-ink-500">
                              {order.service_mode === "dine_in" ? "Dine-in" : order.service_mode === "takeaway" ? "Takeaway" : "Delivery"}
                              • {formatDate(order.created_at)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="font-semibold text-burgundy-950">{formatInr(order.total_inr)}</p>
                            <p className="text-xs text-ink-500">{order.payment_method === "razorpay" ? "Online" : order.payment_method === "cash_on_delivery" ? "COD" : "Pay at Venue"}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            {getStatusBadge(order.status)}
                            {getPaymentStatusBadge(order.payment_status)}
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gold-400/20 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <button
                          onClick={() => router.push(`/orders/track?order=${order.order_number}&phone=${encodeURIComponent(order.customer_phone)}`)}
                          className="text-burgundy-700 font-medium underline hover:text-burgundy-900"
                        >
                          Track Order
                        </button>
                        {order.order_items && order.order_items.length > 0 && (
                          <span className="text-ink-500">{order.order_items.length} item(s)</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Reservations Tab */}
            {activeTab === "reservations" && (
              <div className="space-y-4">
                {reservations.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 mx-auto text-ink-300" />
                    <h3 className="mt-3 font-semibold text-burgundy-950">No reservations yet</h3>
                    <p className="mt-1 text-sm text-ink-600">Your table bookings will appear here</p>
                    <Link href="/reservations" className="mt-4 inline-block btn-royal-gold">
                      Book a Table
                    </Link>
                  </div>
                ) : (
                  reservations.map((res) => (
                    <div
                      key={res.id}
                      className="royal-card p-4 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                            <Calendar className="h-6 w-6 text-emerald-700" />
                          </div>
                          <div>
                            <p className="font-mono text-sm text-emerald-800">#{res.reservation_code}</p>
                            <p className="text-xs text-ink-500">
                              {formatDate(`${res.reservation_date}T${res.reservation_time}`)}
                              • Party of {res.party_size}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col items-end gap-1">
                            {getStatusBadge(res.status)}
                            {res.assigned_table && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gold-100 text-gold-800">
                                Table {res.assigned_table}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {res.seating_preference && (
                        <div className="mt-3 pt-3 border-t border-gold-400/20 text-sm text-ink-500">
                          Preference: {res.seating_preference}
                        </div>
                      )}
                      {res.special_requests && (
                        <div className="mt-2 text-sm text-ink-500">
                          Note: {res.special_requests}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div className="space-y-6 max-w-md">
                <div>
                  <h3 className="font-semibold text-burgundy-950 mb-4">Account Information</h3>
                  <dl className="space-y-4 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-ink-500">Full Name</dt>
                      <dd className="font-medium text-burgundy-950">{user.user_metadata?.full_name || "Not set"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-ink-500">Email</dt>
                      <dd className="font-medium text-burgundy-950">{user.email || "Not set"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-ink-500">Phone</dt>
                      <dd className="font-medium text-burgundy-950">{user.user_metadata?.phone || "Not set"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-ink-500">Member Since</dt>
                      <dd className="font-medium text-burgundy-950">
                        {user.created_at ? new Date(user.created_at).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "Unknown"}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-4 border-t border-gold-400/30">
                  <h3 className="font-semibold text-burgundy-950 mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <Link href="/menu" className="btn-royal-gold w-full text-center block">
                      Order Food
                    </Link>
                    <Link href="/reservations" className="btn-royal-outline w-full text-center block">
                      Book a Table
                    </Link>
                    <Link href="/orders/track" className="btn-royal-outline w-full text-center block">
                      Track Order
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}