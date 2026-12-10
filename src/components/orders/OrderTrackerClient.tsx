"use client";

import React, { useState } from "react";
import { AlertCircle, Loader2, Search } from "lucide-react";
import { ORDER_STATUS_META } from "@/lib/constants";
import { formatInr, formatServiceMode, formatTimestamp } from "@/lib/format";
import type { OrderStatus, ServiceMode } from "@/types/domain";

interface TrackedOrder {
  order_number: string;
  service_mode: ServiceMode;
  status: OrderStatus;
  payment_method: string;
  payment_status: string;
  customer_name: string;
  table_number: string | null;
  pickup_time_preference: string | null;
  delivery_sector: string | null;
  subtotal_inr: number;
  delivery_fee_inr: number;
  tax_inr: number;
  total_inr: number;
  created_at: string;
  order_items?: Array<{
    id: string;
    item_name: string;
    unit_price_inr: number;
    quantity: number;
    line_total_inr: number;
  }>;
}

export function OrderTrackerClient({ initialCode = "" }: { initialCode?: string }) {
  const [orderNumber, setOrderNumber] = useState(initialCode);
  const [customerPhone, setCustomerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, customerPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found.");
        return;
      }
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to look up order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <form onSubmit={handleTrack} className="royal-card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="track-code" className="royal-label">
              Order Number *
            </label>
            <input
              id="track-code"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g., SR-..."
              className="royal-input font-mono uppercase"
            />
          </div>
          <div>
            <label htmlFor="track-phone" className="royal-label">
              Contact Phone *
            </label>
            <input
              id="track-phone"
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Phone used at checkout"
              className="royal-input"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-royal-burgundy w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Checking Status...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              <span>Track Order</span>
            </>
          )}
        </button>
      </form>

      {order && (
        <div className="royal-card mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-400/25 pb-4">
            <div>
              <p className="font-mono text-lg font-bold text-burgundy-950">
                {order.order_number}
              </p>
              <p className="text-xs text-ink-600">
                {formatServiceMode(order.service_mode)} · Placed{" "}
                {formatTimestamp(order.created_at)}
              </p>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                ORDER_STATUS_META[order.status].tone
              }`}
            >
              {ORDER_STATUS_META[order.status].label}
            </span>
          </div>

          <ul className="mt-4 divide-y divide-gold-400/20 text-sm">
            {(order.order_items ?? []).map((line) => (
              <li key={line.id} className="flex justify-between py-2">
                <span>
                  {line.item_name} × {line.quantity}
                </span>
                <span className="font-medium">
                  {formatInr(line.line_total_inr)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between border-t border-gold-400/25 pt-3 font-serif text-xl font-bold text-burgundy-950">
            <span>Total</span>
            <span>{formatInr(order.total_inr)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
