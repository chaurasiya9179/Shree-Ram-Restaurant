"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { RESERVATION_STATUS_META } from "@/lib/constants";
import type { ReservationRecord, ReservationStatus } from "@/types/domain";

const RES_STATUSES: ReservationStatus[] = [
  "pending",
  "confirmed",
  "seated",
  "completed",
  "cancelled",
];

export function AdminReservationsClient({
  initialReservations,
}: {
  initialReservations: ReservationRecord[];
}) {
  const [reservations, setReservations] =
    useState<ReservationRecord[]>(initialReservations);
  const [statusFilter, setStatusFilter] = useState<"all" | ReservationStatus>(
    "all"
  );
  const [tableEdits, setTableEdits] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return reservations;
    return reservations.filter((r) => r.status === statusFilter);
  }, [reservations, statusFilter]);

  const saveReservation = async (
    row: ReservationRecord,
    nextStatus: ReservationStatus
  ) => {
    setError(null);
    setSavingId(row.id);
    const assignedTable =
      tableEdits[row.id] !== undefined
        ? tableEdits[row.id]
        : row.assigned_table ?? "";

    try {
      const res = await fetch(`/api/admin/reservations/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          assignedTable: assignedTable.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update reservation.");
        return;
      }
      setReservations((prev) =>
        prev.map((entry) => (entry.id === row.id ? data.reservation : entry))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error saving reservation."
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | ReservationStatus)
          }
          aria-label="Filter reservations by status"
          className="royal-input w-auto"
        >
          <option value="all">All Reservations</option>
          {RES_STATUSES.map((status) => (
            <option key={status} value={status}>
              {RESERVATION_STATUS_META[status].label}
            </option>
          ))}
        </select>

        <p className="text-xs font-medium text-ink-600">
          Showing {filtered.length} of {reservations.length} reservations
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

      {filtered.length === 0 ? (
        <div className="royal-card p-10 text-center">
          <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
            No Table Reservations Yet
          </h2>
          <p className="mt-2 text-sm text-ink-700">
            Incoming Dine-in table requests from guests will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((resRow) => (
            <article key={resRow.id} className="royal-card p-5">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-burgundy-950">
                      {resRow.reservation_code}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                        RESERVATION_STATUS_META[resRow.status].tone
                      }`}
                    >
                      {RESERVATION_STATUS_META[resRow.status].label}
                    </span>
                    <span className="text-xs font-semibold text-burgundy-800">
                      {resRow.party_size} Guests
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-burgundy-950">
                    {resRow.customer_name} · {resRow.customer_phone}
                  </p>
                  <p className="text-xs text-ink-600">
                    {resRow.reservation_date} at {resRow.reservation_time}
                    {resRow.seating_preference
                      ? ` · ${resRow.seating_preference}`
                      : ""}
                  </p>
                  {resRow.special_requests && (
                    <p className="mt-1 text-xs italic text-burgundy-700">
                      Note: {resRow.special_requests}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Table (e.g. T-02)"
                    value={
                      tableEdits[resRow.id] !== undefined
                        ? tableEdits[resRow.id]
                        : resRow.assigned_table ?? ""
                    }
                    onChange={(e) =>
                      setTableEdits((prev) => ({
                        ...prev,
                        [resRow.id]: e.target.value,
                      }))
                    }
                    aria-label={`Assigned table for ${resRow.reservation_code}`}
                    className="royal-input w-32 py-1.5 text-xs"
                  />

                  <select
                    value={resRow.status}
                    disabled={savingId === resRow.id}
                    onChange={(e) =>
                      saveReservation(
                        resRow,
                        e.target.value as ReservationStatus
                      )
                    }
                    aria-label={`Status for ${resRow.reservation_code}`}
                    className="royal-input w-auto py-1.5 text-xs"
                  >
                    {RES_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {RESERVATION_STATUS_META[status].label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={savingId === resRow.id}
                    onClick={() => saveReservation(resRow, resRow.status)}
                    className="btn-royal-outline px-3 py-1.5 text-xs"
                  >
                    {savingId === resRow.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Save Table"
                    )}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
