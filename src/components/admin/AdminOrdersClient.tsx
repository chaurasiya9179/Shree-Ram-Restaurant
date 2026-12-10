"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { ORDER_STATUS_META } from "@/lib/constants";
import { formatInr, formatServiceMode, formatTimestamp } from "@/lib/format";
import type { OrderRecord, OrderStatus, ServiceMode } from "@/types/domain";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
];

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: OrderRecord[];
}) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [modeFilter, setModeFilter] = useState<"all" | ServiceMode>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (modeFilter !== "all" && order.service_mode !== modeFilter) return false;
      return true;
    });
  }, [orders, statusFilter, modeFilter]);

  const updateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    setError(null);
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update order status.");
        return;
      }
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? data.order : order))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error updating order."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | OrderStatus)
            }
            aria-label="Filter orders by status"
            className="royal-input w-auto"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_META[status].label}
              </option>
            ))}
          </select>

          <select
            value={modeFilter}
            onChange={(e) =>
              setModeFilter(e.target.value as "all" | ServiceMode)
            }
            aria-label="Filter orders by service mode"
            className="royal-input w-auto"
          >
            <option value="all">All Service Modes</option>
            <option value="dine_in">Dine-in</option>
            <option value="takeaway">Takeaway</option>
            <option value="delivery">Home Delivery</option>
          </select>
        </div>

        <p className="text-xs font-medium text-ink-600">
          Showing {filteredOrders.length} of {orders.length} real orders
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <div className="royal-card p-10 text-center">
          <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
            No Orders Recorded Yet
          </h2>
          <p className="mt-2 text-sm text-ink-700">
            Real customer orders placed through Dine-in, Takeaway, or Home
            Delivery will appear here live.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <article key={order.id} className="royal-card p-5">
              <div className="flex flex-col justify-between gap-4 border-b border-gold-400/20 pb-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-base font-bold text-burgundy-950">
                      {order.order_number}
                    </span>
                    <span className="rounded-full bg-ivory-200 px-3 py-0.5 text-xs font-semibold text-burgundy-800">
                      {formatServiceMode(order.service_mode)}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                        ORDER_STATUS_META[order.status].tone
                      }`}
                    >
                      {ORDER_STATUS_META[order.status].label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-600">
                    {order.customer_name} · {order.customer_phone} ·{" "}
                    {formatTimestamp(order.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-serif text-2xl font-bold text-burgundy-950">
                    {formatInr(order.total_inr)}
                  </span>
                  <div className="flex items-center gap-2">
                    {updatingId === order.id && (
                      <Loader2 className="h-4 w-4 animate-spin text-burgundy-700" />
                    )}
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        updateOrderStatus(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                      aria-label={`Update status for ${order.order_number}`}
                      className="royal-input w-auto py-1.5 text-xs"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {ORDER_STATUS_META[status].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-4 text-xs md:grid-cols-2">
                <div>
                  <p className="font-semibold uppercase tracking-wider text-burgundy-800">
                    Items
                  </p>
                  <ul className="mt-1.5 space-y-1 text-ink-800">
                    {(order.order_items ?? []).map((line) => (
                      <li key={line.id}>
                        {line.item_name} × {line.quantity} —{" "}
                        {formatInr(line.line_total_inr)}
                        {line.special_instructions && (
                          <span className="ml-1 italic text-burgundy-700">
                            ({line.special_instructions})
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1 text-ink-700">
                  <p className="font-semibold uppercase tracking-wider text-burgundy-800">
                    Fulfillment & Payment
                  </p>
                  <p>
                    Payment: {order.payment_method.replaceAll("_", " ")} (
                    {order.payment_status.replaceAll("_", " ")})
                  </p>
                  {order.table_number && <p>Table: {order.table_number}</p>}
                  {order.pickup_time_preference && (
                    <p>Pickup preference: {order.pickup_time_preference}</p>
                  )}
                  {order.delivery_address && (
                    <p>
                      Delivery: {order.delivery_address}
                      {order.delivery_sector ? `, ${order.delivery_sector}` : ""}
                      {order.delivery_landmark
                        ? ` (Near ${order.delivery_landmark})`
                        : ""}
                    </p>
                  )}
                  {order.notes && <p>Notes: {order.notes}</p>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
