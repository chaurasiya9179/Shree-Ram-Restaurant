"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { WEEKDAYS } from "@/lib/constants";
import type {
  GatewayCapabilities,
  OperatingDayHours,
  RestaurantSettings,
} from "@/types/domain";

function buildInitialHours(
  existing: OperatingDayHours[] | null
): OperatingDayHours[] {
  return WEEKDAYS.map((day) => {
    const found = existing?.find((row) => row.day === day);
    return (
      found ?? {
        day,
        open: null,
        close: null,
        closed: false,
      }
    );
  });
}

export function AdminSettingsClient({
  initialSettings,
  gateway,
}: {
  initialSettings: RestaurantSettings;
  gateway: GatewayCapabilities;
}) {
  const [businessName, setBusinessName] = useState(
    initialSettings.business_name
  );
  const [cuisineType, setCuisineType] = useState(initialSettings.cuisine_type);
  const [cityArea, setCityArea] = useState(initialSettings.city_area);
  const [exactAddress, setExactAddress] = useState(
    initialSettings.exact_address ?? ""
  );
  const [landmark, setLandmark] = useState(initialSettings.landmark ?? "");
  const [phone, setPhone] = useState(initialSettings.phone ?? "");
  const [whatsapp, setWhatsapp] = useState(initialSettings.whatsapp ?? "");
  const [email, setEmail] = useState(initialSettings.email ?? "");
  const [hoursNote, setHoursNote] = useState(initialSettings.hours_note ?? "");

  const [hoursEnabled, setHoursEnabled] = useState(
    Boolean(
      initialSettings.opening_hours && initialSettings.opening_hours.length > 0
    )
  );
  const [hours, setHours] = useState<OperatingDayHours[]>(() =>
    buildInitialHours(initialSettings.opening_hours)
  );

  const [dineInEnabled, setDineInEnabled] = useState(
    initialSettings.dine_in_enabled
  );
  const [takeawayEnabled, setTakeawayEnabled] = useState(
    initialSettings.takeaway_enabled
  );
  const [deliveryEnabled, setDeliveryEnabled] = useState(
    initialSettings.delivery_enabled
  );
  const [deliveryFee, setDeliveryFee] = useState(
    initialSettings.delivery_fee_inr !== null
      ? String(initialSettings.delivery_fee_inr)
      : ""
  );
  const [minOrder, setMinOrder] = useState(
    initialSettings.min_order_inr !== null
      ? String(initialSettings.min_order_inr)
      : ""
  );
  const [deliveryRadius, setDeliveryRadius] = useState(
    initialSettings.delivery_radius_km !== null
      ? String(initialSettings.delivery_radius_km)
      : ""
  );
  const [deliveryNotes, setDeliveryNotes] = useState(
    initialSettings.delivery_notes ?? ""
  );

  const [acceptingOrders, setAcceptingOrders] = useState(
    initialSettings.accepting_orders
  );
  const [acceptingReservations, setAcceptingReservations] = useState(
    initialSettings.accepting_reservations
  );
  const [gstPercentage, setGstPercentage] = useState(
    String(initialSettings.gst_percentage ?? 0)
  );
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState(
    initialSettings.online_payment_enabled
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSavedMessage(null);
    setSaving(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: businessName,
          cuisine_type: cuisineType,
          city_area: cityArea,
          exact_address: exactAddress || null,
          landmark: landmark || null,
          phone: phone || null,
          whatsapp: whatsapp || null,
          email: email || null,
          opening_hours: hoursEnabled ? hours : null,
          hours_note: hoursNote || null,
          dine_in_enabled: dineInEnabled,
          takeaway_enabled: takeawayEnabled,
          delivery_enabled: deliveryEnabled,
          delivery_fee_inr: deliveryFee !== "" ? Number(deliveryFee) : null,
          min_order_inr: minOrder !== "" ? Number(minOrder) : null,
          delivery_radius_km:
            deliveryRadius !== "" ? Number(deliveryRadius) : null,
          delivery_notes: deliveryNotes || null,
          accepting_orders: acceptingOrders,
          accepting_reservations: acceptingReservations,
          online_payment_enabled:
            onlinePaymentEnabled && gateway.razorpayConfigured,
          gst_percentage: Number(gstPercentage || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update settings.");
        return;
      }
      setSavedMessage(
        "Restaurant settings saved. Public pages now reflect your verified details."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error updating settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* Business Identity & Contact */}
      <section className="royal-card p-6">
        <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
          Address & Verified Contact Details
        </h2>
        <p className="mt-1 text-xs text-ink-600">
          Leave fields blank until verified — blank fields remain cleanly unset
          on the public site.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-name" className="royal-label">
              Business Name *
            </label>
            <input
              id="set-name"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="royal-input"
            />
          </div>
          <div>
            <label htmlFor="set-cuisine" className="royal-label">
              Cuisine Classification *
            </label>
            <input
              id="set-cuisine"
              required
              value={cuisineType}
              onChange={(e) => setCuisineType(e.target.value)}
              className="royal-input"
            />
          </div>
          <div>
            <label htmlFor="set-area" className="royal-label">
              Confirmed Locality / City *
            </label>
            <input
              id="set-area"
              required
              value={cityArea}
              onChange={(e) => setCityArea(e.target.value)}
              className="royal-input"
            />
          </div>
          <div>
            <label htmlFor="set-landmark" className="royal-label">
              Nearby Landmark (Optional)
            </label>
            <input
              id="set-landmark"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Unset until verified"
              className="royal-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="set-address" className="royal-label">
              Exact Street Address (Optional)
            </label>
            <input
              id="set-address"
              value={exactAddress}
              onChange={(e) => setExactAddress(e.target.value)}
              placeholder="Leave blank until street/shop number is verified"
              className="royal-input"
            />
          </div>
          <div>
            <label htmlFor="set-phone" className="royal-label">
              Verified Phone Number
            </label>
            <input
              id="set-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Not yet provided"
              className="royal-input"
            />
          </div>
          <div>
            <label htmlFor="set-whatsapp" className="royal-label">
              Verified WhatsApp Number
            </label>
            <input
              id="set-whatsapp"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Not yet provided"
              className="royal-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="set-email" className="royal-label">
              Official Contact Email
            </label>
            <input
              id="set-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Optional"
              className="royal-input"
            />
          </div>
        </div>
      </section>

      {/* Operating Hours */}
      <section className="royal-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
              Operating Timings
            </h2>
            <p className="mt-1 text-xs text-ink-600">
              Enable weekly timings only after confirming opening and closing
              hours.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-burgundy-900">
            <input
              type="checkbox"
              checked={hoursEnabled}
              onChange={(e) => setHoursEnabled(e.target.checked)}
            />
            Publish Verified Hours
          </label>
        </div>

        {hoursEnabled && (
          <div className="mt-4 space-y-2.5">
            {hours.map((row, idx) => (
              <div
                key={row.day}
                className="grid items-center gap-3 rounded-xl border border-gold-400/25 bg-ivory-50 p-3 sm:grid-cols-4"
              >
                <span className="text-sm font-semibold text-burgundy-950">
                  {row.day}
                </span>
                <input
                  type="time"
                  disabled={row.closed}
                  value={row.open ?? ""}
                  onChange={(e) =>
                    setHours((prev) =>
                      prev.map((d, i) =>
                        i === idx ? { ...d, open: e.target.value || null } : d
                      )
                    )
                  }
                  aria-label={`${row.day} opening time`}
                  className="royal-input py-1.5 text-xs"
                />
                <input
                  type="time"
                  disabled={row.closed}
                  value={row.close ?? ""}
                  onChange={(e) =>
                    setHours((prev) =>
                      prev.map((d, i) =>
                        i === idx ? { ...d, close: e.target.value || null } : d
                      )
                    )
                  }
                  aria-label={`${row.day} closing time`}
                  className="royal-input py-1.5 text-xs"
                />
                <label className="flex items-center gap-2 text-xs text-ink-700">
                  <input
                    type="checkbox"
                    checked={row.closed}
                    onChange={(e) =>
                      setHours((prev) =>
                        prev.map((d, i) =>
                          i === idx ? { ...d, closed: e.target.checked } : d
                        )
                      )
                    }
                  />
                  Closed
                </label>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4">
          <label htmlFor="set-hours-note" className="royal-label">
            Timings Note (Optional)
          </label>
          <input
            id="set-hours-note"
            value={hoursNote}
            onChange={(e) => setHoursNote(e.target.value)}
            placeholder="e.g., Festive hours notice"
            className="royal-input"
          />
        </div>
      </section>

      {/* Services, Delivery Rules & Payments */}
      <section className="royal-card p-6">
        <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
          Service Modes, Delivery Rules & Payments (INR)
        </h2>

        <div className="mt-4 flex flex-wrap gap-5 text-sm font-medium text-burgundy-950">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={dineInEnabled}
              onChange={(e) => setDineInEnabled(e.target.checked)}
            />
            Dine-in Enabled
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={takeawayEnabled}
              onChange={(e) => setTakeawayEnabled(e.target.checked)}
            />
            Takeaway Enabled
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={deliveryEnabled}
              onChange={(e) => setDeliveryEnabled(e.target.checked)}
            />
            Home Delivery Enabled
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={acceptingOrders}
              onChange={(e) => setAcceptingOrders(e.target.checked)}
            />
            Accepting Live Orders
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={acceptingReservations}
              onChange={(e) => setAcceptingReservations(e.target.checked)}
            />
            Accepting Table Reservations
          </label>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="set-del-fee" className="royal-label">
              Delivery Fee (INR)
            </label>
            <input
              id="set-del-fee"
              type="number"
              min={0}
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              placeholder="Unset"
              className="royal-input"
            />
          </div>
          <div>
            <label htmlFor="set-min-order" className="royal-label">
              Min Delivery Order (INR)
            </label>
            <input
              id="set-min-order"
              type="number"
              min={0}
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              placeholder="Unset"
              className="royal-input"
            />
          </div>
          <div>
            <label htmlFor="set-radius" className="royal-label">
              Delivery Radius (km)
            </label>
            <input
              id="set-radius"
              type="number"
              min={0}
              step="0.5"
              value={deliveryRadius}
              onChange={(e) => setDeliveryRadius(e.target.value)}
              placeholder="Unset"
              className="royal-input"
            />
          </div>
          <div>
            <label htmlFor="set-gst" className="royal-label">
              GST (%)
            </label>
            <input
              id="set-gst"
              type="number"
              min={0}
              max={28}
              step="0.5"
              value={gstPercentage}
              onChange={(e) => setGstPercentage(e.target.value)}
              className="royal-input"
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="set-del-notes" className="royal-label">
            Delivery Zone & Rules Note
          </label>
          <input
            id="set-del-notes"
            value={deliveryNotes}
            onChange={(e) => setDeliveryNotes(e.target.value)}
            placeholder="e.g., Serving Sector 38 and adjacent Gurugram sectors"
            className="royal-input"
          />
        </div>

        <div className="mt-5 rounded-xl border border-gold-400/35 bg-ivory-50 p-4">
          <label className="flex items-center gap-3 text-sm font-semibold text-burgundy-950">
            <input
              type="checkbox"
              disabled={!gateway.razorpayConfigured}
              checked={onlinePaymentEnabled && gateway.razorpayConfigured}
              onChange={(e) => setOnlinePaymentEnabled(e.target.checked)}
            />
            <span>Enable Razorpay Online Payment Gateway (INR)</span>
          </label>
          <p className="mt-1 text-xs text-ink-600">
            {gateway.razorpayConfigured
              ? "Razorpay API credentials detected in environment."
              : "Locked: add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID before enabling online checkout."}
          </p>
        </div>
      </section>

      <button type="submit" disabled={saving} className="btn-royal-gold">
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Saving Settings...</span>
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            <span>Save Verified Restaurant Settings</span>
          </>
        )}
      </button>
    </form>
  );
}
