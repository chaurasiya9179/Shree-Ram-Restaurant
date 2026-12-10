"use client";

import React, { useState } from "react";
import { AlertCircle, CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";
import type { RestaurantSettings } from "@/types/domain";

interface UserData {
  id: string;
  email: string | undefined;
  full_name?: string;
  phone?: string;
}

export function ReservationFormClient({
  supabaseConfigured,
  settings,
  user,
}: {
  supabaseConfigured: boolean;
  settings: RestaurantSettings;
  user: UserData | null;
}) {
  const today = new Date().toISOString().split("T")[0];

  const [customerName, setCustomerName] = useState(user?.full_name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [partySize, setPartySize] = useState(2);
  const [reservationDate, setReservationDate] = useState(today);
  const [reservationTime, setReservationTime] = useState("19:30");
  const [seatingPreference, setSeatingPreference] = useState("Main Royal Hall");
  const [specialRequests, setSpecialRequests] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    reservation_code: string;
    reservation_date: string;
    reservation_time: string;
    party_size: number;
  } | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          customerUserId: user?.id || null,
          partySize: Number(partySize),
          reservationDate,
          reservationTime,
          seatingPreference,
          specialRequests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Could not submit reservation.");
        return;
      }
      setConfirmed(data.reservation);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Network error submitting booking."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="royal-card mx-auto max-w-xl p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
        <h2 className="mt-4 font-serif text-3xl font-semibold text-burgundy-950">
          Reservation Request Received
        </h2>
        <p className="mt-2 text-sm text-ink-700">
          Booking Reference:{" "}
          <strong className="font-mono text-burgundy-900">
            {confirmed.reservation_code}
          </strong>
        </p>
        <p className="mt-2 text-sm text-ink-700">
          {confirmed.party_size} guests · {confirmed.reservation_date} at{" "}
          {confirmed.reservation_time}
        </p>
        <p className="mt-4 text-xs text-ink-500">
          Status begins as Pending Review until confirmed by our host desk.
        </p>
        <button
          type="button"
          onClick={() => setConfirmed(null)}
          className="btn-royal-outline mt-6"
        >
          Make Another Reservation
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="royal-card mx-auto max-w-2xl space-y-5 p-6 sm:p-8"
    >
      {!supabaseConfigured && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Configure Supabase environment variables to accept live table
            reservations.
          </span>
        </div>
      )}

      {(!settings.dine_in_enabled || !settings.accepting_reservations) && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
          Table reservations are currently paused in Restaurant Settings.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="res-name" className="royal-label">
            Guest Name *
          </label>
          <input
            id="res-name"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="royal-input"
          />
        </div>
        <div>
          <label htmlFor="res-phone" className="royal-label">
            Mobile Number *
          </label>
          <input
            id="res-phone"
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="10-digit Indian mobile"
            className="royal-input"
          />
        </div>
        <div>
          <label htmlFor="res-email" className="royal-label">
            Email (Optional)
          </label>
          <input
            id="res-email"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            className="royal-input"
          />
        </div>
        <div>
          <label htmlFor="res-party" className="royal-label">
            Party Size *
          </label>
          <input
            id="res-party"
            type="number"
            min={1}
            max={25}
            required
            value={partySize}
            onChange={(e) => setPartySize(Number(e.target.value))}
            className="royal-input"
          />
        </div>
        <div>
          <label htmlFor="res-date" className="royal-label">
            Date *
          </label>
          <input
            id="res-date"
            type="date"
            min={today}
            required
            value={reservationDate}
            onChange={(e) => setReservationDate(e.target.value)}
            className="royal-input"
          />
        </div>
        <div>
          <label htmlFor="res-time" className="royal-label">
            Preferred Time *
          </label>
          <input
            id="res-time"
            type="time"
            required
            value={reservationTime}
            onChange={(e) => setReservationTime(e.target.value)}
            className="royal-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="res-seating" className="royal-label">
          Seating Preference
        </label>
        <select
          id="res-seating"
          value={seatingPreference}
          onChange={(e) => setSeatingPreference(e.target.value)}
          className="royal-input"
        >
          <option value="Main Royal Hall">Main Royal Hall</option>
          <option value="Family Alcove">Family Alcove</option>
          <option value="Quiet Corner">Quiet Corner</option>
          <option value="No Preference">No Preference</option>
        </select>
      </div>

      <div>
        <label htmlFor="res-requests" className="royal-label">
          Special Occasion / Dietary Note
        </label>
        <textarea
          id="res-requests"
          rows={3}
          value={specialRequests}
          onChange={(e) => setSpecialRequests(e.target.value)}
          placeholder="Jain dietary requirements, high chair, celebration note..."
          className="royal-input"
        />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={
          submitting ||
          !supabaseConfigured ||
          !settings.dine_in_enabled ||
          !settings.accepting_reservations
        }
        className="btn-royal-gold w-full"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Submitting Request...</span>
          </>
        ) : (
          <>
            <CalendarCheck className="h-4 w-4" />
            <span>Request Table Reservation</span>
          </>
        )}
      </button>
    </form>
  );
}
